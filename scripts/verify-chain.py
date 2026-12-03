#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""verify-chain.py —— T-S6-ci / S6.ci 交付链路校验器（TNET / infra）。

职责
----
按"阶段 stage → 节点 node"的链路清单，逐个校验交付物是否 **存在且非空**，
并对 package.json 追加 npm script 约定校验（T-S3-pipeline: test / contract-check）。

调用约定（与 T-S5-gate 的 gate_daemon.py --verify-chain 对齐）
------------------------------------------------------------
    python3 scripts/verify-chain.py --verify-chain
    python3 scripts/verify-chain.py --verify-chain --strict --json
    python3 scripts/verify-chain.py --list

退出码
------
    0  链路通过（required 节点全部就绪）
    1  链路失败（required 节点缺失 / 为空 / 内容不符合约定）
    2  入参或环境非法（--root 不存在、--manifest 非法、候选路径越界等）

幂等性
------
本脚本是纯只读检查，不写任何文件；同一仓库状态重复执行结果完全一致。
"""

from __future__ import annotations

import argparse
import json
import os
import sys
from dataclasses import dataclass
from pathlib import Path
from typing import Any, Dict, List, Optional, Sequence, Tuple

VERSION = "1.0.0"

EXIT_OK = 0
EXIT_FAIL = 1
EXIT_USAGE = 2

SEVERITY_REQUIRED = "required"
SEVERITY_RECOMMENDED = "recommended"
VALID_SEVERITIES: Tuple[str, ...] = (SEVERITY_REQUIRED, SEVERITY_RECOMMENDED)

STATUS_OK = "ok"
STATUS_MISSING = "missing"
STATUS_EMPTY = "empty"
STATUS_INVALID = "invalid"
PROBLEM_STATUSES: Tuple[str, ...] = (STATUS_MISSING, STATUS_EMPTY, STATUS_INVALID)


class UsageError(Exception):
    """入参 / 环境非法，统一映射为退出码 2。"""


@dataclass(frozen=True)
class ChainNode:
    """链路中的一个校验节点。

    candidates: 候选相对路径（按优先级），命中第一个存在的文件即视为定位成功。
    min_bytes:  视为"非空"的最小字节数（默认 1，即排除 0 字节空文件）。
    """

    stage: str
    name: str
    candidates: Tuple[str, ...]
    severity: str = SEVERITY_REQUIRED
    min_bytes: int = 1
    required_npm_scripts: Tuple[str, ...] = ()

    def validate(self) -> None:
        if not isinstance(self.stage, str) or not self.stage.strip():
            raise UsageError("节点 %r 的 stage 非法" % (self.name,))
        if not isinstance(self.name, str) or not self.name.strip():
            raise UsageError("stage=%s 的节点 name 非法" % (self.stage,))
        if self.severity not in VALID_SEVERITIES:
            raise UsageError(
                "节点 %s 的 severity 非法: %r（可选 %s）"
                % (self.name, self.severity, "/".join(VALID_SEVERITIES))
            )
        if not isinstance(self.min_bytes, int) or isinstance(self.min_bytes, bool) or self.min_bytes < 0:
            raise UsageError("节点 %s 的 min_bytes 非法: %r" % (self.name, self.min_bytes))
        if not isinstance(self.candidates, tuple) or not self.candidates:
            raise UsageError("节点 %s 至少需要一个候选路径" % (self.name,))
        for rel in self.candidates:
            _normalize_rel(rel)
        for script in self.required_npm_scripts:
            if not isinstance(script, str) or not script.strip():
                raise UsageError("节点 %s 的 required_npm_scripts 非法: %r" % (self.name, script))


@dataclass(frozen=True)
class NodeResult:
    stage: str
    name: str
    severity: str
    status: str
    path: Optional[str] = None
    detail: str = ""

    @property
    def is_problem(self) -> bool:
        return self.status in PROBLEM_STATUSES

    def to_dict(self) -> Dict[str, Any]:
        return {
            "stage": self.stage,
            "name": self.name,
            "severity": self.severity,
            "status": self.status,
            "path": self.path,
            "detail": self.detail,
        }


# 默认链路：与上游接口约定对齐（T-S1e / T-S3 / T-S5 / T-S6）。
DEFAULT_CHAIN: Tuple[ChainNode, ...] = (
    ChainNode(
        stage="T-S1e-toolchain",
        name="tsconfig.base.json",
        candidates=("tsconfig.base.json",),
    ),
    ChainNode(
        stage="T-S1e-toolchain",
        name=".npmrc",
        candidates=(".npmrc",),
    ),
    ChainNode(
        stage="T-S1e-toolchain",
        name=".gitignore",
        candidates=(".gitignore",),
    ),
    ChainNode(
        stage="T-S3-pipeline",
        name="package.json#scripts",
        candidates=("package.json",),
        required_npm_scripts=("test", "contract-check"),
    ),
    ChainNode(
        stage="T-S5-gate",
        name="gate_daemon.py",
        candidates=("scripts/gate_daemon.py", "tools/gate_daemon.py", "gate_daemon.py"),
        severity=SEVERITY_RECOMMENDED,
    ),
    ChainNode(
        stage="T-S6-ci",
        name="ci-workflow",
        candidates=(".github/workflows/ci.yml", ".github/workflows/ci.yaml"),
    ),
    ChainNode(
        stage="T-S6-ci",
        name="verify-chain.py",
        candidates=("scripts/verify-chain.py",),
    ),
)


def _normalize_rel(rel: Any) -> str:
    """校验并规范化候选相对路径，禁止绝对路径与越出仓库根目录。"""
    if not isinstance(rel, str) or not rel.strip():
        raise UsageError("候选路径必须是非空字符串: %r" % (rel,))
    if os.path.isabs(rel) or rel.startswith("~"):
        raise UsageError("候选路径必须是仓库内相对路径: %r" % (rel,))
    normalized = os.path.normpath(rel).replace(os.sep, "/")
    if normalized in ("", ".", "..") or normalized.startswith("../"):
        raise UsageError("候选路径不得越出仓库根目录: %r" % (rel,))
    return normalized


def _read_text(path: Path) -> str:
    try:
        return path.read_text(encoding="utf-8")
    except UnicodeDecodeError:
        return path.read_text(encoding="utf-8", errors="replace")
    except OSError as exc:
        raise UsageError("无法读取文件 %s: %s" % (path, exc))


def _check_npm_scripts(path: Path, scripts: Sequence[str]) -> Optional[str]:
    """校验 package.json 中声明了指定 npm script，返回问题描述或 None。"""
    raw = _read_text(path)
    try:
        payload = json.loads(raw)
    except json.JSONDecodeError as exc:
        return "package.json 不是合法 JSON: %s" % (exc,)
    if not isinstance(payload, dict):
        return "package.json 顶层必须是 JSON 对象"
    declared = payload.get("scripts")
    if not isinstance(declared, dict):
        return "package.json 缺少 scripts 字段"
    missing = [
        item
        for item in scripts
        if not isinstance(declared.get(item), str) or not str(declared.get(item)).strip()
    ]
    if missing:
        return "package.json 缺少 npm script: %s" % (", ".join(missing),)
    return None


def evaluate_node(root: Path, node: ChainNode) -> NodeResult:
    """校验单个节点：存在性 → 非空 → 内容约定。"""
    for rel in node.candidates:
        candidate = root / rel
        if not candidate.is_file():
            continue
        try:
            size = candidate.stat().st_size
        except OSError as exc:
            return NodeResult(
                node.stage, node.name, node.severity, STATUS_INVALID, rel, "stat 失败: %s" % (exc,)
            )
        if size < max(node.min_bytes, 1):
            return NodeResult(
                node.stage, node.name, node.severity, STATUS_EMPTY, rel, "文件为空（%d 字节）" % size
            )
        if node.required_npm_scripts:
            problem = _check_npm_scripts(candidate, node.required_npm_scripts)
            if problem:
                return NodeResult(
                    node.stage, node.name, node.severity, STATUS_INVALID, rel, problem
                )
        return NodeResult(
            node.stage, node.name, node.severity, STATUS_OK, rel, "%d 字节" % size
        )
    return NodeResult(
        node.stage,
        node.name,
        node.severity,
        STATUS_MISSING,
        None,
        "未找到候选路径: %s" % (", ".join(node.candidates),),
    )


def load_manifest(path: Path) -> Tuple[ChainNode, ...]:
    """从 JSON 清单加载链路：{"nodes": [{"stage","name","paths",...}]}。"""
    if not path.is_file():
        raise UsageError("manifest 不存在: %s" % (path,))
    try:
        payload = json.loads(_read_text(path))
    except json.JSONDecodeError as exc:
        raise UsageError("manifest 不是合法 JSON: %s" % (exc,))
    if not isinstance(payload, dict) or not isinstance(payload.get("nodes"), list):
        raise UsageError('manifest 结构非法，需要 {"nodes": [...]}')
    raw_nodes = payload["nodes"]
    if not raw_nodes:
        raise UsageError("manifest.nodes 不能为空")

    nodes: List[ChainNode] = []
    for index, item in enumerate(raw_nodes):
        if not isinstance(item, dict):
            raise UsageError("manifest.nodes[%d] 必须是 JSON 对象" % index)
        stage = item.get("stage")
        name = item.get("name")
        raw_paths = item.get("paths", item.get("candidates"))
        severity = item.get("severity", SEVERITY_REQUIRED)
        min_bytes = item.get("min_bytes", 1)
        raw_scripts = item.get("required_npm_scripts", [])
        if not isinstance(stage, str) or not stage.strip():
            raise UsageError("manifest.nodes[%d].stage 非法" % index)
        if not isinstance(name, str) or not name.strip():
            raise UsageError("manifest.nodes[%d].name 非法" % index)
        if not isinstance(raw_paths, list) or not raw_paths:
            raise UsageError("manifest.nodes[%d].paths 必须是非空数组" % index)
        if not isinstance(raw_scripts, list):
            raise UsageError("manifest.nodes[%d].required_npm_scripts 必须是数组" % index)
        node = ChainNode(
            stage=stage,
            name=name,
            candidates=tuple(_normalize_rel(p) for p in raw_paths),
            severity=severity,
            min_bytes=min_bytes,
            required_npm_scripts=tuple(raw_scripts),
        )
        node.validate()
        nodes.append(node)
    return tuple(nodes)


def _resolve_root(raw: Optional[str]) -> Path:
    if raw is None:
        root = Path(__file__).resolve().parent.parent
    else:
        root = Path(raw).expanduser().resolve()
    if not root.exists():
        raise UsageError("仓库根目录不存在: %s" % (root,))
    if not root.is_dir():
        raise UsageError("仓库根目录不是目录: %s" % (root,))
    return root


def _load_chain(manifest: Optional[str]) -> Tuple[ChainNode, ...]:
    if manifest:
        chain = load_manifest(Path(manifest).expanduser())
    else:
        chain = DEFAULT_CHAIN
    if not chain:
        raise UsageError("链路清单为空")
    for node in chain:
        node.validate()
    return chain


def _format_results(results: Sequence[NodeResult]) -> List[str]:
    stage_width = max([len(item.stage) for item in results] + [5])
    name_width = max([len(item.name) for item in results] + [4])
    lines: List[str] = []
    for item in results:
        lines.append(
            "[{status:<7}] {stage:<{sw}} {name:<{nw}} {target}  {detail}".format(
                status=item.status.upper(),
                stage=item.stage,
                sw=stage_width,
                name=item.name,
                nw=name_width,
                target=item.path or "-",
                detail=item.detail,
            )
        )
    return lines


def _print_chain(chain: Sequence[ChainNode]) -> None:
    for node in chain:
        sys.stdout.write(
            "%-18s %-24s [%-11s] %s\n"
            % (node.stage, node.name, node.severity, ", ".join(node.candidates))
        )


def _report(
    results: Sequence[NodeResult],
    root: Path,
    strict: bool,
    as_json: bool,
    quiet: bool,
) -> int:
    hard = [
        item
        for item in results
        if item.is_problem and (item.severity == SEVERITY_REQUIRED or strict)
    ]
    soft = [
        item
        for item in results
        if item.is_problem and item.severity == SEVERITY_RECOMMENDED and not strict
    ]
    ok = not hard
    exit_code = EXIT_OK if ok else EXIT_FAIL
    ready = len(results) - len(hard) - len(soft)

    if as_json:
        payload = {
            "tool": "verify-chain",
            "version": VERSION,
            "ok": ok,
            "exitCode": exit_code,
            "root": str(root),
            "strict": bool(strict),
            "total": len(results),
            "ready": ready,
            "failures": len(hard),
            "warnings": len(soft),
            "nodes": [item.to_dict() for item in results],
        }
        sys.stdout.write(json.dumps(payload, ensure_ascii=False, indent=2) + "\n")
        return exit_code

    if not quiet:
        for line in _format_results(results):
            sys.stdout.write(line + "\n")
        for item in soft:
            sys.stdout.write(
                "CHAIN-WARN: %s/%s 未就绪（recommended，不阻断）: %s\n"
                % (item.stage, item.name, item.detail)
            )

    if ok:
        sys.stdout.write(
            "CHAIN-PASS: %d/%d 节点就绪（失败 0，警告 %d）\n"
            % (ready, len(results), len(soft))
        )
    else:
        sys.stdout.write(
            "CHAIN-FAIL: 失败 %d，警告 %d（共 %d 节点）\n"
            % (len(hard), len(soft), len(results))
        )
        for item in hard:
            sys.stdout.write("  - %s/%s: %s\n" % (item.stage, item.name, item.detail))
    return exit_code


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="verify-chain.py",
        description="S6.ci 交付链路校验器：校验链路节点是否存在且非空。",
        epilog="退出码: 0=通过 1=链路失败 2=入参/环境非法",
    )
    parser.add_argument(
        "--verify-chain",
        action="store_true",
        help="显式声明执行链路校验（这也是默认动作，仅为兼容 gate_daemon.py 的调用约定）",
    )
    parser.add_argument("--root", default=None, help="仓库根目录，默认取脚本所在目录的父目录")
    parser.add_argument("--manifest", default=None, help="自定义链路清单 JSON 路径")
    parser.add_argument("--strict", action="store_true", help="把 recommended 节点也视为失败条件")
    parser.add_argument("--json", dest="as_json", action="store_true", help="以 JSON 输出结果")
    parser.add_argument("--list", dest="list_only", action="store_true", help="仅打印链路清单，不校验")
    parser.add_argument("--quiet", action="store_true", help="仅输出最终结论行")
    parser.add_argument("--version", action="version", version="verify-chain %s" % VERSION)
    return parser


def main(argv: Optional[Sequence[str]] = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)
    try:
        root = _resolve_root(args.root)
        chain = _load_chain(args.manifest)
        if args.list_only:
            _print_chain(chain)
            return EXIT_OK
        results = [evaluate_node(root, node) for node in chain]
        return _report(
            results,
            root=root,
            strict=bool(args.strict),
            as_json=bool(args.as_json),
            quiet=bool(args.quiet),
        )
    except UsageError as exc:
        if args.as_json:
            sys.stderr.write(
                json.dumps(
                    {"ok": False, "exitCode": EXIT_USAGE, "error": str(exc)},
                    ensure_ascii=False,
                )
                + "\n"
            )
        else:
            sys.stderr.write("CHAIN-ERROR: %s\n" % (exc,))
        return EXIT_USAGE


if __name__ == "__main__":
    sys.exit(main())
