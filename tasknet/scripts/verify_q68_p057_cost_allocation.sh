#!/usr/bin/env bash
# Q68 · 单页验收 /page/cost-allocation（材料费用归属草稿）
# 真源：page/cost-allocation-reality（cost_calculation 0 / source_allocation 0；production_order 39,035、挂真物料 9,870）
# 点测：① 首屏真数 + 编造单号/费用/人名清零 ② 预览比例不折算金额
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
R=/page/cost-allocation

api=$(curl -s --max-time 10 'http://127.0.0.1:8080/api/tnet/page/cost-allocation-reality')
CC=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1])["summary"]["costCalculations"])'  "$api" 2>/dev/null || echo '')
OI=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1])["summary"]["ordersWithItem"])'   "$api" 2>/dev/null || echo '')
[ "${CC}" = "0" ] && ok "成本计算 0 次（无材料费用单）" || ng "costCalculations=${CC}"
[ "${OI}" = "9870" ] && ok "可归属生产单 9,870 张（挂真物料）" || ng "ordersWithItem=${OI}"

if node tasknet/scripts/render_click.mjs $R --wait-for "可归属生产单" \
   --expect "9,870 张" --absent "SC-2026-0|FY-2026-018|10,000 元|罗敏|铝型材 A-01" \
   >/tmp/q68ca1.log 2>&1; then ok "首屏：真生产单 + 编造单号/金额/人名清零"
else ng "首屏：$(grep -E '❌' /tmp/q68ca1.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-for "可归属生产单" --wait-before 1200 \
   --click "预览分配比例" --expect "金额未计算" --absent "10,000 元" \
   >/tmp/q68ca2.log 2>&1; then ok "预览：只给比例，不折算金额（不冒原归属差额）"
else ng "预览：$(grep -E '❌' /tmp/q68ca2.log|head -1|sed 's/^ *//')"; fi

[ "${FAIL}" = "0" ] && echo "单页通过：$R" || echo "单页未通过：$R"
exit ${FAIL}
