# 1. The workshop: here, everything is installed
FROM python:3.13-slim AS build
COPY --from=ghcr.io/astral-sh/uv:0.14.0 /uv /bin/uv
WORKDIR /app
ENV UV_COMPILE_BYTECODE=1 UV_LINK_MODE=copy UV_PYTHON_DOWNLOADS=0
# changes rarely, takes long: so first
COPY pyproject.toml uv.lock ./
RUN uv sync --locked --no-dev --no-install-project
# changes often, takes a second: so last
COPY src ./src
RUN uv sync --locked --no-dev --no-editable

# 2. The parcel: only what is needed to answer
FROM python:3.13-slim
WORKDIR /app
COPY --from=build /app/.venv ./.venv
COPY model/model.json ./model/model.json
ARG VERSION=dev
ENV VERSION=$VERSION PATH="/app/.venv/bin:$PATH" PYTHONUNBUFFERED=1
USER 1000
EXPOSE 8000
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s \
  CMD ["python", "-c", "import json,urllib.request as u; assert json.load(u.urlopen('http://127.0.0.1:8000/health'))['ok']"]
CMD ["uvicorn", "hut.service:app", "--host", "0.0.0.0", "--port", "8000"]
