#!/usr/bin/env bash
# Q68 · 单页验收 /page/cost-history（历史期间成本）
# 真源：page/costHistory?list=periods（只列盘点明细真有行的期间：2024-08 2,121 行 / 2024-07 1,073 行）
# 点测：① 首屏真期间与金额 ② 无编造单号/人名/单价
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
R=/page/cost-history

api=$(curl -s --max-time 10 'http://127.0.0.1:8080/api/tnet/page/costHistory?list=periods')
P1=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1])["periods"][0]["countLines"])' "$api" 2>/dev/null || echo '')
[ "${P1}" = "2121" ] && ok "2024-08 盘点明细 2,121 行" || ng "countLines=${P1}"

if node tasknet/scripts/render_click.mjs $R --wait-for "2,121" \
   --expect "2,121" --absent "LL-2026|BG-2026|NY-2026|FY-2026|罗敏|何芮|韩斌|8,500|18,600" \
   >/tmp/q68ch1.log 2>&1; then ok "首屏：真期间与行数，无编造单号/人名/单价"
else ng "首屏：$(grep -E '❌' /tmp/q68ch1.log|head -1|sed 's/^ *//')"; fi

[ "${FAIL}" = "0" ] && echo "单页通过：$R" || echo "单页未通过：$R"
exit ${FAIL}
