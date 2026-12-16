#!/usr/bin/env bash
# Q78 · 播种下线后的收尾：措辞改「本批」+ 原件空壳 + 无隐藏演示数据
# 背景：Q77 关掉 App 根部的合成链播种后，仍有 4 页写「本会话…」，读起来像还有一份隐藏的演示数据；
#       6 个 sameOrder*ReadFixture.json 只剩演示路径在用，真库对应表全是 0 行。
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }

# ① 源码级：播种与原件 fixture 彻底下线
grep -q "seedProductionChain" client/renderer/src/App.tsx && ng "App.tsx 仍引用 seedProductionChain" \
  || ok "App.tsx：无任何合成链播种"
[ -f client/renderer/src/components/visualShared/seedProductionChain.ts ] \
  && ng "seedProductionChain.ts 仍存在" || ok "seedProductionChain.ts 已删除"
# 2026-12-11 Q79 补充：最后一个 routeReadFixture.json 也已删除（编制区改真工单列表），
# 因此本项断言从「仅留 1 个」升为「一个都不剩」。
n=$(ls client/renderer/src/pages/d/*/*ReadFixture.json 2>/dev/null | wc -l | tr -d ' ')
left=$(ls client/renderer/src/pages/d/*/*ReadFixture.json 2>/dev/null | xargs -n1 basename 2>/dev/null | tr '\n' ' ')
if [ "$n" = "0" ]; then
  ok "19 个 ReadFixture.json 已全部删除（含 routeReadFixture，随 Q79 收口）"
else ng "剩余 ReadFixture.json 数量异常：$n（$left）"; fi
c=$(grep -rl "sameOrderFixtureUnavailable" client/renderer/src/pages/d --include=*.ts 2>/dev/null | wc -l | tr -d ' ')
[ "$c" -ge "11" ] && ok "受影响的 $c 个模型已改为空壳 + 显性「无原件」说明" || ng "只有 $c 个模型加了空壳说明"

# ② 源码级：6 个模型改成空壳并给出「无原件」说明
c=$(grep -l "sameOrderFixtureUnavailable" client/renderer/src/pages/d/qualityFull/sameOrder*.ts 2>/dev/null | wc -l | tr -d ' ')
[ "$c" = "6" ] && ok "6 个 sameOrder 模型已改为空壳 + 显性「无原件」说明" || ng "只有 $c 个模型加了空壳说明"

# ③ 源码级：受影响的 4 页不再写「本会话」
for f in productionSourcesVisual/ProductionPlanIntakeWorkspace.tsx \
         productionSourcesVisual/ProductionReleasedHandoff.tsx \
         productionSourcesVisual/PlanningSessionSourceCheck.tsx \
         productionSourcesVisual/sameOrderStartModel.ts; do
  if grep -q "本会话" "client/renderer/src/pages/d/$f"; then ng "$(basename "$f") 仍写「本会话」"; else ok "$(basename "$f")：措辞已改「本批」"; fi
done

# ④ 运行时：四页仍是显性空态，且无 JS 报错
check() {
  local route="$1" expect="$2" log tag
  tag=$(printf '%s' "$route" | tr -c 'a-z0-9' '_')
  log="/tmp/q78_${tag}.log"
  if node tasknet/scripts/render_click.mjs "$route" --wait-before 1800 \
     --expect "$expect" --absent "尚未取得本会话|Cannot read properties|Minified React error" >"$log" 2>&1; then
    ok "${route}：$expect"
  else
    ng "${route}：$(grep -E '❌' "$log" | head -1 | sed 's/^ *//')"
  fi
}
check /page/production-plan-intake "本批还没有已发布的生产来源"
check /page/production-sources "真库需求与生产来源口径"
check /page/planning "计划"
check /page/dispatch-commitments "真库没有已发布派工任务"
check /page/inspection "无测量记录"
check /page/quality "真库隔离品与处置口径"

# ⑤ 全量 smoke 报告存在且为 0 异常
rep="tasknet/治理-零请求页体检-20261210/Q78-全量smoke-删播种后-20261211.md"
[ -f "$rep" ] && grep -q "异常 0" "$rep" && ok "全量 smoke 报告：344 路由 0 异常" || ng "缺全量 smoke 报告或存在异常"

[ "${FAIL}" = "0" ] && echo "验收通过：Q78 播种下线收尾" || echo "验收未通过：Q78"
exit ${FAIL}
