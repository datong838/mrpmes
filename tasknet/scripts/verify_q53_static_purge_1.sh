#!/usr/bin/env bash
# Q53 验收：排产演示场景库删除 + 三个相关页面走空态（无假单号/无演练字样）
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }

# ① 场景库不得再有业务数据（只剩工具函数）
lines=$(grep -c "" client/renderer/src/pages/d/planningScheduling/scheduleScenarios.ts)
[ "${lines}" -le 40 ] && ok "scheduleScenarios.ts 精简到 ${lines} 行（原 1,490 行演示数据）" || ng "仍为 ${lines} 行"
for arr in scheduleLines scheduleScenarios scheduleCrews; do
  grep -qE "export const ${arr} = \[\];" client/renderer/src/pages/d/planningScheduling/scheduleScenarios.ts \
    && ok "${arr} 为空数组" || ng "${arr} 仍含数据"
done

# ② 三个消费页：无假单号、无演练/演示字样、有空态文案
check() {
  local r="$1" e="$2" name="$3"
  if node tasknet/scripts/render_click.mjs "$r" --expect "$e" --absent "SC-2026|XS-2026|演练|演示" >"/tmp/q53-$name.log" 2>&1; then
    ok "${r} 空态命中（${e}）且无假数据"
  else
    ng "${r} 失败：$(grep -E '❌' "/tmp/q53-$name.log" | head -1)"
  fi
}
# 排程台是 /page/production-plan-intake 的 board 页签，按钮不在首屏可点范围内 →
# 用源码断言：空态早返回存在，且旧的裸取 scheduleLines[0] 已被短路保护
if grep -q "当前没有排程记录" client/renderer/src/pages/d/planningScheduling/ScheduleBoard.tsx \
   && grep -q "if(!scheduleLines.length||!scheduleCrews.length)" client/renderer/src/pages/d/planningScheduling/ScheduleBoard.tsx; then
  ok "排程台含空态早返回（真库无排产记录时不渲染假产线）"
else
  ng "排程台缺少空态保护"
fi
check /page/planning-comparison "当前没有排产对比记录" comparison
check /page/production-sources "当前没有生产需求记录" sources

# ③ 假单号总量必须下降（基线 485 → 现测）
n=$(python3 - <<'PY'
import os,re
PAT=re.compile(r'(SC|XS|QS|WW|XY|CG|JS|PAY|HX)-2026-\d{3}')
tot=0
for dp,_,fs in os.walk('client/renderer/src'):
    if 'node_modules' in dp: continue
    for f in fs:
        if not f.endswith(('.ts','.tsx')) or re.search(r'\.(test|spec)\.',f): continue
        tot+=len(PAT.findall(open(os.path.join(dp,f),encoding='utf-8',errors='ignore').read()))
print(tot)
PY
)
[ "${n}" -le 340 ] 2>/dev/null && ok "全站假单号降至 ${n} 处（本批前 485）" || ng "假单号 ${n} 处，未达标"

[ "${FAIL}" = "0" ] && echo "Q53 通过：排产演示场景已删除，三页走空态。" || echo "Q53 未通过"
exit ${FAIL}
