#!/usr/bin/env bash
# Q68 · 批 17 小页验收（2 页）：采购延期交接 / 客户服务
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }

echo "--- /page/purchase-delay-handoff ---"
if node tasknet/scripts/render_click.mjs /page/purchase-delay-handoff --wait-for "采购" \
   --expect "采购核对到货" --absent "2026-[0-9]|华源材料" >/tmp/q68b17a.log 2>&1; then ok "采购延期：编造采购单号/供应商清零"
else ng "采购延期：$(grep -E '❌' /tmp/q68b17a.log|head -1|sed 's/^ *//')"; fi

echo "--- /page/customer-service ---"
if node tasknet/scripts/render_click.mjs /page/customer-service --wait-for "客户服务" \
   --expect "本次办理" --absent "本次案例|本案例" >/tmp/q68b17b.log 2>&1; then ok "客户服务：去掉「案例」措辞"
else ng "客户服务：$(grep -E '❌' /tmp/q68b17b.log|head -1|sed 's/^ *//')"; fi

[ "${FAIL}" = "0" ] && echo "批 17 全部通过" || echo "批 17 存在未通过页"
exit ${FAIL}
