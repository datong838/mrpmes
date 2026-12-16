#!/usr/bin/env bash
# Q68 · 单页验收 /page/payslip-preview（本人工资明细）
# 真源：page/finance-reality-summary（payroll_run 1 / line 1 占位；statement 0 / appeal 0）
# 点测：① 首屏真数 + 无编造工资条 ② 填疑问 → 预览草稿（不发送）
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
R=/page/payslip-preview

api=$(curl -s --max-time 10 'http://127.0.0.1:8080/api/tnet/page/finance-reality-summary')
STMT=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1])["summary"]["payrollStatements"])' "$api" 2>/dev/null || echo '')
[ "${STMT}" = "0" ] && ok "工资条 0 份" || ng "payrollStatements=${STMT}"

if node tasknet/scripts/render_click.mjs $R --wait-for "工资条" \
   --absent "PR-2026-0101|李明|EMP-2026|6,800|周航|YW-2026-0168|5,000 元" --expect "没有工资条" >/tmp/q68psp1.log 2>&1; then ok "首屏：真数 + 空态，无编造工资单/金额/人名"
else ng "首屏：$(grep -E '❌' /tmp/q68psp1.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-before 2000 --type "例如：请核对计件数量|请核对计件数量" \
   --click "预览疑问" --expect "疑问草稿（未编号）" >/tmp/q68psp2.log 2>&1; then ok "疑问草稿：本地预览、不发送不建申诉"
else ng "疑问草稿：$(grep -E '❌' /tmp/q68psp2.log|head -1|sed 's/^ *//')"; fi

[ "${FAIL}" = "0" ] && echo "单页通过：$R" || echo "单页未通过：$R"
exit ${FAIL}
