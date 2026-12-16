#!/usr/bin/env bash
# Q68 · 单页验收 /page/cost-comparison（成本草算与参考方案对比）
# 真源：page/cost-comparison-reality（成本四表全 0；盘点明细 2024-08 2,121 行 ¥10,458.66 / 2024-07 1,073 行 ¥12,055.14）
# 点测：① 首屏真金额 + 编造单号/人名/金额清零 ② 切能源项显示「没有能源单价表」
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
R=/page/cost-comparison

api=$(curl -s --max-time 10 'http://127.0.0.1:8080/api/tnet/page/cost-comparison-reality')
CC=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1])["summary"]["calculations"])' "$api" 2>/dev/null || echo '')
CENTS=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1])["periods"][0]["cents"])' "$api" 2>/dev/null || echo '')
[ "${CC}" = "0" ] && ok "成本草算 0 版（无参考方案）" || ng "calculations=${CC}"
[ "${CENTS}" = "1045866" ] && ok "盘点明细 2024-08 合计 ¥10,458.66" || ng "cents=${CENTS}"

if node tasknet/scripts/render_click.mjs $R --wait-for "202408" \
   --expect "10,458.66" --absent "LL-2026-0312|BG-2026-0451|NY-2026-0022|FY-2026-0187|罗敏|何芮|韩斌|SC-2026-0261|8,500" \
   >/tmp/q68cc1.log 2>&1; then ok "首屏：真盘点金额 + 编造单号/人名/金额清零"
else ng "首屏：$(grep -E '❌' /tmp/q68cc1.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-for "202408" --wait-before 700 \
   --click "能源费用" --expect "没有能源单价表" >/tmp/q68cc2.log 2>&1; then ok "能源项：来源缺失如实说明"
else ng "能源项：$(grep -E '❌' /tmp/q68cc2.log|head -1|sed 's/^ *//')"; fi

[ "${FAIL}" = "0" ] && echo "单页通过：$R" || echo "单页未通过：$R"
exit ${FAIL}
