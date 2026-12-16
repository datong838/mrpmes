#!/usr/bin/env bash
# Q68 批 7 验收：期间审阅 / 工资条申诉 / 能源分摊比例 三页
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }

check() {
  if node tasknet/scripts/render_click.mjs "$1" --absent "$2" ${3:+--expect "$3"} >/tmp/q68i.log 2>&1; then ok "$4"
  else ng "$4：$(grep -E '❌' /tmp/q68i.log|head -1|sed 's/^ *//')"; fi
}

check /page/period-review 'CL-2026|PC-2026|RQ-2026|128,400|246,000|周宁|罗敏|吴桐|王岚|韩斌' '合同期间' '期间审阅页（无编造预检事项/关闭记录/金额/人名）'
check /page/payslip-appeal 'PR-2026|YW-2026|李明|周航|6,000' '工资单' '工资条申诉页（无编造工资条/申诉单/人名）'
check /page/energy-sharing 'FT-2026|12,000|0\.68|何静|罗成' '无可分摊' '能源分摊比例页（无编造总表/分摊行/人名）'

# 端点对账
python3 - "$(curl -s --max-time 8 http://127.0.0.1:8080/api/tnet/page/period-close-summary)" \
          "$(curl -s --max-time 8 http://127.0.0.1:8080/api/tnet/energy-sharing/shares)" <<'PY' || FAIL=1
import json,sys
p=(json.loads(sys.argv[1]).get('summary') or {})
e=json.loads(sys.argv[2])
ok = p.get('closeRuns')==0 and p.get('precheckRuns')==0 and p.get('closeReceipts')==0 and e.get('total')==0
print(('  ✅ ' if ok else '  ❌ ')+f"关账 {p.get('closeRuns')} / 预检 {p.get('precheckRuns')} / 回执 {p.get('closeReceipts')}；分摊分享 {e.get('total')} 条")
if not ok: raise SystemExit(1)
PY

[ "${FAIL}" = "0" ] && echo "Q68 批 7 通过：三页去假值。" || echo "Q68 批 7 未通过"
exit ${FAIL}
