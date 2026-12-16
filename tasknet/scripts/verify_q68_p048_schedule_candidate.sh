#!/usr/bin/env bash
# Q68 · 单页验收 /page/schedule-candidate-compare（排程候选方案对比）
# 真源：page/schedule-reality-summary（候选/派工/变更/关闭全 0；设备台账 102）
# 点测：① 首屏真数 + 无编造候选 ② 展开「并排查看候选」 ③ 预览按钮为禁用态
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
R=/page/schedule-candidate-compare

api=$(curl -s --max-time 10 'http://127.0.0.1:8080/api/tnet/page/schedule-reality-summary')
SUM0=$(python3 -c 'import json,sys;s=json.loads(sys.argv[1])["summary"];print(s["candidates"]+s["candidateResources"]+s["candidateMaterials"]+s["assignments"]+s["changes"]+s["closures"])' "$api" 2>/dev/null || echo '')
DEV=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1])["summary"]["devices"])' "$api" 2>/dev/null || echo '')
[ "${SUM0}" = "0" ] && ok "候选/派工/变更/关闭合计 0 行" || ng "排产域合计=${SUM0}"
[ "${DEV}" = "102" ] && ok "设备台账 102 台" || ng "devices=${DEV}"

if node tasknet/scripts/render_click.mjs $R --wait-for "候选方案" \
   --absent "SC-2026|EX-01|EX-02|MJ-2026-031|2026-11-27|2026-11-28|100 支" \
   --expect "没有候选方案" >/tmp/q68scc1.log 2>&1; then ok "首屏：真数 + 空态，无编造候选/设备/日期"
else ng "首屏：$(grep -E '❌' /tmp/q68scc1.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-before 2000 --click "并排查看候选" \
   --expect "无候选可对比" >/tmp/q68scc2.log 2>&1; then ok "展开并排对比：给出无候选说明"
else ng "并排对比：$(grep -E '❌' /tmp/q68scc2.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-before 2000 --expect "要出方案先缺什么" >/tmp/q68scc3.log 2>&1; then ok "右侧给出「要出方案先缺什么」"
else ng "右侧说明：$(grep -E '❌' /tmp/q68scc3.log|head -1|sed 's/^ *//')"; fi

[ "${FAIL}" = "0" ] && echo "单页通过：$R" || echo "单页未通过：$R"
exit ${FAIL}
