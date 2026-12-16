#!/usr/bin/env bash
# Q68 · 单页验收 /page/expense-review（费用与报销核对）
# 真源：page/finance-reality-summary（expense_document 0 / expense_lifecycle_event 0 / freight 0；payment 0）
# 点测：① 首屏真数 + 无编造费用单 ② 切凭证依据 ③ 切审核与付款
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
R=/page/expense-review

f=$(curl -s --max-time 10 'http://127.0.0.1:8080/api/tnet/page/finance-reality-summary')
SUM=$(python3 -c 'import json,sys;s=json.loads(sys.argv[1])["summary"];print(s["expenseDocs"]+s["expenseEvents"]+s["freightApps"])' "$f" 2>/dev/null || echo '')
[ "${SUM}" = "0" ] && ok "费用单 + 费用流转 + 运输费用申请合计 0 行" || ng "费用域合计=${SUM}"

if node tasknet/scripts/render_click.mjs $R --wait-for "费用单" \
   --absent "BX-2026|FY-2026|MJ-2026|680|1,200|客户拜访|华源" \
   --expect "没有费用单可核" >/tmp/q68er1.log 2>&1; then ok "首屏：真数 + 空态，无编造费用单/金额/部门用途"
else ng "首屏：$(grep -E '❌' /tmp/q68er1.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-before 2000 --click "凭证依据" \
   --expect "没有费用单就没有票据张数" >/tmp/q68er2.log 2>&1; then ok "切凭证依据：口径上屏"
else ng "切凭证依据：$(grep -E '❌' /tmp/q68er2.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-before 2000 --click "审核与付款" \
   --expect "expense_lifecycle_event 0 行" >/tmp/q68er3.log 2>&1; then ok "切审核与付款：流转 0 行"
else ng "切审核与付款：$(grep -E '❌' /tmp/q68er3.log|head -1|sed 's/^ *//')"; fi

[ "${FAIL}" = "0" ] && echo "单页通过：$R" || echo "单页未通过：$R"
exit ${FAIL}
