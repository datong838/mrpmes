#!/usr/bin/env bash
# Q83 · 剩余 10 页上屏编造单号清零（Q82 扫 344 份正文发现）
# 覆盖：productionProgress / scheduleStore 种子方案 / 检验抽样 / 移动交接 / 盲盘 / 设备同步 /
#       能源分摊 / 价格风险 / 检验测量复核 / 采购到货差异
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }

SRC=client/renderer/src

# ① 源码级：逐文件确认假值已清
chk() { if grep -q "$2" "$1"; then ng "$3 仍含假值"; else ok "$3 ：已清零"; fi; }
chk "$SRC/components/visualShared/productionProgress.ts" "SC-2026-026" "productionProgress"
chk "$SRC/components/visualShared/scheduleStore.ts" "SC-20261117" "scheduleStore 种子方案"
chk "$SRC/pages/d/inspectionSamplingArrangementVisual/InspectionSamplingArrangement.tsx" "JY-2026-ARR" "检验抽样页"
chk "$SRC/pages/d/mobileTaskHandoffDraftVisual/MobileTaskHandoffDraft.tsx" "SH-2026-016" "移动交接页"
chk "$SRC/pages/d/blindStocktakeVisual/BlindStocktake.tsx" "SH-2026-016" "盲盘页"
chk "$SRC/pages/d/deviceSyncVisual/DeviceSyncWorkspace.tsx" "SH-2026-026" "设备同步页"
chk "$SRC/pages/d/energySharingVisual/EnergySharing.tsx" "DB-2026-03A" "能源分摊页"
chk "$SRC/pages/d/priceRiskPlanVisual/PriceRiskPlanWorkspace.tsx" "ZJ-2026-036" "价格风险页"
chk "$SRC/pages/d/inspectionMeasurementReviewVisual/InspectionMeasurementReview.tsx" "JY-2026-REVIEW" "检验测量复核页"
chk "$SRC/pages/d/purchaseArrivalDifferenceWorkspaceVisual/PurchaseArrivalDifferenceWorkspace.tsx" "CG-2026-021" "采购到货差异页"

# ② 源码级：盲盘页不再直取可能为空的 current 字段
grep -q "current?.material" "$SRC/pages/d/blindStocktakeVisual/BlindStocktake.tsx" \
  && ok "盲盘页：空态安全访问" || ng "盲盘页仍直取 current 字段（会白屏）"

# ③ 数据级：服务端排程草稿已无演示种子
sd=$(curl -s http://localhost:5173/api/chat/state | python3 -c "import json,sys;d=json.load(sys.stdin);print(len(d.get('scheduleDrafts') or []))" 2>/dev/null)
[ "$sd" = "0" ] && ok "排程草稿：0 条演示种子（chat.sqlite 已备份并清空）" || ng "排程草稿仍有 $sd 条"

# ④ 运行时：10 页无假值且不崩
check() {
  local route="$1" log
  log="/tmp/q83_$(printf '%s' "$route" | tr -c 'a-z0-9' '_').log"
  if node tasknet/scripts/render_click.mjs "$route" --wait-before 2200 --wait 1200 \
     --absent "SC-2026-026|SC-20261117|JY-2026-ARR|SH-2026-ARR|SH-2026-016|SH-2026-026|PD-2026-018|DB-2026-03|ZJ-2026-036|JG-2026-031|CX-2026-032|CJ-2026-033|HZ-2026-034|MT-2026-035|JY-2026-REVIEW|CG-2026-021|华源材料|6063 铝棒|周涛|本页暂时打不开" >"$log" 2>&1; then
    ok "${route}：无假单号/假物料/假人名，且未白屏"
  else
    ng "${route}：$(grep -E '❌' "$log" | head -1 | sed 's/^ *//')"
  fi
}
for r in production-journey dispatch-commitments inspection-sampling-arrangement mobile-task-handoff-draft blind-stocktake device-sync energy-sharing price-risk-plan inspection-measurement-review purchase-arrival-difference-workspace; do
  check "/page/$r"
done

# ⑤ 全量 smoke 报告
rep="tasknet/治理-零请求页体检-20261210/Q83-全量smoke-编造单号清零-20261211.md"
[ -f "$rep" ] && grep -q "异常 0" "$rep" && ok "全量 smoke：344 路由 0 异常" || ng "缺全量 smoke 报告或存在异常"

[ "${FAIL}" = "0" ] && echo "验收通过：Q83 编造单号清零" || echo "验收未通过：Q83"
exit ${FAIL}
