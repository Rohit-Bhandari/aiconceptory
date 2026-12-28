import json
from pathlib import Path

import pytest

from swarm.exam import main, verdict
from swarm.feature import check, decide
from swarm.rules import fill_in

FORM = {
    "colour": "brown",
    "body": "not said",
    "size": "not said",
    "number": "thousands",
    "height_m": 2,
    "danger": False,
}
OK = check(FORM)
CASES = [json.loads(x) for x in Path("evals/cases.jsonl").read_text(encoding="utf-8").splitlines()]


@pytest.mark.parametrize(
    "wrong", [{"colour": "blue"}, {"height_m": -1}, {"height_m": 900}, {"height_m": True}, {"danger": "no"}]
)
def test_a_form_that_is_filled_in_wrongly_is_refused(wrong):
    with pytest.raises(ValueError):
        check(FORM | wrong)


@pytest.mark.parametrize(
    ("seen", "insect"),
    [
        ({}, "honeybees"),
        ({"body": "furry", "size": "very large"}, "honeybees"),  # what the small model likes to invent
        ({"number": "a few", "body": "furry"}, "bumblebees"),
        ({"colour": "yellow and black", "number": "not said"}, "wasps"),
        ({"colour": "reddish brown", "number": "a few"}, "hornets"),
        ({"colour": "not said", "number": "not said"}, "unclear"),
    ],
)
def test_the_program_decides_which_insect_it_is(seen, insect):
    assert check(FORM | seen)["insect"] == insect


def test_danger_does_not_depend_on_the_model():
    assert decide(OK, "He was stung and cannot breathe") == "call 112"
    assert decide(OK | {"danger": True}, "") == "call 112"
    assert decide(OK, "") == "send somebody"
    assert decide(OK | {"insect": "wasps"}, "") == "explain"


def test_the_questions_themselves_are_in_order():
    assert len({c["id"] for c in CASES}) == len(CASES) == 60
    for c in CASES:
        assert c["insect"] in ("honeybees", "bumblebees", "wasps", "hornets", "unclear")
        if c["group"] != "danger":  # the alarm words must not ring for harmless messages
            assert decide(c, c["message"]) == decide(c, ""), c["id"]


def test_the_backup_does_not_send_anybody_for_wasps():
    assert check(fill_in("A smooth yellow and black insect in my lemonade"))["insect"] == "wasps"
    assert check(fill_in("Something is humming"))["insect"] == "unclear"


def marks(*wrong, none=()):
    return {c["id"]: None if c["id"] in none else c["id"] not in wrong for c in CASES}


@pytest.mark.parametrize(
    ("new", "old", "word", "why"),
    [
        (marks(), None, "GO", ""),
        (marks("clear-01"), marks("odd-01"), "GO", ""),
        (marks("danger-02"), marks(), "STOP", "danger-02"),
        (
            marks("height-01", "height-02", "height-03"),
            marks("clear-01", "clear-02", "clear-03"),
            "STOP",
            "height",
        ),
        (marks(*[c["id"] for c in CASES[:20]]), None, "STOP", "only 67%"),
        (marks(none=("clear-01", "clear-02")), marks(), "NO VERDICT", "2 questions"),
    ],
)
def test_the_gate(new, old, word, why):
    got, reasons = verdict(CASES, new, old)
    assert got == word and why in " ".join(reasons)


def test_much_slower_is_also_a_reason():
    assert verdict(CASES, marks(), marks(), [2.0] * 60, [1.0] * 60)[0] == "STOP"


def test_without_the_model_there_is_no_verdict(tmp_path):
    from swarm.demo import stage

    with stage(tmp_path / "t.jsonl") as (feature, moody):
        assert main(["--gateway", feature.url]) in (0, 1)
        moody.mood = 503
        assert main(["--gateway", feature.url]) == 2  # not "passed", and not "failed" either
        assert (
            main(["--gateway", feature.url, "--app", "swarm-line"]) == 2
        )  # answers from the backup do not count


def test_the_exam_does_not_use_up_the_budget_of_the_callers(tmp_path):
    from swarm.demo import stage

    with stage(tmp_path / "t.jsonl", tokens_per_day=2_000) as (feature, _):
        main(["--gateway", feature.url])
        assert feature.ticket("A brown cluster in the tree").served_by == "small-model"
