#!/usr/bin/env bash
# Q68 · 单页验收 /page/purchase-order-review-draft（采购单审核意见）
# 真源：page/purchase-orders（4,069 张）+ page/purchase-orders/{单号}（逐行物料/数量/单价/交期）
# 点测：① 首屏真单 + 无编造 ② 填说明并预览
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
R=/page/purchase-order-review-draft

api=$(curl -s --max-time 10 'http://127.0.0.1:8080/api/tnet/page/purchase-orders?pageSize=1')
TOTAL=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1]).get("total"))' "$api" 2>/dev/null || echo '')
NO=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1])["items"][0]["orderNo"])' "$api" 2>/dev/null || echo '')
[ "${TOTAL}" = "4069" ] && ok "采购单 4,069 张" || ng "purchase-orders total=${TOTAL}"

if node tasknet/scripts/render_click.mjs $R --wait-for "采购单" \
   --absent "CG-2026|华源材料|21,850|6063 铝棒|21.85|1,000 千克" \
   --expect "${NO}" >/tmp/q68por1.log 2>&1; then ok "首屏：真实采购单 ${NO} 上屏，无编造金额/物料"
else ng "首屏：$(grep -E '❌' /tmp/q68por1.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-before 3000 --type "填写审核说明|数量与交期需供应商书面确认" \
   --click "预览审核意见" --expect "审核意见草稿 · 未提交" >/tmp/q68por2.log 2>&1; then ok "审核意见：本地草稿预览，不改采购单状态"
else ng "审核意见：$(grep -E '❌' /tmp/q68por2.log|head -1|sed 's/^ *//')"; fi

[ "${FAIL}" = "0" ] && echo "单页通过：$R" || echo "单页未通过：$R"
exit ${FAIL}
