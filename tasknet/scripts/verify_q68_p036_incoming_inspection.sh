#!/usr/bin/env bash
# Q68 · 单页验收 /page/incoming-inspection-queue（来料检验任务）
# 真源：page/quality-reality-summary（inspection 1 探针 / inspection_result 0）
#       page/receiving-summary（收货单 4,610 / 明细 9,808 / 批次 6,413，但没有检验状态字段）
# 点测：① 首屏真数 + 无编造批次 ② 点「待检」筛选 ③ 点「清除筛选」
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
R=/page/incoming-inspection-queue

r=$(curl -s --max-time 10 'http://127.0.0.1:8080/api/tnet/page/receiving-summary')
LOTS=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1])["summary"]["lots"])' "$r" 2>/dev/null || echo '')
[ "${LOTS}" = "6413" ] && ok "收货批次 6,413 个（真数）" || ng "lots=${LOTS}"

q=$(curl -s --max-time 10 'http://127.0.0.1:8080/api/tnet/page/quality-reality-summary')
RES=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1])["summary"]["inspectionResults"])' "$q" 2>/dev/null || echo '')
[ "${RES}" = "0" ] && ok "inspection_result 0 行（没有来料检验单）" || ng "inspection_result=${RES}"

if node tasknet/scripts/render_click.mjs $R --wait-for "检验批次" \
   --absent "JY-2026|6063 铝棒|6061 铝棒|包装膜|华源|恒新|1,000 千克|500 千克|本次案例" \
   --expect "没有检验批次" --expect "6,413" >/tmp/q68iiq1.log 2>&1; then ok "首屏：真数上屏 + 空队列，无编造批次/供应商"
else ng "首屏：$(grep -E '❌' /tmp/q68iiq1.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-before 2000 --click "待检" \
   --expect "没有检验批次" >/tmp/q68iiq2.log 2>&1; then ok "点「待检」筛选：仍为空态"
else ng "点「待检」：$(grep -E '❌' /tmp/q68iiq2.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-before 2000 --click "清除筛选" \
   --expect "检验批次" >/tmp/q68iiq3.log 2>&1; then ok "点「清除筛选」：页面不崩"
else ng "点「清除筛选」：$(grep -E '❌' /tmp/q68iiq3.log|head -1|sed 's/^ *//')"; fi

[ "${FAIL}" = "0" ] && echo "单页通过：$R" || echo "单页未通过：$R"
exit ${FAIL}
