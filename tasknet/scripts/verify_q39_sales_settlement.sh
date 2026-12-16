#!/usr/bin/env bash
# Q39 验收：销售结算页接真库口径（新结算 0、老结算单 2 张；账单明细 102,699 / 回款 1,601 为真）
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
j()  { python3 -c "import json,sys;d=json.load(sys.stdin);$1"; }
U="http://127.0.0.1:8080/api/tnet/page/sales-settlement-summary"

st=$(curl -s "$U" | j "print(d['summary']['settlements'])")
al=$(curl -s "$U" | j "print(d['summary']['allocations'])")
ls=$(curl -s "$U" | j "print(d['summary']['legacySettlements'])")
ll=$(curl -s "$U" | j "print(d['summary']['legacySettlementLines'])")
[ "${st}" = "0" ] && [ "${al}" = "0" ] && ok "新结算单 ${st} / 分摊 ${al}" || ng "新结算=${st}/${al}（应 0/0）"
[ "${ls}" = "2" ] && [ "${ll}" = "16" ] && ok "老系统结算单 ${ls} 张 / 明细 ${ll} 行" || ng "老结算=${ls}/${ll}（应 2/16）"

bl=$(curl -s "$U" | j "print(d['summary']['billLines'])")
rc=$(curl -s "$U" | j "print(d['summary']['receipts'])")
pd=$(curl -s "$U" | j "print(d['summary']['paymentRows'])")
od=$(curl -s "$U" | j "print(d['summary']['orders'])")
[ "${bl}" = "102699" ] && ok "销售账单明细 ${bl}" || ng "账单明细=${bl}（应 102699）"
[ "${rc}" = "1601" ] && ok "回款 ${rc}" || ng "回款=${rc}（应 1601）"
[ "${pd}" = "8531" ] && ok "付款明细 ${pd}" || ng "付款明细=${pd}"
[ "${od}" = "31734" ] && ok "订单 ${od}" || ng "订单=${od}"

DB="postgres://mrpmes@127.0.0.1:5432/mes_shard_01"
T="11111111-1111-4111-8111-111111111111"
sq=$(/Users/ddt/pgenv18/bin/psql "$DB" -At -c "select count(*) from trade_settlement where tenant_id='$T'" 2>/dev/null)
[ "${sq}" = "0" ] && ok "库直查 trade_settlement=0 与端点一致" || ng "库直查=${sq}"
sq2=$(/Users/ddt/pgenv18/bin/psql "$DB" -At -c "select count(*) from records_data where tenant_id='$T' and kind='legacy.full.xsjsdml'" 2>/dev/null)
[ "${sq2}" = "${ls}" ] && ok "库直查 xsjsdml=${sq2} 与端点一致" || ng "库直查=${sq2}，端点=${ls}"

if curl -s "$U" | grep -q "老系统基本不用结算单"; then ok "note 明写老系统不用结算单"; else ng "note 未说明"; fi

left=$(cd client/renderer/src/pages/d/salesSettlementVisual && grep -o "DEMO-" *.ts *.tsx *.json 2>/dev/null | wc -l | tr -d ' ')
[ "${left}" = "0" ] && ok "页面目录 DEMO- 已清零（原 12 处）" || ng "仍有 DEMO- ${left} 处"

if node tasknet/scripts/render_click.mjs /page/sales-settlement --wait-for "真库：新结算单" \
     --expect "销售账单明细 102,699" --expect "回款 1,601" --absent "DEMO-|DRILL-" >/tmp/q39.log 2>&1; then
  ok "页面命中账单明细 102,699 与回款 1,601，且演练编号不外露"
else
  ng "渲染校验失败：$(grep -E '❌' /tmp/q39.log | head -1)"
fi

[ "${FAIL}" = "0" ] && echo "Q39 通过：销售结算页口径为真（结算单几乎没有，账单/回款海量真），整页标明为演练。" || echo "Q39 未通过"
exit ${FAIL}
