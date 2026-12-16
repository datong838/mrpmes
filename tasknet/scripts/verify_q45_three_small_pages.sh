#!/usr/bin/env bash
# Q45 验收：一卡三页（模具生命周期 / 报表输出 / 售后退回）接真库口径
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
j()  { python3 -c "import json,sys;d=json.load(sys.stdin);$1"; }
B="http://127.0.0.1:8080/api/tnet/page"
DB="postgres://mrpmes@127.0.0.1:5432/mes_shard_01"
T="11111111-1111-4111-8111-111111111111"

# ── ① 模具生命周期 ──
m=$(curl -s "$B/tooling-lifecycle-summary" | j "print(d['summary']['molds'])")
la=$(curl -s "$B/tooling-lifecycle-summary" | j "print(d['summary']['acceptances'])")
lc=$(curl -s "$B/tooling-lifecycle-summary" | j "print(d['summary']['custodyControls'])")
lu=$(curl -s "$B/tooling-lifecycle-summary" | j "print(d['summary']['legacyUsage'])")
[ "${m}" = "10924" ] && ok "模具 ${m} 副" || ng "模具=${m}（应 10924）"
[ "${lu}" = "6805" ] && ok "老库模具使用记录 ${lu}" || ng "使用记录=${lu}（应 6805）"
[ "${la}" = "0" ] && [ "${lc}" = "0" ] && ok "验收 ${la} / 保管 ${lc}（0）" || ng "验收/保管=${la}/${lc}"
sq=$(/Users/ddt/pgenv18/bin/psql "$DB" -At -c "select count(*) from mold where tenant_id='$T'" 2>/dev/null)
[ "${sq}" = "${m}" ] && ok "库直查 mold=${sq} 与端点一致" || ng "库直查=${sq}，端点=${m}"

# ── ② 报表与输出 ──
rt=$(curl -s "$B/reporting-summary" | j "
s=d['summary']
print(sum(int(s[k]) for k in ['definitions','datasets','snapshots','controlStates','executions','payrollStatements']))")
[ "${rt}" = "0" ] && ok "报表域 6 张表合计 ${rt} 行" || ng "报表合计=${rt}（应 0）"
sq2=$(/Users/ddt/pgenv18/bin/psql "$DB" -At -c "select count(*) from report_definition_revision where tenant_id='$T'" 2>/dev/null)
[ "${sq2}" = "0" ] && ok "库直查 report_definition_revision=0" || ng "库直查=${sq2}"

# ── ③ 售后与退回 ──
ra=$(curl -s "$B/customer-service-summary" | j "print(d['summary']['returnAuthorizations'])")
rd=$(curl -s "$B/customer-service-summary" | j "print(d['summary']['returnDispositions'])")
ro=$(curl -s "$B/customer-service-summary" | j "print(d['summary']['salesOrders'])")
lp=$(curl -s "$B/customer-service-summary" | j "print(d['summary']['legacyReturnProbe'])")
[ "${ra}" = "0" ] && [ "${rd}" = "0" ] && ok "退回授权 ${ra} / 退回处置 ${rd}" || ng "退回=${ra}/${rd}"
[ "${ro}" = "31734" ] && ok "可售后订单 ${ro}" || ng "订单=${ro}（应 31734）"
[ "${lp}" = "1" ] && ok "老库退货记录 ${lp} 行探针（未迁移）" || ng "老库退货=${lp}"

# ── ④ 三页 DEMO- 清零 ──
for d in customerServiceVisual reportingVisual toolingLifecycleVisual; do
  left=$(cd "client/renderer/src/pages/d/$d" && grep -o "DEMO-" *.ts *.tsx *.json 2>/dev/null | wc -l | tr -d ' ')
  [ "${left}" = "0" ] && ok "$d DEMO- 清零" || ng "$d 仍有 DEMO- ${left} 处"
done

# ── ⑤ 三页真渲染 ──
check() {
  local route="$1" waitfor="$2" e1="$3" e2="$4" name="$5"
  if node tasknet/scripts/render_click.mjs "$route" --wait-for "$waitfor" --expect "$e1" --expect "$e2" --absent "DEMO-|DRILL-" >"/tmp/q45-$name.log" 2>&1; then
    ok "$name 渲染命中"
  else
    ng "$name 渲染失败：$(grep -E '❌' "/tmp/q45-$name.log" | head -1)"
  fi
}
check /page/tooling-lifecycle "真库：模具" "模具 10,924 副" "使用记录 6,805 条" tooling
check /page/reporting "真库：报表定义" "报表定义 0 个" "合计 0 条报表记录" reporting
check /page/customer-service "真库：退回授权" "退回授权 0 张" "可售后订单 31,734 张" service

[ "${FAIL}" = "0" ] && echo "Q45 通过：三页口径为真（模具真有、报表与售后全 0），整页标明为演练。" || echo "Q45 未通过"
exit ${FAIL}
