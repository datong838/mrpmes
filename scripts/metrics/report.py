"""T-S8-metrics - report builder / CLI for TNET outbox metrics.

Reads outbox events (JSON array or JSON lines), builds a deterministic report
on top of :mod:`scripts.metrics.metrics` and renders it as text or JSON.

Rendering never reads the wall clock, so re-submitting the same payload yields
byte-identical output and an identical ``report_id`` (idempotent reporting).
"""

from __future__ import annotations

import argparse
import hashlib
import json
import math
import sys
from collections.abc import Mapping, Sequence
from dataclasses import dataclass
from typing import Any, Dict, List, Optional, Tuple

if __package__ in (None, ""):
    from metrics import (  # type: ignore[no-redef]
        E_BAD_OPTION,
        MAX_TOP_N,
        MetricsError,
        MetricsSnapshot,
        OutboxEvent,
        aggregate,
        parse_events,
    )
else:  # pragma: no cover - package import path
    from .metrics import (  # type: ignore[no-redef]
        E_BAD_OPTION,
        MAX_TOP_N,
        MetricsError,
        MetricsSnapshot,
        OutboxEvent,
        aggregate,
        parse_events,
    )

__all__ = [
    "SCHEMA_VERSION",
    "ReportError",
    "Thresholds",
    "build_report",
    "evaluate_health",
    "load_events_text",
    "main",
    "read_source",
    "render",
    "render_json",
    "render_text",
]

SCHEMA_VERSION = "s8.metrics.report/v1"

E_INPUT_EMPTY = "E_INPUT_EMPTY"
E_INPUT_BAD_JSON = "E_INPUT_BAD_JSON"
E_INPUT_UNREADABLE = "E_INPUT_UNREADABLE"
E_BAD_FORMAT = "E_BAD_FORMAT"
E_BAD_THRESHOLD = "E_BAD_THRESHOLD"
E_BAD_SNAPSHOT = "E_BAD_SNAPSHOT"

FINDING_ERROR_RATE = "W_ERROR_RATE"
FINDING_LATENCY_P95 = "W_LATENCY_P95"
FINDING_THROUGHPUT = "W_THROUGHPUT"
FINDING_DUPLICATES = "W_DUPLICATES"


class ReportError(MetricsError):
    """Raised when a report cannot be produced from the supplied input."""


def _canonical_json(payload: Any) -> str:
    return json.dumps(
        payload,
        sort_keys=True,
        separators=(",", ":"),
        ensure_ascii=True,
        default=str,
    )


def _digest(payload: Any) -> str:
    return hashlib.sha256(_canonical_json(payload).encode("utf-8")).hexdigest()


def _finite_number(name: str, value: Any, *, minimum: float, maximum: Optional[float] = None) -> float:
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        raise ReportError(
            E_BAD_THRESHOLD,
            f"{name} must be numeric",
            {"option": name, "value": value},
        )
    number = float(value)
    if not math.isfinite(number):
        raise ReportError(
            E_BAD_THRESHOLD,
            f"{name} must be finite",
            {"option": name, "value": value},
        )
    if number < minimum or (maximum is not None and number > maximum):
        bound = f"[{minimum}, {maximum}]" if maximum is not None else f">= {minimum}"
        raise ReportError(
            E_BAD_THRESHOLD,
            f"{name} must be {bound}",
            {"option": name, "value": value},
        )
    return number


@dataclass(frozen=True)
class Thresholds:
    """Health thresholds applied while building a report."""

    max_error_rate: float = 0.05
    max_latency_p95: float = 300.0
    min_throughput_per_sec: float = 0.0
    max_duplicate_ratio: float = 0.25

    def validated(self) -> "Thresholds":
        _finite_number("max_error_rate", self.max_error_rate, minimum=0.0, maximum=1.0)
        _finite_number("max_duplicate_ratio", self.max_duplicate_ratio, minimum=0.0, maximum=1.0)
        _finite_number("max_latency_p95", self.max_latency_p95, minimum=0.0)
        _finite_number("min_throughput_per_sec", self.min_throughput_per_sec, minimum=0.0)
        return self


def _validate_top_n(top_n: Optional[int]) -> Optional[int]:
    if top_n is None:
        return None
    if isinstance(top_n, bool) or not isinstance(top_n, int):
        raise ReportError(E_BAD_OPTION, "top_n must be an integer", {"top_n": top_n})
    if not (1 <= top_n <= MAX_TOP_N):
        raise ReportError(
            E_BAD_OPTION,
            f"top_n must be inside [1, {MAX_TOP_N}]",
            {"top_n": top_n},
        )
    return int(top_n)


# ---------------------------------------------------------------------------
# service layer
# ---------------------------------------------------------------------------
def evaluate_health(
    snapshot: MetricsSnapshot,
    thresholds: Optional[Thresholds] = None,
) -> List[Dict[str, Any]]:
    """Return the list of threshold violations for a snapshot."""

    if not isinstance(snapshot, MetricsSnapshot):
        raise ReportError(
            E_BAD_SNAPSHOT,
            "evaluate_health() expects a MetricsSnapshot",
            {"got": type(snapshot).__name__},
        )
    limits = (thresholds or Thresholds()).validated()
    findings: List[Dict[str, Any]] = []

    if snapshot.error_rate > limits.max_error_rate:
        findings.append(
            {
                "code": FINDING_ERROR_RATE,
                "severity": "warning",
                "message": (
                    f"error rate {snapshot.error_rate:.4f} exceeds limit "
                    f"{limits.max_error_rate:.4f}"
                ),
                "value": round(snapshot.error_rate, 6),
                "threshold": limits.max_error_rate,
            }
        )

    p95 = float(snapshot.latency.get("p95", 0.0))
    if p95 > limits.max_latency_p95:
        findings.append(
            {
                "code": FINDING_LATENCY_P95,
                "severity": "warning",
                "message": f"p95 card span {p95:.3f}s exceeds limit {limits.max_latency_p95:.3f}s",
                "value": round(p95, 6),
                "threshold": limits.max_latency_p95,
            }
        )

    if limits.min_throughput_per_sec > 0.0 and snapshot.throughput_per_sec < limits.min_throughput_per_sec:
        findings.append(
            {
                "code": FINDING_THROUGHPUT,
                "severity": "warning",
                "message": (
                    f"throughput {snapshot.throughput_per_sec:.6f} ev/s is below limit "
                    f"{limits.min_throughput_per_sec:.6f} ev/s"
                ),
                "value": snapshot.throughput_per_sec,
                "threshold": limits.min_throughput_per_sec,
            }
        )

    if snapshot.duplicate_ratio > limits.max_duplicate_ratio:
        findings.append(
            {
                "code": FINDING_DUPLICATES,
                "severity": "warning",
                "message": (
                    f"duplicate ratio {snapshot.duplicate_ratio:.4f} exceeds limit "
                    f"{limits.max_duplicate_ratio:.4f}"
                ),
                "value": round(snapshot.duplicate_ratio, 6),
                "threshold": limits.max_duplicate_ratio,
            }
        )

    return findings


def build_report(
    snapshot: MetricsSnapshot,
    *,
    title: str = "TNET outbox metrics",
    thresholds: Optional[Thresholds] = None,
    top_n: Optional[int] = None,
) -> Dict[str, Any]:
    """Build a deterministic report dictionary from a metrics snapshot."""

    if not isinstance(snapshot, MetricsSnapshot):
        raise ReportError(
            E_BAD_SNAPSHOT,
            "build_report() expects a MetricsSnapshot",
            {"got": type(snapshot).__name__},
        )
    limits = (thresholds or Thresholds()).validated()
    limit = _validate_top_n(top_n)
    if limit is None:
        limit = len(snapshot.top_workers)

    findings = evaluate_health(snapshot, limits)
    workers: List[Dict[str, Any]] = [
        {"worker": worker, "events": count} for worker, count in snapshot.top_workers[:limit]
    ]

    summary: Dict[str, Any] = {
        "events": snapshot.total_events,
        "unique_events": snapshot.unique_events,
        "duplicate_events": snapshot.duplicate_events,
        "duplicate_ratio": round(snapshot.duplicate_ratio, 6),
        "cards": snapshot.card_count,
        "workers": snapshot.worker_count,
        "window": {
            "start": snapshot.window_start,
            "end": snapshot.window_end,
            "span_seconds": round(snapshot.span_seconds, 6),
        },
        "throughput_per_sec": snapshot.throughput_per_sec,
        "success_events": snapshot.success_events,
        "error_events": snapshot.error_events,
        "success_rate": round(snapshot.success_rate, 6),
        "error_rate": round(snapshot.error_rate, 6),
    }

    cleaned_title = (title or "").strip() or "TNET outbox metrics"
    body: Dict[str, Any] = {
        "schema": SCHEMA_VERSION,
        "title": cleaned_title,
        "summary": summary,
        "kinds": {
            kind: snapshot.kind_counts[kind]
            for kind in sorted(snapshot.kind_counts, key=lambda name: (-snapshot.kind_counts[name], name))
        },
        "workers": workers,
        "latency": {name: round(value, 6) for name, value in sorted(snapshot.latency.items())},
        "health": {
            "status": "warn" if findings else "ok",
            "findings": findings,
            "thresholds": {
                "max_error_rate": limits.max_error_rate,
                "max_latency_p95": limits.max_latency_p95,
                "min_throughput_per_sec": limits.min_throughput_per_sec,
                "max_duplicate_ratio": limits.max_duplicate_ratio,
            },
        },
        "source_fingerprint": snapshot.fingerprint,
    }
    body["report_id"] = _digest(body)
    return body


# ---------------------------------------------------------------------------
# rendering
# ---------------------------------------------------------------------------
def render_text(report: Mapping[str, Any]) -> str:
    summary = report["summary"]
    window = summary["window"]
    health = report["health"]
    lines: List[str] = []

    lines.append(f"{report['title']} ({report['schema']})")
    lines.append(f"report_id: {report['report_id']}")
    lines.append(f"source_fingerprint: {report['source_fingerprint']}")
    lines.append(
        "events={events} unique={unique} duplicates={duplicates} cards={cards} workers={workers}".format(
            events=summary["events"],
            unique=summary["unique_events"],
            duplicates=summary["duplicate_events"],
            cards=summary["cards"],
            workers=summary["workers"],
        )
    )
    lines.append(
        "window={start:.3f}..{end:.3f} ({span:.3f}s) throughput={tp:.6f} ev/s error_rate={er:.4f} success_rate={sr:.4f}".format(
            start=window["start"],
            end=window["end"],
            span=window["span_seconds"],
            tp=summary["throughput_per_sec"],
            er=summary["error_rate"],
            sr=summary["success_rate"],
        )
    )
    lines.append(f"health: {health['status']} ({len(health['findings'])} finding(s))")

    lines.append("kinds:")
    kinds = report["kinds"]
    if kinds:
        for kind, count in kinds.items():
            lines.append(f"  {kind:<16} {count:>8}")
    else:
        lines.append("  (none)")

    lines.append("latency (per-card span, seconds):")
    latency = report["latency"]
    if latency:
        for name, value in latency.items():
            lines.append(f"  {name:<16} {value:>10.3f}")
    else:
        lines.append("  (none)")

    lines.append("top workers:")
    if report["workers"]:
        for index, item in enumerate(report["workers"], start=1):
            lines.append(f"  {index}. {item['worker']:<16} {item['events']:>8}")
    else:
        lines.append("  (none)")

    if health["findings"]:
        lines.append("findings:")
        for finding in health["findings"]:
            lines.append(f"  - [{finding['code']}] {finding['message']}")

    return "\n".join(lines)


def render_json(report: Mapping[str, Any]) -> str:
    return json.dumps(report, sort_keys=True, indent=2, ensure_ascii=True)


def render(report: Mapping[str, Any], fmt: str = "text") -> str:
    normalized = (fmt or "").strip().lower()
    if normalized == "text":
        return render_text(report)
    if normalized == "json":
        return render_json(report)
    raise ReportError(
        E_BAD_FORMAT,
        "format must be one of 'text' or 'json'",
        {"format": fmt},
    )


# ---------------------------------------------------------------------------
# input handling / CLI (handler layer)
# ---------------------------------------------------------------------------
def load_events_text(text: str) -> List[OutboxEvent]:
    """Parse a JSON array or JSON-lines payload into validated events."""

    if not isinstance(text, str):
        raise ReportError(
            E_INPUT_BAD_JSON,
            "payload must be text",
            {"got": type(text).__name__},
        )
    stripped = text.strip()
    if not stripped:
        raise ReportError(E_INPUT_EMPTY, "input payload is empty")

    if stripped.startswith("["):
        try:
            payload = json.loads(stripped)
        except json.JSONDecodeError as exc:
            raise ReportError(
                E_INPUT_BAD_JSON,
                f"payload is not valid JSON: {exc.msg}",
                {"line": exc.lineno, "column": exc.colno},
            ) from exc
        if not isinstance(payload, list):
            raise ReportError(
                E_INPUT_BAD_JSON,
                "payload must be a JSON array of outbox events",
                {"got": type(payload).__name__},
            )
        return parse_events(payload)

    records: List[Any] = []
    for lineno, line in enumerate(stripped.splitlines(), start=1):
        candidate = line.strip()
        if not candidate:
            continue
        try:
            records.append(json.loads(candidate))
        except json.JSONDecodeError as exc:
            raise ReportError(
                E_INPUT_BAD_JSON,
                f"line {lineno} is not valid JSON: {exc.msg}",
                {"line": lineno},
            ) from exc
    if not records:
        raise ReportError(E_INPUT_EMPTY, "no event records found in payload")
    return parse_events(records)


def read_source(path: Optional[str]) -> str:
    """Read the payload from a file path, or stdin when path is ``-``/None."""

    if path is None or path == "-":
        return sys.stdin.read()
    try:
        with open(path, "r", encoding="utf-8") as handle:
            return handle.read()
    except OSError as exc:
        raise ReportError(
            E_INPUT_UNREADABLE,
            f"cannot read input {path!r}: {exc.strerror or exc}",
            {"path": path},
        ) from exc


def _build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="s8-metrics-report",
        description="Build a TNET outbox metrics report from outbox_event records.",
    )
    parser.add_argument(
        "input",
        nargs="?",
        default="-",
        help="path to a JSON array / JSONL file with outbox events, '-' for stdin",
    )
    parser.add_argument("--format", default="text", choices=("text", "json"))
    parser.add_argument("--title", default="TNET outbox metrics")
    parser.add_argument("--top", type=int, default=5)
    parser.add_argument("--error-rate-limit", type=float, default=0.05)
    parser.add_argument("--latency-p95-limit", type=float, default=300.0)
    parser.add_argument("--min-throughput", type=float, default=0.0)
    parser.add_argument("--duplicate-ratio-limit", type=float, default=0.25)
    parser.add_argument("--fail-on-warning", action="store_true")
    return parser


def main(argv: Optional[Sequence[str]] = None) -> int:
    parser = _build_parser()
    args = parser.parse_args(list(argv) if argv is not None else None)

    try:
        text = read_source(args.input)
        events = load_events_text(text)
        thresholds = Thresholds(
            max_error_rate=args.error_rate_limit,
            max_latency_p95=args.latency_p95_limit,
            min_throughput_per_sec=args.min_throughput,
            max_duplicate_ratio=args.duplicate_ratio_limit,
        ).validated()
        snapshot = aggregate(events, top_n=args.top)
        report = build_report(
            snapshot,
            title=args.title,
            thresholds=thresholds,
            top_n=args.top,
        )
        sys.stdout.write(render(report, args.format) + "\n")
    except MetricsError as exc:
        sys.stderr.write(json.dumps(exc.to_dict(), sort_keys=True) + "\n")
        return 2

    if report["health"]["status"] != "ok" and args.fail_on_warning:
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
