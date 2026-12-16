#!/usr/bin/env bash
# Q38 验收：现场执行页接真库口径（工单 39,035 / 报工 290,635 真，排产占用与阶段投影 0）
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
j()  { python3 -c "import json,sys;d=json.load(sys.stdin);$1"; }
U="http://127.0.0.1:8080/api/tnet/page/execution-summary"

o=$(curl -s "$U" | j "print(d['summary']['orders'])")
r=$(curl -s "$U" | j "print(d['summary']['reports'])")
rl=$(curl -s "$U" | j "print(d['summary']['reportLines'])")
[ "${o}" = "39035" ] && ok "生产工单 ${o}" || ng "工单=${o}（应 39035）"
[ "${r}" = "290635" ] && ok "报工 ${r}" || ng "报工=${r}（应 290635）"
[ "${rl}" = "290531" ] && ok "报工明细 ${rl}" || ng "报工明细=${rl}"

zero=$(curl -s "$U" | j "
s=d['summary']
ks=['assignments','assignmentResources','resources','completions']
print(sum(int(s[k]) for k in ks))")
[ "${zero}" = "0" ] && ok "排产占用/占用资源/生产资源/阶段投影 合计 ${zero}（执行层全空）" || ng "执行层合计=${zero}（应 0）"

DB="postgres://mrpmes@127.0.0.1:5432/mes_shard_01"
T="11111111-1111-4111-8111-111111111111"
sq=$(/Users/ddt/pgenv18/bin/psql "$DB" -At -c "select count(*) from production_report where tenant_id='$T'" 2>/dev/null)
[ "${sq}" = "${r}" ] && ok "库直查 production_report=${sq} 与端点一致" || ng "库直查=${sq}，端点=${r}"
sq2=$(/Users/ddt/pgenv18/bin/psql "$DB" -At -c "select count(*) from schedule_assignment where tenant_id='$T'" 2>/dev/null)
[ "${sq2}" = "0" ] && ok "库直查 schedule_assignment=0" || ng "库直查=${sq2}"

if curl -s "$U" | grep -q "没有「开始—阶段—结束」"; then ok "note 明写执行段落缺失"; else ng "note 未说明"; fi

left=$(cd client/renderer/src/pages/d/executionVisual && grep -o "DEMO-" *.ts *.tsx *.json 2>/dev/null | wc -l | tr -d ' ')
[ "${left}" = "0" ] && ok "页面目录 DEMO- 已清零（原 13 处）" || ng "仍有 DEMO- ${left} 处"

if node tasknet/scripts/render_click.mjs /page/production --wait-for "真库：生产工单" \
     --expect "报工 290,635" --expect "阶段完成投影 0 条" --absent "DEMO-|DRILL-" >/tmp/q38.log 2>&1; then
  ok "页面命中报工 290,635 与阶段投影 0，且演练编号不外露"
else
  ng "渲染校验失败：$(grep -E '❌' /tmp/q38.log | head -1)"
fi

[ "${FAIL}" = "0" ] && echo "Q38 通过：现场执行页口径为真（报工海量真、执行段落 0），整页标明为演练。" || echo "Q38 未通过"
exit ${FAIL}
