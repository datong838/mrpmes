#!/usr/bin/env python3
"""运行时基线实测：对 71 个节点路由逐一调用 page_probe.mjs（CDP 探针），结果落 _build/runtime_baseline.json。

目的：在开发前把「当前页面真实运行时」记录下来（业务请求数/失败请求/异常/404/禁词/stepper/行数），
用于判断每张节点卡 runtime 验收项现状（通过/不合格原因），不是研发完成后的最终验收。

先决：renderer 5173 + Chrome 9223 + server 8080 均在运行；缺失时探针 exit 2 并记录 envMissing。
用法：python3 checks/run_runtime_baseline.py [--workers 4] [--wait 3000] [--only N03]
"""
from __future__ import annotations

import argparse
import concurrent.futures as cf
import json
import subprocess
import sys
import time
from datetime import datetime
from pathlib import Path

HERE = Path(__file__).resolve().parent
CARD_DIR = HERE.parent
PROBE = HERE / "page_probe.mjs"
OUT = CARD_DIR / "_build" / "runtime_baseline.json"


def probe_one(node_id: str, route: str, wait_ms: int) -> dict:
    t0 = time.time()
    try:
        p = subprocess.run(
            ["node", str(PROBE), "--route", route, "--wait", str(wait_ms), "--json"],
            capture_output=True, text=True, timeout=60, cwd=str(CARD_DIR),
        )
        raw = (p.stdout or "").strip().splitlines()
        data = json.loads(raw[-1]) if raw else {}
        data["exit"] = p.returncode
        if not data:
            data["stderr"] = (p.stderr or "")[:300]
    except Exception as e:  # noqa: BLE001
        data = {"ok": False, "exit": -1, "message": f"runner error: {e}"}
    data["id"] = node_id
    data["route"] = route
    data["sec"] = round(time.time() - t0, 1)
    return data


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--workers", type=int, default=4)
    ap.add_argument("--wait", type=int, default=3000)
    ap.add_argument("--only", default="")
    a = ap.parse_args()

    board = json.loads((CARD_DIR / "board.json").read_text(encoding="utf-8"))
    nodes = [c for c in board["cards"] if c.get("kind") == "node" and c.get("page_route")]
    if a.only:
        nodes = [c for c in nodes if c["id"] == a.only]
    if not nodes:
        print("没有可跑的节点卡")
        return 1

    results = {}
    t0 = time.time()
    with cf.ThreadPoolExecutor(max_workers=max(1, a.workers)) as pool:
        futs = {pool.submit(probe_one, c["id"], c["page_route"], a.wait): c for c in nodes}
        for fut in cf.as_completed(futs):
            r = fut.result()
            results[r["id"]] = r
            flag = "✓" if r.get("ok") else ("ENV" if r.get("envMissing") else "✗")
            print(f"{flag} {r['id']} {r['route']} exit={r.get('exit')} calls={r.get('bizCalls')} rows={r.get('rows')} stepper={r.get('stepper')} problems={'；'.join(r.get('problems') or [])}", flush=True)

    doc = {
        "at": datetime.now().isoformat(timespec="seconds"),
        "elapsed_sec": round(time.time() - t0, 1),
        "wait_ms": a.wait,
        "total": len(results),
        "pass": sum(1 for r in results.values() if r.get("ok")),
        "env_missing": sum(1 for r in results.values() if r.get("envMissing")),
        "nodes": dict(sorted(results.items())),
    }
    OUT.write_text(json.dumps(doc, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"\n基线落盘 {OUT.name}：{doc['pass']}/{doc['total']} 通过（envMissing={doc['env_missing']}），耗时 {doc['elapsed_sec']}s")
    return 0 if doc["env_missing"] == 0 else 2


if __name__ == "__main__":
    sys.exit(main())
