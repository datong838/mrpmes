#!/usr/bin/env bash
# Q68 · 批 14 小页验收（2 页）：库存账（明细/序时/进出存） / 收货工作区待定价队列
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }

echo "--- /page/stock-ledger ---"
if node tasknet/scripts/render_click.mjs /page/stock-ledger --wait-for "库存" \
   --expect "表格为空" --absent "RC-2026-031|LL-2026-040|PD-2026-011|WH-03 成品仓|6063 型材坯 6m" >/tmp/q68b14a.log 2>&1; then ok "库存账：三张表的内置样例清零，明写未承接"
else ng "库存账：$(grep -E '❌' /tmp/q68b14a.log|head -1|sed 's/^ *//')"; fi

echo "--- /page/warehouse ---"
if node tasknet/scripts/render_click.mjs /page/warehouse --wait-for "待定价收货队列" \
   --expect "金额未定" --absent "SH-2026-016|SH-2026-019|SH-2026-021|CG-2026-018|WW-2026-006|7.6 吨|780 卷" >/tmp/q68b14b.log 2>&1; then ok "收货工作区：待定价队列改读真收货单"
else ng "收货工作区：$(grep -E '❌' /tmp/q68b14b.log|head -1|sed 's/^ *//')"; fi

[ "${FAIL}" = "0" ] && echo "批 14 全部通过" || echo "批 14 存在未通过页"
exit ${FAIL}
