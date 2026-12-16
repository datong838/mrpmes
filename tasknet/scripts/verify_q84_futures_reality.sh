#!/usr/bin/env bash
# Q84 · /page/futures-book 期货账本下线硬编码流水，改真数底 + 空态
# 背景：FuturesBook.tsx 里 BASE(3)+TRADES(7) 是写死的期货流水（AL2612/AL2701、手数、成交价、手续费、
#       11-20 结算价 21860），还写死「10 月开 32 − 平 10 = 22」的结转故事。
#       真库 commodity_trade 1 条且是 LEGACY_DEFAULT（0 手 0 价 draft）、trade_settlement 0、settlement_allocation 0。
# 更正说明：本卡原来还把 aluminium-price / supplier-comparison 列为编造金额，复核后两项撤回 ——
#       前者读 cjAlPrice 2,931 行、后者读 /api/tnet/supplier-comparison 107 个物料，都是真数。
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }

FB=client/renderer/src/pages/d/futuresBookVisual/FuturesBook.tsx

# ① 源码级：硬编码流水下线
for pat in "AL2612" "AL2701" "const TRADES" "const BASE" "11 月 20 日结算价"; do
  grep -q "$pat" "$FB" && ng "FuturesBook 仍含 ${pat}" || ok "FuturesBook：无 ${pat}"
done
grep -q "FuturesBook 仍含" /dev/null 2>/dev/null || true

# ② 源码级：改读真端点 + 空态兜底
grep -q "/api/tnet/page/futures-book-reality" "$FB" && ok "FuturesBook：接真端点" || ng "未接真端点"
grep -q "EMPTY_BOOK" "$FB" && ok "FuturesBook：空态兜底对象" || ng "缺空态兜底"
grep -q "真库没有期货成交记录" "$FB" && ok "FuturesBook：两张表有空态行" || ng "表体缺空态"
grep -q "无结算价来源" "$FB" && ok "FuturesBook：结算价显性无来源" || ng "结算价仍隐含"

# ③ 端点级
API=http://localhost:8080/api/tnet/page/futures-book-reality
json=$(curl -s "$API" -H 'Accept: application/json')
echo "$json" | grep -q '"validTrades": *0' && ok "端点：有效成交 0 笔" || ng "端点有效成交不为 0"
echo "$json" | grep -q '"settlements": *0' && ok "端点：结算 0 行" || ng "端点结算不为 0"
echo "$json" | grep -q '"available": *false' && ok "端点：available=false" || ng "端点仍认为可查"

# ④ 运行时：假流水清零 + 空态上屏
log=/tmp/q84_first.log
if node tasknet/scripts/render_click.mjs futures-book --wait-before 2500 --wait 1500 \
   --expect "真库没有有效期货成交" \
   --absent "AL2612|AL2701|21,240|21,890|32 手|11 手|T-0[0-9]|B-0[0-9]|11 月 20 日结算价" >"$log" 2>&1; then
  ok "首屏：真库无成交说明已上屏，且无本地流水"
else
  ng "首屏：$(grep -E '❌' "$log" | head -1 | sed 's/^ *//')"
fi

log=/tmp/q84_empty.log
if node tasknet/scripts/render_click.mjs futures-book --wait-before 2500 --wait 1200 \
   --expect "真库没有期货成交记录" >"$log" 2>&1; then
  ok "台账表空态已上屏"
else
  ng "台账表空态未上屏：$(grep -E '❌' "$log" | head -1 | sed 's/^ *//')"
fi

log=/tmp/q84_na.log
if node tasknet/scripts/render_click.mjs futures-book --wait-before 2500 --wait 1200 \
   --expect "所选合约未取得" >"$log" 2>&1; then
  ok "右侧明细：所选合约未取得（不再显示 0 手冒充）"
else
  ng "右侧明细未改：$(grep -E '❌' "$log" | head -1 | sed 's/^ *//')"
fi

# ⑤ 全量 smoke 报告
rep="tasknet/治理-零请求页体检-20261210/Q84-全量smoke-期货空态-20261211.md"
[ -f "$rep" ] && grep -q "异常 0" "$rep" && ok "全量 smoke：344 路由 0 异常" || ng "缺全量 smoke 报告或存在异常"

[ "${FAIL}" = "0" ] && echo "验收通过：Q84 期货账本空态" || echo "验收未通过：Q84"
exit ${FAIL}
