#!/usr/bin/env bash
# Q24 验收：委外页接全库真实台账口径（12 个工作区共用页头）
set -u
cd "$(dirname "$0")/../.." || exit 1
B="http://127.0.0.1:8080/api/tnet/page/subcontract-bill"
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
j()  { python3 -c "import json,sys;d=json.load(sys.stdin);$1"; }

echo "① 委外台账真实规模"
b=$(curl -s "$B?pageSize=1" | j "print(d['total'])")
r=$(curl -s "$B?stage=receipt&pageSize=1" | j "print(d['total'])")
i=$(curl -s "$B?stage=issue&pageSize=1" | j "print(d['total'])")
c=$(curl -s "$B?view=cost&pageSize=1" | j "print(d['total'])")
o=$(curl -s "http://127.0.0.1:8080/api/tnet/page/subcontract-journey?pageSize=1" | j "print(d['total'])")
[ "${b}" = "1296" ] && [ "${r}" = "1985" ] && [ "${i}" = "1697" ] && [ "${c}" = "156" ] && [ "${o}" = "2029" ] \
  && ok "加工单 ${b} / 来料 ${r} / 发出 ${i} / 成本组 ${c} / 委外单 ${o}" \
  || ng "规模异常 ${b}/${r}/${i}/${c}/${o}"
f=$(curl -s "$B?view=cost&pageSize=1" | j "print(int(d['feeTotal']))")
[ "${f}" -gt 9000000 ] && ok "费用合计 ${f} 元（成本口径有真金额）" || ng "费用合计异常 ${f}"

echo "② 页面显示真实台账（真实渲染）"
if node tasknet/scripts/render_click.mjs /page/subcontracting --wait-for "全库委外台账" \
     --expect "1,296" --expect "9,106,795" >/tmp/q24-a.log 2>&1; then
  ok "页头命中 1,296 与费用合计"
else
  ng "页头未显示真实口径：$(grep -E '❌' /tmp/q24-a.log | head -1)"
fi

echo "③ 页面不露内部标识 DEMO-"
if node tasknet/scripts/render_click.mjs /page/subcontracting --wait-for "全库委外台账" --absent "DEMO-" >/tmp/q24-b.log 2>&1; then
  ok "页面正文无 DEMO-"
else
  ng "仍有 DEMO-：$(grep -E '❌' /tmp/q24-b.log | head -1)"
fi

echo
[ "${FAIL}" = "0" ] && echo "Q24 通过：委外页页头为真实台账，案例与真实数据分开。" || echo "Q24 未通过"
exit ${FAIL}
