#!/usr/bin/env bash
# Q68 · 单页验收 /page/customer-selector-review（选择报价客户）
# 真源：page/customer-partners（business_partner customer_enabled = 34 家；老库只有编码没有名称）
# 要点：联系人与合作状态两套库都没有字段 → 不展示；改展示编码/币种/账期/状态
# 点测：① 首屏真数 ② 搜索「皇田」得到 4 位 ③ 选中并确认
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
R=/page/customer-selector-review

api=$(curl -s --max-time 10 'http://127.0.0.1:8080/api/tnet/page/customer-partners?pageSize=100')
TOTAL=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1]).get("total"))' "$api" 2>/dev/null || echo '')
HITS=$(python3 -c 'import json,sys;print(len([i for i in json.loads(sys.argv[1])["items"] if "皇田" in i["name"]]))' "$api" 2>/dev/null || echo '')
FIRST=$(python3 -c 'import json,sys;i=json.loads(sys.argv[1])["items"][0];print(i["name"])' "$api" 2>/dev/null || echo '')
[ "${TOTAL}" = "34" ] && ok "端点口径：客户 34 家" || ng "客户 total=${TOTAL}"
[ -n "${HITS}" ] && ok "搜索词「皇田」命中 ${HITS} 家" || ng "取不到搜索命中数"

if node tasknet/scripts/render_click.mjs $R --wait-for "客户列表" \
   --absent "KH-2026|林女士|周先生|陈女士|本次案例" \
   --expect "34 家" >/tmp/q68csr1.log 2>&1; then ok "首屏：真实客户上屏，无编造客户号/联系人/合作状态"
else ng "首屏：$(grep -E '❌' /tmp/q68csr1.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-before 2500 --type "输入客户名称或编号|皇田" \
   --expect "显示 ${HITS} 位客户" >/tmp/q68csr2.log 2>&1; then ok "搜索「皇田」：显示 ${HITS} 位"
else ng "搜索：$(grep -E '❌' /tmp/q68csr2.log|head -1|sed 's/^ *//')"; fi

if [ -n "${FIRST}" ]; then
  if node tasknet/scripts/render_click.mjs $R --wait-before 2500 --click "${FIRST}" --click "确认选择 ${FIRST}" \
     --expect "已确认" >/tmp/q68csr3.log 2>&1; then ok "选中并确认：${FIRST}"
  else ng "选中并确认：$(grep -E '❌' /tmp/q68csr3.log|head -1|sed 's/^ *//')"; fi
else ng "取不到第一家客户"; fi

[ "${FAIL}" = "0" ] && echo "单页通过：$R" || echo "单页未通过：$R"
exit ${FAIL}
