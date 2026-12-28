"""One door for all models: who may ask, who answers, and what if they do not?"""

import datetime as dt
import os
import time
import tomllib
from contextlib import asynccontextmanager
from pathlib import Path

import httpx
from fastapi import FastAPI, Header, HTTPException, Request, Response
from opentelemetry.propagate import extract, inject
from opentelemetry.trace import SpanKind

from swarm.tracing import failed, tracer_for

NEXT_ONE = {
    408,
    409,
    429,
    500,
    502,
    503,
    504,
    529,
}  # here somebody else may help. 400 or 401 would fail everywhere
FAILS, REST = 3, 30.0  # after three failures in a row, leave a target alone for 30 seconds


def load(path) -> dict:
    config = tomllib.loads(Path(path).read_text(encoding="utf-8"))
    for name, app in config["apps"].items():
        unknown = [t for t in app["route"] if t not in config["targets"]]
        if unknown or not app["route"]:
            raise ValueError(f"app {name}: unknown target {unknown}" if unknown else f"app {name}: no route")
    return config


def create_app(
    config: dict, client: httpx.AsyncClient, tracer=None, clock=time.monotonic, today=dt.date.today
):
    tracer = tracer or tracer_for("gateway")
    fails = dict.fromkeys(config["targets"], 0)
    closed_until = dict.fromkeys(config["targets"], 0.0)
    used: dict[tuple, int] = {}  # (app, day) -> tokens. With several copies, this belongs in Redis

    @asynccontextmanager
    async def life(_):
        yield
        await client.aclose()

    app = FastAPI(title="gateway", lifespan=life)

    async def ask(name: str, body: dict) -> dict:
        target = config["targets"][name]
        with tracer.start_as_current_span(f"chat {target['model']}", kind=SpanKind.CLIENT) as span:
            span.set_attribute("gen_ai.operation.name", "chat")
            span.set_attribute("gen_ai.request.model", target["model"])
            span.set_attribute("server.address", target["url"])
            headers = {"authorization": f"Bearer {os.environ.get(target.get('key_env', ''), 'none')}"}
            inject(headers)  # the number of the trace travels along
            try:
                r = await client.post(
                    f"{target['url']}/chat/completions",
                    json=body | {"model": target["model"]},
                    headers=headers,
                    timeout=target["timeout"],
                )
                r.raise_for_status()
                answer = r.json()
                usage = answer["usage"]
            except (httpx.HTTPError, ValueError, KeyError) as e:
                code = e.response.status_code if isinstance(e, httpx.HTTPStatusError) else None
                failed(span, f"HTTP {code}" if code else type(e).__name__)
                raise
            span.set_attribute("gen_ai.response.model", answer.get("model", "?"))
            span.set_attribute("gen_ai.usage.input_tokens", usage["prompt_tokens"])
            span.set_attribute("gen_ai.usage.output_tokens", usage["completion_tokens"])
            span.set_attribute(
                "gen_ai.response.finish_reasons", [c["finish_reason"] for c in answer["choices"]]
            )
            return answer

    @app.post("/v1/chat/completions")
    async def chat(request: Request, response: Response, x_app: str = Header()):
        if x_app not in config["apps"]:
            raise HTTPException(403, f"unknown app {x_app}")
        rules, day = config["apps"][x_app], (x_app, today())
        with tracer.start_as_current_span(
            "gateway", context=extract(request.headers), kind=SpanKind.SERVER
        ) as span:
            span.set_attribute("app", x_app)
            if used.get(day, 0) >= rules["tokens_per_day"]:
                failed(span, "budget used up")
                raise HTTPException(429, "the budget for today is used up", headers={"x-reason": "budget"})
            body, skipped = await request.json(), []
            for name in rules["route"]:
                if clock() < closed_until[name]:
                    skipped.append(name)
                    continue
                try:
                    answer = await ask(name, body)
                except (httpx.HTTPError, ValueError, KeyError) as e:
                    if isinstance(e, httpx.HTTPStatusError) and e.response.status_code not in NEXT_ONE:
                        failed(span, "our request is wrong")
                        raise HTTPException(e.response.status_code, e.response.text[:300]) from e
                    fails[name] += 1
                    if fails[name] >= FAILS:
                        closed_until[name] = clock() + REST
                    continue
                fails[name] = 0
                used[day] = used.get(day, 0) + answer["usage"]["total_tokens"]
                response.headers["x-served-by"] = name
                span.set_attribute("served_by", name)
                span.set_attribute("skipped", skipped)
                return answer
            failed(span, "nobody could answer")
            raise HTTPException(503, "no model can answer at the moment")

    @app.get("/health")
    def health():
        return {"ok": True, "closed": [n for n, t in closed_until.items() if clock() < t]}

    return app


def from_file():
    """uvicorn swarm.gateway:from_file --factory --port 8000"""
    return create_app(load(os.environ.get("ROUTES", "routes.toml")), httpx.AsyncClient())
