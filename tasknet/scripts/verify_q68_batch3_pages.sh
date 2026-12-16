#!/usr/bin/env bash
# Q68 批 3 验收：库位主数据 / 手工输入单号 / 统计小助手 三页去假业务值
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }

check() { # route absent expect label
  if node tasknet/scripts/render_click.mjs "$1" --absent "$2" ${3:+--expect "$3"} >/tmp/q68e.log 2>&1; then
    ok "$4"
  else ng "$4：$(grep -E '❌' /tmp/q68e.log|head -1|sed 's/^ *//')"; fi
}

check /page/location-master 'LB-2026|RC-2026|LL-2026|周敏|李伟|R-AB-' '库里还没有库位台账' '库位主数据页（无编造库位/批号/人名）'
check /page/scan-fallback   'SC-2026-026|6063 型材 · 计划 100 支' '' '手工输入单号页（无魔数对照单号）'
check /page/quick-stats     'XS-2026-1|宏建门窗|精工幕墙|南方装饰|金辉工业|远洋幕墙' '0 行参与' '统计小助手（四份来源清空并说明）'

# 单号查询必须真调端点：真单号能查回库里那张单
api=$(curl -s --max-time 8 "http://127.0.0.1:8080/api/tnet/page/orderTrace?orderNo=2023010001")
python3 - "$api" <<'PY' || FAIL=1
import json,sys
d=json.loads(sys.argv[1]); o=d.get('order') or {}
ok = o.get('orderNo')=='2023010001' and bool(o.get('customerName'))
print(('  ✅ ' if ok else '  ❌ ')+f"orderTrace 返回真单：{o.get('orderNo')} / {o.get('customerName')} / 明细 {(d.get('lines') or {}).get('count')}")
if not ok: raise SystemExit(1)
PY

[ "${FAIL}" = "0" ] && echo "Q68 批 3 通过：三页去假值，单号查询改真端点。" || echo "Q68 批 3 未通过"
exit ${FAIL}
