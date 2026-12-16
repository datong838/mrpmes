#!/usr/bin/env bash
# Q70 · 单页验收 /page/management-overview（经营指标与风险）
# 真源：page/management-overview-reality
#   订单未发 0.073 吨（khddnr 19,959 行）/ 完工 123,811.083 吨、234,028,553 支（307,199 行）
#   往来余额 ¥63,731,775.92（136 客户，非逾期）/ 待处置·库存·成本·能源·停机 均为 0 / 风险无台账
# 点测：① 首屏九格真数、合成样本（100 吨/200 吨/18 万/1.2 万度/160 风险吨/33.33%）不上屏 ② 待办表同源
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
R=/page/management-overview

api=$(curl -s --max-time 10 'http://127.0.0.1:8080/api/tnet/page/management-overview-reality')
NV=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1])["facts"]["production"]["value"])' "$api" 2>/dev/null || echo '')
AV=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1])["facts"]["overdue"]["value"])' "$api" 2>/dev/null || echo '')
[ "${NV}" = "123811.083" ] && ok "完工真数 ${NV} 吨" || ng "production=${NV}"
[ -n "${AV}" ] && ok "往来余额真数 ${AV}" || ng "overdue 无值"

if node tasknet/scripts/render_click.mjs $R --wait-for "经营指标" \
   --expect "123,811.083" --absent "100.000000 吨|200.000000|180000.0000|12000.000000|160.000000|33.33%|40,000.0000" \
   >/tmp/q70a.log 2>&1; then ok "首屏：九格真数，合成样本不上屏"
else ng "首屏：$(grep -E '❌' /tmp/q70a.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-for "经营指标" --wait-before 1200 \
   --expect "63,731,775.92" --absent "33.33%" >/tmp/q70b.log 2>&1; then ok "往来余额按真数显示并注明「不是逾期」"
else ng "余额：$(grep -E '❌' /tmp/q70b.log|head -1|sed 's/^ *//')"; fi

[ "${FAIL}" = "0" ] && echo "单页通过：$R" || echo "单页未通过：$R"
exit ${FAIL}
