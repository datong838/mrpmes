#!/usr/bin/env bash
# Q57 验收：订单家族（order*Visual 九页）不得再出现编造的订单 XS-2026-018 及其吨数/客户/金额
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }

# ① 源码层：九个目录内不得再有假单号、假客户、假产品、假吨数
n=$(grep -rnoE "XS-2026-[0-9]+|演练客户[甲-辛]|铝型材 A-01|20 吨|12 吨|8 吨" \
      client/renderer/src/pages/d/order*/ 2>/dev/null | wc -l | tr -d ' ')
[ "${n}" = "0" ] && ok "订单家族源码假订单/假数量清零" || ng "仍有 ${n} 处：$(grep -rnoE 'XS-2026-[0-9]+|铝型材 A-01|20 吨' client/renderer/src/pages/d/order*/ | head -3 | tr '\n' ' ')"

# ② 编造的批次数组必须清空
check_empty() { # 文件 变量名
  grep -qE "^[[:space:]]*(export )?const $2[[:space:]]*=[[:space:]]*\[\];" "client/renderer/src/pages/d/$1" \
    && ok "$(basename $1) 的 $2 已清空" || ng "$(basename $1) 的 $2 仍有示例数据"
}
check_empty orderJourneyVisual/OrderJourney.tsx data
check_empty orderJourneyVisual/orderBatchBranch.tsx batchBranches
check_empty orderHandoffVisual/OrderHandoff.tsx handoffs
check_empty orderSettlementVisual/OrderSettlement.tsx batches
check_empty orderAssistVisual/OrderAssist.tsx materials

# ③ 结算页不得再有编造金额
m=$(grep -c "354,000\|148,000\|100,000" client/renderer/src/pages/d/orderSettlementVisual/OrderSettlement.tsx)
[ "${m}" = "0" ] && ok "结算页假金额清零" || ng "结算页仍有 ${m} 处假金额"

# ④ 八页渲染：无假数据；订单旅程页要上屏真库口径
for r in /page/order-handoff /page/order-assist /page/order-assist-compare /page/order-delivery-change-draft \
         /page/order-preparation /page/order-second-delivery /page/order-settlement; do
  if node tasknet/scripts/render_click.mjs "$r" --absent "XS-2026|演练|20 吨|12 吨|铝型材 A-01|354,000" \
       >/tmp/q57-$(echo "$r"|tr -c 'a-z' '_').log 2>&1; then ok "${r} 无假数据"; else ng "${r} 失败：$(grep -E '❌' /tmp/q57-*.log|head -1)"; fi
done

if node tasknet/scripts/render_click.mjs /page/order-journey --expect "31,734 张" --expect "真库没有分批交付异常记录" \
     --absent "XS-2026|少交 3 吨|20 吨" >/tmp/q57j.log 2>&1; then ok "/page/order-journey 上屏真库口径且无假批次"; else ng "订单旅程页失败：$(grep -E '❌' /tmp/q57j.log|head -1)"; fi

# ⑤ 与库对账：31,734 必须是真值
db=$(/Users/ddt/pgenv18/bin/psql postgres://mrpmes@127.0.0.1:5432/mes_shard_01 -At -c \
     "select count(*) from sales_order where tenant_id='11111111-1111-4111-8111-111111111111'" 2>/dev/null | tr -d ' ')
[ "${db}" = "31734" ] && ok "sales_order 实测 ${db} 张，与页面一致" || ng "库内 ${db} 与页面 31,734 不一致"

[ "${FAIL}" = "0" ] && echo "Q57 通过：订单家族不再有编造订单。" || echo "Q57 未通过"
exit ${FAIL}
