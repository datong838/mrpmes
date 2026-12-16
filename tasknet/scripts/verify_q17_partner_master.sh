#!/usr/bin/env bash
# Q17 验收（第一部分：伙伴主档接真数据）
# 判据：端点读出 648 行真数据；页面客户选择器显示真客户名；页面上不再出现视觉稿的
#       「明远门窗 / 海泽精工」这类假伙伴。
set -u
cd "$(dirname "$0")/../.." || exit 1
API="http://127.0.0.1:8080/api/tnet/page/partner-list"
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
j()  { python3 -c "import json,sys;d=json.load(sys.stdin);$1"; }

echo "① 伙伴主档端点（business_partner 648 行）"
t=$(curl -s "$API?page=1&pageSize=3" | j "print(d.get('total'))")
[ "${t}" = "648" ] && ok "total=648" || ng "total=${t}（期望 648）"
n=$(curl -s "$API?page=1&pageSize=3" | j "print(len(d.get('items') or []))")
[ "${n}" = "3" ] && ok "pageSize=3 生效" || ng "pageSize 未生效（${n}）"
c=$(curl -s "$API?role=customer&pageSize=1" | j "print(d.get('total'))")
s=$(curl -s "$API?role=supplier&pageSize=1" | j "print(d.get('total'))")
[ "${c}" = "34" ] && [ "${s}" = "187" ] && ok "按用途筛：客户 ${c} / 供应商 ${s}" || ng "角色筛异常（customer=${c} supplier=${s}）"
k=$(curl -s "$API?keyword=%E9%93%9D&pageSize=1" | j "print(d.get('total'))")
[ "${k}" -gt 0 ] && [ "${k}" -lt 648 ] && ok "keyword=铝 → ${k} 行" || ng "keyword 异常（${k}）"
a=$(curl -s "$API?page=1&pageSize=2" | j "print(d['items'][0]['code'])")
b=$(curl -s "$API?page=2&pageSize=2" | j "print(d['items'][0]['code'])")
[ "${a}" != "${b}" ] && ok "翻页换内容（${a} / ${b}）" || ng "翻页内容没变"

echo "② 页面客户选择器显示真客户（点开才算看到）"
if node tasknet/scripts/render_click.mjs /page/customer-demand --click "搜索选择客户" \
     --expect "业务伙伴主档|商业伙伴主档|铝业|配件" >/tmp/q17-a.log 2>&1; then
  ok "点开后出现商业伙伴主档的真实客户名"
else
  ng "客户选择器未显示真客户：$(grep -E '❌' /tmp/q17-a.log | head -1)"
fi

echo "③ 渲染后页面不再出现视觉稿假伙伴"
PROF=/tmp/mes-q17-dom-$$
DOM=/tmp/q17-dom.txt
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --no-sandbox --disable-gpu \
  --disable-dev-shm-usage --virtual-time-budget=6000 --user-data-dir=${PROF} --no-first-run \
  --dump-dom "http://localhost:5173/#/page/customer-demand" >"${DOM}" 2>/dev/null
rm -rf "${PROF}"
for k in "明远门窗" "海泽精工" "MY-4ROWS"; do
  v=$(grep -o "${k}" "${DOM}" | wc -l | tr -d ' ')
  [ "${v}" = "0" ] && ok "页面无「${k}」" || ng "页面仍有「${k}」${v} 处"
done

echo "④ 11 个办理用例逐个点开：页面上都不许再出现假标识（DEMO-／明远／海泽／MY-001／MY-4ROWS／MY-SO-026／SPEC-MY）"
BAD="DEMO-|明远|海泽|MY-001|MY-4ROWS|MY-SO-026|SPEC-MY"
while IFS= read -r title; do
  [ -z "${title}" ] && continue
  if node tasknet/scripts/render_click.mjs /page/customer-demand --click "${title}" --absent "${BAD}" >/tmp/q17-case.log 2>&1; then
    ok "用例「${title}」干净"
  else
    ng "用例「${title}」仍有假数据：$(grep -E '❌' /tmp/q17-case.log | head -1)"
  fi
done <<'CASES'
整理客户预测需求草稿
授权已核齐的需求
分批转入正式订单
核对客户四行导入文件
新增合作伙伴主档
发布已批准伙伴变更
草稿变更后的旧批准
备货转为正式授权已到期
完整转换来源缺页
查询原转单未知回执
伙伴编码已被占用
CASES

echo
[ "${FAIL}" = "0" ] && echo "Q17 通过：伙伴主档接真数据，11 个办理用例页面上无假标识。" || echo "Q17 未通过"
exit ${FAIL}
