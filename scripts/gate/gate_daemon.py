#!/usr/bin/env python3
"""S5.gate - local decision gate daemon (module TNET, domain infra).

The daemon evaluates a requested action against the declarative hooks stored in
``scripts/gate/hooks.json`` and answers with one of ``allow`` / ``deny`` / ``ask``.

Every decision is keyed by a caller supplied ``request_id`` so retries are
idempotent: replaying the same ``request_id`` returns the original decision
(``"replayed": true``) instead of re-evaluating the hook table. Reusing a
``request_id`` for a different action is rejected with ``E_IDEMPOTENCY_CONFLICT``.

State is confined to ``.sim/gate/`` (``state.json`` + ``audit.log``); the daemon
never writes anywhere else.

Layers in this file
    handler  -> GateRequestHandler  (HTTP transport + input validation)
    service  -> GateService         (hook evaluation + idempotency)
    repo     -> GateStore           (state.json / audit.log persistence)

Usage
    python3 scripts/gate/gate_daemon.py --port 8791
    python3 scripts/gate/gate_daemon.py --print-config
"""
from __future__ import annotations

import argparse
import fnmatch
import json
import os
import re
import threading
import time
from dataclasses import dataclass
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple, Type
from urllib.parse import parse_qs

PROTOCOL_VERSION = 1
DEFAULT_HOST = "127.0.0.1"
DEFAULT_PORT = 8791
MAX_BODY_BYTES = 64 * 1024
MAX_RECORDS = 2000
DEFAULT_LIMIT = 20
MAX_LIMIT = 200
VALID_DECISIONS: Tuple[str, ...] = ("allow", "deny", "ask")

REPO_ROOT = Path(__file__).resolve().parents[2]
DEFAULT_HOOKS_PATH = Path(__file__).resolve().with_name("hooks.json")
DEFAULT_STATE_DIR = REPO_ROOT / ".sim" / "gate"

REQUEST_ID_RE = re.compile(r"^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$")
ACTION_RE = re.compile(r"^[A-Za-z0-9][A-Za-z0-9._:/@-]{0,127}$")


class GateError(Exception):
    """Typed error carrying a stable machine readable error code."""

    def __init__(
        self,
        code: str,
        message: str,
        status: int = 400,
        details: Optional[Dict[str, Any]] = None,
    ) -> None:
        super().__init__(message)
        self.code = code
        self.message = message
        self.status = status
        self.details = details or {}

    def to_payload(self) -> Dict[str, Any]:
        return {
            "ok": False,
            "error": {
                "code": self.code,
                "message": self.message,
                "details": self.details,
            },
        }


@dataclass(frozen=True)
class Hook:
    """A single declarative policy rule loaded from hooks.json."""

    id: str
    action: str
    decision: str
    priority: int = 100
    reason: str = ""
    actor: Optional[str] = None
    path_prefix: Optional[str] = None

    @classmethod
    def from_raw(cls, raw: Any, index: int) -> "Hook":
        if not isinstance(raw, dict):
            raise GateError(
                "E_HOOKS_INVALID", f"hooks[{index}] must be a JSON object", 500
            )
        hook_id = raw.get("id")
        if not isinstance(hook_id, str) or not hook_id:
            raise GateError(
                "E_HOOKS_INVALID", f"hooks[{index}].id must be a non empty string", 500
            )
        action = raw.get("action")
        if not isinstance(action, str) or not action:
            raise GateError(
                "E_HOOKS_INVALID",
                f"hooks[{index}].action must be a non empty string",
                500,
            )
        decision = raw.get("decision")
        if decision not in VALID_DECISIONS:
            raise GateError(
                "E_HOOKS_INVALID",
                f"hooks[{index}].decision must be one of {list(VALID_DECISIONS)}",
                500,
            )
        priority = raw.get("priority", 100)
        if isinstance(priority, bool) or not isinstance(priority, int):
            raise GateError(
                "E_HOOKS_INVALID", f"hooks[{index}].priority must be an integer", 500
            )
        reason = raw.get("reason", "")
        if not isinstance(reason, str):
            raise GateError(
                "E_HOOKS_INVALID", f"hooks[{index}].reason must be a string", 500
            )
        actor = raw.get("actor")
        if actor is not None and not isinstance(actor, str):
            raise GateError(
                "E_HOOKS_INVALID", f"hooks[{index}].actor must be a string", 500
            )
        path_prefix = raw.get("path_prefix")
        if path_prefix is not None and not isinstance(path_prefix, str):
            raise GateError(
                "E_HOOKS_INVALID", f"hooks[{index}].path_prefix must be a string", 500
            )
        return cls(
            id=hook_id,
            action=action,
            decision=str(decision),
            priority=priority,
            reason=reason,
            actor=actor,
            path_prefix=path_prefix,
        )

    def matches(self, action: str, actor: str, paths: List[str]) -> bool:
        if not fnmatch.fnmatchcase(action, self.action):
            return False
        if self.actor is not None and not fnmatch.fnmatchcase(actor, self.actor):
            return False
        if self.path_prefix is not None:
            if not any(path.startswith(self.path_prefix) for path in paths):
                return False
        return True

    def to_public(self) -> Dict[str, Any]:
        return {
            "id": self.id,
            "action": self.action,
            "decision": self.decision,
            "priority": self.priority,
            "reason": self.reason,
            "actor": self.actor,
            "path_prefix": self.path_prefix,
        }


class GateStore:
    """Repo layer: persists decisions in .sim/gate/state.json and audit.log."""

    def __init__(self, state_dir: Path) -> None:
        self._dir = Path(state_dir)
        self._dir.mkdir(parents=True, exist_ok=True)
        self._state_path = self._dir / "state.json"
        self._audit_path = self._dir / "audit.log"
        self._lock = threading.RLock()
        self._records: Dict[str, Dict[str, Any]] = {}
        self._order: List[str] = []
        self._load()

    @property
    def state_path(self) -> Path:
        return self._state_path

    @property
    def audit_path(self) -> Path:
        return self._audit_path

    def _load(self) -> None:
        if not self._state_path.exists():
            return
        try:
            raw = json.loads(self._state_path.read_text(encoding="utf-8"))
        except (OSError, ValueError):
            return
        records = raw.get("records") if isinstance(raw, dict) else None
        if not isinstance(records, dict):
            return
        with self._lock:
            for key, value in records.items():
                if isinstance(key, str) and isinstance(value, dict):
                    self._records[key] = value
                    self._order.append(key)

    def get(self, request_id: str) -> Optional[Dict[str, Any]]:
        with self._lock:
            record = self._records.get(request_id)
            return dict(record) if record is not None else None

    def put(self, record: Dict[str, Any]) -> None:
        request_id = str(record["request_id"])
        with self._lock:
            if request_id not in self._records:
                self._order.append(request_id)
            self._records[request_id] = record
            while len(self._order) > MAX_RECORDS:
                oldest = self._order.pop(0)
                self._records.pop(oldest, None)
            self._flush()

    def recent(self, limit: int) -> List[Dict[str, Any]]:
        with self._lock:
            keys = self._order[-limit:]
            out = [dict(self._records[key]) for key in keys if key in self._records]
        out.reverse()
        return out

    def count(self) -> int:
        with self._lock:
            return len(self._records)

    def append_audit(self, record: Dict[str, Any]) -> None:
        line = json.dumps({"ts": time.time(), **record}, ensure_ascii=False, sort_keys=True)
        with self._lock:
            with self._audit_path.open("a", encoding="utf-8") as handle:
                handle.write(line + "\n")

    def _flush(self) -> None:
        payload = {
            "version": PROTOCOL_VERSION,
            "updated_at": time.time(),
            "records": {
                key: self._records[key]
                for key in self._order
                if key in self._records
            },
        }
        tmp = self._state_path.with_suffix(".json.tmp")
        tmp.write_text(
            json.dumps(payload, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )
        os.replace(tmp, self._state_path)


def _validate_request(payload: Any) -> Dict[str, Any]:
    """Validate an inbound evaluate request (handler layer input contract)."""
    if not isinstance(payload, dict):
        raise GateError("E_BAD_REQUEST", "request body must be a JSON object", 400)

    request_id = payload.get("request_id")
    if not isinstance(request_id, str) or not request_id:
        raise GateError(
            "E_MISSING_FIELD",
            "request_id is required",
            400,
            {"field": "request_id"},
        )
    if not REQUEST_ID_RE.match(request_id):
        raise GateError(
            "E_INVALID_FIELD",
            "request_id must match ^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$",
            400,
            {"field": "request_id"},
        )

    action = payload.get("action")
    if not isinstance(action, str) or not action:
        raise GateError(
            "E_MISSING_FIELD", "action is required", 400, {"field": "action"}
        )
    if not ACTION_RE.match(action):
        raise GateError(
            "E_INVALID_FIELD",
            "action must match ^[A-Za-z0-9][A-Za-z0-9._:/@-]{0,127}$",
            400,
            {"field": "action"},
        )

    actor = payload.get("actor", "anonymous")
    if actor is None:
        actor = "anonymous"
    if not isinstance(actor, str) or not actor or len(actor) > 128:
        raise GateError(
            "E_INVALID_FIELD",
            "actor must be a non empty string of at most 128 chars",
            400,
            {"field": "actor"},
        )

    paths = payload.get("paths", [])
    if paths is None:
        paths = []
    if not isinstance(paths, list) or not all(isinstance(item, str) for item in paths):
        raise GateError(
            "E_INVALID_FIELD",
            "paths must be an array of strings",
            400,
            {"field": "paths"},
        )

    meta = payload.get("meta", {})
    if meta is None:
        meta = {}
    if not isinstance(meta, dict):
        raise GateError(
            "E_INVALID_FIELD", "meta must be a JSON object", 400, {"field": "meta"}
        )

    return {
        "request_id": request_id,
        "action": action,
        "actor": actor,
        "paths": list(paths),
        "meta": meta,
    }


def _parse_limit(query: str) -> int:
    params = parse_qs(query, keep_blank_values=True)
    raw_values = params.get("limit")
    if not raw_values:
        return DEFAULT_LIMIT
    raw = raw_values[-1]
    try:
        limit = int(raw)
    except (TypeError, ValueError):
        raise GateError(
            "E_INVALID_FIELD",
            "query parameter 'limit' must be an integer",
            400,
            {"field": "limit"},
        )
    if limit < 1 or limit > MAX_LIMIT:
        raise GateError(
            "E_INVALID_FIELD",
            f"query parameter 'limit' must be within 1..{MAX_LIMIT}",
            400,
            {"field": "limit"},
        )
    return limit


class GateService:
    """Service layer: hook evaluation plus idempotent decision recording."""

    def __init__(self, hooks_path: Path, state_dir: Path) -> None:
        self._hooks_path = Path(hooks_path)
        self._store = GateStore(Path(state_dir))
        self._lock = threading.RLock()
        self._hooks: List[Hook] = []
        self._default_decision = "deny"
        self._config_version = 0
        self._started_at = time.time()
        self.reload_hooks()

    # -- configuration ----------------------------------------------------
    def reload_hooks(self) -> Dict[str, Any]:
        try:
            raw = json.loads(self._hooks_path.read_text(encoding="utf-8"))
        except FileNotFoundError:
            raise GateError(
                "E_HOOKS_MISSING", f"hooks file not found: {self._hooks_path}", 500
            )
        except (OSError, ValueError) as exc:
            raise GateError(
                "E_HOOKS_INVALID", f"cannot read hooks file: {exc}", 500
            )

        if not isinstance(raw, dict):
            raise GateError(
                "E_HOOKS_INVALID", "hooks file must contain a JSON object", 500
            )

        default_decision = raw.get("default_decision", "deny")
        if default_decision not in VALID_DECISIONS:
            raise GateError(
                "E_HOOKS_INVALID",
                f"default_decision must be one of {list(VALID_DECISIONS)}",
                500,
            )

        raw_hooks = raw.get("hooks", [])
        if not isinstance(raw_hooks, list):
            raise GateError("E_HOOKS_INVALID", "hooks must be a JSON array", 500)

        hooks = [Hook.from_raw(item, index) for index, item in enumerate(raw_hooks)]
        hooks.sort(key=lambda hook: (hook.priority, hook.id))

        with self._lock:
            self._hooks = hooks
            self._default_decision = str(default_decision)
            self._config_version += 1
        return self.hooks_snapshot()

    def hooks_snapshot(self) -> Dict[str, Any]:
        with self._lock:
            return {
                "hooks_path": str(self._hooks_path),
                "default_decision": self._default_decision,
                "config_version": self._config_version,
                "hooks": [hook.to_public() for hook in self._hooks],
            }

    # -- introspection ----------------------------------------------------
    def health(self) -> Dict[str, Any]:
        with self._lock:
            return {
                "status": "ok",
                "service": "s5.gate",
                "protocol": PROTOCOL_VERSION,
                "hooks_path": str(self._hooks_path),
                "state_path": str(self._store.state_path),
                "audit_path": str(self._store.audit_path),
                "hooks": len(self._hooks),
                "default_decision": self._default_decision,
                "config_version": self._config_version,
                "records": self._store.count(),
                "uptime_seconds": round(time.time() - self._started_at, 3),
            }

    def recent(self, limit: int) -> List[Dict[str, Any]]:
        return self._store.recent(limit)

    # -- evaluation -------------------------------------------------------
    def evaluate(self, payload: Any) -> Dict[str, Any]:
        request = _validate_request(payload)
        request_id = str(request["request_id"])

        with self._lock:
            existing = self._store.get(request_id)
            if existing is not None:
                if existing.get("action") != request["action"]:
                    raise GateError(
                        "E_IDEMPOTENCY_CONFLICT",
                        "request_id is already bound to a different action",
                        409,
                        {
                            "request_id": request_id,
                            "bound_action": existing.get("action"),
                            "requested_action": request["action"],
                        },
                    )
                replayed = dict(existing)
                replayed["replayed"] = True
                return replayed

            decision, hook_id, reason = self._decide(request)
            record: Dict[str, Any] = {
                "request_id": request_id,
                "action": request["action"],
                "actor": request["actor"],
                "paths": request["paths"],
                "decision": decision,
                "hook_id": hook_id,
                "reason": reason,
                "decided_at": round(time.time(), 6),
                "replayed": False,
            }
            self._store.put(record)
            self._store.append_audit(record)
            return record

    def _decide(self, request: Dict[str, Any]) -> Tuple[str, Optional[str], str]:
        with self._lock:
            hooks = list(self._hooks)
            default = self._default_decision
        for hook in hooks:
            if hook.matches(request["action"], request["actor"], request["paths"]):
                return hook.decision, hook.id, hook.reason
        return default, None, "no hook matched; default policy applied"


class GateHTTPServer(ThreadingHTTPServer):
    """Threaded HTTP server carrying the gate service instance."""

    daemon_threads = True
    allow_reuse_address = True

    service: GateService

    def __init__(
        self,
        address: Tuple[str, int],
        handler_cls: Type[BaseHTTPRequestHandler],
        service: GateService,
    ) -> None:
        super().__init__(address, handler_cls)
        self.service = service


class GateRequestHandler(BaseHTTPRequestHandler):
    """Handler layer: routing, input validation and error mapping."""

    server_version = "S5Gate/1.0"
    protocol_version = "HTTP/1.1"

    @property
    def gate(self) -> GateHTTPServer:
        server = self.server
        if not isinstance(server, GateHTTPServer):
            raise GateError("E_INTERNAL", "server is not a GateHTTPServer", 500)
        return server

    def log_message(self, fmt: str, *args: Any) -> None:
        if os.environ.get("GATE_VERBOSE"):
            super().log_message(fmt, *args)

    # -- transport helpers ------------------------------------------------
    def _send_json(self, status: int, payload: Dict[str, Any]) -> None:
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("X-Gate-Protocol", str(PROTOCOL_VERSION))
        if status >= 400:
            self.send_header("Connection", "close")
            self.close_connection = True
        self.end_headers()
        self.wfile.write(body)

    def _read_json_body(self) -> Any:
        raw_len = self.headers.get("Content-Length")
        if raw_len is None:
            raise GateError(
                "E_LENGTH_REQUIRED", "Content-Length header is required", 411
            )
        try:
            length = int(raw_len)
        except (TypeError, ValueError):
            raise GateError(
                "E_BAD_REQUEST", "Content-Length must be an integer", 400
            )
        if length < 0 or length > MAX_BODY_BYTES:
            raise GateError(
                "E_PAYLOAD_TOO_LARGE",
                f"body must be at most {MAX_BODY_BYTES} bytes",
                413,
            )
        raw = self.rfile.read(length) if length else b""
        if not raw:
            raise GateError("E_BAD_REQUEST", "request body is empty", 400)
        try:
            text = raw.decode("utf-8")
        except UnicodeDecodeError:
            raise GateError("E_BAD_JSON", "request body must be valid UTF-8", 400)
        try:
            return json.loads(text)
        except ValueError as exc:
            raise GateError(
                "E_BAD_JSON", f"request body must be valid JSON: {exc}", 400
            )

    def _read_optional_json_body(self) -> Any:
        raw_len = self.headers.get("Content-Length")
        if raw_len is None or raw_len.strip() == "0":
            return None
        return self._read_json_body()

    def _method_not_allowed(self) -> None:
        self._send_json(
            405,
            {
                "ok": False,
                "error": {
                    "code": "E_METHOD_NOT_ALLOWED",
                    "message": f"method {self.command} is not supported",
                    "details": {},
                },
            },
        )

    # -- routes -----------------------------------------------------------
    def do_GET(self) -> None:
        try:
            path, _, query = self.path.partition("?")
            route = path.rstrip("/") or "/"
            if route == "/":
                self._send_json(
                    200,
                    {
                        "ok": True,
                        "data": {"service": "s5.gate", "protocol": PROTOCOL_VERSION},
                    },
                )
            elif route == "/health":
                self._send_json(200, {"ok": True, "data": self.gate.service.health()})
            elif route == "/hooks":
                self._send_json(
                    200, {"ok": True, "data": self.gate.service.hooks_snapshot()}
                )
            elif route == "/state/recent":
                limit = _parse_limit(query)
                self._send_json(
                    200,
                    {
                        "ok": True,
                        "data": {"records": self.gate.service.recent(limit)},
                    },
                )
            else:
                raise GateError("E_NOT_FOUND", f"unknown route: {self.path}", 404)
        except GateError as exc:
            self._send_json(exc.status, exc.to_payload())

    def do_POST(self) -> None:
        try:
            path, _, _query = self.path.partition("?")
            route = path.rstrip("/") or "/"
            if route == "/gate/evaluate":
                payload = self._read_json_body()
                record = self.gate.service.evaluate(payload)
                self._send_json(200, {"ok": True, "data": record})
            elif route == "/gate/reload":
                self._read_optional_json_body()
                snapshot = self.gate.service.reload_hooks()
                self._send_json(200, {"ok": True, "data": snapshot})
            else:
                raise GateError("E_NOT_FOUND", f"unknown route: {self.path}", 404)
        except GateError as exc:
            self._send_json(exc.status, exc.to_payload())
        except Exception as exc:  # pragma: no cover - defensive boundary
            self._send_json(
                500,
                {
                    "ok": False,
                    "error": {
                        "code": "E_INTERNAL",
                        "message": str(exc),
                        "details": {},
                    },
                },
            )

    def do_PUT(self) -> None:
        self._method_not_allowed()

    def do_DELETE(self) -> None:
        self._method_not_allowed()

    def do_PATCH(self) -> None:
        self._method_not_allowed()


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="gate_daemon", description="S5.gate decision daemon"
    )
    parser.add_argument("--host", default=os.environ.get("GATE_HOST", DEFAULT_HOST))
    parser.add_argument(
        "--port", type=int, default=int(os.environ.get("GATE_PORT", str(DEFAULT_PORT)))
    )
    parser.add_argument("--hooks", default=str(DEFAULT_HOOKS_PATH))
    parser.add_argument(
        "--state-dir", default=os.environ.get("GATE_STATE_DIR", str(DEFAULT_STATE_DIR))
    )
    parser.add_argument(
        "--print-config",
        action="store_true",
        help="resolve the configuration, print it and exit",
    )
    return parser


def main(argv: Optional[List[str]] = None) -> int:
    args = build_parser().parse_args(argv)
    hooks_path = Path(args.hooks).resolve()
    state_dir = Path(args.state_dir).resolve()

    try:
        service = GateService(hooks_path, state_dir)
    except GateError as exc:
        print(json.dumps(exc.to_payload(), ensure_ascii=False))
        return 1

    if args.print_config:
        print(
            json.dumps(
                {
                    "ok": True,
                    "data": {
                        "host": args.host,
                        "port": args.port,
                        "hooks_path": str(hooks_path),
                        "state_dir": str(state_dir),
                        "snapshot": service.hooks_snapshot(),
                    },
                },
                ensure_ascii=False,
                indent=2,
            )
        )
        return 0

    try:
        server = GateHTTPServer((args.host, args.port), GateRequestHandler, service)
    except OSError as exc:
        print(
            json.dumps(
                {
                    "ok": False,
                    "error": {
                        "code": "E_BIND_FAILED",
                        "message": f"cannot bind {args.host}:{args.port}: {exc}",
                        "details": {},
                    },
                },
                ensure_ascii=False,
            )
        )
        return 1

    bound_host = str(server.server_address[0])
    bound_port = int(server.server_address[1])
    print(
        json.dumps(
            {
                "event": "gate.listen",
                "host": bound_host,
                "port": bound_port,
                "hooks_path": str(hooks_path),
                "state_dir": str(state_dir),
            },
            ensure_ascii=False,
        ),
        flush=True,
    )

    try:
        server.serve_forever(poll_interval=0.2)
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
