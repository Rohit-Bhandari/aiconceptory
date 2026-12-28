import datetime as dt

import pytest

from hut.features import USUAL_BOOKED, features

FRIDAY, MONDAY = dt.date(2026, 8, 7), dt.date(2026, 8, 3)


def test_an_example_you_can_check_in_your_head():
    assert features(FRIDAY, 40, 2.0) == [40, 1, 2, 80]
    assert features(MONDAY, 40, 2.0) == [40, 0, 2, 80]


def test_without_a_booking_list_the_usual_number_is_taken():
    assert features(MONDAY, None, 0.0) == features(MONDAY, USUAL_BOOKED, 0.0)
    assert features(MONDAY, 0, 0.0)[0] == 0  # zero bookings are not the same as no list


@pytest.mark.parametrize("booked, rain", [(-1, 0.0), (10, -0.1)])
def test_impossible_inputs_are_refused(booked, rain):
    with pytest.raises(ValueError):
        features(MONDAY, booked, rain)
