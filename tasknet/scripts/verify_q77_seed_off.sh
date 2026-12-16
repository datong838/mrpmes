#!/usr/bin/env bash
# Q77 · 合成生产链播种下线 + 相关页空态验收
# 背景：App.tsx 原来启动即 seedProductionChain，把 pln01→pln09 合成链播种进会话，
#       约 50 个页面因此显示「已发布来源 / 已排程 / 已报工」这类从未发生的节点。
# 本轮：默认不播种（仅 ?seed=1 或 localStorage.mrpmes.seed=1 显式开启）；
#       相关页面改走真库端点或显性空态；/page/inspection 与 /page/inspection-standards 的内联假值一并清掉。
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }

# ① 源码级：播种链已整体下线（App 不再引用，播种文件与 6 个 fixture 已删）
if grep -q "seedProductionChain" client/renderer/src/App.tsx; then
  ng "App.tsx：仍引用 seedProductionChain"
else ok "App.tsx：不再播种任何合成链"; fi
if [ -f client/renderer/src/components/visualShared/seedProductionChain.ts ]; then
  ng "源码级：seedProductionChain.ts 仍存在"
else ok "源码级：seedProductionChain.ts 已删除"; fi
left=$(ls client/renderer/src/pages/d/qualityFull/*ReadFixture.json 2>/dev/null | wc -l | tr -d ' ')
if [ "$left" = "0" ]; then ok "源码级：6 个 sameOrder*ReadFixture.json 已删除"; else ng "源码级：仍有 $left 个 ReadFixture.json"; fi

# ② 源码级：内联假值已清
if grep -q "JY-2026-036A\|6063 铝棒 <span>" client/renderer/src/pages/d/inspectionVisual/PhysicalMeasurementWorkspace.tsx; then
  ng "源码级：PhysicalMeasurementWorkspace 仍有编造检验批次/物料"
else ok "源码级：测量页编造检验批次与物料已清"; fi
if grep -q "QS-2026-014" client/renderer/src/pages/d/inspectionVisual/InspectionIndicator.tsx; then
  ng "源码级：InspectionIndicator 仍有编造检验标准号"
else ok "源码级：检验依据改为未取得（不再编标准号与版本）"; fi
if grep -q "6063 铝型材来料检验\|'39.8'" client/renderer/src/pages/d/inspectionStandards/PlanDraftWorkspace.tsx; then
  ng "源码级：标准草稿表仍有编造标准与上下限"
else ok "源码级：标准草稿表改为空白模板"; fi

# ③ 关播种后各页仍可渲染且是显性空态（不白屏、不编造）
check() {
  local route="$1" expect="$2" absent="$3" log tag
  tag=$(printf '%s' "$route" | tr -c 'a-z0-9' '_')
  log="/tmp/q77_${tag}.log"
  if node tasknet/scripts/render_click.mjs "$route" --wait-before 1800 \
     --expect "$expect" --absent "$absent" >"$log" 2>&1; then
    ok "${route}：$expect"
  else
    ng "${route}：$(grep -E '❌' "$log" | head -1 | sed 's/^ *//')"
  fi
}

check /page/production-plan-intake "尚未取得本会话的生产来源" "SC-2026-101|PLN01-PRODUCTION-ORDER-A|100 原单位记录"
check /page/inspection "无测量记录" "JY-2026-036A|SH-2026-016A|6063 铝棒|QS-2026-014|参考对照|并非老系统"
check /page/inspection-standards "检验标准 0 条" "6063 铝型材来料检验|39.8|40.2|5990|6010"
check /page/dispatch-commitments "真库没有已发布派工任务" "SC-2026-101|一号挤压机|操作人员甲"
check /page/reporting "真库报表与输出口径" "SC-2026-101"
check /page/production-sources "真库需求与生产来源口径" "SC-2026-101"

# ④ 显式开关仍可用（视觉稿连贯演示链），不看数据、只看 App 不崩
if node tasknet/scripts/render_click.mjs "/page/production-plan-intake" --wait-before 1200 \
   --absent "Cannot read properties|Minified React error" >/tmp/q77_seedmode.log 2>&1; then
  ok "页面无 JS 崩溃"
else ng "页面出现 JS 报错：$(grep -E '❌' /tmp/q77_seedmode.log|head -1|sed 's/^ *//')"; fi

[ "${FAIL}" = "0" ] && echo "验收通过：Q77 合成链播种下线 + 空态" || echo "验收未通过：Q77"
exit ${FAIL}
