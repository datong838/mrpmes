#!/usr/bin/env python3
"""S5.gate - command line client for the local gate daemon.

Subcommands
    health    GET  /health          daemon liveness and counters
    hooks     GET  /hooks           currently loaded hook table
    state     GET  /state/recent    recently recorded decisions
    evaluate  POST /gate/evaluate   ask the gate for a decision

Exit codes
    0  allow (or plain success for read-only subcommands)
    2  transport, protocol or argument error
    3  decision was "deny"
    4  decision was "ask"

Usage
    python3 scripts/gate/gate_client.py --base-url http://127.0.0.1:8791 health
    python3 scripts/gate/gate_client.py evaluate --action test.run --request-id r-1
    python3 scripts/gate/gate_client.py state --limit 5
"""
from __future__ import annotations

import argparse
import json
import os
import re
import sys
import urllib.error
import urllib.parse
import urllib.request
import uuid
from typing import Any, Dict, List, Optional, Tuple

DEFAULT_BASE_URL = os.environ.get("GATE_BASE_URL", "http://127.0.0.1:8791")
DEFAULT_TIMEOUT = float(os.environ.get("GATE_TIMEOUT", "5"))
MAX_LIMIT = 200

EXIT_ALLOW = 0
EXIT_ERROR = 2
EXIT_DENY = 3
EXIT_ASK = 4

REQUEST_ID_RE = re.compile(r"^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$")
ACTION_RE = re.compile(r"^[A-Za-z0-9][A-Za-z0-9._:/@-]{0,127}$")


class GateClientError(Exception):
    """Typed client side error with a stable machine readable code."""

    def __init__(self, code: str, message: str, status: int = 0) -> None:
        super().__init__(message)
        self.code = code
        self.message = message
        self.status = status

    def to_payload(self) -> Dict[str, Any]:
        return {
            "ok": False,
            "error": {
                "code": self.code,
                "message": self.message,
                "status": self.status,
            },
        }


def _decode(raw: bytes) -> Any:
    if not raw:
        return {}
    try:
        return json.loads(raw.decode("utf-8"))
    except (UnicodeDecodeError, ValueError):
        return {}


def _build_url(base_url: str, path: str, query: Optional[Dict[str, Any]] = None) -> str:
    url = f"{base_url.rstrip('/')}{path}"
    if query:
        url = f"{url}?{urllib.parse.urlencode(query)}"
    return url


def request_json(
    base_url: str,
    method: str,
    path: str,
    body: Optional[Dict[str, Any]] = None,
    query: Optional[Dict[str, Any]] = None,
    timeout: float = DEFAULT_TIMEOUT,
) -> Dict[str, Any]:
    data: Optional[bytes] = None
    headers = {"Accept": "application/json"}
    if body is not None:
        data = json.dumps(body, ensure_ascii=False).encode("utf-8")
        headers["Content-Type"] = "application/json; charset=utf-8"

    request = urllib.request.Request(
        _build_url(base_url, path, query),
        data=data,
        headers=headers,
        method=method,
    )
    try:
        with urllib.request.urlopen(request, timeout=timeout) as response:
            raw = response.read()
    except urllib.error.HTTPError as exc:
        payload = _decode(exc.read())
        error = payload.get("error") if isinstance(payload, dict) else None
        code = str(error.get("code", "E_HTTP_ERROR")) if isinstance(error, dict) else "E_HTTP_ERROR"
        message = (
            str(error.get("message", f"HTTP {exc.code}"))
            if isinstance(error, dict)
            else f"HTTP {exc.code}"
        )
        raise GateClientError(code, message, status=exc.code)
    except urllib.error.URLError as exc:
        raise GateClientError(
            "E_UNREACHABLE", f"cannot reach gate daemon: {exc.reason}"
        )
    except OSError as exc:
        raise GateClientError("E_UNREACHABLE", f"cannot reach gate daemon: {exc}")

    payload = _decode(raw)
    if not isinstance(payload, dict):
        raise GateClientError("E_BAD_RESPONSE", "daemon returned a non object payload")
    if not payload.get("ok", False):
        error = payload.get("error") or {}
        code = str(error.get("code", "E_UNKNOWN")) if isinstance(error, dict) else "E_UNKNOWN"
        message = str(error.get("message", "gate error")) if isinstance(error, dict) else "gate error"
        raise GateClientError(code, message)
    return payload


def _data(payload: Dict[str, Any]) -> Dict[str, Any]:
    data = payload.get("data")
    if isinstance(data, dict):
        return data
    return {"value": data}


def _parse_meta(raw: Optional[str]) -> Dict[str, Any]:
    if raw is None or raw == "":
        return {}
    try:
        value = json.loads(raw)
    except ValueError as exc:
        raise GateClientError("E_INVALID_FIELD", f"--meta must be valid JSON: {exc}")
    if not isinstance(value, dict):
        raise GateClientError("E_INVALID_FIELD", "--meta must be a JSON object")
    return value


def cmd_health(args: argparse.Namespace) -> Tuple[int, Dict[str, Any]]:
    payload = request_json(args.base_url, "GET", "/health", timeout=args.timeout)
    return EXIT_ALLOW, _data(payload)


def cmd_hooks(args: argparse.Namespace) -> Tuple[int, Dict[str, Any]]:
    payload = request_json(args.base_url, "GET", "/hooks", timeout=args.timeout)
    return EXIT_ALLOW, _data(payload)


def cmd_state(args: argparse.Namespace) -> Tuple[int, Dict[str, Any]]:
    limit = int(args.limit)
    if limit < 1 or limit > MAX_LIMIT:
        raise GateClientError(
            "E_INVALID_FIELD", f"--limit must be within 1..{MAX_LIMIT}"
        )
    payload = request_json(
        args.base_url,
        "GET",
        "/state/recent",
        query={"limit": limit},
        timeout=args.timeout,
    )
    return EXIT_ALLOW, _data(payload)


def cmd_evaluate(args: argparse.Namespace) -> Tuple[int, Dict[str, Any]]:
    request_id = args.request_id or uuid.uuid4().hex
    if not REQUEST_ID_RE.match(request_id):
        raise GateClientError(
            "E_INVALID_FIELD",
            "request_id must match ^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$",
        )

    action = args.action
    if not ACTION_RE.match(action):
        raise GateClientError(
            "E_INVALID_FIELD",
            "action must match ^[A-Za-z0-9][A-Za-z0-9._:/@-]{0,127}$",
        )

    actor = args.actor
    if not actor or len(actor) > 128:
        raise GateClientError(
            "E_INVALID_FIELD", "actor must be a non empty string of at most 128 chars"
        )

    body: Dict[str, Any] = {
        "request_id": request_id,
        "action": action,
        "actor": actor,
        "paths": list(args.paths or []),
        "meta": _parse_meta(args.meta),
    }
    payload = request_json(
        args.base_url,
        "POST",
        "/gate/evaluate",
        body=body,
        timeout=args.timeout,
    )
    data = _data(payload)
    decision = str(data.get("decision"))
    exit_code = {
        "allow": EXIT_ALLOW,
        "deny": EXIT_DENY,
        "ask": EXIT_ASK,
    }.get(decision, EXIT_ERROR)
    return exit_code, data


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="gate_client", description="S5.gate decision client"
    )
    parser.add_argument("--base-url", default=DEFAULT_BASE_URL)
    parser.add_argument("--timeout", type=float, default=DEFAULT_TIMEOUT)
    parser.add_argument("--compact", action="store_true", help="single line JSON")

    sub = parser.add_subparsers(dest="command", required=True)
    sub.add_parser("health", help="daemon liveness and counters")
    sub.add_parser("hooks", help="currently loaded hook table")

    state = sub.add_parser("state", help="recently recorded decisions")
    state.add_argument("--limit", type=int, default=20)

    evaluate = sub.add_parser("evaluate", help="ask the gate for a decision")
    evaluate.add_argument("--action", required=True)
    evaluate.add_argument("--request-id", default=None)
    evaluate.add_argument("--actor", default="cli")
    evaluate.add_argument(
        "--path", dest="paths", action="append", default=None, help="repeatable"
    )
    evaluate.add_argument("--meta", default=None, help="JSON object string")
    return parser


def main(argv: Optional[List[str]] = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)

    handlers = {
        "health": cmd_health,
        "hooks": cmd_hooks,
        "state": cmd_state,
        "evaluate": cmd_evaluate,
    }
    handler = handlers.get(str(args.command))
    if handler is None:
        print(
            json.dumps(
                {
                    "ok": False,
                    "error": {
                        "code": "E_UNKNOWN_COMMAND",
                        "message": f"unknown command: {args.command}",
                        "status": EXIT_ERROR,
                    },
                },
                ensure_ascii=False,
            ),
            file=sys.stderr,
        )
        return EXIT_ERROR

    try:
        exit_code, data = handler(args)
    except GateClientError as exc:
        print(json.dumps(exc.to_payload(), ensure_ascii=False), file=sys.stderr)
        return EXIT_ERROR

    print(
        json.dumps(
            {"ok": True, "data": data},
            ensure_ascii=False,
            indent=None if args.compact else 2,
        )
    )
    return exit_code


if __name__ == "__main__":
    raise SystemExit(main())
