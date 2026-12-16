#!/usr/bin/env bash
# Q20 验收：订单变更与生命周期页接「全库真实口径」
# 判据：① 端点汇总真实且带数据说明 ② 页面显示真实订单/行/客户数与发货规模 ③ 页面上无 DEMO-/假公司名
set -u
cd "$(dirname "$0")/../.." || exit 1
API="http://127.0.0.1:8080/api/tnet/page/order-lifecycle-summary"
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
j()  { python3 -c "import json,sys;d=json.load(sys.stdin);$1"; }

echo "① 端点：全库订单/明细/客户/发货规模"
o=$(curl -s "$API" | j "print(d['summary']['orders'])")
l=$(curl -s "$API" | j "print(d['summary']['lines'])")
c=$(curl -s "$API" | j "print(d['summary']['customers'])")
[ "${o}" = "31734" ] && [ "${l}" = "29701" ] && [ "${c}" = "35" ] && ok "订单 ${o} / 明细 ${l} / 客户 ${c}" || ng "订单/明细/客户 = ${o}/${l}/${c}"
n=$(curl -s "$API" | j "print(d['summary']['dispatch']['notices'])")
e=$(curl -s "$API" | j "print(d['summary']['dispatch']['execLines'])")
[ "${n}" = "24801" ] && [ "${e}" = "31661" ] && ok "发货通知 ${n} / 实发执行 ${e}" || ng "发货规模 = ${n}/${e}"
if curl -s "$API" | grep -q "全部是 status=draft"; then ok "summary 明确写出「31,734 全为 draft，不得冒充已确认订单」"; else ng "缺少 draft 口径说明"; fi

echo "② 页面显示真实数字（真实渲染，等数据回来）"
if node tasknet/scripts/render_click.mjs /page/order-lifecycle --wait-for "全库订单" \
     --expect "31,734" --expect "35 家" --expect "24,801" >/tmp/q20-a.log 2>&1; then
  ok "页面命中 31,734 / 35 家 / 24,801"
else
  ng "页面未显示全库数字：$(grep -E '❌' /tmp/q20-a.log | head -1)"
fi

echo "③ 页面不露内部标识与视觉稿假公司名"
if node tasknet/scripts/render_click.mjs /page/order-lifecycle --wait-for "全库订单" \
     --absent "DEMO-|瑞景|北辰铝业" >/tmp/q20-b.log 2>&1; then
  ok "默认视图干净"
else
  ng "默认视图仍有假标识：$(grep -E '❌' /tmp/q20-b.log | head -1)"
fi
for tab in "承诺、履约与原关闭" "逐域影响与实际处置" "结果与下一责任" "编制数量变更申请" "只关闭第一批10支余量"; do
  if node tasknet/scripts/render_click.mjs /page/order-lifecycle --wait-for "全库订单" --click "${tab}" \
       --absent "DEMO-|瑞景|北辰铝业" >/tmp/q20-c.log 2>&1; then
    ok "「${tab}」干净"
  else
    ng "「${tab}」仍有假标识：$(grep -E '❌' /tmp/q20-c.log | head -1)"
  fi
done

echo
[ "${FAIL}" = "0" ] && echo "Q20 通过：生命周期页全库口径接真，案例与真实数据分开。" || echo "Q20 未通过"
exit ${FAIL}
