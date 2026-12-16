#!/usr/bin/env bash
# Q91 自检：/page/equipment 设备能力与预防维护准备改真库口径（2026-12-11）
# 口径：production_resource / 容量版 / 日历版 / 容量池 / 现实 hold / 实际状态 / 设备资格 / 投用 / 验收 全 0；
#       equipment 101 台真设备（排除占位），capacity_per_hour 全空
set -uo pipefail
cd "$(dirname "$0")/../.." || exit 1
ROOT=$(pwd)
EC="$ROOT/client/renderer/src/pages/d/equipmentCareVisual"
R="tasknet/scripts/render_click.mjs"
pass=0; fail=0
ok(){ echo "  ✅ $1"; pass=$((pass+1)); }
ng(){ echo "  ❌ $1"; fail=$((fail+1)); }

echo "== A 源码：合成值清零 =="
for pat in "SB-2026" "林工" "周工" "王工" "陈工" "周敏" "林安" "ZH-2026" "TY-2026" "ZZ-2026" "ZC-2026" "时效炉" "料框位" "EQ-2026" "ZR-2026" "DEF-2026" "RL-2026" "CL-2026" "YR-2026" "ZG-2026" "XZ-2026" "ZY-2026" "ZB-2026" "SHIFT-08"; do
  if grep -q "$pat" "$EC"/equipmentCareModel.ts "$EC"/EquipmentCareWorkspace.tsx 2>/dev/null; then
    ng "源码仍含「${pat}」"
  else ok "源码无「${pat}」"; fi
done

echo "== B 源码：改真端点 + 空态结构 =="
grep -q "export const tasks = \[\];" "$EC/equipmentCareModel.ts" && ok "tasks 清空" || ng "tasks 未清空"
grep -q "export const EMPTY_CASE" "$EC/equipmentCareModel.ts" && ok "EMPTY_CASE 兜底存在" || ng "缺 EMPTY_CASE"
grep -q "本页不办理任何准备动作" "$EC/equipmentCareModel.ts" && ok "issue() 前置阻断" || ng "issue() 未阻断"
grep -q "equipment-care-reality" "$EC/EquipmentCareWorkspace.tsx" && ok "页面读真端点" || ng "页面未读端点"
grep -q "真库设备准备口径" "$EC/EquipmentCareWorkspace.tsx" && ok "真库口径块存在" || ng "缺真库口径块"
grep -q "function makeTask(" "$EC/equipmentCareModel.ts" && ng "makeTask() 合成构造仍在" || ok "makeTask() 已删除"

echo "== C 端点：真库口径 =="
json=$(curl -s http://localhost:8080/api/tnet/page/equipment-care-reality -H "Accept: application/json")
echo "$json" | python3 -c "
import json,sys
d=json.load(sys.stdin); s=d['summary']
assert s['equipments']==101, s['equipments']
assert s['equipmentsWithCapacity']==0, s['equipmentsWithCapacity']
for k in ('resources','capacityRevisions','calendarRevisions','capacityPools','liveHolds','actualStates','qualificationControls','qualificationEvents','commissionings','acceptances'):
    assert s[k]==0, (k,s[k])
assert d['available'] is False
assert all('LEGACY_DEFAULT' not in e['code'] for e in d['equipments'])
print('  ✅ 端点：equipment=101/有产能=0/九表=0/available=false')
" || ng "端点口径不符"

echo "== D 运行时：首屏与页签 =="
node "$R" equipment --wait-before 2500 --wait 1500 \
  --expect "真库设备台账 101 台" \
  --absent "SB-2026|林工|周工|王工|陈工|周敏|林安|ZH-2026|TY-2026|ZZ-2026|ZC-2026|时效炉|料框位|2026-10-2|EQ-2026|ZR-2026" >/tmp/q91_a.log 2>&1 \
  && ok "首屏：真数上屏 + 无合成值" || ng "首屏失败：$(grep -E '❌' /tmp/q91_a.log | head -1)"

for t in "资源与独立容量池" "有限窗容量" "工作/维护日历" "投用与资格限制" "原结果与后继"; do
  node "$R" equipment --wait-before 2200 --click "$t" --wait 600 \
    --absent "SB-2026|陈工|ZH-2026|TY-2026|ZZ-2026|时效炉|料框位|2026-10-2" >/tmp/q91_t.log 2>&1 \
    && ok "页签「${t}」：无合成值" || ng "页签「${t}」失败：$(grep -E '❌' /tmp/q91_t.log | head -1)"
done

echo "== E 动作阻断 =="
node "$R" equipment --wait-before 2500 --click "登记设备定义草稿" --wait 600 \
  --click "已核同版原资料，查看本步效力" --wait 600 \
  --expect "本页不办理任何准备动作" >/tmp/q91_b.log 2>&1 \
  && ok "动作被真库口径阻断" || ng "动作未被阻断：$(grep -E '❌' /tmp/q91_b.log | head -1)"

echo "== F 全量 smoke 报告 =="
REP="$ROOT/tasknet/治理-零请求页体检-20261210/Q91-全量smoke-设备准备真数-20261211.md"
[ -f "$REP" ] && ok "smoke 报告在盘：$(basename "$REP")" || ng "缺 smoke 报告 $(basename "$REP")"

echo
echo "=== Q91 结果：通过 $pass 项，失败 $fail 项 ==="
[ "$fail" -eq 0 ] || exit 1
