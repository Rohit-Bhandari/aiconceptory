# What is buzzing there?

The lab of [lesson 22.12](https://aiconceptory.vercel.app/learn/production/llmops/gateway-eval-gate-lab): one small feature with a language model, behind a gateway, with an exam before every change, and with traces.

People write to a beekeepers' swarm line. The model fills in a form: which insect, how high up, is somebody in danger? The program decides what happens next. The association and all the messages are invented.

**Without a model, without a key:**

```bash
uv sync                          # install exactly what is in uv.lock
uv run pytest                    # the tests
uv run python -m swarm.demo      # everything on one computer. The "model" breaks, and you watch the gateway
```

**With a real small model** (about 0.8 GB, runs on an ordinary processor). You need [llama.cpp](https://github.com/ggml-org/llama.cpp/releases):

```bash
llama-server -hf ggml-org/Qwen3.5-0.8B-GGUF:Q8_0 --port 8080 -c 2048 -np 1 --reasoning-budget 0
uv run uvicorn swarm.rules:app --port 8081
uv run uvicorn swarm.gateway:from_file --factory --port 8000
uv run python -m swarm.ask "A brown cluster is hanging in our apple tree, 3 m up"
uv run python -m swarm.exam      # 60 questions
```

| File | Task |
|---|---|
| `src/swarm/feature.py` | Message in, ticket out. The model reads, the program decides |
| `src/swarm/gateway.py` | One door for all models: who may ask, who answers, and what if they do not |
| `src/swarm/rules.py` | The backup: only keywords, but never down |
| `src/swarm/exam.py` | The gate: old and new prompt answer the same 60 questions |
| `src/swarm/tracing.py` | The one place that knows OpenTelemetry |
| `src/swarm/waterfall.py` | Draws a trace in the terminal |
| `prompts/report.md`, `routes.toml`, `evals/cases.jsonl` | What changes often, and is not code |
| `.github/workflows/swarm-line.yml` (at the top of the repository) | Tests, and the exam with the real model |

To see the traces in the browser: `docker run -p 16686:16686 -p 4318:4318 jaegertracing/jaeger:2.23.0`, then `uv sync --extra jaeger` and `OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4318` for the gateway and the feature.
