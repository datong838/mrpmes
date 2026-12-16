#!/usr/bin/env bash
# Q19 验收：余量页（A 类第 1 名，2,326 处 fixture）把「全库真实口径」接进来
# 判据：① 端点 summary 是全库口径且语义正确 ② 页面显示这些真实数字 ③ 页面上不露出 DEMO- 标识
set -u
cd "$(dirname "$0")/../.." || exit 1
API="http://127.0.0.1:8080/api/tnet/production-remainder"
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
j()  { python3 -c "import json,sys;d=json.load(sys.stdin);$1"; }

echo "① 端点 summary：全库口径 + 语义正确"
o=$(curl -s "$API?pageSize=1" | j "print(d['summary']['orders'])")
[ "${o}" = "11149" ] && ok "订单数 11,149" || ng "订单数 ${o}（期望 11149）"
p=$(curl -s "$API?pageSize=1" | j "print(d['summary']['plannedQty'])")
r=$(curl -s "$API?pageSize=1" | j "print(d['summary']['remainderQty'])")
f=$(curl -s "$API?pageSize=1" | j "print(d['summary']['finishedQty'])")
[ "${p}" = "6924064" ] && [ "${r}" = "6924064" ] && [ "${f}" = "0" ] && ok "计划 ${p} kg / 余量 ${r} kg / 已完 ${f} kg（finishsl 全空）" || ng "计划/余量/已完 = ${p}/${r}/${f}"
n=$(curl -s "$API?pageSize=1" | j "print(d['summary']['notStarted'])")
z=$(curl -s "$API?pageSize=1" | j "print(d['summary']['planZero'])")
[ "${n}" = "11097" ] && [ "${z}" = "52" ] && ok "未开工 ${n} 单 / 计划量为 0 ${z} 单（不是「已完成 52 单」）" || ng "未开工/计划量为0 = ${n}/${z}"
d=$(curl -s "$API?pageSize=1" | j "print('finishsl' in d['summary']['dataNote'])")
[ "${d}" = "True" ] && ok "summary 带数据说明（finishsl 全空 → 已完恒 0）" || ng "缺数据说明"

echo "② 页面显示全库真实数字（不是案例数字）"
if node tasknet/scripts/render_click.mjs /page/production-remainder --wait-for "老库订单" \
     --expect "11,149" --expect "6,924,064" >/tmp/q19-a.log 2>&1; then
  ok "页面命中 11,149 与 6,924,064"
else
  ng "页面未显示全库数字：$(grep -E '❌' /tmp/q19-a.log | head -1)"
fi

echo "③ 页面不露出内部标识 DEMO-"
if node tasknet/scripts/render_click.mjs /page/production-remainder --wait-for "老库订单" --absent "DEMO-" >/tmp/q19-b.log 2>&1; then
  ok "页面正文无 DEMO-"
else
  ng "页面仍露出 DEMO-：$(grep -E '❌' /tmp/q19-b.log | head -1)"
fi

echo
[ "${FAIL}" = "0" ] && echo "Q19 通过：余量页全库口径接真，样例数字不再冒充当前余量。" || echo "Q19 未通过"
exit ${FAIL}
