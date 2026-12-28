import httpx
import pytest

from swarm.demo import Moody, stage
from swarm.gateway import load
from swarm.waterfall import draw
from swarm.waterfall import load as traces

TEXT = "A brown cluster is hanging in our tree, 3 m up."


@pytest.fixture
def path(tmp_path):
    return tmp_path / "traces.jsonl"


def test_the_first_target_answers(path):
    with stage(path) as (feature, moody):
        t = feature.ticket(TEXT)
    assert (t.todo, t.height_m, t.served_by, moody.asked) == ("send somebody", 3, "small-model", 1)


@pytest.mark.parametrize("mood", ["slow", 429, 500, 503])
def test_if_it_is_down_the_backup_answers(path, mood):
    with stage(path) as (feature, moody):
        moody.mood = mood
        assert feature.ticket(TEXT).served_by == "rules"


def test_a_wrong_request_is_not_sent_to_everybody(path):
    with stage(path) as (feature, moody):
        moody.mood = 400
        t = feature.ticket(TEXT)
    assert (t.served_by, t.todo) == ("nobody", "call back")  # the person is not lost
    assert "rules" not in path.read_text()


def test_after_three_failures_it_is_left_alone_and_then_tried_again(path):
    now = [0.0]
    with stage(path, clock=lambda: now[0]) as (feature, moody):
        moody.mood = 503
        for _ in range(5):
            feature.ticket(TEXT)
        assert moody.asked == 3
        moody.mood, now[0] = "fine", 31.0
        assert feature.ticket(TEXT).served_by == "small-model"


def test_the_budget_stops_the_app_and_not_the_person(path):
    with stage(path, tokens_per_day=100) as (feature, moody):
        assert feature.ticket(TEXT).served_by == "small-model"
        assert feature.ticket(TEXT).todo == "call back"
    assert moody.asked == 1


def test_who_is_not_known_does_not_get_in(path):
    with stage(path) as (feature, _):
        r = httpx.post(f"{feature.url}/v1/chat/completions", json={}, headers={"x-app": "somebody"})
    assert r.status_code == 403


def test_one_trace_from_the_message_to_the_model(path):
    moody = Moody()
    with stage(path, moody) as (feature, _):
        moody.mood = 503
        feature.ticket(TEXT)
    (spans,) = traces(path).values()  # exactly one trace
    assert [s["name"] for s in sorted(spans, key=lambda s: s["start"])] == [
        "ticket",
        "gateway",
        "chat small",
        "chat rules-1",
    ]
    assert spans[0]["trace"] in moody.headers["traceparent"]  # the model server gets the number as well
    assert "HTTP 503" in draw(spans)
    assert "cluster" not in path.read_text()  # the message itself is not recorded


def test_a_typing_mistake_in_the_settings_stops_the_start(tmp_path):
    f = tmp_path / "r.toml"
    f.write_text('[targets.a]\nurl="x"\n[apps.b]\nroute=["A"]\n')
    with pytest.raises(ValueError, match="unknown target"):
        load(f)
    assert load("routes.toml")["apps"]
