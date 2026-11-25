#!/usr/bin/env python3
"""export-contracts.py -- 从冻结 schema 机械生成契约索引。

为什么这件事必须用脚本而不是让模型写：
  INDEX.json 是 594 个 api_id 的映射表，每条都要和磁盘上的真实文件一一对应。
  模型生成这种大表必然编造 id（它没有逐文件核对的耐心，也没有 sha256 能力），
  而编出来的索引会让 605 张 A 线卡全部拿错字段定义——这是"看起来对"的最坏情况。
  这种"从事实到事实"的机械转换，脚本是唯一正确实现。

产出（S2 卡的三个交付物）：
  cloud/contracts/schemas/INDEX.json    api_id → request/response 路径 + 指纹
  cloud/contracts/schemas.sha256        所有 schema 的 sha256 清单（sha256sum 兼容）
  （本脚本自身：scripts/export-contracts.py）

用法：
    python3 scripts/export-contracts.py                 # 在 mrpmes 根目录
    python3 scripts/export-contracts.py --check         # 只校验索引与磁盘是否一致，不写
"""
from __future__ import annotations

import argparse
import hashlib
import json
import re
import sys
from datetime import datetime, timezone
from pathlib import Path

SCHEMA_DIR = Path("cloud/contracts/schemas")
INDEX = "INDEX.json"
SHA_FILE = "cloud/contracts/schemas.sha256"
NAME_RE = re.compile(r"^(?P<api>.+)\.(?P<kind>request|response|event)\.schema\.json$")


def sha256_of(p: Path) -> str:
    h = hashlib.sha256()
    with p.open("rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def build(root: Path = Path(".")) -> dict:
    sdir = root / SCHEMA_DIR
    if not sdir.is_dir():
        raise SystemExit(f"找不到 schema 目录：{sdir}")

    apis: dict[str, dict] = {}
    skipped: list[str] = []
    for f in sorted(sdir.glob("*.schema.json")):
        if f.name == INDEX:
            continue
        m = NAME_RE.match(f.name)
        if not m:
            skipped.append(f.name)          # 命名不规范：宁可报出来，也不猜
            continue
        api, kind = m.group("api"), m.group("kind")
        rec = apis.setdefault(api, {})
        rec[kind] = f"schemas/{f.name}"
        rec[f"{kind}_sha256"] = sha256_of(f)

    missing_resp = sorted(a for a, r in apis.items() if "response" not in r)
    missing_req = sorted(a for a, r in apis.items() if "request" not in r)

    return {
        "schema_version": "1",
        "generated_by": "scripts/export-contracts.py",
        "generated_at": datetime.now(timezone.utc).astimezone().isoformat(timespec="seconds"),
        "note": "由冻结 schema 机械生成，只读不改；端按版本消费，云产出",
        "count": len(apis),
        # INDEX.json 不匹配 *.schema.json，不用减
        "files": sum(1 for _ in sdir.glob("*.schema.json")),
        "apis": [{"api_id": a, **v} for a, v in sorted(apis.items())],
        "incomplete": {"missing_response": missing_resp, "missing_request": missing_req},
        "skipped_files": skipped,
    }


def write(root: Path, idx: dict) -> None:
    sdir = root / SCHEMA_DIR
    (sdir / INDEX).write_text(
        json.dumps(idx, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    lines = []
    for f in sorted(sdir.glob("*.schema.json")):
        if f.name == INDEX:
            continue
        rel = f.relative_to(root).as_posix()
        lines.append(f"{sha256_of(f)}  {rel}")
    (root / SHA_FILE).write_text("\n".join(lines) + "\n", encoding="utf-8")


def check(root: Path) -> int:
    """校验现场：索引里的每条都要在磁盘上，指纹要一致。给 CI 用。"""
    idx = build(root)
    sdir = root / SCHEMA_DIR
    bad = 0
    for rec in idx["apis"]:
        for kind in ("request", "response", "event"):
            rel = rec.get(kind)
            if not rel:
                continue
            f = sdir / Path(rel).name
            if not f.is_file():
                print(f"✗ 索引指向不存在的文件：{rec['api_id']} → {rel}")
                bad += 1
            elif sha256_of(f) != rec.get(f"{kind}_sha256"):
                print(f"✗ 指纹不符（schema 被改过）：{rel}")
                bad += 1
    print(f"{'✓ 索引与磁盘一致' if not bad else f'✗ {bad} 处不一致'}"
          f"：{idx['count']} 个 api，{idx['files']} 个 schema 文件")
    if idx["skipped_files"]:
        print(f"⚠ 命名不规范被跳过 {len(idx['skipped_files'])} 个："
              f"{idx['skipped_files'][:3]}")
    return 0 if not bad else 2


def main(argv: list[str]) -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--root", default=".", help="mrpmes 仓库根")
    ap.add_argument("--check", action="store_true", help="只校验，不写文件")
    a = ap.parse_args(argv)
    root = Path(a.root).resolve()

    if a.check:
        return check(root)

    idx = build(root)
    write(root, idx)
    print(f"✓ INDEX.json：{idx['count']} 个 api，{idx['files']} 个 schema 文件")
    if idx["incomplete"]["missing_response"]:
        print(f"  ⚠ 缺 response 的 api：{len(idx['incomplete']['missing_response'])} 个"
              f"（{idx['incomplete']['missing_response'][:3]}）")
    if idx["skipped_files"]:
        print(f"  ⚠ 命名不规范被跳过：{idx['skipped_files'][:3]}")
    print(f"✓ schemas.sha256：{idx['files']} 行")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
