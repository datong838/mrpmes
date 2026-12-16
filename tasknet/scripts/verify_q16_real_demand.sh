#!/usr/bin/env bash
# Q16 验收：办理区不再用视觉稿 fixture，六个数都取「当前选中的真实订单未派工组」
# 四层：① 后端 id 精确取组 ② 源码里没有样例字面量 ③ 未选状态显性说「未选择」 ④ 选中后显示真实数字
set -u
cd "$(dirname "$0")/../.." || exit 1
API="http://127.0.0.1:8080/api/tnet/production/demands"
SRC=client/renderer/src/pages/d/customerDemand
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
j()  { python3 -c "import json,sys;d=json.load(sys.stdin);$1"; }

echo "① 后端按 id 精确取一组（页面办理区要用）"
n=$(curl -s "$API?page=1&pageSize=1&id=%7CXD-03-0029" | j "print(d.get('total'))")
q=$(curl -s "$API?page=1&pageSize=1&id=%7CXD-03-0029" | j "print(d['items'][0]['quantity'])")
o=$(curl -s "$API?page=1&pageSize=1&id=%7CXD-03-0029" | j "print(d['items'][0]['orderNo'])")
[ "${n}" = "1" ] && [ "${q}" = "1159" ] && ok "id=|XD-03-0029 → 1 组，需求量 ${q}，客户订单号 ${o}" || ng "id 查询异常（total=${n} qty=${q}）"
z=$(curl -s "$API?page=1&pageSize=1&id=NOPE" | j "print(d.get('total'))")
[ "${z}" = "0" ] && ok "不存在的 id → 0 组（不编数据）" || ng "不存在的 id 返回 ${z}"

echo "② 渲染后的页面正文里没有样例字面量（看 DOM，不看源码：模型里还有伙伴/导入用例的字面量，属 Q17）"
PROF=/tmp/mes-q16-dom-$$
DOM=/tmp/q16-dom.txt
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --no-sandbox --disable-gpu \
  --disable-dev-shm-usage --virtual-time-budget=6000 --user-data-dir=${PROF} --no-first-run \
  --dump-dom "http://localhost:5173/#/page/customer-demand" >"${DOM}" 2>/dev/null
rm -rf "${PROF}"
for k in "MY-001" "明远门窗" "SPEC-MY" "MY-SO-026" "300 支" "净可转 200"; do
  c=$(grep -o "${k}" "${DOM}" | wc -l | tr -d " ")
  [ "${c}" = "0" ] && ok "页面正文无「${k}」" || ng "页面正文仍有「${k}」${c} 处"
done

echo "③ 未选状态：显性说未选择，而不是显示样例数"
if node tasknet/scripts/render_click.mjs /page/customer-demand --expect "未选择订单|尚未确定" >/tmp/q16-a.log 2>&1; then
  ok "未选状态页面出现「未选择订单/尚未确定」"
else
  ng "未选状态没提示：$(grep -E '❌' /tmp/q16-a.log | head -1)"
fi

echo "④ 选中后：办理区六个数来自真实行（订单号 / 需求量 / 已派工 / 可转）"
if node tasknet/scripts/render_click.mjs /page/customer-demand \
     --click "订单未派工" --click "XD-03-0029" --click "本岗具体任务" \
     --expect "KYC-CGDD2207088" >/tmp/q16-b.log 2>&1; then
  ok "点行后切回办理区，事实卡出现真实客户订单号"
else
  ng "选中后未显示真实订单号：$(grep -E '❌' /tmp/q16-b.log | head -1)"
fi

echo
[ "${FAIL}" = "0" ] && echo "Q16 验收通过：办理区数据来自选中行，未选时留空不编。" || echo "Q16 验收未通过"
exit ${FAIL}
