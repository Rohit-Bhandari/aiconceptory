"""A linear model as a small JSON file. The service can read it without scikit-learn."""

import json
from pathlib import Path


def predict(model: dict, x: list[float]) -> int:
    value = model["start"] + sum(w * v for w, v in zip(model["weights"], x, strict=True))
    return max(0, round(value))


def save(model: dict, path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(model, indent=1) + "\n", encoding="utf-8")


def load(path: Path) -> dict:
    return json.loads(path.read_text(encoding="utf-8"))
