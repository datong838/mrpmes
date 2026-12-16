#!/usr/bin/env bash
# Q68 · 批 10 小页验收（4 页）：采购申请 / 到货差异 / 采购核准 / 报表（已在批9）
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }

echo "--- /page/purchase-request ---"
if node tasknet/scripts/render_click.mjs /page/purchase-request --wait-for "申请" \
   --expect "2026110208" --absent "SQ-2026-018|SQ-2026-021|陈立|李明|1,000 千克|120 件" >/tmp/q68b10a.log 2>&1; then ok "采购申请：接 material-requisition 4,328 张真申请"
else ng "采购申请：$(grep -E '❌' /tmp/q68b10a.log|head -1|sed 's/^ *//')"; fi

echo "--- /page/purchase-arrival-difference-workspace ---"
if node tasknet/scripts/render_click.mjs /page/purchase-arrival-difference-workspace --wait-for "短交" \
   --expect "待对账" --absent "300 千克|280 千克|324 千克|3 捆" >/tmp/q68b10b.log 2>&1; then ok "到货差异：无对账台账即「待对账」"
else ng "到货差异：$(grep -E '❌' /tmp/q68b10b.log|head -1|sed 's/^ *//')"; fi

echo "--- /page/purchase-approval ---"
if node tasknet/scripts/render_click.mjs /page/purchase-approval --wait-for "核准" \
   --expect "0 单" --absent "SQ-2026-018|陈立|600 千克|400 千克|1,000 千克" >/tmp/q68b10c.log 2>&1; then ok "采购核准：申请行 0 行即 0 核准"
else ng "采购核准：$(grep -E '❌' /tmp/q68b10c.log|head -1|sed 's/^ *//')"; fi

[ "${FAIL}" = "0" ] && echo "批 10 全部通过" || echo "批 10 存在未通过页"
exit ${FAIL}
