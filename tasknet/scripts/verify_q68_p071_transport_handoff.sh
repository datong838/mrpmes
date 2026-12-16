#!/usr/bin/env bash
# Q68 · 单页验收 /page/transport-handoff（配车与运输交接）
# 真源：page/orderSecondDelivery/list（实测 5,369 单未交；取前 2 单）
# 点测：① 首屏真客户名 ② 无编造运输单号/车牌/司机/吨数
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
R=/page/transport-handoff

api=$(curl -s --max-time 10 'http://127.0.0.1:8080/api/tnet/page/orderSecondDelivery/list?pageSize=2')
NO=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1])["rows"][0]["orderNo"])' "$api" 2>/dev/null || echo '')
CU=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1])["rows"][0]["customerName"])' "$api" 2>/dev/null || echo '')
[ -n "${NO}" ] && ok "真未交订单 ${NO}" || ng "端点无数据"

if node tasknet/scripts/render_click.mjs $R --wait-for "未交" \
   --expect "${CU:0:4}" --absent "YS-2026-018|YS-2026-016|XS-2026-018-B1|F2318|陈师傅|12 吨" \
   >/tmp/q68th1.log 2>&1; then ok "首屏：真客户与未交量，编造运输单/车牌/司机清零"
else ng "首屏：$(grep -E '❌' /tmp/q68th1.log|head -1|sed 's/^ *//')"; fi

[ "${FAIL}" = "0" ] && echo "单页通过：$R" || echo "单页未通过：$R"
exit ${FAIL}
