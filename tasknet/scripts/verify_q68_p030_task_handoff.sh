#!/usr/bin/env bash
# Q68 · 单页验收 /page/task-handoff-timeline（订单交接进展）
# 真源：page/order-lifecycle-summary（订单 31,734 全 draft / 发货通知 24,801 / 实发 31,661 / 发货单 20,823）
#       page/orderSecondDelivery/list（未交 5,369 单）
# 事实：库里没有通用交接表（只有 subcontract_direct_handover），交接不落库
# 点测：① 首屏真数 + 无编造订单号/吨数 ② 展开清单 ③ 切到仓储 ④ 切到物流
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
R=/page/task-handoff-timeline

p=$(curl -s --max-time 10 'http://127.0.0.1:8080/api/tnet/page/orderSecondDelivery/list?pageSize=1')
TOTAL=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1]).get("total"))' "$p" 2>/dev/null || echo '')
[ "${TOTAL}" = "5369" ] && ok "端点口径：未交订单 5,369 单" || ng "未交订单 total=${TOTAL}"

o=$(curl -s --max-time 10 'http://127.0.0.1:8080/api/tnet/page/order-lifecycle-summary')
NOTICES=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1])["summary"]["dispatch"]["notices"])' "$o" 2>/dev/null || echo '')
[ "${NOTICES}" = "24801" ] && ok "发货通知 24,801 条" || ng "发货通知=${NOTICES}"

if node tasknet/scripts/render_click.mjs $R --wait-for "未交订单" \
   --absent "XS-2026-018|12 吨|8 吨|第一批|第二批" \
   --expect "5,369" >/tmp/q68tht1.log 2>&1; then ok "首屏：真数上屏，无编造订单号与已发/待发吨数"
else ng "首屏：$(grep -E '❌' /tmp/q68tht1.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-before 2500 --click "查看本岗位交接清单" \
   --expect "接收信息" --expect "下一协作岗位" >/tmp/q68tht2.log 2>&1; then ok "展开清单：接收信息/下一协作岗位上屏"
else ng "展开清单：$(grep -E '❌' /tmp/q68tht2.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-before 2500 --click "下一环节 · 仓储发货" \
   --expect "核对发货准备" >/tmp/q68tht3.log 2>&1; then ok "切仓储发货：详情联动"
else ng "切仓储发货：$(grep -E '❌' /tmp/q68tht3.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-before 2500 --click "下一环节 · 仓储发货" --click "下一环节 · 物流调度" \
   --expect "核对运输安排" >/tmp/q68tht4.log 2>&1; then ok "切物流调度：详情联动"
else ng "切物流调度：$(grep -E '❌' /tmp/q68tht4.log|head -1|sed 's/^ *//')"; fi

[ "${FAIL}" = "0" ] && echo "单页通过：$R" || echo "单页未通过：$R"
exit ${FAIL}
