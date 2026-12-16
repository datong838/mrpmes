#!/usr/bin/env bash
# Q82 · 日历四页从伪随机生成器改成真库按日聚合
# 背景：calendarVisual/calendarData.ts 用 seed() 造 30 天权重、按 TARGET 摊数、单号按公式编
#       （XS-2026-0xx / MO-2026-0xx）、客户写死金鹏门窗/恒达铝业、材质色质常量。
#       真库：sales_order.due_on（2026-11 到期 308 单）、production_report+line_data（2,058.7 吨）、
#             production_order.planned_weight_kg + product_spec_revision.alloy_grade（185.1 吨）；
#             capacity_revision / resource_calendar_* / shift_calendar 全 0 → 无日产能标准。
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }

CAL=client/renderer/src/pages/d/calendarVisual

# ① 源码级：伪随机生成器与假常量清零
for pat in "seed(" "TARGET" "CUSTOMERS" "MAT_LIST" "COLOR_LIST" "monthOf"; do
  grep -q "$pat" "$CAL/calendarData.ts" && ng "calendarData 仍含 ${pat}" || ok "calendarData：无 ${pat}"
done
grep -q "XS-2026" "$CAL/calendarData.ts" && ng "calendarData 仍编单号" || ok "calendarData：无编造单号"
grep -q "金鹏门窗\|恒达铝业" "$CAL/calendarData.ts" && ng "calendarData 仍写死客户" || ok "calendarData：无写死客户"

# ② 源码级：页面接真端点
grep -q "fetchCalendar" "$CAL/CalendarPage.tsx" && ok "CalendarPage：接 fetchCalendar" || ng "CalendarPage 未接端点"
grep -q "capKnown" "$CAL/CalendarPage.tsx" && ok "CalendarPage：按 capKnown 决定是否判超产能" || ng "仍按写死产能判超产"
grep -q "cfg.capUnit" "$CAL/CalendarPage.tsx" && ng "仍用写死 capUnit" || ok "CalendarPage：单位来自端点"

# ③ 端点级
API=http://localhost:8080/api/tnet/page/calendar-reality
o=$(curl -s "$API?axis=order&month=2026-11")
u=$(curl -s "$API?axis=output&month=2026-11")
m=$(curl -s "$API?axis=material&month=2026-11")
c=$(curl -s "$API?axis=color&month=2026-11")
echo "$o" | grep -q '"total":308' && ok "order：本月到期 308 单" || ng "order 合计不对"
echo "$o" | grep -q '"unit":"单"' && ok "order：单位=单" || ng "order 单位不对"
echo "$o" | grep -q '"capKnown":false' && ok "order：capKnown=false" || ng "order 仍宣称有产能标准"
echo "$u" | grep -q '"total":2058.7' && ok "output：本月完工 2058.7 吨" || ng "output 合计不对"
echo "$m" | grep -q '"total":185.1' && ok "material：本月排产 185.1 吨" || ng "material 合计不对"
echo "$c" | grep -q "未标色质" && ok "color：色质全空显示未标色质" || ng "color 未显示未标色质"

# ④ 运行时：三页无假值
for r in order-calendar production-calendar material-calendar; do
  log="/tmp/q82_$(printf '%s' "$r" | tr -c 'a-z0-9' '_').log"
  if node tasknet/scripts/render_click.mjs "$r" --wait-before 2500 --wait 1500 \
     --absent "XS-2026-|MO-2026-|金鹏门窗|恒达铝业|6061|6005" >"$log" 2>&1; then
    ok "/page/${r}：无编造单号与假客户/假材质"
  else
    ng "/page/${r}：$(grep -E '❌' "$log" | head -1 | sed 's/^ *//')"
  fi
done

# ⑤ 运行时：真数上屏与点格子联动
log=/tmp/q82_order_num.log
if node tasknet/scripts/render_click.mjs order-calendar --wait-before 2500 --wait 1500 \
   --expect "308 单" >"$log" 2>&1; then ok "订单日历：本月到期 308 单"; else ng "订单日历真数缺失"; fi

log=/tmp/q82_order_click.log
if node tasknet/scripts/render_click.mjs order-calendar --wait-before 2500 --click "21单" --wait 800 \
   --expect "22201-" >"$log" 2>&1; then ok "订单日历：点格子出现真订单号"; else ng "点格子未出现真单号"; fi

log=/tmp/q82_color.log
if node tasknet/scripts/render_click.mjs material-calendar --wait-before 2500 --click "按色质" --click "0.5吨" --wait 1500 \
   --expect "未标色质" >"$log" 2>&1; then ok "材质日历：色质维度显示未标色质"; else ng "色质维度未显示"; fi

# ⑥ 全量 smoke 报告
rep="tasknet/治理-零请求页体检-20261210/Q82-全量smoke-日历真聚合-20261211.md"
[ -f "$rep" ] && grep -q "异常 0" "$rep" && ok "全量 smoke：344 路由 0 异常" || ng "缺全量 smoke 报告或存在异常"

[ "${FAIL}" = "0" ] && echo "验收通过：Q82 日历真聚合" || echo "验收未通过：Q82"
exit ${FAIL}
