"""The web service. MODEL_PATH says which model, VERSION which build."""

import datetime as dt
import json
import logging
import os
import sys
from pathlib import Path

from fastapi import FastAPI
from pydantic import BaseModel, Field

from hut.features import features
from hut.model import load, predict

log = logging.getLogger("hut")
log.setLevel(logging.INFO)
log.addHandler(logging.StreamHandler(sys.stdout))

MODEL = load(Path(os.environ.get("MODEL_PATH", "model/model.json")))  # once at the start
VERSION = os.environ.get("VERSION", "dev")
app = FastAPI(title="Dinners at the hut")


class Evening(BaseModel):
    day: dt.date
    booked: int | None = Field(default=None, ge=0, le=120)
    rain_forecast: float = Field(ge=0, le=200)


@app.get("/health")
def health() -> dict:
    """Not only 'I am running', but 'I can calculate'."""
    known = predict(MODEL, features(dt.date(2026, 8, 5), 40, 0.0))
    return {"ok": 20 <= known <= 90, "version": VERSION}


@app.post("/predict")
def dinners(e: Evening) -> dict:
    answer = {"dinners": predict(MODEL, features(e.day, e.booked, e.rain_forecast)), "version": VERSION}
    log.info(json.dumps({"event": "prediction", **e.model_dump(mode="json"), **answer}))
    return answer
