#!/usr/bin/env bash
# Q68 批 1 验收：资金/报价/税务审阅五页从「编好的计划号与金额」改为「真库口径 + 空态」
#   /page/cash-forecast-review  /page/receivable-preview  /page/quote-review  /page/tax-comparison  /page/quote-entry
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }

# ① 新端点必须给全 0 口径（除 payroll 占位与客户数）
api=$(curl -s --max-time 8 "http://127.0.0.1:8080/api/tnet/page/finance-reality-summary")
python3 - "$api" <<'PY' || FAIL=1
import json,sys
d=json.loads(sys.argv[1]); s=d.get('summary') or {}
zero=['fundPlans','fundPlanLines','cashMovements','payments','quotes','quoteLines','quoteRevisions','taxDocs','creditPolicies','receivableRuns']
bad=[f'{k}={s.get(k)}' for k in zero if s.get(k)!=0]
ok = not bad and s.get('payrollRuns')==1 and s.get('payrollLines')==1 and s.get('customers')==35
print(('  ✅ ' if ok else '  ❌ ')+f"资金/报价/税务/信用 全 0；工资单 1 行占位；客户身份 {s.get('customers')}")
if not ok: print('     '+'; '.join(bad)); raise SystemExit(1)
PY

# ② 五页不再出现编好的编号/金额/人名
check() { # route absent-regex expect-regex label
  if node tasknet/scripts/render_click.mjs "$1" --absent "$2" --expect "$3" >/tmp/q68b.log 2>&1; then
    ok "$4"
  else ng "$4：$(grep -E '❌' /tmp/q68b.log|head -1|sed 's/^ *//')"; fi
}
check /page/cash-forecast-review 'JZ-2026|¥\s?[0-9]{3}|林明|陈启' '资金计划 [0-9]+ 个' '资金预测审阅页（无 JZ-2026/金额/人名）'
check /page/receivable-preview   'JS-2026|¥\s?[0-9]{3}|周宁|林明' '老库结算单' '应收预览页（无 JS-2026/金额/人名）'
check /page/quote-review         'BJ-2026|¥\s?[0-9]{3}|A-01'        '库里没有可审的报价' '报价审阅页（无 BJ-2026/金额/型号）'
check /page/tax-comparison       'BJ-2026|瑞和|刘洋|王岚|11,300'      '税票' '税负对照页（无 BJ-2026/客户/人名）'
check /page/quote-entry          'BJ-2026|A-01|B-02|290,000'         '本次报价草稿' '报价录入页（空行起手）'

[ "${FAIL}" = "0" ] && echo "Q68 批 1 通过：五页改真库口径 + 空态，编好的编号/金额/人名清零。" || echo "Q68 批 1 未通过"
exit ${FAIL}
