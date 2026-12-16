#!/usr/bin/env bash
# Q68 · 单页验收 /page/people-task-route（从人员资料到工资支付）
# 真源：page/people-task-route（由合同 90 天内到期 + pubygxx 学历未登记派生）+ page/peopleJourney.stats
# 点测：① 首屏真数 + 无编造待办/人名/金额 ② 切第 4 环节 ③ 点待办卡不崩
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
R=/page/people-task-route

tr=$(curl -s --max-time 10 'http://127.0.0.1:8080/api/tnet/page/people-task-route')
STEPS=$(python3 -c 'import json,sys;print(len(json.loads(sys.argv[1]).get("steps") or []))' "$tr" 2>/dev/null || echo '')
pj=$(curl -s --max-time 10 'http://127.0.0.1:8080/api/tnet/page/peopleJourney?pageSize=1')
TOTAL=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1])["stats"]["total"])' "$pj" 2>/dev/null || echo '')
[ "${STEPS}" != "0" ] && ok "派生待办 ${STEPS} 项（真实字段派生）" || ng "派生待办为 0，检查 people-task-route"
[ "${TOTAL}" = "1026" ] && ok "员工工资档案 1,026 人" || ng "员工档案 total=${TOTAL}"

if node tasknet/scripts/render_click.mjs $R --wait-for "当前待办" \
   --absent "HR-2026|ZY-2026|HT-2026|GZ-2026|FK-2026|YW-2026|陈晓|张明|李明|林薇|周航|何静|6,800|6,000" \
   --expect "学历未登记" --expect "1,026" >/tmp/q68ptr1.log 2>&1; then ok "首屏：派生待办 + 员工真数，无编造单号/人名/金额"
else ng "首屏：$(grep -E '❌' /tmp/q68ptr1.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-before 2500 --click "查看本人工资疑问" \
   --expect "核对本人疑问与工资期间" >/tmp/q68ptr2.log 2>&1; then ok "切第 4 环节：详情联动"
else ng "切第 4 环节：$(grep -E '❌' /tmp/q68ptr2.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-before 2500 --click "学历未登记 910 人" \
   --expect "当前待办" >/tmp/q68ptr3.log 2>&1; then ok "点派生待办卡：页面不崩"
else ng "点待办卡：$(grep -E '❌' /tmp/q68ptr3.log|head -1|sed 's/^ *//')"; fi

[ "${FAIL}" = "0" ] && echo "单页通过：$R" || echo "单页未通过：$R"
exit ${FAIL}
