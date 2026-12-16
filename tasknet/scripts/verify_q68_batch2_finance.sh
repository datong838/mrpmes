#!/usr/bin/env bash
# Q68 批 2 验收：信用审核 / 表计换表 / 资金计划对照 / 工资审阅 四页去假业务值
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }

check() { # route absent label
  if node tasknet/scripts/render_click.mjs "$1" --absent "$2" >/tmp/q68c.log 2>&1; then ok "$3"; else ng "$3：$(grep -E '❌' /tmp/q68c.log|head -1|sed 's/^ *//')"; fi
}

check /page/customer-credit-review 'XS-2026|¥\s?[0-9]{3}|周宁|林明|1,643' '客户信用审核页（无编好的额度/账龄/人名）'
check /page/meter-replacement    'DB-2026|16,220|18,420|曹阳|何静|顾超|JZ-2026|HB-2026' '表计换表页（无编好的表号/读数/人名）'
check /page/fund-plan-compare    'FP-2026|¥\s?[0-9]{3}|周敏|郑昊' '资金计划对照页（无编好的计划号/金额/人名）'
check /page/payroll-review       'SH-2026|FB-2026|FK-2026|¥\s?[0-9]{3}|周航|韩冰|何静' '工资审阅页（无编好的工资单/金额/人名）'

# 四页都要能上屏真口径
expect() { # route regex label
  if node tasknet/scripts/render_click.mjs "$1" --expect "$2" >/tmp/q68d.log 2>&1; then ok "$3"; else ng "$3：$(grep -E '❌' /tmp/q68d.log|head -1|sed 's/^ *//')"; fi
}
expect /page/customer-credit-review '无法判断 · 缺信用政策' '信用页上屏「无法判断·缺信用政策」'
expect /page/meter-replacement    '在用表计' '表计页上屏「在用表计 0 个」'
expect /page/fund-plan-compare    '没有资金计划待办' '资金对照页上屏空态说明'
expect /page/payroll-review       '工资单' '工资页上屏真实工资单张数'

[ "${FAIL}" = "0" ] && echo "Q68 批 2 通过：四页改为真库口径 + 空态。" || echo "Q68 批 2 未通过"
exit ${FAIL}
