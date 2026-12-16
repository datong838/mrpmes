#!/usr/bin/env bash
# Q37 验收：工程变更页接真库口径（变更计划/目标全 0，可变更底数 spec 10,473 / 路线 16,661 是真的）
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
j()  { python3 -c "import json,sys;d=json.load(sys.stdin);$1"; }
U="http://127.0.0.1:8080/api/tnet/page/engineering-change-summary"

zero=$(curl -s "$U" | j "
s=d['summary']
ks=['changePlans','changeTargets','bundleConversions','orderChanges']
print(sum(int(s[k]) for k in ks))")
[ "${zero}" = "0" ] && ok "变更计划/目标/包转换/订单变更 合计 ${zero} 条（一次都没发起过）" || ng "合计=${zero}（应 0）"

sp=$(curl -s "$U" | j "print(d['summary']['specs'])")
rr=$(curl -s "$U" | j "print(d['summary']['routeRevisions'])")
rs=$(curl -s "$U" | j "print(d['summary']['routeSteps'])")
[ "${sp}" = "10473" ] && ok "产品规格 ${sp} 条" || ng "产品规格=${sp}（应 10473）"
[ "${rr}" = "16661" ] && ok "工艺路线版本 ${rr}" || ng "路线版本=${rr}（应 16661）"
[ "${rs}" = "16493" ] && ok "工序 ${rs} 条" || ng "工序=${rs}（应 16493）"

DB="postgres://mrpmes@127.0.0.1:5432/mes_shard_01"
T="11111111-1111-4111-8111-111111111111"
sq=$(/Users/ddt/pgenv18/bin/psql "$DB" -At -c "select count(*) from engineering_change_plan where tenant_id='$T'" 2>/dev/null)
[ "${sq}" = "0" ] && ok "库直查 engineering_change_plan=0 与端点一致" || ng "库直查=${sq}"
sq2=$(/Users/ddt/pgenv18/bin/psql "$DB" -At -c "select count(*) from route_revision where tenant_id='$T'" 2>/dev/null)
[ "${sq2}" = "${rr}" ] && ok "库直查 route_revision=${sq2} 与端点一致" || ng "库直查=${sq2}，端点=${rr}"

if curl -s "$U" | grep -q "一次变更都没有发起过"; then ok "note 明写 0 次变更"; else ng "note 未说明"; fi

left=$(cd client/renderer/src/pages/d/engineeringChangeVisual && grep -o "DEMO-" *.ts *.tsx *.json 2>/dev/null | wc -l | tr -d ' ')
[ "${left}" = "0" ] && ok "页面目录 DEMO- 已清零（原 13 处）" || ng "仍有 DEMO- ${left} 处"

if node tasknet/scripts/render_click.mjs /page/engineering-change --wait-for "真库：工程变更计划" \
     --expect "一次变更都没有发起过" --expect "产品规格 10,473" --absent "DEMO-|DRILL-" >/tmp/q37.log 2>&1; then
  ok "页面命中 0 次变更与规格 10,473，且演练编号不外露"
else
  ng "渲染校验失败：$(grep -E '❌' /tmp/q37.log | head -1)"
fi

[ "${FAIL}" = "0" ] && echo "Q37 通过：工程变更页口径为真（0 次变更 + 真实可变更底数），整页标明为演练。" || echo "Q37 未通过"
exit ${FAIL}
