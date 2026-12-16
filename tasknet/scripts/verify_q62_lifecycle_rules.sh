#!/usr/bin/env bash
# Q62 验收：订单生命周期页从「合成 payload 工作流沙盒」改为「规则说明 + 真库 0 条」
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }

D=client/renderer/src/pages/d/orderLifecycleVisual

# ① 合成 payload 与状态机文件必须删除
[ ! -f "$D/lifecycleRecords.ts" ] && ok "lifecycleRecords.ts（8,403 行合成请求/响应）已删除" || ng "lifecycleRecords.ts 仍存在"
[ ! -f "$D/lifecycleModel.ts" ] && ok "lifecycleModel.ts（状态机）已删除" || ng "lifecycleModel.ts 仍存在"

# ② 目录内不得再有编造数据
n=$(grep -rnoE "DEMO-|演练客户|XS-2026|640 元" "$D" 2>/dev/null | wc -l | tr -d ' ')
[ "${n}" = "0" ] && ok "目录内假数据清零" || ng "仍有 ${n} 处：$(grep -rnoE 'DEMO-|演练客户' "$D" | head -3 | tr '\n' ' ')"

# ③ 规则文案必须还在（结构没被删空）
for token in "五个动作" "26 条边界规则" "从原关闭有界重开"; do
  grep -q "$token" "$D/OrderLifecycleWorkspace.tsx" "$D/lifecycleFixtures.ts" \
    && ok "规则文案保留：${token}" || ng "规则文案丢失：${token}"
done

# ④ 渲染：无假数据 + 上屏真库口径与空态
FAKE="DEMO-|演练客户|XS-2026|100 支|640 元|120 支"
if node tasknet/scripts/render_click.mjs /page/order-lifecycle --absent "$FAKE" >/tmp/q62a.log 2>&1; then
  ok "/page/order-lifecycle 无假数据"; else ng "渲染失败：$(grep -E '❌' /tmp/q62a.log|head -1)"; fi
node tasknet/scripts/render_click.mjs /page/order-lifecycle --expect "31,734" >/tmp/q62b.log 2>&1 \
  && ok "上屏真库订单数 31,734" || ng "未上屏真库订单数"
node tasknet/scripts/render_click.mjs /page/order-lifecycle --expect "当前没有订单变更记录" >/tmp/q62c.log 2>&1 \
  && ok "上屏空态说明" || ng "缺空态说明"

# ⑤ 与库对账
db=$(/Users/ddt/pgenv18/bin/psql postgres://mrpmes@127.0.0.1:5432/mes_shard_01 -At -c \
  "select count(*) from sales_order where tenant_id='11111111-1111-4111-8111-111111111111'" | tr -d ' ')
[ "${db}" = "31734" ] && ok "sales_order 实测 ${db}，与页面一致" || ng "库内 ${db} 与页面不一致"

[ "${FAIL}" = "0" ] && echo "Q62 通过：生命周期页改为规则说明 + 真库 0 条。" || echo "Q62 未通过"
exit ${FAIL}
