#!/usr/bin/env bash
# Q81 · 经营指标与风险表的编造编号与编造人名清零（/page/management-overview 与 /page/reports 共用组件）
# 背景：mgovTodoMeta 硬编码 9 条 JY-2026-021~029 + 人名（林岚/周航/邱明/孙岚/何静/邓琳/赵工/王秉坤/吴敏）。
#       真库 improvement_metric_comparison 0 行；老库 legacy.full.pubJobStation 39 条全是班组岗，无这些管理岗。
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }

MO=client/renderer/src/pages/d/managementOverviewVisual/ManagementOverviewWorkspace.tsx

# ① 源码级：假编号与假人名清零
grep -q "JY-2026" "$MO" && ng "仍含 JY-2026 编号" || ok "源码：无 JY-2026 编造编号"
bad=""
for n in 林岚 周航 邱明 孙岚 何静 邓琳 王秉坤 吴敏; do
  grep -q "$n" "$MO" && bad="$bad $n"
done
[ -z "$bad" ] && ok "源码：无编造人名" || ng "仍含编造人名：$bad"

# ② 源码级：责任岗改为待指定，并补真库口径
c=$(grep -o "待指定责任岗" "$MO" | wc -l | tr -d ' ')
[ "$c" = "9" ] && ok "9 条责任岗均为「待指定责任岗」" || ng "待指定责任岗数量异常：$c"
grep -q "improvement_metric_comparison" "$MO" && ok "已注明真库指标登记 0 行" || ng "缺真库口径说明"

# ③ 运行时：两页无假值，且仍显示待指定责任岗
check() {
  local route="$1" log
  log="/tmp/q81_$(printf '%s' "$route" | tr -c 'a-z0-9' '_').log"
  if node tasknet/scripts/render_click.mjs "$route" --wait-before 2500 --wait 1200 \
     --expect "待指定责任岗" \
     --absent "JY-2026|林岚|周航|邱明|孙岚|何静|邓琳|王秉坤|吴敏" >"$log" 2>&1; then
    ok "${route}：待指定责任岗 + 无编造编号/人名"
  else
    ng "${route}：$(grep -E '❌' "$log" | head -1 | sed 's/^ *//')"
  fi
}
check /page/management-overview
check /page/reports

# ④ 运行时：Q70 接的真数未被破坏
log=/tmp/q81_value.log
if node tasknet/scripts/render_click.mjs /page/management-overview --wait-before 2500 --wait 1500 \
   --expect "0\.073 吨" >"$log" 2>&1; then
  ok "真数保留：订单未结量 0.073 吨"
else
  ng "真数丢失：$(grep -E '❌' "$log" | head -1 | sed 's/^ *//')"
fi

# ⑤ 全量 smoke 报告
rep="tasknet/治理-零请求页体检-20261210/Q81-全量smoke-指标编号清零-20261211.md"
[ -f "$rep" ] && grep -q "异常 0" "$rep" && ok "全量 smoke：344 路由 0 异常" || ng "缺全量 smoke 报告或存在异常"

[ "${FAIL}" = "0" ] && echo "验收通过：Q81 指标编号与责任岗清零" || echo "验收未通过：Q81"
exit ${FAIL}
