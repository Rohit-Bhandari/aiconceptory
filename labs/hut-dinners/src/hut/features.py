"""The only place where inputs are turned into numbers. Training and service both use it."""

import datetime as dt

NAMES = ["booked", "weekend", "rain", "rain_and_booked"]
USUAL_BOOKED = 36  # median of the summers 2024 and 2025, for days on which the list is missing


def cooks_rule(booked: int | None) -> int:
    """What the cook did before there was a model: "whatever is booked, plus 14"."""
    return (USUAL_BOOKED if booked is None else booked) + 14


def features(day: dt.date, booked: int | None, rain_forecast: float) -> list[float]:
    if booked is None:
        booked = USUAL_BOOKED
    if booked < 0 or rain_forecast < 0:
        raise ValueError("bookings and rain cannot be negative")
    weekend = day.weekday() >= 4  # Friday, Saturday, Sunday
    return [float(booked), float(weekend), float(rain_forecast), booked * rain_forecast]
