#!/usr/bin/env bash
# Q21 验收：客户工程确认页接真实确认单口径
# 判据：① page/customerConfirm/list 真实分布（22/18/4/0，客户字段全缺）
#       ② 页面显示这些真实数字 ③ 页面上不出现视觉稿假客户名与 DEMO- 标识
set -u
cd "$(dirname "$0")/../.." || exit 1
API="http://127.0.0.1:8080/api/tnet/page/customerConfirm/list"
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
j()  { python3 -c "import json,sys;d=json.load(sys.stdin);$1"; }

echo "① 确认单真实分布"
t=$(curl -s "$API?pageSize=1" | j "print(d['total'])")
d=$(curl -s "$API?status=DRAFT&pageSize=1" | j "print(d['total'])")
a=$(curl -s "$API?status=ARCHIVED&pageSize=1" | j "print(d['total'])")
c=$(curl -s "$API?status=CONFIRMED&pageSize=1" | j "print(d['total'])")
[ "${t}" = "22" ] && [ "${d}" = "18" ] && [ "${a}" = "4" ] && [ "${c}" = "0" ] \
  && ok "22 条：草稿 ${d} / 已归档 ${a} / 已确认 ${c}" || ng "分布异常 total=${t} draft=${d} archived=${a} confirmed=${c}"
miss=$(curl -s "$API?pageSize=200" | j "print(sum(1 for x in d['items'] if x.get('customerMissing')))")
[ "${miss}" = "22" ] && ok "customerMissing 22/22（客户维度整体缺失）" || ng "customerMissing=${miss}"

echo "② 页面显示真实口径（真实渲染，等数据回来）"
if node tasknet/scripts/render_click.mjs /page/customer-engineering --wait-for "客户确认单" \
     --expect "22 条" --expect "已确认 0" >/tmp/q21-a.log 2>&1; then
  ok "页面命中「22 条」与「已确认 0」"
else
  ng "页面未显示真实口径：$(grep -E '❌' /tmp/q21-a.log | head -1)"
fi
if node tasknet/scripts/render_click.mjs /page/customer-engineering --wait-for "客户确认单" \
     --expect "客户字段缺失" >/tmp/q21-b.log 2>&1; then
  ok "页面写出「客户字段缺失」"
else
  ng "页面未说明客户字段缺失：$(grep -E '❌' /tmp/q21-b.log | head -1)"
fi
if node tasknet/scripts/render_click.mjs /page/customer-engineering --wait-for "客户确认单" \
     --expect "没有一条「客户已确认」" >/tmp/q21-c.log 2>&1; then
  ok "页面明确写出「库里没有一条客户已确认的确认单」"
else
  ng "页面未写已确认为 0 的边界：$(grep -E '❌' /tmp/q21-c.log | head -1)"
fi

echo "③ 页面不出现视觉稿假客户名与内部标识"
if node tasknet/scripts/render_click.mjs /page/customer-engineering --wait-for "客户确认单" \
     --absent "晨光|DEMO-" >/tmp/q21-d.log 2>&1; then
  ok "默认视图干净"
else
  ng "仍有假标识：$(grep -E '❌' /tmp/q21-d.log | head -1)"
fi

echo
[ "${FAIL}" = "0" ] && echo "Q21 通过：客户工程确认页接真实确认单口径，假客户名已清。" || echo "Q21 未通过"
exit ${FAIL}
