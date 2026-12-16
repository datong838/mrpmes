#!/usr/bin/env bash
# Q68 · 单页验收 /page/fund-plan-preview（期间资金计划）
# 真源：page/fund-plan-preview-reality（fund_plan 0 / allocation 0 / payment 0；客户往来余额 844 行 / 136 客户 / ¥63,731,776）
# 点测：① 首屏真余额 + 编造计划号/金额/对象清零 ② 切 12 月显示未编制
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
R=/page/fund-plan-preview

api=$(curl -s --max-time 10 'http://127.0.0.1:8080/api/tnet/page/fund-plan-preview-reality')
PL=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1])["summary"]["plans"])' "$api" 2>/dev/null || echo '')
LR=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1])["summary"]["ledgerRows"])' "$api" 2>/dev/null || echo '')
LT=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1])["summary"]["ledgerTotal"])' "$api" 2>/dev/null || echo '')
[ "${PL}" = "0" ] && ok "资金计划 0 份" || ng "plans=${PL}"
[ "${LR}" = "844" ] && ok "客户往来余额 844 行 / 合计 ${LT}" || ng "ledgerRows=${LR}"

if node tasknet/scripts/render_click.mjs $R --wait-for "客户往来余额" \
   --expect "63,731,776" --absent "JZ-2026-1|PL-2026-1|瑞和铝业|南山铝业|精工外协|顺达物流|陈启|300,000.00" \
   >/tmp/q68fpk1.log 2>&1; then ok "首屏：真往来余额 + 编造计划号/金额/对象清零"
else ng "首屏：$(grep -E '❌' /tmp/q68fpk1.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-for "客户往来余额" --wait-before 700 \
   --click "2026 年 12 月" --expect "没有编制资金计划" >/tmp/q68fpk2.log 2>&1; then ok "12 月：未编制即空态"
else ng "12 月：$(grep -E '❌' /tmp/q68fpk2.log|head -1|sed 's/^ *//')"; fi

[ "${FAIL}" = "0" ] && echo "单页通过：$R" || echo "单页未通过：$R"
exit ${FAIL}
