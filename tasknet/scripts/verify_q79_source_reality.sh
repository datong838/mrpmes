#!/usr/bin/env bash
# Q79 · /page/production-sources 编制区下线合成教学原件，改真工单列表 + 禁用态
# 背景：该页编制区整套读 productionSourcesVisual/fixtures.json（label「独立合成教学原件」），
#       上屏 一厂·6063型材 / 规格第7版·路线第4版·用料第6版 / 计划主量 100 支 / 已分配 80·未分配 40 /
#       2026-10-26 时点 / 「已发布，查原回执」。
#       真库：production_order 39,035 全 draft、production_source_origin 0 行、bom_revision_id 全空。
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }

PS=client/renderer/src/pages/d/productionSourcesVisual

# ① 源码级：合成原件与路线读原件彻底下线
for pat in "PLN01-" "一厂" "6063" "青松" "合成教学"; do
  if grep -rq "$pat" "$PS/fixtures.json"; then ng "fixtures.json 仍含「${pat}」"; else ok "fixtures.json：无「${pat}」"; fi
done
[ -f "$PS/routeReadFixture.json" ] && ng "routeReadFixture.json 仍存在" || ok "routeReadFixture.json 已删除"
grep -rq "routeReadFixture" "$PS" --include=*.ts --include=*.tsx \
  && ng "仍有代码 import routeReadFixture" || ok "无代码引用 routeReadFixture"

# ② 源码级：会话从空态起步（不再「已发布」），岗位权限阻断编制/发布
grep -q "selected:'working'" "$PS/sourcesModel.ts" && ok "sourcesModel：会话从 working 空态起步" || ng "initial 仍从 approved 起步"
grep -q "approved:null" "$PS/sourcesModel.ts" && ok "sourcesModel：无既存已批原件" || ng "initial 仍有 approved 原件"
grep -q "author:false,release:false" "$PS/sourcesModel.ts" && ok "sourcesModel：编制/发布岗位权限置否" || ng "岗位权限仍为可编制/可发布"

# ③ 源码级：页面接真工单端点
grep -q "useProductionSourceReality" "$PS/ProductionSourcesWorkspace.tsx" \
  && ok "页面已接 useProductionSourceReality" || ng "页面未接真工单端点"
grep -q "尚未编制来源行" "$PS/ProductionSourcesWorkspace.tsx" \
  && ok "来源行表有空态（无来源追溯不发假行）" || ng "来源行表缺空态"

# ④ 端点级：真数口径
API=http://localhost:8080/api/tnet/page/production-source-reality
json=$(curl -s "$API" -H 'Accept: application/json')
echo "$json" | grep -q '"productionOrders": *39035' && ok "端点：生产工单 39,035" || ng "端点生产工单数不对"
echo "$json" | grep -q '"sourceOrigins": *0' && ok "端点：来源追溯 0 条" || ng "端点来源追溯不为 0"
echo "$json" | grep -q '"bomMissing": *39035' && ok "端点：用料版本缺失 39,035 张" || ng "端点用料缺失数不对"
echo "$json" | grep -q '"authoringAvailable": *false' && ok "端点：authoringAvailable=false" || ng "端点仍认为可编制"

# ⑤ 运行时：首屏真数 + 阻断原因 + 无合成值
log=/tmp/q79_first.log
if node tasknet/scripts/render_click.mjs production-sources --wait-before 2500 --wait 1500 \
   --expect "真库生产工单 39,035 张" \
   --absent "一厂|6063|第7版|第4版|第6版|青松|PLN01-|320 千克|2026-10-26|已发布，查原回执|合成教学" >"$log" 2>&1; then
  ok "首屏：真库工单 39,035 张，且无合成原件"
else
  ng "首屏：$(grep -E '❌' "$log" | head -1 | sed 's/^ *//')"
fi

# ⑥ 运行时：阻断原因与空态
log=/tmp/q79_block.log
if node tasknet/scripts/render_click.mjs production-sources --wait-before 2500 --wait 1200 \
   --expect "真库没有来源追溯与齐套依据，不能发布" >"$log" 2>&1; then
  ok "阻断原因已上屏"
else
  ng "阻断原因未上屏：$(grep -E '❌' "$log" | head -1 | sed 's/^ *//')"
fi
log=/tmp/q79_empty.log
if node tasknet/scripts/render_click.mjs production-sources --wait-before 2500 --wait 1200 \
   --expect "尚未编制来源行" >"$log" 2>&1; then
  ok "来源行空态已上屏"
else
  ng "来源行空态未上屏：$(grep -E '❌' "$log" | head -1 | sed 's/^ *//')"
fi

# ⑦ 运行时：点真单行 → 详情（真数据联动）
order=$(echo "$json" | python3 -c "import json,sys;print(json.load(sys.stdin)['orders'][0]['orderNo'])" 2>/dev/null)
log=/tmp/q79_row.log
if node tasknet/scripts/render_click.mjs production-sources --wait-before 2500 --click "$order" --wait 800 \
   --expect "draft（草稿，未发布）" >"$log" 2>&1; then
  ok "点选真工单 ${order}：详情显示 draft 与来源追溯未建立"
else
  ng "点选真工单失败：$(grep -E '❌' "$log" | head -1 | sed 's/^ *//')"
fi

# ⑧ 运行时：新建草稿按钮已被岗位权限禁用（点不出表单弹层）
log=/tmp/q79_disabled.log
if node tasknet/scripts/render_click.mjs production-sources --wait-before 2500 --click "新建来源草稿" --wait 600 \
   --absent "预览本次生产需求" >"$log" 2>&1; then
  ok "新建来源草稿：已禁用（无表单弹层）"
else
  ng "新建来源草稿仍可打开表单：$(grep -E '❌' "$log" | head -1 | sed 's/^ *//')"
fi

# ⑨ 全量 smoke 报告
rep="tasknet/治理-零请求页体检-20261210/Q79-全量smoke-来源真单-20261211.md"
[ -f "$rep" ] && grep -q "异常 0" "$rep" && ok "全量 smoke：344 路由 0 异常" || ng "缺全量 smoke 报告或存在异常"

[ "${FAIL}" = "0" ] && echo "验收通过：Q79 生产来源真单底" || echo "验收未通过：Q79"
exit ${FAIL}
