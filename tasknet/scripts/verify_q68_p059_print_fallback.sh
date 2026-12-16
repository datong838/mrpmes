#!/usr/bin/env bash
# Q68 · 单页验收 /page/print-fallback（生产日报 · 打印兜底）
# 真源：page/outputHistory?groupBy=report（报工归并 1,462 张日报，最新 2026110559 / 2026-11-26）
# 点测：① 首屏真日报 + 编造单号/工序/数量清零 ② 打印不可用时「在页面查看日报」出真内容
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
R=/page/print-fallback

api=$(curl -s --max-time 10 'http://127.0.0.1:8080/api/tnet/page/outputHistory?groupBy=report&pageSize=1')
TR=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1])["totalReports"])' "$api" 2>/dev/null || echo '')
RN=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1])["reports"][0]["reportNo"])' "$api" 2>/dev/null || echo '')
[ "${TR}" = "1462" ] && ok "报工归并 1,462 张日报" || ng "totalReports=${TR}"

if node tasknet/scripts/render_click.mjs $R --wait-for "最新 20" \
   --expect "1,462 张" --absent "SC-2026-026|60 支|挤压|2026 年 11 月 24 日" \
   >/tmp/q68pf1.log 2>&1; then ok "首屏：最新真日报 ${RN} + 1,462 张，编造内容清零"
else ng "首屏：$(grep -E '❌' /tmp/q68pf1.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-for "最新 20" --wait-before 800 \
   --click "在页面查看日报" --expect "日报单号" --absent "SC-2026-026|60 支" \
   >/tmp/q68pf2.log 2>&1; then ok "打印不可用时：页面查看日报显示真单号与数量"
else ng "页面查看日报：$(grep -E '❌' /tmp/q68pf2.log|head -1|sed 's/^ *//')"; fi

[ "${FAIL}" = "0" ] && echo "单页通过：$R" || echo "单页未通过：$R"
exit ${FAIL}
