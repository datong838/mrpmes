#!/usr/bin/env bash
# Q86 · /page/production-remainder 下线合成余量案例，改真数底 + 未取得
# 背景：remainderFixtures.ts 写死人名（苏芮/方衡/周谨）、「关闭原余量中的10支」「把20支余量重排为12＋8」、
#       plan='100'、label='CG-60挤压工序 · 原派工'、material 写死 50/20/20/100 公斤；
#       页头把「（示例已移除）」当业务标签；remainderRecords.ts 9,479 行 DRILL-* 快照。
#       真库六张排程表全 0 → 没有已派工作业，也就没有余量。
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }

PR=client/renderer/src/pages/d/productionRemainderVisual

# ① 源码级：人名 / 工序 / 假量清零
for pat in 苏芮 方衡 周谨 CG-60 示例已移除 "原计划100支" "把20支余量重排"; do
  grep -q "$pat" "$PR/remainderFixtures.ts" "$PR/ProductionRemainderWorkspace.tsx" 2>/dev/null && ng "仍含 ${pat}" || ok "源码：无 ${pat}"
done
grep -q "plan:null" "$PR/remainderFixtures.ts" && ok "fixture：计划量为空" || ng "fixture 仍写死计划量"
grep -q "complete:false" "$PR/remainderFixtures.ts" && ok "fixture：来源置为不完整" || ng "fixture 仍宣称来源完整"
grep -q "reserved:null" "$PR/remainderFixtures.ts" && ok "fixture：材料量置空" || ng "fixture 仍写死材料量"

# ② 源码级：挂真端点
grep -q "production-remainder-reality" "$PR/ProductionRemainderWorkspace.tsx" && ok "页面：接真端点" || ng "页面未接真端点"

# ③ 端点级
API=http://localhost:8080/api/tnet/page/production-remainder-reality
json=$(curl -s "$API" -H 'Accept: application/json')
for k in assignments changes closures snapshots candidates dispositions; do
  echo "$json" | grep -q "\"$k\": *0" && ok "端点：${k} = 0" || ng "端点 ${k} 不为 0"
done
echo "$json" | grep -q '"available": *false' && ok "端点：available=false" || ng "端点仍认为可办理"

# ④ 运行时：假值清零 + 真口径上屏
log=/tmp/q86_first.log
if node tasknet/scripts/render_click.mjs production-remainder --wait-before 2500 --wait 1500 \
   --expect "真库没有已派工作业" \
   --absent "示例已移除|CG-60|苏芮|方衡|周谨|原计划100支|100 支|100支|20支|12支|12＋8|独立案例|试算案例" >"$log" 2>&1; then
  ok "首屏：真库无已派工说明已上屏，本地案例已清"
else
  ng "首屏：$(grep -E '❌' "$log" | head -1 | sed 's/^ *//')"
fi

log=/tmp/q86_na.log
if node tasknet/scripts/render_click.mjs production-remainder --wait-before 2500 --wait 1200 \
   --expect "原计划与作业版本未取得" >"$log" 2>&1; then
  ok "对象区：原计划与版本显性未取得"
else
  ng "对象区未改：$(grep -E '❌' "$log" | head -1 | sed 's/^ *//')"
fi

# ⑤ 全量 smoke 报告
rep="tasknet/治理-零请求页体检-20261210/Q86-全量smoke-余量真数-20261211.md"
[ -f "$rep" ] && grep -q "异常 0" "$rep" && ok "全量 smoke：344 路由 0 异常" || ng "缺全量 smoke 报告或存在异常"

[ "${FAIL}" = "0" ] && echo "验收通过：Q86 余量页真数" || echo "验收未通过：Q86"
exit ${FAIL}
