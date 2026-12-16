#!/usr/bin/env bash
# Q68 · 批 19 小页验收（2 页）：销售业务费结算 / 工资发布与清偿
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }

echo "--- /page/sales-fee-settlement ---"
if node tasknet/scripts/render_click.mjs /page/sales-fee-settlement --wait-for "业务费" \
   --expect "政策未配置" --absent "V4|2026-07-01|18,600|SP-01|2026-11" >/tmp/q68b19a.log 2>&1; then ok "业务费结算：名单清空、政策未配置、无编造金额"
else ng "业务费结算：$(grep -E '❌' /tmp/q68b19a.log|head -1|sed 's/^ *//')"; fi

echo "--- /page/payroll-settlement ---"
if node tasknet/scripts/render_click.mjs /page/payroll-settlement --wait-for "工资发布" \
   --expect "0 项" --absent "PR-2026-0101|3 项|2026 年 9—10 月" >/tmp/q68b19b.log 2>&1; then ok "工资发布：无工资单即 0 待办"
else ng "工资发布：$(grep -E '❌' /tmp/q68b19b.log|head -1|sed 's/^ *//')"; fi

[ "${FAIL}" = "0" ] && echo "批 19 全部通过" || echo "批 19 存在未通过页"
exit ${FAIL}
