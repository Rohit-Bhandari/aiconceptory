import csv
import datetime as dt
from pathlib import Path

import pytest

from hut.data import Day, read
from hut.features import features
from hut.model import load, predict, save
from hut.train import evaluate, train

DATA = Path(__file__).parent.parent / "data" / "dinners.csv"


def test_the_weather_of_the_evening_is_not_used():
    """The notebook used rain_measured. At noon, nobody can know it."""
    assert "rain_measured" not in Day._fields


def test_trained_twice_is_the_same():
    days = read(DATA)
    assert train(days) == train(days)


def test_saved_and_loaded_is_the_same(tmp_path):
    model = train(read(DATA))
    save(model, tmp_path / "m" / "model.json")
    assert load(tmp_path / "m" / "model.json") == model


def test_it_beats_the_cook_on_a_summer_it_has_not_seen():
    _, report = evaluate(read(DATA), last_year=2026)
    assert report["error"] < 0.85 * report["error_rule"]


def test_sensible_directions():
    model, _ = evaluate(read(DATA), last_year=2026)
    monday = dt.date(2026, 8, 3)
    guess = lambda booked, rain: predict(model, features(monday, booked, rain))
    assert guess(60, 0) > guess(20, 0)
    assert guess(40, 15) < guess(40, 0)


@pytest.mark.parametrize(
    "change, message", [(lambda rows: rows[:50], "only"), (lambda rows: rows + rows[-1:], "twice")]
)
def test_broken_files_are_refused(tmp_path, change, message):
    with open(DATA, encoding="utf-8") as f:
        head, *rows = list(csv.reader(f))
    with open(tmp_path / "x.csv", "w", encoding="utf-8", newline="") as f:
        csv.writer(f).writerows([head, *change(rows)])
    with pytest.raises(ValueError, match=message):
        read(tmp_path / "x.csv")
