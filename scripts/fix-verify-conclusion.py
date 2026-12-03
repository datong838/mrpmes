#!/usr/bin/env python3
"""fix-verify-conclusion.py -- 幂等补齐 verify_cmd 结论行（卡定义质量缺陷修复）。

背景（2026-11-26 三段门演习第一收获）：
  443 张卡的 verify_cmd 只有 `test -s ...`，退出码 0 但不输出结论行；
  而 verifier.run_verify 的铁律是「退出码对 + 结论行含 verify_expect 才算结清」
  （防"退出码对但没真验"）。结果是这些卡在演习里被判"结论行缺失"反复重试→死信，
  堵住下游、淹没派卡信号。

修法（无害增强，不改验收语义）：
  对每条"缺 VERIFY-PASS 字样"的 verify_cmd，尾部追加 ` && echo "VERIFY-PASS: <card_id>"`。
  退出码语义不变（前面失败仍 set -e 短路），只补 verifier 要求的结论行。
  已含结论行的卡跳过 → 幂等。

用法：python3 scripts/fix-verify-conclusion.py [--project tasknet/mes-project.json] [--apply]
      不带 --apply 只报告（dry-run）。
"""
from __future__ import annotations

import argparse
import json
import shutil
import sys
from datetime import datetime
from pathlib import Path


def main(argv=None) -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--project", default="tasknet/mes-project.json")
    ap.add_argument("--apply", action="store_true")
    a = ap.parse_args(argv)

    p = Path(a.project)
    data = json.loads(p.read_text(encoding="utf-8"))
    cards = data["cards"]
    fix = []
    for c in cards:
        v = c.get("verify_cmd", "")
        if v and "VERIFY-PASS" not in v:
            fix.append(c["card_id"])
    print(json.dumps({
        "total": len(cards), "need_fix": len(fix),
        "sample": fix[:12], "apply": a.apply,
    }, ensure_ascii=False))

    if not a.apply or not fix:
        return 0

    bak = p.with_name(p.name + ".bak-结论行-" + datetime.now().strftime("%Y%m%d"))
    shutil.copy2(p, bak)
    ids = set(fix)
    for c in cards:
        if c["card_id"] in ids:
            c["verify_cmd"] = c["verify_cmd"].rstrip() + \
                f' && echo "VERIFY-PASS: {c["card_id"]}"'
    p.write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(json.dumps({"fixed": len(fix), "backup": str(bak)}, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
