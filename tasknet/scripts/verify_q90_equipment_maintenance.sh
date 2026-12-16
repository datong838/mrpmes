#!/usr/bin/env bash
# Q90 自检：/page/equipment-maintenance 8 条编造维修工单下线，改真库口径（2026-12-11）
# 口径：maintenance_order 仅 1 行 LEGACY_DEFAULT；维修六表全 0；equipment 101 台真设备（排除占位）
set -uo pipefail
cd "$(dirname "$0")/../.." || exit 1
ROOT=$(pwd)
EM="$ROOT/client/renderer/src/pages/d/equipmentMaintenanceVisual"
EP="$ROOT/cloud/server/src/page/equipment-maintenance-reality.page.ts"
R="tasknet/scripts/render_click.mjs"
pass=0; fail=0
ok(){ echo "  ✅ $1"; pass=$((pass+1)); }
ng(){ echo "  ❌ $1"; fail=$((fail+1)); }

echo "== A 源码：合成值清零 =="
for pat in "WX-2026" "李师傅" "周工" "陈工" "赵工" "张师傅" "周敏" "林安" "HOLD-2026" "LL-2026" "SB-2026-008" "GC-2026-001" "RL-2026-008" "GX-2026" "ZC-2026" "SOP-R7" "PUSE-2026" "OFFER-2026" "ASSIGN-2026" "ORD-2026" "DRAFT-2026"; do
  if grep -q "$pat" "$EM"/maintenanceModel.ts "$EM"/EquipmentMaintenanceWorkspace.tsx 2>/dev/null; then
    ng "源码仍含「${pat}」"
  else ok "源码无「${pat}」"; fi
done

echo "== B 源码：改真端点 + 空态结构 =="
grep -q "export const tasks = \[\];" "$EM/maintenanceModel.ts" && ok "tasks 清空" || ng "tasks 未清空"
grep -q "export const EMPTY_CASE" "$EM/maintenanceModel.ts" && ok "EMPTY_CASE 兜底存在" || ng "缺 EMPTY_CASE"
grep -q "真库没有维修工单（maintenance_order 仅 1 条 LEGACY_DEFAULT 占位）" "$EM/maintenanceModel.ts" && ok "issue() 前置阻断" || ng "issue() 未阻断"
grep -q "equipment-maintenance-reality" "$EM/EquipmentMaintenanceWorkspace.tsx" && ok "页面读真端点" || ng "页面未读端点"
grep -q "真库设备维修口径" "$EM/EquipmentMaintenanceWorkspace.tsx" && ok "真库口径块存在" || ng "缺真库口径块"
grep -q "function make(" "$EM/maintenanceModel.ts" && ng "make() 合成构造仍在" || ok "make() 已删除"

echo "== C 端点：真库口径 =="
API=http://localhost:8080/api/tnet/page/equipment-maintenance-reality
json=$(curl -s "$API" -H "Accept: application/json")
echo "$json" | python3 -c "
import json,sys
d=json.load(sys.stdin); s=d['summary']
assert s['orders']==1, s
assert s['ordersReal']==0, s
for k in ('events','controls','completions','assignments','partUses','downtimes','moldOrders','parts'):
    assert s[k]==0, (k,s[k])
assert s['equipments']==101, s['equipments']
assert d['available'] is False
assert len(d['orders'])==0
assert all('LEGACY_DEFAULT' not in e['code'] for e in d['equipments'])
print('  ✅ 端点：orders=1/real=0/六表=0/equipment=101/available=false')
" || ng "端点口径不符"

echo "== D 运行时：首屏与页签 =="
node "$R" equipment-maintenance --wait-before 2500 --wait 1500 \
  --expect "真库设备 101 台" \
  --absent "WX-2026|李师傅|周工|陈工|赵工|张师傅|周敏|林安|HOLD-2026|LL-2026|SB-2026-008|GC-2026-001|RL-2026-008|GX-2026|ZC-2026|SOP-R7|停机 4.5|2026-10-26|ORD-2026|DRAFT-2026|OFFER-2026|ASSIGN-2026|PUSE-2026|LEGACY_DEFAULT_equipment" >/tmp/q90_a.log 2>&1 \
  && ok "首屏：真数上屏 + 无合成值" || ng "首屏失败：$(grep -E '❌' /tmp/q90_a.log | head -1)"

for t in "邀约与本人承责" "实际作业与材料" "完工与停止" "纠正与结案" "原结果与历史"; do
  node "$R" equipment-maintenance --wait-before 2200 --click "$t" --wait 600 \
    --absent "WX-2026|李师傅|陈工|张师傅|2026-10-26|LL-2026|SB-2026-008" >/tmp/q90_t.log 2>&1 \
    && ok "页签「${t}」：无合成值" || ng "页签「${t}」失败：$(grep -E '❌' /tmp/q90_t.log | head -1)"
done

echo "== E 动作阻断 =="
node "$R" equipment-maintenance --wait-before 2500 --click "保存报障草稿" --wait 600 \
  --click "已核对维修资料，查看提交确认" --wait 600 \
  --expect "本页不办理任何维修动作" >/tmp/q90_b.log 2>&1 \
  && ok "动作被真库口径阻断" || ng "动作未被阻断：$(grep -E '❌' /tmp/q90_b.log | head -1)"

echo "== F 全量 smoke 报告 =="
REP="$ROOT/tasknet/治理-零请求页体检-20261210/Q90-全量smoke-维修真数-20261211.md"
[ -f "$REP" ] && ok "smoke 报告在盘：$(basename "$REP")" || ng "缺 smoke 报告 $(basename "$REP")"

echo
echo "=== Q90 结果：通过 $pass 项，失败 $fail 项 ==="
[ "$fail" -eq 0 ] || exit 1
