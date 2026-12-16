#!/usr/bin/env bash
# Q68 · 单页验收 /page/incoming-handoff-route（来料跨岗交接）
# 真源：page/incoming-handoff-reality（采购 4,070 / 收货 4,610 / 检验 0；取各自最近一单）
# 点测：① 首屏真采购单 ② 切仓储环节显示真收货单
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
R=/page/incoming-handoff-route

api=$(curl -s --max-time 10 'http://127.0.0.1:8080/api/tnet/page/incoming-handoff-reality')
PO=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1])["summary"]["purchaseOrders"])' "$api" 2>/dev/null || echo '')
GR=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1])["summary"]["inboundOrders"])' "$api" 2>/dev/null || echo '')
PN=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1])["latestPurchase"]["orderNo"])' "$api" 2>/dev/null || echo '')
GN=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1])["latestInbound"]["inboundNo"])' "$api" 2>/dev/null || echo '')
[ "${PO}" = "4070" ] && ok "采购单 4,070 张" || ng "purchaseOrders=${PO}"
[ "${GR}" = "4610" ] && ok "收货单 4,610 张" || ng "inboundOrders=${GR}"

if node tasknet/scripts/render_click.mjs $R --wait-for "采购单 2026" \
   --expect "采购单 ${PN}" --absent "CG-2026-018|SH-2026-016|JY-2026-036|8,000 千克|1,000 千克|6063 铝棒" \
   >/tmp/q68ih1.log 2>&1; then ok "首屏：真采购单 ${PN}，编造三段单据清零"
else ng "首屏：$(grep -E '❌' /tmp/q68ih1.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-for "采购单 2026" --wait-before 700 \
   --click "仓储收货" --expect "收货单 ${GN}" >/tmp/q68ih2.log 2>&1; then ok "仓储环节：真收货单 ${GN}"
else ng "仓储：$(grep -E '❌' /tmp/q68ih2.log|head -1|sed 's/^ *//')"; fi

[ "${FAIL}" = "0" ] && echo "单页通过：$R" || echo "单页未通过：$R"
exit ${FAIL}
