"""T-S8-metrics - outbox_event metrics collector for the TNET infra domain.

Consumes the records produced by T-S3-pipeline (``card_id``, ``worker``, ``ts``,
``kind``) and derives a deterministic, idempotent metric snapshot.

Every failure path raises :class:`MetricsError` carrying a stable error code so
handlers / CLIs can map failures onto status codes.  Aggregation is idempotent:
duplicate outbox records collapse on ``(card_id, worker, ts, kind)``, therefore
replaying the very same batch yields an identical snapshot *and* the same
``fingerprint``.
"""

from __future__ import annotations

import hashlib
import json
import math
from collections.abc import Iterable, Mapping, Sequence
from dataclasses import dataclass
from typing import Any, Dict, List, Tuple

__all__ = [
    "DEFAULT_PERCENTILES",
    "DEFAULT_TOP_N",
    "ERROR_KINDS",
    "MAX_TOP_N",
    "MetricsError",
    "MetricsSnapshot",
    "OutboxEvent",
    "REQUIRED_FIELDS",
    "SUCCESS_KINDS",
    "aggregate",
    "collect",
    "parse_events",
    "percentile",
]

# ---------------------------------------------------------------------------
# stable error codes
# ---------------------------------------------------------------------------
E_EVENT_NOT_OBJECT = "E_EVENT_NOT_OBJECT"
E_EVENT_MISSING_FIELD = "E_EVENT_MISSING_FIELD"
E_EVENT_BAD_TYPE = "E_EVENT_BAD_TYPE"
E_EVENT_BAD_VALUE = "E_EVENT_BAD_VALUE"
E_EVENT_BAD_STREAM = "E_EVENT_BAD_STREAM"
E_EMPTY_INPUT = "E_EMPTY_INPUT"
E_BAD_OPTION = "E_BAD_OPTION"

REQUIRED_FIELDS: Tuple[str, ...] = ("card_id", "worker", "ts", "kind")
SUCCESS_KINDS = frozenset({"done", "ok", "success", "succeeded", "completed", "finish"})
ERROR_KINDS = frozenset({"error", "failed", "fail", "timeout", "aborted", "abort"})
DEFAULT_PERCENTILES: Tuple[float, ...] = (50.0, 95.0, 99.0)
DEFAULT_TOP_N = 5
MAX_TOP_N = 100


class MetricsError(ValueError):
    """Structured error carrying a stable, machine readable error code."""

    def __init__(
        self,
        code: str,
        message: str,
        detail: Mapping[str, Any] | None = None,
    ) -> None:
        super().__init__(f"{code}: {message}")
        self.code = code
        self.message = message
        self.detail: Dict[str, Any] = dict(detail or {})

    def to_dict(self) -> Dict[str, Any]:
        payload: Dict[str, Any] = {"code": self.code, "message": self.message}
        if self.detail:
            payload["detail"] = dict(self.detail)
        return payload


# ---------------------------------------------------------------------------
# helpers
# ---------------------------------------------------------------------------
def _canonical_json(payload: Any) -> str:
    return json.dumps(
        payload,
        sort_keys=True,
        separators=(",", ":"),
        ensure_ascii=True,
        default=str,
    )


def _fingerprint(payload: Any) -> str:
    return hashlib.sha256(_canonical_json(payload).encode("utf-8")).hexdigest()


def _validate_percentiles(percentiles: Sequence[float]) -> Tuple[float, ...]:
    if isinstance(percentiles, (str, bytes, bytearray)) or not isinstance(percentiles, Sequence):
        raise MetricsError(
            E_BAD_OPTION,
            "percentiles must be a sequence of numbers inside (0, 100]",
            {"got": type(percentiles).__name__},
        )
    if len(percentiles) == 0:
        raise MetricsError(E_BAD_OPTION, "percentiles must not be empty")
    validated: List[float] = []
    for raw in percentiles:
        if isinstance(raw, bool) or not isinstance(raw, (int, float)):
            raise MetricsError(E_BAD_OPTION, "percentile must be numeric", {"percentile": raw})
        value = float(raw)
        if not math.isfinite(value) or not (0.0 < value <= 100.0):
            raise MetricsError(
                E_BAD_OPTION,
                "percentile must be inside (0, 100]",
                {"percentile": raw},
            )
        validated.append(value)
    return tuple(validated)


def _validate_top_n(top_n: int) -> int:
    if isinstance(top_n, bool) or not isinstance(top_n, int):
        raise MetricsError(E_BAD_OPTION, "top_n must be an integer", {"top_n": top_n})
    if not (1 <= top_n <= MAX_TOP_N):
        raise MetricsError(
            E_BAD_OPTION,
            f"top_n must be inside [1, {MAX_TOP_N}]",
            {"top_n": top_n},
        )
    return int(top_n)


def percentile(values: Sequence[float], p: float) -> float:
    """Linear-interpolated percentile (same definition as numpy's default)."""

    (point,) = _validate_percentiles((p,))
    data = [float(value) for value in values]
    if not data:
        return 0.0
    data.sort()
    if len(data) == 1:
        return data[0]
    rank = (point / 100.0) * (len(data) - 1)
    low = int(math.floor(rank))
    high = int(math.ceil(rank))
    if low == high or low >= len(data) - 1:
        return data[min(low, len(data) - 1)]
    weight = rank - low
    return data[low] + (data[high] - data[low]) * weight


# ---------------------------------------------------------------------------
# domain objects
# ---------------------------------------------------------------------------
@dataclass(frozen=True, order=True)
class OutboxEvent:
    """A single outbox_event record emitted by the T-S3 pipeline."""

    card_id: str
    worker: str
    ts: float
    kind: str

    @property
    def key(self) -> Tuple[str, str, float, str]:
        """Idempotency key: identical outbox records collapse onto it."""

        return (self.card_id, self.worker, self.ts, self.kind)

    def to_dict(self) -> Dict[str, Any]:
        return {
            "card_id": self.card_id,
            "worker": self.worker,
            "ts": self.ts,
            "kind": self.kind,
        }

    @classmethod
    def from_raw(cls, raw: Mapping[str, Any], index: int = 0) -> "OutboxEvent":
        if not isinstance(raw, Mapping):
            raise MetricsError(
                E_EVENT_NOT_OBJECT,
                "event must be an object",
                {"index": index, "got": type(raw).__name__},
            )
        for field_name in REQUIRED_FIELDS:
            if field_name not in raw:
                raise MetricsError(
                    E_EVENT_MISSING_FIELD,
                    f"event is missing required field {field_name!r}",
                    {"index": index, "field": field_name},
                )

        card_id = raw["card_id"]
        worker = raw["worker"]
        kind = raw["kind"]
        ts = raw["ts"]

        for field_name, value in (("card_id", card_id), ("worker", worker), ("kind", kind)):
            if not isinstance(value, str):
                raise MetricsError(
                    E_EVENT_BAD_TYPE,
                    f"field {field_name!r} must be a string",
                    {"index": index, "field": field_name, "got": type(value).__name__},
                )
            if not value.strip():
                raise MetricsError(
                    E_EVENT_BAD_VALUE,
                    f"field {field_name!r} must not be blank",
                    {"index": index, "field": field_name},
                )

        if isinstance(ts, bool) or not isinstance(ts, (int, float)):
            raise MetricsError(
                E_EVENT_BAD_TYPE,
                "field 'ts' must be a number (epoch seconds)",
                {"index": index, "field": "ts", "got": type(ts).__name__},
            )
        ts_value = float(ts)
        if not math.isfinite(ts_value):
            raise MetricsError(
                E_EVENT_BAD_VALUE,
                "field 'ts' must be finite",
                {"index": index, "field": "ts", "ts": ts},
            )
        if ts_value <= 0.0:
            raise MetricsError(
                E_EVENT_BAD_VALUE,
                "field 'ts' must be a positive epoch timestamp",
                {"index": index, "field": "ts", "ts": ts_value},
            )

        return cls(
            card_id=card_id.strip(),
            worker=worker.strip(),
            ts=ts_value,
            kind=kind.strip().lower(),
        )


@dataclass(frozen=True)
class MetricsSnapshot:
    """Aggregated, replay-safe view over one batch of outbox events."""

    total_events: int
    unique_events: int
    duplicate_events: int
    card_count: int
    worker_count: int
    kind_counts: Dict[str, int]
    worker_counts: Dict[str, int]
    window_start: float
    window_end: float
    throughput_per_sec: float
    success_events: int
    error_events: int
    latency: Dict[str, float]
    top_workers: Tuple[Tuple[str, int], ...]
    fingerprint: str

    @property
    def span_seconds(self) -> float:
        return max(0.0, self.window_end - self.window_start)

    @property
    def error_rate(self) -> float:
        if self.unique_events <= 0:
            return 0.0
        return self.error_events / self.unique_events

    @property
    def success_rate(self) -> float:
        if self.unique_events <= 0:
            return 0.0
        return self.success_events / self.unique_events

    @property
    def duplicate_ratio(self) -> float:
        if self.total_events <= 0:
            return 0.0
        return self.duplicate_events / self.total_events

    def to_dict(self) -> Dict[str, Any]:
        return {
            "events": self.total_events,
            "unique_events": self.unique_events,
            "duplicate_events": self.duplicate_events,
            "duplicate_ratio": round(self.duplicate_ratio, 6),
            "cards": self.card_count,
            "workers": self.worker_count,
            "kinds": dict(self.kind_counts),
            "worker_counts": dict(self.worker_counts),
            "window": {
                "start": self.window_start,
                "end": self.window_end,
                "span_seconds": round(self.span_seconds, 6),
            },
            "throughput_per_sec": self.throughput_per_sec,
            "success_events": self.success_events,
            "error_events": self.error_events,
            "success_rate": round(self.success_rate, 6),
            "error_rate": round(self.error_rate, 6),
            "latency": {name: round(value, 6) for name, value in self.latency.items()},
            "top_workers": [{"worker": worker, "events": count} for worker, count in self.top_workers],
            "fingerprint": self.fingerprint,
        }


# ---------------------------------------------------------------------------
# service layer
# ---------------------------------------------------------------------------
def parse_events(raw_events: Iterable[Mapping[str, Any]]) -> List[OutboxEvent]:
    """Validate a raw event stream and normalise it into ``OutboxEvent`` objects."""

    if isinstance(raw_events, (str, bytes, bytearray)):
        raise MetricsError(
            E_EVENT_BAD_STREAM,
            "event stream must be an iterable of objects, not text",
            {"got": type(raw_events).__name__},
        )
    if isinstance(raw_events, Mapping):
        raise MetricsError(
            E_EVENT_BAD_STREAM,
            "event stream must be an iterable of objects, not a single object",
            {"got": type(raw_events).__name__},
        )
    if not hasattr(raw_events, "__iter__"):
        raise MetricsError(
            E_EVENT_BAD_STREAM,
            "event stream is not iterable",
            {"got": type(raw_events).__name__},
        )

    events: List[OutboxEvent] = []
    for index, raw in enumerate(raw_events):
        events.append(OutboxEvent.from_raw(raw, index))
    if not events:
        raise MetricsError(E_EMPTY_INPUT, "event stream is empty")
    return events


def aggregate(
    events: Iterable[OutboxEvent],
    *,
    percentiles: Sequence[float] = DEFAULT_PERCENTILES,
    top_n: int = DEFAULT_TOP_N,
) -> MetricsSnapshot:
    """Aggregate validated events into an idempotent snapshot."""

    pcts = _validate_percentiles(percentiles)
    top = _validate_top_n(top_n)

    total = 0
    unique: Dict[Tuple[str, str, float, str], OutboxEvent] = {}
    kind_counts: Dict[str, int] = {}
    worker_counts: Dict[str, int] = {}
    card_span: Dict[str, List[float]] = {}

    for event in events:
        if not isinstance(event, OutboxEvent):
            raise MetricsError(
                E_EVENT_BAD_TYPE,
                "aggregate() expects OutboxEvent instances",
                {"got": type(event).__name__},
            )
        total += 1
        key = event.key
        if key in unique:
            continue
        unique[key] = event
        kind_counts[event.kind] = kind_counts.get(event.kind, 0) + 1
        worker_counts[event.worker] = worker_counts.get(event.worker, 0) + 1
        span = card_span.get(event.card_id)
        if span is None:
            card_span[event.card_id] = [event.ts, event.ts]
        else:
            if event.ts < span[0]:
                span[0] = event.ts
            if event.ts > span[1]:
                span[1] = event.ts

    if total == 0:
        raise MetricsError(E_EMPTY_INPUT, "cannot aggregate an empty event stream")

    unique_count = len(unique)
    window_start = min(event.ts for event in unique.values())
    window_end = max(event.ts for event in unique.values())
    span_seconds = max(0.0, window_end - window_start)
    throughput = round(unique_count / max(span_seconds, 1.0), 6)

    spans = [high - low for low, high in card_span.values()]
    latency: Dict[str, float] = {}
    for point in pcts:
        latency[f"p{point:g}"] = round(percentile(spans, point), 6)
    latency["mean"] = round(sum(spans) / len(spans), 6) if spans else 0.0
    latency["max"] = round(max(spans), 6) if spans else 0.0

    success_events = sum(count for kind, count in kind_counts.items() if kind in SUCCESS_KINDS)
    error_events = sum(count for kind, count in kind_counts.items() if kind in ERROR_KINDS)
    top_workers = tuple(
        sorted(worker_counts.items(), key=lambda item: (-item[1], item[0]))[:top]
    )

    fingerprint = _fingerprint(
        {
            "events": total,
            "unique_events": unique_count,
            "cards": len(card_span),
            "workers": len(worker_counts),
            "kinds": {kind: kind_counts[kind] for kind in sorted(kind_counts)},
            "worker_counts": {worker: worker_counts[worker] for worker in sorted(worker_counts)},
            "window": [round(window_start, 6), round(window_end, 6)],
            "throughput_per_sec": throughput,
            "success_events": success_events,
            "error_events": error_events,
            "latency": {name: latency[name] for name in sorted(latency)},
        }
    )

    return MetricsSnapshot(
        total_events=total,
        unique_events=unique_count,
        duplicate_events=total - unique_count,
        card_count=len(card_span),
        worker_count=len(worker_counts),
        kind_counts=dict(kind_counts),
        worker_counts=dict(worker_counts),
        window_start=window_start,
        window_end=window_end,
        throughput_per_sec=throughput,
        success_events=success_events,
        error_events=error_events,
        latency=latency,
        top_workers=top_workers,
        fingerprint=fingerprint,
    )


def collect(
    raw_events: Iterable[Mapping[str, Any]],
    *,
    percentiles: Sequence[float] = DEFAULT_PERCENTILES,
    top_n: int = DEFAULT_TOP_N,
) -> MetricsSnapshot:
    """Validate raw outbox records and aggregate them in a single call."""

    parsed = parse_events(raw_events)
    return aggregate(parsed, percentiles=percentiles, top_n=top_n)
