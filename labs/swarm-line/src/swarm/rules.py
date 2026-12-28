"""The backup: speaks like a model server, but is only a list of keywords. Also useful for testing, as it is free."""

import json
import re

from fastapi import FastAPI, Request

SIGNS = {
    "colour": {
        "reddish brown": ("reddish",),
        "yellow and black": ("yellow", "grey nest", "paper"),
        "brown": ("brown",),
    },
    "body": {"furry": ("furry", "fluffy", "fur"), "smooth": ("smooth", "slim", "thin")},
    "size": {"very large": ("huge", "enormous", "giant", "very large", "very big")},
    "number": {
        "thousands": ("thousand", "cluster", "swarm", "cloud", "lump", "bunch"),
        "a few": ("a few", "some"),
    },
}


def fill_in(message: str) -> dict:
    text = message.lower()
    form = {
        field: next((v for v, words in values.items() if any(w in text for w in words)), "not said")
        for field, values in SIGNS.items()
    }
    height = re.search(r"(\d+(?:\.\d+)?)\s*(?:m\b|met)", text)
    return form | {"height_m": float(height[1]) if height else None, "danger": False}


app = FastAPI(title="rules")


@app.post("/v1/chat/completions")
async def chat(request: Request):
    body = await request.json()
    text = json.dumps(fill_in(body["messages"][-1]["content"]))
    read, written = sum(len(m["content"]) // 4 for m in body["messages"]), len(text) // 4
    return {
        "model": body["model"],
        "choices": [{"index": 0, "finish_reason": "stop", "message": {"role": "assistant", "content": text}}],
        "usage": {"prompt_tokens": read, "completion_tokens": written, "total_tokens": read + written},
    }
