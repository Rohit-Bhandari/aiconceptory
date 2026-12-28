import datetime as dt
from pathlib import Path

import pytest

from hut.data import read
from hut.features import features
from hut.model import predict
from hut.monitor import alarms
from hut.train import train

DAYS = read(Path(__file__).parent.parent / "data" / "dinners.csv")


def replay(year: int, broken_weather: bool = False, more_guests: float = 1.0) -> list[tuple[int, list[str]]]:
    """Play an old summer again, morning by morning. Something may change on day 40."""
    summer = [d for d in DAYS if d.day.year == year]
    model = train([d for d in DAYS if d.day.year != year])
    log, real, rang = [], {}, []
    for i, d in enumerate(summer):
        changed = i >= 40
        rain = 0.0 if changed and broken_weather else d.rain_forecast
        dinners = predict(model, features(d.day, d.booked, rain))
        log.append(
            {
                "event": "prediction",
                "day": str(d.day),
                "booked": d.booked,
                "rain_forecast": rain,
                "dinners": dinners,
            }
        )
        real[str(d.day)] = round(d.dinners * (more_guests if changed else 1))
        if found := alarms(log, real, d.day + dt.timedelta(1), usual_error=6.8):
            rang.append((i, found))
    return rang


@pytest.mark.parametrize("year", [2024, 2025, 2026])
def test_an_ordinary_summer_is_quiet(year):
    assert replay(year) == []


@pytest.mark.parametrize("year", [2024, 2025, 2026])
def test_a_dead_weather_service_is_noticed_within_two_weeks(year):
    day, found = replay(year, broken_weather=True)[0]
    assert 40 <= day <= 54 and "weather service" in " ".join(found)


@pytest.mark.parametrize("year", [2024, 2025, 2026])
def test_many_more_guests_are_noticed(year):
    """The cook's rule gets worse too, so the comparison with it stays silent. The other question helps."""
    day, found = replay(year, more_guests=1.35)[0]
    assert 40 <= day <= 60 and "for two weeks" in " ".join(found)


def test_nobody_asked_yesterday():
    today = dt.date(2026, 9, 14)
    assert alarms([], {}, today, 6.8) == ["no prediction for 2026-09-13"]


def test_the_booking_list_is_missing():
    today = dt.date(2026, 9, 14)
    log = [
        {
            "event": "prediction",
            "day": str(today - dt.timedelta(i + 1)),
            "booked": None,
            "rain_forecast": 1.0,
            "dinners": 50,
        }
        for i in range(3)
    ]
    assert "booking list" in alarms(log, {}, today, 6.8)[0]
