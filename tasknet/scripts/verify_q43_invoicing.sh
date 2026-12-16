#!/usr/bin/env bash
# Q43 验收：税票登记与期间审核页接真库口径（税票 0 张、期间关账 0，账单明细 102,699 为真）
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
j()  { python3 -c "import json,sys;d=json.load(sys.stdin);$1"; }
U="http://127.0.0.1:8080/api/tnet/page/invoicing-summary"

inv=$(curl -s "$U" | j "
s=d['summary']
print(sum(int(s[k]) for k in ['invoiceLines','officialLines','coverageControls','coverageRevisions']))")
[ "${inv}" = "0" ] && ok "四张发票表合计 ${inv} 条（没有税票落库）" || ng "发票合计=${inv}（应 0）"

cr=$(curl -s "$U" | j "print(d['summary']['closeRuns'])")
rg=$(curl -s "$U" | j "print(d['summary']['reopenGrants'])")
bl=$(curl -s "$U" | j "print(d['summary']['billLines'])")
pd=$(curl -s "$U" | j "print(d['summary']['periods'])")
[ "${cr}" = "0" ] && [ "${rg}" = "0" ] && ok "关账 ${cr} / 重开许可 ${rg}" || ng "关账/重开=${cr}/${rg}"
[ "${bl}" = "102699" ] && ok "销售账单明细 ${bl}（可开票依据）" || ng "账单明细=${bl}（应 102699）"
[ "${pd}" = "1" ] && ok "会计期间 ${pd} 条（LEGACY 兜底）" || ng "期间=${pd}（应 1）"

DB="postgres://mrpmes@127.0.0.1:5432/mes_shard_01"
T="11111111-1111-4111-8111-111111111111"
sq=$(/Users/ddt/pgenv18/bin/psql "$DB" -At -c "select count(*) from ai_invoice_line where tenant_id='$T'" 2>/dev/null)
[ "${sq}" = "0" ] && ok "库直查 ai_invoice_line=0 与端点一致" || ng "库直查=${sq}"

if curl -s "$U" | grep -q "税票一张都没有落库"; then ok "note 明写 0 张税票"; else ng "note 未说明"; fi

left=$(cd client/renderer/src/pages/d/invoicingVisual && grep -o "DEMO-" *.ts *.tsx *.json 2>/dev/null | wc -l | tr -d ' ')
[ "${left}" = "0" ] && ok "页面目录 DEMO- 已清零（原 5 处）" || ng "仍有 DEMO- ${left} 处"

if node tasknet/scripts/render_click.mjs /page/invoicing --wait-for "真库：税票明细" \
     --expect "合计 0 条税票记录" --expect "102,699" --absent "DEMO-|DRILL-" >/tmp/q43.log 2>&1; then
  ok "页面命中「合计 0 条税票记录」与账单明细 102,699，且演练编号不外露"
else
  ng "渲染校验失败：$(grep -E '❌' /tmp/q43.log | head -1)"
fi

[ "${FAIL}" = "0" ] && echo "Q43 通过：开票页口径为真（0 张税票 + 真实可开票依据），整页标明为演练。" || echo "Q43 未通过"
exit ${FAIL}
