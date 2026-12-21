#!/usr/bin/env python3
"""H6 收口判据：验证「协同与任务链路设计」专题已按用户拍板收口。

H6 原卡是决策/挂起卡（blocked_user），要求「老库无协同实体，按新系统设计哪些业务节点
走协同步骤 → 转独立专题」。用户 2026-12-21 拍板确认：该专题即 85 卡研究专题 +
125 卡验收板 + 103 卡补充板，全部执行完毕，标记 H6 完成。

本判据只读校验三板全 done + 专题 Q0–Q4 交付物齐全 + 补充板机制全过。
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]  # .../mrpmes
T = ROOT / "tasknet"
checks = []


def ck(name, ok, detail=""):
    checks.append((name, ok, detail))


def board_done(rel, key="tasks"):
    p = T / rel
    if not p.is_file():
        return False, f"板文件不存在: {rel}"
    b = json.loads(p.read_text(encoding="utf-8"))
    cs = b.get(key, b.get("cards", []))
    if isinstance(cs, dict):
        cs = list(cs.values())
    total = len(cs)
    done = sum(1 for c in cs if c.get("status") == "done")
    return done == total and total > 0, f"{done}/{total} done"


# 1. 专题研究板 85 卡全 done（H6 转出的独立专题）
ok, d = board_done("专题-协同与任务链路设计-20261211/board.json")
ck("专题85卡全done", ok, d)

# 2. 验收板 125 卡全 done
ok, d = board_done("验收-协同与任务链路设计/开发任务卡/board.json", "cards")
ck("验收125卡全done", ok, d)

# 3. 补充板 103 卡全 done
ok, d = board_done("验收-协同与任务链路设计/开发任务卡/补充板/board2.json", "cards")
ck("补充板103卡全done", ok, d)

# 4. 专题 Q0–Q4 交付物齐全
spec = T / "专题-协同与任务链路设计-20261211"
for f in ["Q0-待用户决策.md", "Q1-协同需求矩阵.md", "Q2-协同实体模型.md",
          "Q3-协同交接消息待办关系.md", "Q4-协同与IM群.md"]:
    p = spec / f
    ck(f"交付物 {f}", p.is_file() and p.stat().st_size > 200,
       f"{p.stat().st_size}B" if p.is_file() else "缺失")

# 5. 补充板机制全过（audit 无缺口）
import subprocess
r = subprocess.run(
    ["python3", str(T / "验收-协同与任务链路设计/开发任务卡/gate.py"),
     "--board", "补充板/board2.json", "audit"],
    cwd=str(T / "验收-协同与任务链路设计/开发任务卡"),
    capture_output=True, text=True, timeout=120,
)
ck("补充板audit全过", "ALL PASS" in r.stdout,
   next((l for l in r.stdout.splitlines() if "ALL PASS" in l or "缺口" in l), r.stdout[-80:]))

fails = [n for n, ok, _ in checks if not ok]
for n, ok, d in checks:
    print(f"{'OK' if ok else 'FAIL'} {n}: {d}")
if fails:
    print("H6 CHECK FAIL: " + ",".join(fails))
    raise SystemExit(1)
print("H6 ALL PASS")
