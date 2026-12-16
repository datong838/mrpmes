#!/usr/bin/env bash
# Q68 · 单页验收 /page/review-order-walkthrough（订单交付浏览路线）
# 真源：page/order-lifecycle-summary（订单 31,734 全 draft / 发货通知 24,801 / 实发 31,661 / 发货单 20,823）
#       page/orderSecondDelivery/list（未交 5,369 单）
# 点测：① 首屏真数 + 无编造订单 ② 切环节 03 ③ 切环节 04
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
R=/page/review-order-walkthrough

p=$(curl -s --max-time 10 'http://127.0.0.1:8080/api/tnet/page/orderSecondDelivery/list?pageSize=1')
PEND=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1]).get("total"))' "$p" 2>/dev/null || echo '')
[ "${PEND}" = "5369" ] && ok "未交订单 5,369 单" || ng "未交订单 total=${PEND}"

if node tasknet/scripts/render_click.mjs $R --wait-for "未交订单" \
   --absent "XS-2026-018|铝型材 A-01|20 吨|12 吨|8 吨" \
   --expect "5,369" --expect "24,801" >/tmp/q68row1.log 2>&1; then ok "首屏：真数上屏，无编造订单号与吨数"
else ng "首屏：$(grep -E '❌' /tmp/q68row1.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-before 2500 --click "订单与分批" \
   --expect "跟进交付安排" >/tmp/q68row2.log 2>&1; then ok "切环节 03：详情联动"
else ng "切环节 03：$(grep -E '❌' /tmp/q68row2.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-before 2500 --click "结算与收款" \
   --expect "分别核对票据与收款" >/tmp/q68row3.log 2>&1; then ok "切环节 04：详情联动"
else ng "切环节 04：$(grep -E '❌' /tmp/q68row3.log|head -1|sed 's/^ *//')"; fi

[ "${FAIL}" = "0" ] && echo "单页通过：$R" || echo "单页未通过：$R"
exit ${FAIL}
