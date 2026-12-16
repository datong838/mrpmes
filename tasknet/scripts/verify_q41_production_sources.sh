#!/usr/bin/env bash
# Q41 验收：需求齐套与生产来源页接真库口径（订单/工单/规格真，来源追溯与占用处置 0）
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
j()  { python3 -c "import json,sys;d=json.load(sys.stdin);$1"; }
U="http://127.0.0.1:8080/api/tnet/page/production-sources-summary"

po=$(curl -s "$U" | j "print(d['summary']['productionOrders'])")
so=$(curl -s "$U" | j "print(d['summary']['salesOrders'])")
sp=$(curl -s "$U" | j "print(d['summary']['specs'])")
rr=$(curl -s "$U" | j "print(d['summary']['routeRevisions'])")
[ "${po}" = "39035" ] && ok "生产工单 ${po}" || ng "工单=${po}（应 39035）"
[ "${so}" = "31734" ] && ok "销售订单 ${so}" || ng "订单=${so}（应 31734）"
[ "${sp}" = "10473" ] && ok "产品规格 ${sp}" || ng "规格=${sp}"
[ "${rr}" = "16661" ] && ok "工艺路线版本 ${rr}" || ng "路线=${rr}"

z=$(curl -s "$U" | j "print(int(d['summary']['sourceOrigins'])+int(d['summary']['bookingDispositions']))")
[ "${z}" = "0" ] && ok "来源追溯 + 占用处置 合计 ${z}（溯源链为空）" || ng "溯源合计=${z}（应 0）"

DB="postgres://mrpmes@127.0.0.1:5432/mes_shard_01"
T="11111111-1111-4111-8111-111111111111"
sq=$(/Users/ddt/pgenv18/bin/psql "$DB" -At -c "select count(*) from production_source_origin where tenant_id='$T'" 2>/dev/null)
[ "${sq}" = "0" ] && ok "库直查 production_source_origin=0 与端点一致" || ng "库直查=${sq}"
sq2=$(/Users/ddt/pgenv18/bin/psql "$DB" -At -c "select count(*) from production_order where tenant_id='$T'" 2>/dev/null)
[ "${sq2}" = "${po}" ] && ok "库直查 production_order=${sq2} 与端点一致" || ng "库直查=${sq2}，端点=${po}"

if curl -s "$U" | grep -q "查不到它从哪张订单"; then ok "note 明写来源链缺失"; else ng "note 未说明"; fi

left=$(cd client/renderer/src/pages/d/productionSourcesVisual && grep -o "DEMO-" *.ts *.tsx *.json 2>/dev/null | wc -l | tr -d ' ')
[ "${left}" = "0" ] && ok "页面目录 DEMO- 已清零（原 8 处）" || ng "仍有 DEMO- ${left} 处"

if node tasknet/scripts/render_click.mjs /page/production-sources --wait-for "真库：销售订单" \
     --expect "生产工单 39,035" --expect "来源追溯 0 条" --absent "DEMO-|DRILL-" >/tmp/q41.log 2>&1; then
  ok "页面命中工单 39,035 与来源追溯 0，且演练编号不外露"
else
  ng "渲染校验失败：$(grep -E '❌' /tmp/q41.log | head -1)"
fi

[ "${FAIL}" = "0" ] && echo "Q41 通过：生产来源页口径为真（订单工单真、溯源链 0），整页标明为演练。" || echo "Q41 未通过"
exit ${FAIL}
