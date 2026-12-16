#!/usr/bin/env bash
# Q68 · 单页验收 /page/payroll-correction（本人工资更正草稿）
# 真源：page/finance-reality-summary（payroll_run 1 / line 1 占位；adjustment 0 / statement 0 / allocation 0 / appeal 0）
# 点测：① 首屏真数 + 无编造工资单/金额/人名 ② 切更正草稿 ③ 切后续核对
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
R=/page/payroll-correction

f=$(curl -s --max-time 10 'http://127.0.0.1:8080/api/tnet/page/finance-reality-summary')
SUM=$(python3 -c 'import json,sys;s=json.loads(sys.argv[1])["summary"];print(s["payrollAdjustments"]+s["payrollStatements"]+s["payrollAllocations"])' "$f" 2>/dev/null || echo '')
[ "${SUM}" = "0" ] && ok "调整单 + 工资条 + 支付分摊合计 0 行" || ng "工资更正相关合计=${SUM}"

if node tasknet/scripts/render_click.mjs $R --wait-for "工资单" \
   --absent "PR-2026|GZ-2026|JC-2026|何静|周航|韩冰|6,000|6,200|200\.00|2026 年 10 月" \
   --expect "没有工资条" >/tmp/q68pc1.log 2>&1; then ok "首屏：真数 + 空态，无编造单号/金额/人名"
else ng "首屏：$(grep -E '❌' /tmp/q68pc1.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-before 2500 --click "更正草稿" \
   --expect "payroll_adjustment" >/tmp/q68pc2.log 2>&1; then ok "切更正草稿：落表口径上屏"
else ng "切更正草稿：$(grep -E '❌' /tmp/q68pc2.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-before 2500 --click "后续核对" \
   --expect "payroll_appeal 0 行" >/tmp/q68pc3.log 2>&1; then ok "切后续核对：申诉/核对 0 行"
else ng "切后续核对：$(grep -E '❌' /tmp/q68pc3.log|head -1|sed 's/^ *//')"; fi

[ "${FAIL}" = "0" ] && echo "单页通过：$R" || echo "单页未通过：$R"
exit ${FAIL}
