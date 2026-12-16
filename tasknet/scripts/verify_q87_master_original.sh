#!/usr/bin/env bash
# Q87 · /page/master-imports 不再展开本地合成主资料包
# 背景：fixtures.json 943 行（synthetic:true、DRILL-* 203 处、「（示例已移除）」22 处含双括号）被
#       3 处 <Original> 直接 JSON.stringify 展开；真库没有对应的主资料草稿/期初批次/导入批次原件。
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }

MI=client/renderer/src/pages/d/masterImportsVisual/MasterImportsWorkspace.tsx

# ① 源码级：Original 不再展开本地 JSON
grep -q "JSON.stringify(value" "$MI" && ng "Original 仍展开本地 JSON" || ok "Original：不再 stringify 本地记录"
grep -q "真库没有对应的主资料草稿" "$MI" && ok "Original：显示「真库无原件」说明" || ng "缺无原件说明"
grep -q "保留原字段与合成标识" "$MI" && ng "仍含「合成标识」措辞" || ok "源码：无「合成标识」措辞"

# ② ImportPreviewBasis 无硬编码业务值
grep -qE "DRILL-|示例|2,600|100 千克" client/renderer/src/pages/d/masterImportsVisual/ImportPreviewBasis.tsx \
  && ng "ImportPreviewBasis 仍含硬编码业务值" || ok "ImportPreviewBasis：只用传入的 csv/preview"

# ③ 运行时：展开面板无本地记录
log=/tmp/q87_open.log
if node tasknet/scripts/render_click.mjs master-imports --wait-before 2500 \
   --click "展开原记录与技术标识" --wait 800 \
   --expect "真库没有对应的主资料草稿" \
   --absent "DRILL-|示例已移除|（示例已移除）" >"$log" 2>&1; then
  ok "展开原记录面板：只有无原件说明，无本地记录"
else
  ng "展开面板：$(grep -E '❌' "$log" | head -1 | sed 's/^ *//')"
fi

# ④ 运行时：首屏无 DRILL / 示例
log=/tmp/q87_first.log
if node tasknet/scripts/render_click.mjs master-imports --wait-before 2500 --wait 1200 \
   --absent "DRILL-|示例已移除" >"$log" 2>&1; then
  ok "首屏：无 DRILL- 与示例标记"
else
  ng "首屏：$(grep -E '❌' "$log" | head -1 | sed 's/^ *//')"
fi

# ⑤ 全量 smoke 报告
rep="tasknet/治理-零请求页体检-20261210/Q87-全量smoke-主资料无原件-20261211.md"
[ -f "$rep" ] && grep -q "异常 0" "$rep" && ok "全量 smoke：344 路由 0 异常" || ng "缺全量 smoke 报告或存在异常"

[ "${FAIL}" = "0" ] && echo "验收通过：Q87 主资料不再展开合成包" || echo "验收未通过：Q87"
exit ${FAIL}
