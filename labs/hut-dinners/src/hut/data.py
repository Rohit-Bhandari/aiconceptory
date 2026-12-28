"""Reads the file and refuses it if something looks wrong."""

import csv
import datetime as dt
from pathlib import Path
from typing import NamedTuple


class Day(NamedTuple):
    day: dt.date
    booked: int | None
    rain_forecast: float
    dinners: int


def read(path: Path) -> list[Day]:
    with open(path, encoding="utf-8") as f:
        days = [
            Day(
                dt.date.fromisoformat(r["day"]),
                int(r["booked_at_noon"]) if r["booked_at_noon"] else None,
                float(r["rain_forecast"]),
                int(r["dinners"]),
            )
            for r in csv.DictReader(f)
        ]
    if len(days) < 100:
        raise ValueError(f"only {len(days)} days, expected at least 100")
    if len({d.day for d in days}) != len(days):
        raise ValueError("a day appears twice")
    if sum(d.booked is None for d in days) > 0.1 * len(days):
        raise ValueError("bookings are missing on more than 10% of the days")
    return sorted(days)
