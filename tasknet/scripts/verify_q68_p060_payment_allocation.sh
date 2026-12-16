#!/usr/bin/env bash
# Q68 · 单页验收 /page/payment-allocation（收款按单据核销）
# 真源：page/payment-allocation-reality（payment 0 / use 0 / bank event 0；老库结算单 xsjsdml 2 张、明细 16 行）
# 点测：① 首屏真结算单 + 编造收款单/人名清零 ② 无收款单时核销被阻断（不冒金额）
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
R=/page/payment-allocation

api=$(curl -s --max-time 10 'http://127.0.0.1:8080/api/tnet/page/payment-allocation-reality')
PAY=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1])["summary"]["payments"])' "$api" 2>/dev/null || echo '')
SH=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1])["summary"]["settleHeaders"])' "$api" 2>/dev/null || echo '')
SL=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1])["summary"]["settleLines"])' "$api" 2>/dev/null || echo '')
[ "${PAY}" = "0" ] && ok "收款单 0 张（核销无从发生）" || ng "payments=${PAY}"
[ "${SH}" = "2" ] && ok "销售结算单 2 张 / 明细 ${SL} 行（老库 xsjsdml/xsjsdnr）" || ng "settleHeaders=${SH}"

if node tasknet/scripts/render_click.mjs $R --wait-for "待核销应收" \
   --expect "316,193.95" --absent "SK-2026-0412|YS-2026-018|SO-2026-031|周宁|陈启|120,000.00" \
   >/tmp/q68pa1.log 2>&1; then ok "首屏：2 张真结算单合计 ¥316,193.95，编造收款单/人名清零"
else ng "首屏：$(grep -E '❌' /tmp/q68pa1.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-for "待核销应收" --wait-before 800 \
   --expect "库内 0 张收款单" --absent "预览核销结果.*primary" \
   >/tmp/q68pa2.log 2>&1; then ok "无收款单：核销金额栏禁用并给出补录路径"
else ng "阻断：$(grep -E '❌' /tmp/q68pa2.log|head -1|sed 's/^ *//')"; fi

[ "${FAIL}" = "0" ] && echo "单页通过：$R" || echo "单页未通过：$R"
exit ${FAIL}
