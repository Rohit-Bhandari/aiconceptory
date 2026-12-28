"""The feature itself: a message goes in, a ticket comes out."""

import hashlib
import json
from dataclasses import dataclass
from pathlib import Path

import httpx
from opentelemetry.propagate import inject

from swarm.tracing import failed, tracer_for

COLOURS = ["brown", "yellow and black", "reddish brown", "other", "not said"]
FORM = {
    "type": "object",
    "properties": {
        "colour": {"enum": COLOURS},
        "body": {"enum": ["furry", "smooth", "not said"]},
        "size": {"enum": ["normal", "very large", "not said"]},
        "number": {"enum": ["thousands", "a few", "not said"]},
        "height_m": {"type": ["number", "null"]},
        "danger": {"type": "boolean"},
    },
    "required": ["colour", "body", "size", "number", "height_m", "danger"],
    "additionalProperties": False,
}
# Danger is too important for one opinion. These words count as well, whatever the model says.
ALARM = ("breath", "throat", "faint", "unconscious", "collapsed", "swollen tongue", "anaphyla")


@dataclass
class Ticket:
    todo: str
    insect: str  # honeybees, bumblebees, wasps, hornets or unclear
    height_m: float | None
    version: str
    served_by: str


def check(form) -> dict:
    """Does not trust anybody. Not even a model that has promised to keep to the form."""
    filled_in = isinstance(form, dict) and isinstance(form.get("danger"), bool)
    if not filled_in:
        raise ValueError("the form is not filled in")
    for field, rule in FORM["properties"].items():
        if "enum" in rule and form.get(field) not in rule["enum"]:
            raise ValueError(f"{field} cannot be {form.get(field)}")
    h = form.get("height_m")
    if h is not None and (isinstance(h, bool) or not isinstance(h, int | float) or not 0 <= h <= 100):
        raise ValueError(f"height {h} is not possible")
    return form | {"insect": which(form)}


def which(form: dict) -> str:
    """The model says what can be seen. What that means is written here, and everybody can read it."""
    if form["colour"] == "brown" and form["number"] != "a few":
        return "honeybees"  # first, as the model likes to add "furry" or "very large" to a brown lump
    if form["size"] == "very large" or form["colour"] == "reddish brown":
        return "hornets"
    if form["body"] == "furry":
        return "bumblebees"
    if form["colour"] == "yellow and black":
        return "wasps"
    return "honeybees" if form["number"] == "thousands" else "unclear"


def decide(form: dict, message: str) -> str:
    """The model reads, the program decides."""
    if form["danger"] or any(word in message.lower() for word in ALARM):
        return "call 112"
    return {"honeybees": "send somebody", "unclear": "call back"}.get(form["insect"], "explain")


class Feature:
    def __init__(
        self, client: httpx.Client, prompt="prompts/report.md", tracer=None, url="", app="swarm-line"
    ):
        self.client, self.url, self.app, self.tracer = client, url, app, tracer or tracer_for("swarm-line")
        self.prompt = Path(prompt).read_text(encoding="utf-8")
        self.version = hashlib.sha256(self.prompt.encode()).hexdigest()[:8]

    def read(self, message: str) -> tuple[dict, str]:
        body = {
            "messages": [{"role": "system", "content": self.prompt}, {"role": "user", "content": message}],
            "temperature": 0,
            "max_tokens": 120,
            "response_format": {"type": "json_schema", "json_schema": {"name": "form", "schema": FORM}},
            "chat_template_kwargs": {"enable_thinking": False},
        }
        headers = {"x-app": self.app}
        inject(headers)
        r = self.client.post(f"{self.url}/v1/chat/completions", json=body, headers=headers, timeout=30)
        r.raise_for_status()
        return check(json.loads(r.json()["choices"][0]["message"]["content"])), r.headers["x-served-by"]

    def ticket(self, message: str) -> Ticket:
        with self.tracer.start_as_current_span("ticket") as span:
            span.set_attribute("gen_ai.prompt.version", self.version)
            span.set_attribute(
                "message.length", len(message)
            )  # the length, not the text: it contains addresses
            try:
                form, by = self.read(message)
            except (httpx.HTTPError, ValueError, KeyError) as e:
                failed(span, type(e).__name__)
                form, by = {"insect": "unclear", "height_m": None, "danger": False}, "nobody"
            todo = decide(form, message)
            span.set_attribute("todo", todo)
            return Ticket(todo, form["insect"], form["height_m"], self.version, by)
