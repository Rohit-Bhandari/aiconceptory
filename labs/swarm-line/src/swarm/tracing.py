"""One place that knows OpenTelemetry. Everything else only says: here begins a step."""

import json
import os
from pathlib import Path

from opentelemetry import trace
from opentelemetry.sdk.resources import Resource
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import SimpleSpanProcessor, SpanExporter, SpanExportResult


class ToFile(SpanExporter):
    """One line per finished step. For a small lab, a file is enough."""

    def __init__(self, path):
        self.path = Path(path)

    def export(self, spans):
        with self.path.open("a", encoding="utf-8") as f:
            for s in spans:
                row = {
                    "trace": f"{s.context.trace_id:032x}",
                    "span": f"{s.context.span_id:016x}",
                    "parent": f"{s.parent.span_id:016x}" if s.parent else None,
                    "service": s.resource.attributes["service.name"],
                    "name": s.name,
                    "start": s.start_time,
                    "end": s.end_time,
                    "error": s.status.description,
                    "attributes": dict(s.attributes or {}),
                }
                f.write(json.dumps(row) + "\n")
        return SpanExportResult.SUCCESS


def tracer_for(service: str, path: str | None = None):
    provider = TracerProvider(resource=Resource.create({"service.name": service}))
    provider.add_span_processor(SimpleSpanProcessor(ToFile(path or os.environ.get("TRACES", "traces.jsonl"))))
    if os.environ.get("OTEL_EXPORTER_OTLP_ENDPOINT"):  # for example Jaeger: http://localhost:4318
        from opentelemetry.exporter.otlp.proto.http.trace_exporter import OTLPSpanExporter

        provider.add_span_processor(SimpleSpanProcessor(OTLPSpanExporter()))
    return provider.get_tracer("swarm")


def failed(span, why: str):
    span.set_status(trace.Status(trace.StatusCode.ERROR, why))
