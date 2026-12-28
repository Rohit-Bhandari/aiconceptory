"""uv run python -m hut.monitor log.jsonl real.csv 2026-09-14

One prediction a day is too few for clever statistics. So: five simple questions, every morning.
The windows were tried out on three old summers: tests/test_monitor.py shows how often they ring for nothing.
"""

import csv
import datetime as dt
import json
import sys
from pathlib import Path

from hut.features import cooks_rule
from hut.model import load


def alarms(log: list[dict], real: dict[str, int], today: dt.date, usual_error: float) -> list[str]:
    found = []
    by_day = {e["day"]: e for e in log if e.get("event") == "prediction"}  # the last one of a day counts

    def last(days: int) -> list[dict]:
        return [by_day[d] for i in range(days) if (d := str(today - dt.timedelta(i + 1))) in by_day]

    def errors(days: int) -> tuple[float, float] | None:
        known = [(e, real[e["day"]]) for e in last(days) if e["day"] in real and e["booked"] is not None]
        if len(known) < days - 3:
            return None  # not enough to say anything
        model = sum(abs(e["dinners"] - r) for e, r in known) / len(known)
        rule = sum(abs(cooks_rule(e["booked"]) - r) for e, r in known) / len(known)
        return model, rule

    if not last(1):
        found.append(f"no prediction for {today - dt.timedelta(1)}")
    if sum(e["booked"] is None for e in last(14)) >= 3:
        found.append("the booking list was missing on 3 or more of the last 14 days")
    if len(last(14)) == 14 and all(e["rain_forecast"] == 0 for e in last(14)):
        found.append("the rain forecast has been zero for 14 days: is the weather service still working?")
    if (two_weeks := errors(14)) and two_weeks[0] > 2 * usual_error:
        found.append(f"off by {two_weeks[0]:.1f} dinners for two weeks, usual is {usual_error:.1f}")
    if (four_weeks := errors(28)) and four_weeks[0] > four_weeks[1]:
        found.append(f"four weeks: off by {four_weeks[0]:.1f}, the cook's rule only by {four_weeks[1]:.1f}")
    return found


def main() -> int:
    log_file, real_file, today = sys.argv[1:4]
    log = [
        json.loads(line)
        for line in Path(log_file).read_text(encoding="utf-8").splitlines()
        if line.startswith("{")
    ]
    with open(real_file, encoding="utf-8") as f:
        real = {r["day"]: int(r["dinners"]) for r in csv.DictReader(f)}
    usual = load(Path("model/model.json"))["report"]["error"]
    found = alarms(log, real, dt.date.fromisoformat(today), usual)
    print("\n".join(f"ALARM: {a}" for a in found) or "all quiet")
    return 1 if found else 0


if __name__ == "__main__":
    sys.exit(main())
