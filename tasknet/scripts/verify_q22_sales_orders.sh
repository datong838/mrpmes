#!/usr/bin/env bash
# Q22 验收：销售订单页「在制订单清单」改真实未交订单（5,369 单），分页/筛选/排序全部下推
set -u
cd "$(dirname "$0")/../.." || exit 1
API="http://127.0.0.1:8080/api/tnet/page/orderSecondDelivery/list"
SRC=client/renderer/src/pages/d/salesOrdersVisual/SalesOrdersWorkspace.tsx
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
j()  { python3 -c "import json,sys;d=json.load(sys.stdin);$1"; }

echo "① 端点：5,369 单未交，真实客户名与未交量"
t=$(curl -s "$API?pageSize=1" | j "print(d['total'])")
[ "${t}" = "5369" ] && ok "total=5,369" || ng "total=${t}"
c=$(curl -s "$API?pageSize=1" | j "print(d['rows'][0]['customerName'])")
[ -n "${c}" ] && ok "首行客户：${c}" || ng "客户名为空"
a=$(curl -s "$API?pageSize=1" | j "print(d['rows'][0]['orderNo'])")
b=$(curl -s "$API?page=2&pageSize=1" | j "print(d['rows'][0]['orderNo'])")
[ "${a}" != "${b}" ] && ok "翻页换内容（${a} / ${b}）" || ng "翻页内容没变"

echo "② 排序下推（sort=pending 按未交量倒序）"
top=$(curl -s "$API?pageSize=1&sort=pending" | j "print(d['rows'][0]['pendingQty'])")
[ "$(python3 -c "print(1 if ${top} > 30000 else 0)")" = "1" ] && ok "未交量倒序首位 ${top}" || ng "排序未生效（首位 ${top}）"

echo "③ 页面：清单来自接口，假订单清零"
grep -q "ORDER_REGISTER" "${SRC}" && ng "仍存在 ORDER_REGISTER 假清单" || ok "ORDER_REGISTER 已删除"
grep -q "usePendingOrders" "${SRC}" && ok "清单改由 usePendingOrders 取" || ng "未接 hook"
grep -q "data-no-pager" "${SRC}" && ok "表格标了 data-no-pager（避免与自动分页层打架）" || ng "未标 data-no-pager"

echo "④ 真实渲染：命中 5,369，且无假客户名"
if node tasknet/scripts/render_click.mjs /page/sales-orders --wait-for "单未交" --expect "5,369" --absent "DEMO-|明远|XS-2026" >/tmp/q22-a.log 2>&1; then
  ok "页面显示 5,369 单未交，且不含假标识"
else
  ng "渲染校验失败：$(grep -E '❌' /tmp/q22-a.log | head -1)"
fi

echo
[ "${FAIL}" = "0" ] && echo "Q22 通过：在制订单清单为真实未交订单，分页排序下推。" || echo "Q22 未通过"
exit ${FAIL}
