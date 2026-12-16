#!/usr/bin/env bash
# Q68 · 单页验收 /page/report-correction-preview（报工数量更正对比）
# 真源：page/report-correction-reality-summary（报工 290,635；更正域全 0）
# 点测：① 首屏真数 + 无编造生产单 ② 填 60→58 → 减少 2 支 ③ 空表单按钮禁用提示
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
R=/page/report-correction-preview

api=$(curl -s --max-time 10 'http://127.0.0.1:8080/api/tnet/page/report-correction-reality-summary')
REP=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1])["summary"]["productionReports"])' "$api" 2>/dev/null || echo '')
[ "${REP}" = "290635" ] && ok "报工记录 290,635 行" || ng "productionReports=${REP}"

if node tasknet/scripts/render_click.mjs $R --wait-for "报工记录" \
   --absent "SC-2026|铝型材 A-01|60 支|58 支" --expect "290,635" >/tmp/q68rcp1.log 2>&1; then ok "首屏：真数 + 空态，无编造生产单/数量"
else ng "首屏：$(grep -E '❌' /tmp/q68rcp1.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-before 2000 --type "按报工单原件填写|60" --type "按复核结果填写|58" \
   --type "填写更正原因|现场复核数量" --click "查看更正对比" --expect "减少 2 支" >/tmp/q68rcp2.log 2>&1; then ok "本地对比：60 → 58 减少 2 支"
else ng "本地对比：$(grep -E '❌' /tmp/q68rcp2.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-before 2000 --expect "请填写原数量、拟更正数量与更正说明" >/tmp/q68rcp3.log 2>&1; then ok "空表单：给出必填提示"
else ng "空表单提示：$(grep -E '❌' /tmp/q68rcp3.log|head -1|sed 's/^ *//')"; fi

[ "${FAIL}" = "0" ] && echo "单页通过：$R" || echo "单页未通过：$R"
exit ${FAIL}
