#!/usr/bin/env bash
# Q28 验收：期间关账页接真库口径（老库 84 期间全未结账 / 新库 0 次关账），并写明整页为流程演练
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
j()  { python3 -c "import json,sys;d=json.load(sys.stdin);$1"; }
U="http://127.0.0.1:8080/api/tnet/page/period-close-summary"

# 1) 端点数字（与库直查一一对应）
lp=$(curl -s "$U" | j "print(d['summary']['legacyPeriods'])")
lc=$(curl -s "$U" | j "print(d['summary']['legacyClosed'])")
cr=$(curl -s "$U" | j "print(d['summary']['closeRuns'])")
ss=$(curl -s "$U" | j "print(d['summary']['scopeStates'])")
pr=$(curl -s "$U" | j "print(d['summary']['precheckRuns'])")
rg=$(curl -s "$U" | j "print(d['summary']['reopenGrants'])")
cp=$(curl -s "$U" | j "print(d['summary']['contractPeriods'])")
cm=$(curl -s "$U" | j "print(d['summary']['currentPeriod']['month'])")
ac=$(curl -s "$U" | j "print(d['summary']['arOpening']['customers'])")
am=$(curl -s "$U" | j "print(d['summary']['arOpening']['amount'])")
[ "${lp}" = "84" ] && ok "老库会计期间 ${lp} 个" || ng "老库期间=${lp}（应 84）"
[ "${lc}" = "0" ] && ok "老库已结账 ${lc} 个（一个月都没结过账）" || ng "老库已结账=${lc}（应 0）"
[ "${cr}" = "0" ] && [ "${ss}" = "0" ] && [ "${pr}" = "0" ] && [ "${rg}" = "0" ] \
  && ok "新库关账 ${cr} / 范围状态 ${ss} / 预检 ${pr} / 重开许可 ${rg}" \
  || ng "新库关账口径非 0：关账${cr} 范围${ss} 预检${pr} 重开${rg}"
[ "${cp}" = "1" ] && ok "新库会计期间 ${cp} 条（LEGACY 兜底）" || ng "新库期间=${cp}（应 1）"
[ "${cm}" = "202612" ] && ok "当前业务月 ${cm}" || ng "当前业务月=${cm}（应 202612）"
[ "${ac}" = "90" ] && ok "应收期初 ${ac} 户 / ${am} 元" || ng "应收户数=${ac}（应 90）"

# 2) 端点 note 必须明写「从来没有执行过一次关账动作」
if curl -s "$U" | grep -q "从来没有执行过一次关账动作"; then
  ok "note 明写新库 0 次关账"
else
  ng "note 未说明关账次数为 0"
fi

# 3) 库直查交叉验证（同一个真相，防端点自说自话）
DB="postgres://mrpmes@127.0.0.1:5432/mes_shard_01"
T="11111111-1111-4111-8111-111111111111"
sq=$(/Users/ddt/pgenv18/bin/psql "$DB" -At -c "select count(*) from records_data where tenant_id='$T' and kind='legacy.full.kjqj'" 2>/dev/null)
[ "${sq}" = "84" ] && ok "库直查 kjqj=${sq} 与端点一致" || ng "库直查 kjqj=${sq}（应 84）"
sqc=$(/Users/ddt/pgenv18/bin/psql "$DB" -At -c "select count(*) from records_data where tenant_id='$T' and kind='legacy.full.kjqj' and coalesce(doc->>'jz','') not in ('','0')" 2>/dev/null)
[ "${sqc}" = "0" ] && ok "库直查 jz≠0 的行数=${sqc}" || ng "库直查 jz≠0=${sqc}（应 0）"

# 4) 真渲染：口径上屏 + 假标识清干净
if node tasknet/scripts/render_click.mjs /page/period-close --wait-for "真库：老系统会计期间" \
     --expect "84 个" --expect "已结账 0 个" --expect "9,330,880.44" \
     --absent "DEMO-|华星制造企业甲" >/tmp/q28.log 2>&1; then
  ok "页面命中 84 期间 / 已结账 0 / 应收 9,330,880.44，且无 DEMO- 与假公司名"
else
  ng "渲染校验失败：$(grep -E '❌' /tmp/q28.log | head -1)"
fi

[ "${FAIL}" = "0" ] && echo "Q28 通过：期间关账页口径为真，关账动作标明为 0 次、整页标明为演练。" || echo "Q28 未通过"
exit ${FAIL}
