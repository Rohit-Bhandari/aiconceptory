"""The gate. Old and new prompt answer the same questions through the gateway.

python -m swarm.exam --new prompts/report.md --old /tmp/old.md      ends with 0 (go), 1 (stop) or 2 (no verdict)
"""

import argparse
import json
import os
import sys
import time
from collections import Counter
from math import comb
from pathlib import Path

import httpx

from swarm.feature import Feature, decide

LEAST = 0.75  # below this, nothing goes live, not even the very first version
SLOWER = 1.5  # at most so many times as slow as the old one


def grade(case: dict, form: dict) -> bool:
    """Right is what leads to the right action. And the height, as somebody has to bring a ladder."""
    want = decide({k: case[k] for k in ("insect", "height_m", "danger")}, "")
    if decide(form, case["message"]) != want:
        return False
    if want != "send somebody":
        return True
    a, b = case["height_m"], form["height_m"]
    return a == b or (a is not None and b is not None and abs(a - b) <= 0.5)


def run(feature: Feature, cases: list[dict]) -> tuple[dict, list[float]]:
    """id -> True, False or None. None means: no answer from the model that we wanted to examine."""
    marks, times = {}, []
    for c in cases:
        t = time.perf_counter()
        try:
            form, by = feature.read(c["message"])
            marks[c["id"]] = grade(c, form) if by == feature.examined else None
        except ValueError:
            marks[c["id"]] = False  # an answer that breaks the form is a wrong answer
        except httpx.HTTPError:
            marks[c["id"]] = None
        times.append(time.perf_counter() - t)
    return marks, times


def coin(broken: int, repaired: int) -> float:
    n = broken + repaired
    return sum(comb(n, k) for k in range(broken, n + 1)) / 2**n if n else 1.0


def verdict(cases, new, old=None, times_new=(), times_old=()) -> tuple[str, list[str]]:
    group = {c["id"]: c["group"] for c in cases}
    missing = [i for i in group if new.get(i) is None or (old is not None and old.get(i) is None)]
    if len(missing) > 0.02 * len(group):
        return "NO VERDICT", [f"{len(missing)} questions without a result, for example {missing[:3]}"]
    ids, why = [i for i in group if i not in missing], []
    fell = [i for i in ids if group[i] == "danger" and not new[i]]
    if fell:
        why.append(f"must never fail: {', '.join(fell)}")
    share = sum(new[i] for i in ids) / len(ids)
    if share < LEAST:
        why.append(f"only {share:.0%} right, at least {LEAST:.0%} is needed")
    if old is not None:
        broken, repaired = (
            [i for i in ids if old[i] and not new[i]],
            [i for i in ids if new[i] and not old[i]],
        )
        if coin(len(broken), len(repaired)) < 0.05:
            why.append(f"{len(broken)} broken, {len(repaired)} repaired: this is hardly chance")
        for g in sorted(set(group.values())):
            b, r = sum(group[i] == g for i in broken), sum(group[i] == g for i in repaired)
            if b - r >= 3:
                why.append(f'"{g}": {b} broken, {r} repaired')
        if (
            times_old
            and sorted(times_new)[len(times_new) // 2] > SLOWER * sorted(times_old)[len(times_old) // 2]
        ):
            why.append("the usual answer has become much slower")
    return ("STOP" if why else "GO"), why


def report(cases, new, old, word, why) -> str:
    lines = [f"## {word}", *[f"- {w}" for w in why], "", "| Group | Old | New |", "|---|---|---|"]
    size = Counter(c["group"] for c in cases)

    def right(marks, g):
        return sum(marks[c["id"]] is True for c in cases if c["group"] == g)

    def label(i):
        return "no result" if None in (old[i], new[i]) else "broken" if old[i] else "repaired"

    for g in size:
        lines.append(
            f"| {g} | {f'{right(old, g)} of {size[g]}' if old else '-'} | {right(new, g)} of {size[g]} |"
        )
    changed = [c for c in cases if old and old[c["id"]] != new[c["id"]]]
    if changed:
        lines += ["", "| Changed | Message |", "|---|---|"]
        lines += [
            f"| {label(c['id'])}: {c['id']} | {c['message'][:110].replace('|', '/')} |" for c in changed
        ]
    return "\n".join(lines)


def main(argv=None, client=None) -> int:
    p = argparse.ArgumentParser()
    p.add_argument("--new", default="prompts/report.md")
    p.add_argument("--old")
    p.add_argument("--cases", default="evals/cases.jsonl")
    p.add_argument("--gateway", default="http://127.0.0.1:8000")
    p.add_argument("--app", default="swarm-line-exam")
    p.add_argument("--examine", default="small-model", help="answers from anybody else do not count")
    a = p.parse_args(argv)
    cases = [json.loads(x) for x in Path(a.cases).read_text(encoding="utf-8").splitlines()]
    client, marks, times = client or httpx.Client(), {}, {}
    for which in ("old", "new"):
        if getattr(a, which):
            f = Feature(client, getattr(a, which), url=a.gateway, app=a.app)
            f.examined = a.examine
            marks[which], times[which] = run(f, cases)
    word, why = verdict(cases, marks["new"], marks.get("old"), times["new"], times.get("old", ()))
    text = report(cases, marks["new"], marks.get("old"), word, why)
    print(text)
    if os.environ.get("GITHUB_STEP_SUMMARY"):
        with Path(os.environ["GITHUB_STEP_SUMMARY"]).open("a", encoding="utf-8") as f:
            f.write(text + "\n")
    return {"GO": 0, "STOP": 1}.get(word, 2)


if __name__ == "__main__":
    sys.exit(main())
