#!/usr/bin/env bash
# Q44 验收：运输、签收、退回与费用页接真库口径（发货 7,359 真，运输/签收/退回/运费 0）
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
j()  { python3 -c "import json,sys;d=json.load(sys.stdin);$1"; }
U="http://127.0.0.1:8080/api/tnet/page/transport-delivery-summary"

sh=$(curl -s "$U" | j "print(d['summary']['shipments'])")
sl=$(curl -s "$U" | j "print(d['summary']['shipmentLines'])")
sf=$(curl -s "$U" | j "print(d['summary']['shipmentFlows'])")
[ "${sh}" = "7359" ] && ok "老库发货单 ${sh} 张" || ng "发货单=${sh}（应 7359）"
[ "${sl}" = "31661" ] && ok "发货明细 ${sl}" || ng "明细=${sl}（应 31661）"
[ "${sf}" = "44176" ] && ok "发货流水 ${sf}" || ng "流水=${sf}（应 44176）"

z=$(curl -s "$U" | j "print(int(d['summary']['pickBalances'])+int(d['summary']['freightApplications']))")
[ "${z}" = "0" ] && ok "运输单 + 运费费用申请 合计 ${z}（运输环节空白）" || ng "合计=${z}（应 0）"

DB="postgres://mrpmes@127.0.0.1:5432/mes_shard_01"
T="11111111-1111-4111-8111-111111111111"
sq=$(/Users/ddt/pgenv18/bin/psql "$DB" -At -c "select count(*) from transport_freight_expense_application where tenant_id='$T'" 2>/dev/null)
[ "${sq}" = "0" ] && ok "库直查 freight_application=0 与端点一致" || ng "库直查=${sq}"
sq2=$(/Users/ddt/pgenv18/bin/psql "$DB" -At -c "select count(*) from records_data where tenant_id='$T' and kind='legacy.full.xsfhdml'" 2>/dev/null)
[ "${sq2}" = "${sh}" ] && ok "库直查 xsfhdml=${sq2} 与端点一致" || ng "库直查=${sq2}，端点=${sh}"

if curl -s "$U" | grep -q "运输与签收环节没有记录"; then ok "note 明写运输签收空白"; else ng "note 未说明"; fi

left=$(cd client/renderer/src/pages/d/transportDeliveryVisual && grep -o "DEMO-" *.ts *.tsx *.json 2>/dev/null | wc -l | tr -d ' ')
[ "${left}" = "0" ] && ok "页面目录 DEMO- 已清零（原 4 处）" || ng "仍有 DEMO- ${left} 处"

if node tasknet/scripts/render_click.mjs /page/transport-delivery --wait-for "真库：老库发货单" \
     --expect "发货单 7,359 张" --expect "运费费用申请 0 条" --absent "DEMO-|DRILL-" >/tmp/q44.log 2>&1; then
  ok "页面命中发货 7,359 与运费 0，且演练编号不外露"
else
  ng "渲染校验失败：$(grep -E '❌' /tmp/q44.log | head -1)"
fi

[ "${FAIL}" = "0" ] && echo "Q44 通过：运输交付页口径为真（发货真、运输签收 0），整页标明为演练。" || echo "Q44 未通过"
exit ${FAIL}
