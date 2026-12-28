"""uv run python -m hut.train --data data/dinners.csv --out model/model.json"""

import argparse
import sys
from pathlib import Path

from sklearn.linear_model import LinearRegression

from hut.data import Day, read
from hut.features import NAMES, cooks_rule, features
from hut.model import predict, save


def error(days: list[Day], guess) -> float:
    return sum(abs(guess(d) - d.dinners) for d in days) / len(days)


def train(days: list[Day]) -> dict:
    x = [features(d.day, d.booked, d.rain_forecast) for d in days]
    fitted = LinearRegression().fit(x, [d.dinners for d in days])
    return {"names": NAMES, "start": float(fitted.intercept_), "weights": [float(w) for w in fitted.coef_]}


def evaluate(days: list[Day], last_year: int) -> tuple[dict, dict]:
    """Learn from the earlier summers, take the exam on the last one."""
    past = [d for d in days if d.day.year < last_year]
    exam = [d for d in days if d.day.year == last_year]
    model = train(past)
    return model, {
        "days": len(exam),
        "error": round(error(exam, lambda d: predict(model, features(d.day, d.booked, d.rain_forecast))), 2),
        "error_rule": round(error(exam, lambda d: cooks_rule(d.booked)), 2),
    }


def main() -> int:
    p = argparse.ArgumentParser()
    p.add_argument("--data", type=Path, default=Path("data/dinners.csv"))
    p.add_argument("--out", type=Path, default=Path("model/model.json"))
    p.add_argument("--must-beat-rule-by", type=float, default=0.15)
    a = p.parse_args()
    model, report = evaluate(read(a.data), last_year=2026)
    print(report)
    if report["error"] > report["error_rule"] * (1 - a.must_beat_rule_by):
        print("STOP: not clearly better than the cook's rule. No model was saved.")
        return 1
    save(model | {"report": report}, a.out)
    print(f"saved {a.out}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
