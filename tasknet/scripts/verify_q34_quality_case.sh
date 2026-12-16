#!/usr/bin/env bash
# Q34 验收：客诉与质量案件页接真库口径（案件/措施/处置/验证全 0，老检验台账仅 1 行探针）
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
j()  { python3 -c "import json,sys;d=json.load(sys.stdin);$1"; }
U="http://127.0.0.1:8080/api/tnet/page/quality-case-summary"

zero=$(curl -s "$U" | j "
s=d['summary']
ks=['cases','measures','dispositions','effectiveness','nonconformances','inspectionResults','physicalCases']
print(sum(int(s[k]) for k in ks))")
[ "${zero}" = "0" ] && ok "案件/措施/处置/验证/不合格/检验结果/实物案件 合计 ${zero} 行" || ng "合计=${zero}（应 0）"

ins=$(curl -s "$U" | j "print(d['summary']['inspections'])")
lit=$(curl -s "$U" | j "print(d['summary']['legacyItemTypes'])")
lp=$(curl -s "$U" | j "print(d['summary']['legacyInspectionProbe'])")
[ "${ins}" = "1" ] && ok "检验单头 ${ins} 张" || ng "检验单=${ins}（应 1）"
[ "${lit}" = "7" ] && ok "老库检验项目字典 ${lit} 类" || ng "检验项目字典=${lit}（应 7）"
[ "${lp}" = "1" ] && ok "老库检验台账只有 ${lp} 行探针（未迁移）" || ng "老检验台账=${lp}（应 1）"

DB="postgres://mrpmes@127.0.0.1:5432/mes_shard_01"
T="11111111-1111-4111-8111-111111111111"
sq=$(/Users/ddt/pgenv18/bin/psql "$DB" -At -c "select count(*) from quality_case where tenant_id='$T'" 2>/dev/null)
[ "${sq}" = "0" ] && ok "库直查 quality_case=0 与端点一致" || ng "库直查 quality_case=${sq}"
sq2=$(/Users/ddt/pgenv18/bin/psql "$DB" -At -c "select count(*) from records_data where tenant_id='$T' and kind='legacy.full.qaItemType'" 2>/dev/null)
[ "${sq2}" = "${lit}" ] && ok "库直查 qaItemType=${sq2} 与端点一致" || ng "库直查 qaItemType=${sq2}，端点=${lit}"

if curl -s "$U" | grep -q "没有迁移过来"; then ok "note 明写老库检验记录未迁移"; else ng "note 未说明迁移缺口"; fi

left=$(cd client/renderer/src/pages/d/qualityCaseVisual && grep -o "DEMO-" *.ts *.tsx *.json 2>/dev/null | wc -l | tr -d ' ')
[ "${left}" = "0" ] && ok "页面目录 DEMO- 已清零（原 533 处）" || ng "仍有 DEMO- ${left} 处"

if node tasknet/scripts/render_click.mjs /page/quality-case --wait-for "真库：客诉/质量案件" \
     --expect "客诉/质量案件 0 件" --expect "检验项目字典 7 类" --absent "DEMO-|DRILL-" >/tmp/q34.log 2>&1; then
  ok "页面命中 0 件案件与 7 类字典，且演练编号不外露"
else
  ng "渲染校验失败：$(grep -E '❌' /tmp/q34.log | head -1)"
fi

[ "${FAIL}" = "0" ] && echo "Q34 通过：客诉页口径为真（0 件案件 + 检验记录未迁移写明），整页标明为演练。" || echo "Q34 未通过"
exit ${FAIL}
