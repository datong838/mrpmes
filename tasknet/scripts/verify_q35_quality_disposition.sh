#!/usr/bin/env bash
# Q35 验收：隔离品用途与处置页接真库口径（处置/观察/测量/不合格全 0，只 1 条质量特性）
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
j()  { python3 -c "import json,sys;d=json.load(sys.stdin);$1"; }
U="http://127.0.0.1:8080/api/tnet/page/quality-case-summary"

zero=$(curl -s "$U" | j "
s=d['summary']
ks=['dispositions','dispositionScopes','dispositionEvidence','observations','measurementAttempts','nonconformances','inspectionResults']
print(sum(int(s[k]) for k in ks))")
[ "${zero}" = "0" ] && ok "处置/范围/证据/观察/测量/不合格/检验结果 合计 ${zero} 行" || ng "合计=${zero}（应 0）"

ch=$(curl -s "$U" | j "print(d['summary']['characteristics'])")
ins=$(curl -s "$U" | j "print(d['summary']['inspections'])")
lp=$(curl -s "$U" | j "print(d['summary']['legacyInspectionProbe'])")
[ "${ch}" = "1" ] && ok "质量特性 ${ch} 条" || ng "质量特性=${ch}（应 1）"
[ "${ins}" = "1" ] && ok "检验单头 ${ins} 张" || ng "检验单=${ins}（应 1）"
[ "${lp}" = "1" ] && ok "老库检验台账 ${lp} 行探针" || ng "老库台账=${lp}"

DB="postgres://mrpmes@127.0.0.1:5432/mes_shard_01"
T="11111111-1111-4111-8111-111111111111"
sq=$(/Users/ddt/pgenv18/bin/psql "$DB" -At -c "select count(*) from quality_disposition_decision where tenant_id='$T'" 2>/dev/null)
[ "${sq}" = "0" ] && ok "库直查 quality_disposition_decision=0 与端点一致" || ng "库直查=${sq}"
sq2=$(/Users/ddt/pgenv18/bin/psql "$DB" -At -c "select count(*) from quality_observation where tenant_id='$T'" 2>/dev/null)
[ "${sq2}" = "0" ] && ok "库直查 quality_observation=0" || ng "库直查 observation=${sq2}"

left=$(cd client/renderer/src/pages/d/qualityFull && grep -o "DEMO-" *.ts *.tsx *.json 2>/dev/null | wc -l | tr -d ' ')
[ "${left}" = "0" ] && ok "页面目录 DEMO- 已清零（原 39 处）" || ng "仍有 DEMO- ${left} 处"

if node tasknet/scripts/render_click.mjs /page/quality --wait-for "真库：处置决定" \
     --expect "处置决定 0 条" --expect "质量特性 1 条" --absent "DEMO-|DRILL-" >/tmp/q35.log 2>&1; then
  ok "页面命中「处置决定 0 条」「质量特性 1 条」，且演练编号不外露"
else
  ng "渲染校验失败：$(grep -E '❌' /tmp/q35.log | head -1)"
fi

[ "${FAIL}" = "0" ] && echo "Q35 通过：隔离品处置页口径为真（0 次处置 + 1 条质量特性），整页标明为演练。" || echo "Q35 未通过"
exit ${FAIL}
