#!/usr/bin/env bash
# Q40 验收：费用与报销页接真库口径（费用域 6 张表全 0，老库费用目录仅探针）
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
j()  { python3 -c "import json,sys;d=json.load(sys.stdin);$1"; }
U="http://127.0.0.1:8080/api/tnet/page/expenses-summary"

zero=$(curl -s "$U" | j "
s=d['summary']
ks=['expenseDocuments','lifecycleControls','lifecycleEvents','freightApplications','commissionAllocations','moldMaintenanceAllocations']
print(sum(int(s[k]) for k in ks))")
[ "${zero}" = "0" ] && ok "费用域 6 张表合计 ${zero} 行（一条数据都没有）" || ng "合计=${zero}（应 0）"

lc=$(curl -s "$U" | j "print(d['summary']['legacyFeeCatalog'])")
ld=$(curl -s "$U" | j "print(d['summary']['legacyFeeDetails'])")
em=$(curl -s "$U" | j "print(d['summary']['employees'])")
[ "${lc}" = "1" ] && [ "${ld}" = "1" ] && ok "老库费用目录/明细各 ${lc}/${ld} 行（schema 探针）" || ng "老库费用=${lc}/${ld}（应 1/1）"
[ "${em}" = "4030" ] && ok "在册员工 ${em} 人" || ng "员工=${em}（应 4030）"

DB="postgres://mrpmes@127.0.0.1:5432/mes_shard_01"
T="11111111-1111-4111-8111-111111111111"
sq=$(/Users/ddt/pgenv18/bin/psql "$DB" -At -c "select count(*) from expense_document where tenant_id='$T'" 2>/dev/null)
[ "${sq}" = "0" ] && ok "库直查 expense_document=0 与端点一致" || ng "库直查=${sq}"

if curl -s "$U" | grep -q "没有真实费用数据被导入"; then ok "note 明写老库费用数据未导入"; else ng "note 未说明"; fi

left=$(cd client/renderer/src/pages/d/expensesVisual && grep -o "DEMO-" *.ts *.tsx *.json 2>/dev/null | wc -l | tr -d ' ')
[ "${left}" = "0" ] && ok "页面目录 DEMO- 已清零（原 10 处）" || ng "仍有 DEMO- ${left} 处"

if node tasknet/scripts/render_click.mjs /page/expenses --wait-for "真库：费用单据" \
     --expect "合计 0 条费用记录" --expect "在册员工 4,030 人" --absent "DEMO-|DRILL-" >/tmp/q40.log 2>&1; then
  ok "页面命中「合计 0 条费用记录」与员工数，且演练编号不外露"
else
  ng "渲染校验失败：$(grep -E '❌' /tmp/q40.log | head -1)"
fi

[ "${FAIL}" = "0" ] && echo "Q40 通过：费用页口径为真（0 条费用 + 老库未导入写明），整页标明为演练。" || echo "Q40 未通过"
exit ${FAIL}
