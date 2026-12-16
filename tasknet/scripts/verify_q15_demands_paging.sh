#!/usr/bin/env bash
# Q15 验收：production/demands 也走数据库层分页 + view/keyword/orderNo 三个筛选下推
# 另外验「客户字段不存在」这件事被如实处理（不拿空字段假装有客户）
set -u
cd "$(dirname "$0")/../.." || exit 1
API="http://127.0.0.1:8080/api/tnet/production/demands"
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
j()  { python3 -c "import json,sys;d=json.load(sys.stdin);$1"; }

echo "① 分页在 SQL 层：page/pageSize 生效、翻页换内容"
t=$(curl -s "$API?page=1&pageSize=5" | j "print(d.get('total'))")
n=$(curl -s "$API?page=1&pageSize=5" | j "print(len(d.get('items') or []))")
[ "${t}" = "780" ] && [ "${n}" = "5" ] && ok "total=${t} 本页 ${n} 组" || ng "total=${t} 本页 ${n} 组（期望 780 / 5）"
a=$(curl -s "$API?page=1&pageSize=3" | j "print(d['items'][0]['id'])")
b=$(curl -s "$API?page=2&pageSize=3" | j "print(d['items'][0]['id'])")
[ "${a}" != "${b}" ] && ok "page1/page2 首行不同（${a} / ${b}）" || ng "翻页内容没变（${a}）"

echo "② 三个筛选都下推（换条件 total 变，不是取全再筛）"
for spec in "view=pending|780" "view=allocated|0" "view=overdue|681"; do
  q=${spec%%|*}; exp=${spec#*|}
  v=$(curl -s "$API?page=1&pageSize=1&${q}" | j "print(d.get('total'))")
  [ "${v}" = "${exp}" ] && ok "${q} → total=${v}" || ng "${q} → total=${v}（期望 ${exp}）"
done
k=$(curl -s "$API?page=1&pageSize=1&keyword=XD-03" | j "print(d.get('total'))")
[ "${k}" -lt 780 ] && ok "keyword=XD-03 → total=${k}（收窄生效）" || ng "keyword 未生效（${k}）"
o=$(curl -s "$API?page=1&pageSize=1&orderNo=KYC" | j "print(d.get('total'))")
[ "${o}" -lt 780 ] && [ "${o}" -gt 0 ] && ok "orderNo=KYC → total=${o}" || ng "orderNo 未生效（${o}）"

echo "③ 全量口径：分项对得上，且不再有 limit 2000 硬编码"
s=$(curl -s "$API?page=1&pageSize=1" | j "print(d['summary']['groups'])")
p=$(curl -s "$API?page=1&pageSize=1" | j "print(d['summary']['pendingGroups']+d['summary']['allocatedGroups'])")
[ "${s}" = "780" ] && [ "${p}" = "780" ] && ok "groups=780，未派工+已派工=780" || ng "groups=${s} 分项和=${p}"
SRV=cloud/server/src/page/order-production.page.ts
if grep -qE 'limit \$6 offset \$7' "${SRV}" && ! grep -qE 'slice\(start, start \+ pageSize\)|\[tenantId, kw, 2000, 0\]' "${SRV}"; then
  ok "分页在 SQL（limit \$6 offset \$7），旧的 2000 行硬编码与内存 slice 都已移除"
else
  ng "仍是内存分页或残留 2000 行硬编码"
fi

echo "④ 客户字段不存在这件事是「如实处理」而不是「假装有」"
e=$(curl -s "$API?page=1&pageSize=1" | j "print((d['items'][0] or {}).get('orderNo',''))")
[ -n "${e}" ] && ok "行上有客户订单号（${e}）" || ng "行上 orderNo 为空"
if curl -s "$API?page=1&pageSize=1" | grep -q "没有客户编码字段"; then ok "端点 note 写明没有客户编码字段"; else ng "note 未说明客户字段缺失"; fi

echo "⑤ 页面：不再 fetchAllPages 取全，且把 page 与筛选传给后端"
P=client/renderer/src/pages/d/customerDemand/CustomerDemandWorkspace.tsx
grep -q "fetchAllPages" "${P}" && ng "页面仍用 fetchAllPages 取全" || ok "页面不再取全"
grep -q "pageSize:String(PAGE)" "${P}" && ok "页面把 pageSize 传给后端" || ng "页面未传 pageSize"
grep -qE "URLSearchParams\(\{page:String\(page\),pageSize:String\(PAGE\),view\}\)" "${P}" && ok "页面把 view 传给后端" || ng "页面未传 view"

echo "⑥ 真实渲染（点开页签才算看到列表）"
if node tasknet/scripts/render_click.mjs /page/customer-demand --click "订单未派工" \
     --expect "未派工 [0-9]+|本页 [0-9]+ 组" >/tmp/q15-render.log 2>&1; then
  ok "点「订单未派工」后列表渲染正常且命中真实计数"
else
  ng "交互渲染失败：$(grep -E '❌' /tmp/q15-render.log | head -2 | tr '\n' ' ')"
fi

echo
[ "${FAIL}" = "0" ] && echo "Q15 验收通过：production/demands 分页与筛选全部在 SQL 层。" || echo "Q15 验收未通过"
exit ${FAIL}
