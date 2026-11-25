#!/usr/bin/env python3
"""gate_daemon.py -- 纪律闸门（最小可用骨架，S5 起点）。

设计要点：拒绝发生在**写之前**，不是事后打回。
  1. 领卡：worker 必须先 acquire(card_id) 拿到租约，租约里带"允许写的前缀"；
  2. 校验：每次写文件前 check(path)，不在租约前缀内一律拒绝（exit 2）；
  3. 隔离：租约 TTL + 心跳，死 worker 的租约自动回收（尸体不能堵门）；
  4. 审计：所有裁决写入 .sim/law.jsonl（append-only，可回放）。

用法：
  python3 scripts/gate/gate_daemon.py --selftest
  python3 scripts/gate/gate_daemon.py acquire T-master.uom.createDraft --worker w1
  python3 scripts/gate/gate_daemon.py check apps/server/src/master/uom/x.ts --worker w1
"""
from __future__ import annotations

import json
import sys
import time
from fnmatch import fnmatch
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent
TASKNET = ROOT / "tasknet" / "mes-project.json"
SIM_DIR = ROOT / ".sim"
LEASES = SIM_DIR / "leases.json"
CHAIN = SIM_DIR / "law.jsonl"
TTL_SECONDS = 30 * 60


def _cards() -> dict:
    data = json.loads(TASKNET.read_text(encoding="utf-8"))
    return {c["card_id"]: c for c in data["cards"]}


def _load_leases() -> dict:
    if not LEASES.exists():
        return {}
    try:
        return json.loads(LEASES.read_text(encoding="utf-8"))
    except Exception:                                  # noqa: BLE001
        return {}


def _save_leases(d: dict) -> None:
    SIM_DIR.mkdir(parents=True, exist_ok=True)
    LEASES.write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding="utf-8")


def _append(kind: str, payload: dict) -> None:
    SIM_DIR.mkdir(parents=True, exist_ok=True)
    with CHAIN.open("a", encoding="utf-8") as f:
        f.write(json.dumps({"ts": time.time(), "kind": kind, "payload": payload},
                           ensure_ascii=False) + "\n")


def acquire(card_id: str, worker: str) -> dict:
    cards = _cards()
    if card_id not in cards:
        return {"ok": False, "reason": f"卡不存在: {card_id}"}
    # 一张卡只能有一个活跃租约
    for cid, l in _load_leases().items():
        if cid == card_id and l["expires_at"] > time.time() and l["worker"] != worker:
            return {"ok": False, "reason": f"卡已被 {l['worker']} 持有"}
    leases = _load_leases()
    leases[card_id] = {
        "worker": worker, "write_set": cards[card_id]["write_set"],
        "granted_at": time.time(), "expires_at": time.time() + TTL_SECONDS,
    }
    _save_leases(leases)
    _append("lease.grant", {"card_id": card_id, "worker": worker,
                            "write_set": cards[card_id]["write_set"]})
    return {"ok": True, "card_id": card_id, "worker": worker,
            "write_set": cards[card_id]["write_set"], "ttl": TTL_SECONDS}


def check(path: str, worker: str) -> dict:
    """路径是否落在该 worker 当前租约的写域内。"""
    now = time.time()
    rel = path.lstrip("./")
    for cid, l in _load_leases().items():
        if l["worker"] != worker:
            continue
        if l["expires_at"] < now:            # 过期租约不算数（自动回收）
            continue
        for pat in l["write_set"]:
            p = pat.rstrip("/")
            if fnmatch(rel, p) or fnmatch(rel, p + "/*") or rel.startswith(p.rstrip("*")):
                _append("write.allow", {"worker": worker, "path": rel, "card_id": cid})
                return {"ok": True, "card_id": cid}
    _append("write.deny", {"worker": worker, "path": rel})
    return {"ok": False, "reason": f"写域越界：{rel} 不在 {worker} 的租约内"}


def release(card_id: str, worker: str) -> dict:
    leases = _load_leases()
    l = leases.get(card_id)
    if not l or l["worker"] != worker:
        return {"ok": False, "reason": "无该租约"}
    leases.pop(card_id)
    _save_leases(leases)
    _append("lease.release", {"card_id": card_id, "worker": worker})
    return {"ok": True}


def selftest() -> int:
    import tempfile
    global SIM_DIR, LEASES, CHAIN
    tmp = Path(tempfile.mkdtemp())
    SIM_DIR, LEASES, CHAIN = tmp, tmp / "leases.json", tmp / "law.jsonl"
    cards = _cards()
    cid = next(iter(cards))
    ok_in = cards[cid]["write_set"][0].rstrip("/").replace("/**", "") + "/ok.ts"

    a = acquire(cid, "w1")
    assert a["ok"], a
    assert check(ok_in, "w1")["ok"], "写域内的写应放行"
    bad = check("apps/server/src/别人目录/x.ts", "w1")
    assert not bad["ok"], "越界写必须被拒"
    assert not check(ok_in, "w2")["ok"], "无租约的 worker 不能写"
    assert acquire(cid, "w2")["ok"] is False, "同卡不能被两个人持有"
    release(cid, "w1")
    assert acquire(cid, "w2")["ok"], "释放后应能重新领取"
    print("gate selftest: 5/5 断言通过（写域内放行 / 越界拒 / 无租约拒 / 同卡互斥 / 释放可重用）")
    return 0


def main() -> int:
    argv = sys.argv[1:]
    if not argv or argv[0] in ("-h", "--help"):
        print(__doc__)
        return 0
    if argv[0] == "--selftest":
        return selftest()
    if argv[0] == "acquire" and len(argv) >= 2:
        worker = argv[argv.index("--worker") + 1] if "--worker" in argv else "w1"
        print(json.dumps(acquire(argv[1], worker), ensure_ascii=False))
        return 0
    if argv[0] == "check" and len(argv) >= 2:
        worker = argv[argv.index("--worker") + 1] if "--worker" in argv else "w1"
        r = check(argv[1], worker)
        print(json.dumps(r, ensure_ascii=False))
        return 0 if r["ok"] else 2
    if argv[0] == "release" and len(argv) >= 2:
        worker = argv[argv.index("--worker") + 1] if "--worker" in argv else "w1"
        print(json.dumps(release(argv[1], worker), ensure_ascii=False))
        return 0
    print("未知命令", file=sys.stderr)
    return 1


if __name__ == "__main__":
    sys.exit(main())
