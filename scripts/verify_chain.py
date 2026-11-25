#!/usr/bin/env python3
"""verify_chain.py -- 法律链校验器（CI 用，自包含，不依赖 sim 包）。

为什么要它：本机哈希链只能证明"第 N 行之后没人动过"。
如果有人把整条链重算一遍，链是自洽的，本地校验查不出来。
外部锚点 = 上一轮的 tip 哈希（存 .swarm-tip 并进 git）；本脚本负责：
  1. 逐行重算哈希（seq/ts/kind/payload/prev 全串起来）
  2. 校验 seq 连续、prev 衔接、没有空行
  3. 把算出的 tip 与锚点文件比对 —— 对不上就是"整链被重写"，直接红

用法：
  python3 scripts/verify_chain.py --chain .swarm/mes/law.jsonl
  python3 scripts/verify_chain.py --chain .swarm/mes/law.jsonl --expect-tip h:abcd...
  python3 scripts/verify_chain.py --chain .swarm/mes/law.jsonl --update-anchor .swarm-tip
退出码：0=通过 / 2=校验失败 / 3=锚点缺失（首次，可用 --allow-missing-anchor 放行）
"""
from __future__ import annotations

import argparse
import hashlib
import json
import sys
from pathlib import Path

GENESIS = ""


def hash_entry(seq: int, ts: float, kind: str, payload: dict, prev: str) -> str:
    raw = json.dumps({"seq": seq, "ts": ts, "kind": kind,
                      "payload": payload, "prev": prev},
                     ensure_ascii=False, sort_keys=True, separators=(",", ":"))
    return "h:" + hashlib.sha256(raw.encode("utf-8")).hexdigest()


def verify(path: Path) -> tuple[str, int, list[str]]:
    """返回 (tip, 条数, 问题列表)。问题非空即失败。"""
    problems: list[str] = []
    if not path.exists():
        return "", 0, [f"链文件不存在: {path}"]
    tip = GENESIS
    n = 0
    # 尾部半行只可能在崩溃现场出现；这里同样只容忍"最后一行解析不了"
    lines = path.read_text(encoding="utf-8").splitlines(keepends=True)
    for i, line in enumerate(lines):
        if not line.strip():
            problems.append(f"第 {i+1} 行为空行")
            continue
        is_last = i == len(lines) - 1
        try:
            row = json.loads(line)
        except Exception as exc:                       # noqa: BLE001
            if is_last:
                problems.append(f"第 {i+1} 行是半行（崩溃现场，已被忽略）: {exc}")
                break
            problems.append(f"第 {i+1} 行不是合法 JSON: {exc}")
            break
        try:
            seq, ts, kind = int(row["seq"]), float(row["ts"]), row["kind"]
            payload, got = row["payload"], row["entry_hash"]
        except (KeyError, TypeError, ValueError) as exc:
            problems.append(f"第 {i+1} 行缺字段: {exc}")
            break
        if seq != n:
            problems.append(f"第 {i+1} 行 seq 不连续: 期望 {n}，实际 {seq}")
        want = hash_entry(seq, ts, kind, payload, tip)
        if want != got:
            problems.append(f"第 {seq} 条哈希不符（被篡改）: {path}")
            break
        tip = got
        n += 1
    return tip, n, problems


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--chain", required=True)
    ap.add_argument("--expect-tip", default="")
    ap.add_argument("--anchor", default="", help="锚点文件（默认 .swarm-tip）")
    ap.add_argument("--update-anchor", default="", help="校验通过后把 tip 写进锚点文件")
    ap.add_argument("--allow-missing-anchor", action="store_true")
    a = ap.parse_args(argv)

    path = Path(a.chain)
    tip, n, problems = verify(path)
    anchor_file = Path(a.anchor) if a.anchor else path.parent.parent / ".swarm-tip"
    expect = a.expect_tip.strip()
    if not expect and anchor_file.exists():
        expect = anchor_file.read_text(encoding="utf-8").strip()

    if problems:
        print(json.dumps({"ok": False, "events": n, "tip": tip,
                          "problems": problems[:10]}, ensure_ascii=False))
        return 2

    if expect and tip != expect:
        print(json.dumps({"ok": False, "events": n, "tip": tip,
                          "expect_tip": expect,
                          "problems": ["tip 与锚点不符：整条链被重算/替换过"]},
                         ensure_ascii=False))
        return 2

    if not expect and not a.allow_missing_anchor:
        print(json.dumps({"ok": False, "events": n, "tip": tip,
                          "problems": [f"锚点缺失（{anchor_file}），首次请加 --allow-missing-anchor "
                                       f"或 --update-anchor"]}, ensure_ascii=False))
        return 3

    if a.update_anchor:
        Path(a.update_anchor).write_text(tip + "\n", encoding="utf-8")

    print(json.dumps({"ok": True, "events": n, "tip": tip,
                      "anchored": bool(expect)}, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
