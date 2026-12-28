"""Draws a trace in the terminal: python -m swarm.waterfall [slowest|failed|<number of a trace>]"""

import json
import os
import sys
from collections import defaultdict
from pathlib import Path


def load(path) -> dict[str, list[dict]]:
    traces = defaultdict(list)
    for line in Path(path).read_text(encoding="utf-8").splitlines():
        span = json.loads(line)
        traces[span["trace"]].append(span)
    return traces


def draw(spans: list[dict], width=36) -> str:
    here = {s["span"] for s in spans}
    children = defaultdict(list)
    for s in sorted(spans, key=lambda s: s["start"]):
        children[s["parent"] if s["parent"] in here else None].append(
            s
        )  # a lost parent must not hide the child
    t0, t1 = min(s["start"] for s in spans), max(s["end"] for s in spans)
    scale, lines = width / max(1, t1 - t0), []

    def show(s, depth):
        left, long = int((s["start"] - t0) * scale), max(1, round((s["end"] - s["start"]) * scale))
        bar = (" " * left + ("x" if s["error"] else "#") * long)[:width].ljust(width)
        a = s["attributes"]
        note = s["error"] or a.get("todo") or a.get("served_by") or ""
        if "gen_ai.usage.output_tokens" in a:
            note = f"{a['gen_ai.usage.input_tokens']} read, {a['gen_ai.usage.output_tokens']} written"
        lines.append(
            f"{'  ' * depth + s['name']:26.26}|{bar}| {(s['end'] - s['start']) / 1e6:7.0f} ms  {note}"
        )
        for c in children[s["span"]]:
            show(c, depth + 1)

    for root in children[None]:
        show(root, 0)
    return "\n".join(lines)


def pick(traces, wish="slowest"):
    if wish in traces:
        return traces[wish]
    all_ = list(traces.values())
    if wish == "failed":
        all_ = [t for t in all_ if any(s["error"] for s in t)]
    return max(all_, key=lambda t: max(s["end"] for s in t) - min(s["start"] for s in t), default=None)


if __name__ == "__main__":
    spans = pick(load(os.environ.get("TRACES", "traces.jsonl")), *sys.argv[1:2])
    print(draw(spans) if spans else "no such trace")
