#!/usr/bin/env bash
# Q68 · 单页验收 /page/supplier-delivery-followup-workspace（跟进供应商交期）
# 真源：page/supplier-delivery-followup（purchase_order 4,070 / purchase_order_line 9,209 / goods_receipt_line 9,808）
#   供应商名靠老库收货头 gysdm 反查（采购单自身 supplier_id 全指向迁移锚点）
# 点测：① 首屏真数 + 无编造批次 ② 点另一张单 ③ 填跟进记录并预览
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
R=/page/supplier-delivery-followup-workspace

api=$(curl -s --max-time 15 'http://127.0.0.1:8080/api/tnet/page/supplier-delivery-followup?pageSize=30')
TOTAL=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1]).get("total"))' "$api" 2>/dev/null || echo '')
SECOND=$(python3 -c 'import json,sys;i=json.loads(sys.argv[1])["items"][2]["orderNo"];print(i)' "$api" 2>/dev/null || echo '')
WITHNAME=$(python3 -c 'import json,sys;print(len([x for x in json.loads(sys.argv[1])["items"] if x["supplierName"]]))' "$api" 2>/dev/null || echo '')
[ "${TOTAL}" = "4069" ] && ok "端点口径：采购单 4,069 张" || ng "total=${TOTAL}"
[ -n "${WITHNAME}" ] && ok "本页 30 张里 ${WITHNAME} 张能反查到真实供应商名" || ng "取不到供应商反查数"

if node tasknet/scripts/render_click.mjs $R --wait-for "采购单" \
   --absent "CG-2026|华源|6063 铝棒|300 千克|200 千克|第一批|第二批" \
   --expect "4,069" >/tmp/q68sdf1.log 2>&1; then ok "首屏：真实采购单与订购/到货数，无编造批次"
else ng "首屏：$(grep -E '❌' /tmp/q68sdf1.log|head -1|sed 's/^ *//')"; fi

if [ -n "${SECOND}" ]; then
  if node tasknet/scripts/render_click.mjs $R --wait-before 3500 --click "${SECOND}" \
     --expect "到货进度" >/tmp/q68sdf2.log 2>&1; then ok "点采购单 ${SECOND}：逐行到货进度上屏"
  else ng "点采购单：$(grep -E '❌' /tmp/q68sdf2.log|head -1|sed 's/^ *//')"; fi
else ng "取不到第三张采购单"; fi

if node tasknet/scripts/render_click.mjs $R --wait-before 3500 --type "填写供应商回复或待核事项|供应商回复 11-30 发货" \
   --click "预览跟进记录" --expect "跟进记录草稿" >/tmp/q68sdf3.log 2>&1; then ok "跟进记录：本地草稿预览不发送"
else ng "跟进记录：$(grep -E '❌' /tmp/q68sdf3.log|head -1|sed 's/^ *//')"; fi

[ "${FAIL}" = "0" ] && echo "单页通过：$R" || echo "单页未通过：$R"
exit ${FAIL}
