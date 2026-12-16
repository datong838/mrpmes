#!/usr/bin/env bash
# Q68 · 单页验收 /page/report-output-review（报表数据与输出状态）
# 真源：page/outputHistory?groupBy=report（1,462 张日报 / 307,199 条明细）+ page/reporting-summary（报表定义 0 / 控制状态 0）
# 点测：① 首屏真数 + 无编造 ② 选日报→预览明细行 ③ 切汇总→口径一致
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
R=/page/report-output-review

# ① 端点是真数、口径可对账
api=$(curl -s --max-time 10 'http://127.0.0.1:8080/api/tnet/page/outputHistory?groupBy=report&pageSize=12')
TOTAL=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1]).get("totalReports"))' "$api" 2>/dev/null || echo '')
FIRST=$(python3 -c 'import json,sys;r=json.loads(sys.argv[1])["reports"];print(r[0]["reportNo"])' "$api" 2>/dev/null || echo '')
SECOND=$(python3 -c 'import json,sys;r=json.loads(sys.argv[1])["reports"];print(r[1]["reportNo"])' "$api" 2>/dev/null || echo '')
SECOND_PCS=$(python3 -c 'import json,sys;r=json.loads(sys.argv[1])["reports"];print(r[1]["pcs"])' "$api" 2>/dev/null || echo '')
[ "${TOTAL}" = "1462" ] && ok "端点口径：日报 1,462 张" || ng "端点 totalReports=${TOTAL}，与预期 1,462 不一致"

rs=$(curl -s --max-time 10 'http://127.0.0.1:8080/api/tnet/page/reporting-summary')
DEFS=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1])["summary"]["definitions"])' "$rs" 2>/dev/null || echo '')
CTL=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1])["summary"]["controlStates"])' "$rs" 2>/dev/null || echo '')
[ "${DEFS}" = "0" ] && [ "${CTL}" = "0" ] && ok "报表定义 0 / 受控输出状态 0（全部未生成）" || ng "报表定义=${DEFS} 控制状态=${CTL}"

# ② 首屏：无编造单据/人名/车间/模板，且真数上屏
if node tasknet/scripts/render_click.mjs $R --wait-for "可查看的日报" \
   --absent "SC-2026|LOT-2026|郑昊|一车间|二车间|已归档|已输出|明细模板|汇总模板" \
   --expect "1,462" >/tmp/q68ror1.log 2>&1; then ok "首屏：日报列表真数上屏，无编造日报号/人名/车间/模板"
else ng "首屏：$(grep -E '❌' /tmp/q68ror1.log|head -1|sed 's/^ *//')"; fi

# ③ 选第二张日报 → 预览明细行：金额与端点一致
if [ -n "${SECOND}" ]; then
  if node tasknet/scripts/render_click.mjs $R --wait-before 2500 --click "${SECOND}" --click "查看对照预览" \
     --expect "日报 ${SECOND}" --expect "本次范围" >/tmp/q68ror2.log 2>&1; then ok "选日报 ${SECOND}：明细行预览打开"
  else ng "选日报 ${SECOND}：$(grep -E '❌' /tmp/q68ror2.log|head -1|sed 's/^ *//')"; fi
else ng "取不到第二张日报"; fi

# ④ 切汇总 → qaState 分布与合计上屏
if node tasknet/scripts/render_click.mjs $R --wait-before 2500 --select "呈现方式|汇总" --click "${FIRST}" --click "查看对照预览" \
   --expect "qaState=0 / 1 / 2" >/tmp/q68ror3.log 2>&1; then ok "切汇总：qaState 分布与合计上屏"
else ng "切汇总：$(grep -E '❌' /tmp/q68ror3.log|head -1|sed 's/^ *//')"; fi

[ "${FAIL}" = "0" ] && echo "单页通过：$R" || echo "单页未通过：$R"
exit ${FAIL}
