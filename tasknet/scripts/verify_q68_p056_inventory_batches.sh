#!/usr/bin/env bash
# Q68 · 单页验收 /page/inventory（库存作业与领退 → 库存批次档案区）
# 真源：page/inventory-lots（material_lot 6,413 批 / 432 物料 / quality_status 全 pending）
# 缺口：inventory_balance 1 行 0 量、inventory_txn 8,483 仅表头、inventory_txn_line 1 行 → 库位与账面数量未承接
# 点测：① 首屏真数 ② 搜索 20240708 命中 2 ③ 只看异常 → 0 行真解释 ④ 拟核对数量不算差额
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
R=/page/inventory

api=$(curl -s --max-time 10 'http://127.0.0.1:8080/api/tnet/page/inventory-lots?pageSize=3')
TOTAL=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1])["total"])' "$api" 2>/dev/null || echo '')
GAP=$(python3 -c 'import json,sys;d=json.loads(sys.argv[1])["gap"];print(d["balanceRows"],d["balanceNonZero"],d["txnRows"],d["txnLineRows"])' "$api" 2>/dev/null || echo '')
[ "${TOTAL}" = "6413" ] && ok "批次档案 6,413 批（真库）" || ng "total=${TOTAL}"
[ "${GAP}" = "1 0 8483 1" ] && ok "缺口实测一致：余额 1 行/非零 0、流水 8,483、流水行 1" || ng "gap=${GAP}"

if node tasknet/scripts/render_click.mjs $R --wait-for "库存批次档案" \
   --expect "6,413 批" --absent "R-AB-0|LB-2026|XC-2026|CP-2026|李仓管|陈领料|两根|20千克|100支|300千克|115分钟" \
   >/tmp/q68inv1.log 2>&1; then ok "首屏：真批次数 + 12 行自造样例已清零"
else ng "首屏：$(grep -E '❌' /tmp/q68inv1.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-for "库存批次档案" \
   --type "输入批次 / 物料编码 / 物料名称，如 20240708B、XD-01-0225|20240708" --expect "命中 2 批" \
   >/tmp/q68inv2.log 2>&1; then ok "搜索 20240708 → 命中 2 批（20240708B/C）"
else ng "搜索：$(grep -E '❌' /tmp/q68inv2.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-for "库存批次档案" --wait-before 1200 --click "只看异常" \
   --expect "没有质量状态异常的批次" >/tmp/q68inv3.log 2>&1; then ok "只看异常 → 0 行并说明全 pending 是真事实"
else ng "只看异常：$(grep -E '❌' /tmp/q68inv3.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-for "库存批次档案" --wait-before 1500 \
   --type "待填写|120" --expect "账面数量未承接" --absent "相差" >/tmp/q68inv4.log 2>&1; then ok "拟核对数量：只留存，不算差额（不冒 0）"
else ng "拟核对数量：$(grep -E '❌' /tmp/q68inv4.log|head -1|sed 's/^ *//')"; fi

[ "${FAIL}" = "0" ] && echo "单页通过：$R" || echo "单页未通过：$R"
exit ${FAIL}
