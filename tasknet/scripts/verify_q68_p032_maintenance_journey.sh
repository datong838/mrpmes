#!/usr/bin/env bash
# Q68 · 单页验收 /page/maintenance-journey（设备维修与复验跟进）
# 真源：page/equipment-reality-summary（设备 102 全 active；停机 0 / 保养执行 0 / 保养派工 0 / 派工 0）
# 要点：没有维修工单 → 队列为空并给占位行；4 个环节的分工与边界保留
# 点测：① 首屏真数 + 无编造工单/设备号/人名 ② 切到独立复验 ③ 切到复机恢复
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
R=/page/maintenance-journey

eq=$(curl -s --max-time 10 'http://127.0.0.1:8080/api/tnet/page/equipment-reality-summary')
DEV=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1])["summary"]["devices"])' "$eq" 2>/dev/null || echo '')
DT=$(python3 -c 'import json,sys;s=json.loads(sys.argv[1])["summary"];print(s["downtime"]+s["maintEvents"]+s["maintAssignments"])' "$eq" 2>/dev/null || echo '')
[ "${DEV}" = "102" ] && ok "设备台账 102 台" || ng "devices=${DEV}"
[ "${DT}" = "0" ] && ok "停机 + 保养执行 + 保养派工合计 0 条（没有维修工单）" || ng "停机/保养合计=${DT}"

if node tasknet/scripts/render_click.mjs $R --wait-for "设备台账" \
   --absent "WX-2026|BJ-2026|FJ-2026|EX-0|RL-03|周敏|陈磊|王秉坤|李贵|42CrMo|5.5 h" \
   --expect "没有维修工单" >/tmp/q68mj1.log 2>&1; then ok "首屏：真数上屏 + 空队列，无编造工单/设备号/人名"
else ng "首屏：$(grep -E '❌' /tmp/q68mj1.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-before 2500 --click "03 · 独立复验" \
   --expect "复验人不得是本次维修人" >/tmp/q68mj2.log 2>&1; then ok "切独立复验：边界规则上屏"
else ng "切独立复验：$(grep -E '❌' /tmp/q68mj2.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-before 2500 --click "04 · 复机与现场恢复" \
   --expect "未复验合格不安排生产" >/tmp/q68mj3.log 2>&1; then ok "切复机恢复：边界规则上屏"
else ng "切复机恢复：$(grep -E '❌' /tmp/q68mj3.log|head -1|sed 's/^ *//')"; fi

[ "${FAIL}" = "0" ] && echo "单页通过：$R" || echo "单页未通过：$R"
exit ${FAIL}
