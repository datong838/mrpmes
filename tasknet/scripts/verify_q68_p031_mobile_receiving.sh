#!/usr/bin/env bash
# Q68 · 单页验收 /page/mobile-receiving（到达收货）
# 真源：page/material-inbound-list（老库 clrkdml 4,610 单 / clrkdnr 9,808 行；退货 4 单）
# 要点：老库状态字段全常量、明细行无单位字段 → 不做「待收货/已收货」假状态，数量对照改成与明细合计比对
# 点测：① 首屏真数 + 无编造单 ② 点第一张单看明细 ③ 展开到货对照 ④ 筛选退货单给页内说明
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
R=/page/mobile-receiving

api=$(curl -s --max-time 10 'http://127.0.0.1:8080/api/tnet/page/material-inbound-list?pageSize=20')
TOTAL=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1]).get("total"))' "$api" 2>/dev/null || echo '')
RET=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1]).get("returnCount"))' "$api" 2>/dev/null || echo '')
FIRST=$(python3 -c 'import json,sys;i=json.loads(sys.argv[1])["items"][0];print(i["inboundNo"])' "$api" 2>/dev/null || echo '')
SUP=$(python3 -c 'import json,sys;i=json.loads(sys.argv[1])["items"][0];print(i["supplierName"])' "$api" 2>/dev/null || echo '')
FIRSTLINES=$(python3 -c 'import json,sys;i=json.loads(sys.argv[1])["items"][0];print(i["lineCount"])' "$api" 2>/dev/null || echo '')
[ "${TOTAL}" = "4610" ] && ok "端点口径：老库入库单 4,610 张" || ng "入库单 total=${TOTAL}"
[ "${RET}" = "4" ] && ok "退货单 4 张（returnFlag=1）" || ng "退货单=${RET}"

d=$(curl -s --max-time 10 "http://127.0.0.1:8080/api/tnet/page/material-inbound-list?inboundNo=${FIRST}")
QTY=$(python3 -c "import json,sys;print('{:,}'.format(int(sum(float(l.get('quantity') or 0) for l in json.loads(sys.argv[1])['lines']))))" "$d" 2>/dev/null || echo '')
[ -n "${QTY}" ] && ok "单 ${FIRST}：${FIRSTLINES} 行，数量合计 ${QTY}" || ng "取不到单 ${FIRST} 明细"

if node tasknet/scripts/render_click.mjs $R --wait-for "老库入库单" \
   --absent "SH-2026|CG-2026|华源|包装材料 A|6063 铝棒|1,000 千克|120 件|80 千克|待收货|已收货" \
   --expect "4,610" >/tmp/q68mr1.log 2>&1; then ok "首屏：真实入库单上屏，无编造单号/供应商/数量与假状态"
else ng "首屏：$(grep -E '❌' /tmp/q68mr1.log|head -1|sed 's/^ *//')"; fi

if [ -n "${SUP}" ]; then
  if node tasknet/scripts/render_click.mjs $R --wait-before 2500 --click "${SUP}" --expect "入库单详情" --expect "入库明细" >/tmp/q68mr2.log 2>&1; then ok "点单：${FIRST} 明细上屏（${SUP}）"
  else ng "点单：$(grep -E '❌' /tmp/q68mr2.log|head -1|sed 's/^ *//')"; fi
else ng "取不到供应商名"; fi

if node tasknet/scripts/render_click.mjs $R --wait-before 2500 --click "${SUP}" --click "填写到货对照" --expect "入库明细合计 ${QTY}" >/tmp/q68mr3.log 2>&1; then ok "展开到货对照：与明细合计 ${QTY} 比对"
else ng "展开到货对照：$(grep -E '❌' /tmp/q68mr3.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-before 2500 --click "退货单" --expect "全库退货单 4 张" >/tmp/q68mr4.log 2>&1; then ok "筛退货单：本页无退货单时给出页内说明（不假装已收/待收）"
else ng "筛退货单：$(grep -E '❌' /tmp/q68mr4.log|head -1|sed 's/^ *//')"; fi

[ "${FAIL}" = "0" ] && echo "单页通过：$R" || echo "单页未通过：$R"
exit ${FAIL}
