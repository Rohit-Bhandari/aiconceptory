import datetime as dt
import json
import logging
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from hut.data import read
from hut.features import features
from hut.model import predict, save
from hut.train import evaluate

DATA = Path(__file__).parent.parent / "data" / "dinners.csv"
MODEL, _ = evaluate(read(DATA), last_year=2026)


@pytest.fixture
def client(tmp_path, monkeypatch):
    import importlib

    save(MODEL, tmp_path / "model.json")
    monkeypatch.setenv("MODEL_PATH", str(tmp_path / "model.json"))
    import hut.service

    return TestClient(importlib.reload(hut.service).app)


def test_health(client):
    assert client.get("/health").json() == {"ok": True, "version": "dev"}


def test_service_and_training_say_the_same(client):
    for d in read(DATA)[-30:]:
        got = client.post(
            "/predict", json={"day": str(d.day), "booked": d.booked, "rain_forecast": d.rain_forecast}
        )
        assert got.json()["dinners"] == predict(MODEL, features(d.day, d.booked, d.rain_forecast))


@pytest.mark.parametrize(
    "wrong", [{"rain_forecast": -1}, {"booked": 5000}, {"day": "tomorrow"}, {"rain_forecast": None}]
)
def test_nonsense_gets_an_error_and_not_a_number(client, wrong):
    fine = {"day": "2026-08-07", "booked": 40, "rain_forecast": 0}
    assert client.post("/predict", json=fine).status_code == 200
    assert client.post("/predict", json=fine | wrong).status_code == 422


def test_every_prediction_leaves_a_line(client, caplog):
    with caplog.at_level(logging.INFO, logger="hut"):
        client.post("/predict", json={"day": "2026-08-07", "booked": 40, "rain_forecast": 3})
    line = json.loads(caplog.records[-1].message)
    assert line["booked"] == 40 and line["version"] == "dev" and line["dinners"] > 0
    assert dt.date.fromisoformat(line["day"]) == dt.date(2026, 8, 7)
