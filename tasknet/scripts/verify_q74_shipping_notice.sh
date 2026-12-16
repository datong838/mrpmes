#!/usr/bin/env bash
# Q74 · 单页验收 /page/shipping（发货通知与实际出库）
# 真源：page/shipping-notice-reality
#   发货通知链 delivery_notice / 通知行 / 关闭 / 承接 / 变更 全 0 行 → 批准·关闭·承接无前置原件
#   delivery 21,063 张 / delivery_line 55,007 行（真实发货单可查）
#   inventory_balance 1 行 0 量、预约 0 → 任何正数出库必须被拒
# 点测：① 首屏真客户+真发货单、无写死 100kg/华源制造/XS-2026-020 ② 编制本地草稿可用（未编号）
#       ③ 批准通知被真库无通知链阻断
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
R=/page/shipping
FAKE='XS-2026-020|华源制造|100kg|100 千克|LOT-2026-0418|BAL-LOT|RSV-LOT|XS-CHECK|XS-CREDIT|XS-SRC-APPR|XS-TGT-APPR|2026-10-30|60/40|NOTICE-2026|DELIVERY-2026'

api=$(curl -s --max-time 10 'http://127.0.0.1:8080/api/tnet/page/shipping-notice-reality')
eval "$(python3 -c '
import json,sys
d=json.loads(sys.argv[1]); s=d["summary"]; l=d.get("latestDelivery") or {}
print("DV=%s NT=%s BAL=%s NO=%s CU=%s" % (s["deliveries"], s["notices"], s["balanceQty"], l.get("deliveryNo",""), l.get("customerName","")[:6]))' "$api" 2>/dev/null)" || true
[ "${NT:-}" = "0" ] && [ "${DV:-}" = "21063" ] && ok "端点真底数：发货通知 0 张 / 真实发货单 21,063 张 / 库存 ${BAL:-}" \
  || ng "端点底数不对：DV=${DV:-} NT=${NT:-} BAL=${BAL:-}"

if node tasknet/scripts/render_click.mjs $R --wait-for "发货通知与实际出库" --wait-before 1800 \
   --expect "发货单 ${NO}" --expect "${CU}" --absent "$FAKE" >/tmp/q74a.log 2>&1; then
  ok "首屏：真客户 + 真发货单 ${NO}，写死 100kg/华源制造/订单号全部清零"
else ng "首屏：$(grep -E '❌' /tmp/q74a.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-for "发货通知与实际出库" --wait-before 1800 \
   --click "编制发货通知" --wait-before 600 \
   --type "通知交付数量（kg）|10" --type "承诺交期|2026-12-20" --type "本次原因|核对真实发货单后整理通知" \
   --click "已核发货通知、实际货物来源与完整出库范围" --wait-before 300 --click "编制发货通知（本机对照）" \
   --expect "通知草稿（未编号" >/tmp/q74b.log 2>&1; then
  ok "编制：只生成「通知草稿（未编号）」，不产生正式通知"
else ng "编制：$(grep -E '❌' /tmp/q74b.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-for "发货通知与实际出库" --wait-before 1800 \
   --click "编制发货通知" --wait-before 600 \
   --type "通知交付数量（kg）|10" --type "承诺交期|2026-12-20" --type "本次原因|核对真实发货单后整理通知" \
   --click "已核发货通知、实际货物来源与完整出库范围" --wait-before 300 --click "编制发货通知（本机对照）" \
   --wait-before 800 --click "批准发货通知" --wait-before 400 \
   --click "已核发货通知、实际货物来源与完整出库范围" --wait-before 200 --click "批准发货通知（本机对照）" \
   --expect "不能批准" >/tmp/q74c.log 2>&1; then
  ok "批准：被「真库没有发货通知与合同可交量」阻断"
else ng "批准：$(grep -E '❌' /tmp/q74c.log|head -1|sed 's/^ *//')"; fi

[ "${FAIL}" = "0" ] && echo "单页通过：$R" || echo "单页未通过：$R"
exit ${FAIL}
