"""Everything on one computer, without a model and without a key: python -m swarm.demo

The "small model" is played by the keyword rules. Then it breaks, and you watch what the gateway does.
"""

import asyncio
import os
import socket
import threading
import time
from contextlib import contextmanager

import httpx
import uvicorn
from fastapi import FastAPI, Response

from swarm import rules
from swarm.feature import Feature
from swarm.gateway import create_app
from swarm.tracing import tracer_for
from swarm.waterfall import draw, load


@contextmanager
def serve(app):
    """Starts a real web server on a free port, and stops it again."""
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        port = s.getsockname()[1]
    server = uvicorn.Server(uvicorn.Config(app, port=port, log_level="error"))
    thread = threading.Thread(target=server.run, daemon=True)
    thread.start()
    while not server.started:
        time.sleep(0.01)
    try:
        yield f"http://127.0.0.1:{port}"
    finally:
        server.should_exit = True
        thread.join()


class Moody:
    """A model server whose mood you can set: fine, slow, or an error number."""

    def __init__(self):
        self.mood, self.asked, self.headers = "fine", 0, {}
        self.app = FastAPI()
        self.app.post("/v1/chat/completions")(self.chat)

    async def chat(self, request: rules.Request, response: Response):
        self.asked, self.headers = self.asked + 1, dict(request.headers)
        if self.mood == "slow":
            await asyncio.sleep(0.4)
        if isinstance(self.mood, int):
            response.status_code = self.mood
            return {"error": "not today"}
        return await rules.chat(request)


@contextmanager
def stage(path, moody=None, timeout=0.2, tokens_per_day=100_000, **more):
    """Model, backup, gateway and feature, connected to each other."""
    moody = moody or Moody()
    with serve(moody.app) as main, serve(rules.app) as backup:
        config = {
            "targets": {
                "small-model": {"url": f"{main}/v1", "model": "small", "timeout": timeout},
                "rules": {"url": f"{backup}/v1", "model": "rules-1", "timeout": 2.0},
            },
            "apps": {
                "swarm-line": {"route": ["small-model", "rules"], "tokens_per_day": tokens_per_day},
                "swarm-line-exam": {"route": ["small-model"], "tokens_per_day": 1_000_000},
            },
        }
        gateway = create_app(config, httpx.AsyncClient(), tracer=tracer_for("gateway", path), **more)
        with serve(gateway) as url, httpx.Client() as client:
            yield Feature(client, url=url, tracer=tracer_for("swarm-line", path)), moody


def main():
    path, text = (
        os.environ.get("TRACES", "traces.jsonl"),
        "A brown cluster of insects is hanging in our tree, 3 m up.",
    )
    with stage(path) as (feature, moody):
        for mood in ("fine", "slow", 503, "slow", "fine"):
            moody.mood = mood
            print(f"\nThe model is: {mood}\n{feature.ticket(text)}")
            print(draw(list(load(path).values())[-1]))


if __name__ == "__main__":
    main()
