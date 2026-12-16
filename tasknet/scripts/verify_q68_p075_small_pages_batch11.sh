#!/usr/bin/env bash
# Q68 · 批 11 小页验收（3 页）：工资来源 / 工资疑问 / 离线队列
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }

echo "--- /page/payroll-sources ---"
if node tasknet/scripts/render_click.mjs /page/payroll-sources --wait-for "工资草算来源" \
   --expect "455,534 行" --absent "GS-2026-0132|168 小时|30 元/小时|5,040|500.00|王强|周航|赵磊|林薇" >/tmp/q68b11a.log 2>&1; then ok "工资来源：真工时 455,534 行 + 金额未取得"
else ng "工资来源：$(grep -E '❌' /tmp/q68b11a.log|head -1|sed 's/^ *//')"; fi

echo "--- /page/mobile-payroll-question ---"
if node tasknet/scripts/render_click.mjs /page/mobile-payroll-question --wait-for "工资疑问" \
   --expect "没有可关联的工资单" --absent "PR-2026-0132|李明|EMP-2026-024|周航|YW-2026-0166" >/tmp/q68b11b.log 2>&1; then ok "工资疑问：无工资单 + 编造单号/人名清零"
else ng "工资疑问：$(grep -E '❌' /tmp/q68b11b.log|head -1|sed 's/^ *//')"; fi

echo "--- /page/offline-queue ---"
if node tasknet/scripts/render_click.mjs /page/offline-queue --wait-for "离线" \
   --expect "未编号" --absent "SC-2026-026|XJ-2026-012|SH-2026-016|GC-2026-008|60 支" >/tmp/q68b11c.log 2>&1; then ok "离线队列：四状态口径保留，编造单号清零"
else ng "离线队列：$(grep -E '❌' /tmp/q68b11c.log|head -1|sed 's/^ *//')"; fi

[ "${FAIL}" = "0" ] && echo "批 11 全部通过" || echo "批 11 存在未通过页"
exit ${FAIL}
