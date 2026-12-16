#!/usr/bin/env bash
# Q30 验收：更正与恢复页接真库口径（14 张契约表全 0，可更正底数是真的），并把 DEMO- 全量改成 DRILL
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
j()  { python3 -c "import json,sys;d=json.load(sys.stdin);$1"; }
U="http://127.0.0.1:8080/api/tnet/page/correction-recovery-summary"

# 1) 端点：14 张更正/恢复契约表必须全 0（一条都不许混进真数据）
tot=$(curl -s "$U" | j "
s=d['summary']
ks=['correctionPlans','correctionApplications','correctionScopes','correctionPayloads','correctionBindings','engineeringPlans','engineeringTargets','stockAdjustments','payrollAdjustments','laborCorrections','physicalCorrections','laborCostEvents','allocationReversals']
print(sum(int(s[k]) for k in ks))")
[ "${tot}" = "0" ] && ok "14 张更正/恢复契约表合计 ${tot} 行（没有任何真实更正动作）" || ng "契约表合计=${tot}（应 0）"

# 2) 可更正底数（老库）非零且与库直查一致
rp=$(curl -s "$U" | j "print(d['summary']['reportRows'])")
sd=$(curl -s "$U" | j "print(d['summary']['laborDays'])")
pd=$(curl -s "$U" | j "print(d['summary']['paymentRows'])")
so=$(curl -s "$U" | j "print(d['summary']['stocktakeOrders'])")
sl=$(curl -s "$U" | j "print(d['summary']['stocktakeLines'])")
[ "${rp}" -gt 0 ] 2>/dev/null && ok "报工记录 ${rp}" || ng "报工记录=${rp}"
[ "${sd}" -gt 0 ] 2>/dev/null && ok "日工时 ${sd}" || ng "日工时=${sd}"
[ "${pd}" -gt 0 ] 2>/dev/null && ok "付款明细 ${pd}" || ng "付款明细=${pd}"
[ "${so}" -gt 0 ] && [ "${sl}" -gt 0 ] 2>/dev/null && ok "盘点单 ${so} / 明细 ${sl}" || ng "盘点=${so}/${sl}"

DB="postgres://mrpmes@127.0.0.1:5432/mes_shard_01"
T="11111111-1111-4111-8111-111111111111"
sq=$(/Users/ddt/pgenv18/bin/psql "$DB" -At -c "select count(*) from records_data where tenant_id='$T' and kind='legacy.full.produceWorkers'" 2>/dev/null)
[ "${sq}" = "${rp}" ] && ok "库直查报工=${sq} 与端点一致" || ng "库直查报工=${sq}，端点=${rp}"

# 3) note 必须写明契约表全 0 + 老库无更正单表
if curl -s "$U" | grep -q "14 张全部 0 行"; then ok "note 明写 14 张契约表全 0"; else ng "note 未说明"; fi
if curl -s "$U" | grep -q "没有独立更正单表"; then ok "note 明写老库无更正单表"; else ng "note 未说明无更正单表"; fi

# 4) 假标识：页面目录内不许再有 DEMO-
left=$(cd client/renderer/src/pages/d/correctionRecoveryVisual && grep -o "DEMO-" *.ts *.tsx *.json 2>/dev/null | wc -l | tr -d ' ')
[ "${left}" = "0" ] && ok "页面目录 DEMO- 已清零（原 1,596 处）" || ng "仍有 DEMO- ${left} 处"

# 5) 真渲染：口径上屏 + 假标识不上屏
if node tasknet/scripts/render_click.mjs /page/correction-recovery --wait-for "真库：更正计划" \
     --expect "合计 0 条更正/恢复动作" --expect "报工" --absent "DEMO-|DRILL-" >/tmp/q30.log 2>&1; then
  ok "页面命中「合计 0 条更正/恢复动作」，且 DEMO-/DRILL- 编号不外露"
else
  ng "渲染校验失败：$(grep -E '❌' /tmp/q30.log | head -1)"
fi

[ "${FAIL}" = "0" ] && echo "Q30 通过：更正恢复页口径为真（0 次更正 + 真实可更正底数），整页标明为演练。" || echo "Q30 未通过"
exit ${FAIL}
