#!/usr/bin/env bash
# Q92 自检：设备故障两页（fault-draft / fault-journey）改真库口径（2026-12-11）
# 口径：maintenance_order 仅 1 行 LEGACY 占位（有效 0）；equipment 101 台（清单取前 12）
set -uo pipefail
cd "$(dirname "$0")/../.." || exit 1
ROOT=$(pwd)
FD="$ROOT/client/renderer/src/pages/d/equipmentFaultDraftVisual/EquipmentFaultDraft.tsx"
FJ="$ROOT/client/renderer/src/pages/d/equipmentFaultJourneyVisual/EquipmentFaultJourney.tsx"
R="tasknet/scripts/render_click.mjs"
pass=0; fail=0
ok(){ echo "  ✅ $1"; pass=$((pass+1)); }
ng(){ echo "  ❌ $1"; fail=$((fail+1)); }

echo "== A 源码：合成值清零（两页） =="
for pat in "BF-2026" "EX-04" "EX-01" "RL-03" "CNC-07" "李贵" "周敏" "MO-2026" "EQ-2026"; do
  if grep -q "$pat" "$FD" "$FJ" 2>/dev/null; then ng "源码仍含「${pat}」"; else ok "源码无「${pat}」"; fi
done

echo "== B 源码：改真端点 =="
for f in "$FD" "$FJ"; do
  b=$(basename "$f")
  grep -q "equipment-maintenance-reality" "$f" && ok "${b}：读真端点" || ng "${b}：未读端点"
  grep -q "useEffect" "$f" && ok "${b}：useEffect 加载" || ng "${b}：缺 useEffect"
done
grep -q "EMPTY_FAULT" "$FJ" && ok "fault-journey：空态兜底存在" || ng "fault-journey：缺空态兜底"

echo "== C 端点：真库口径 =="
curl -s http://localhost:8080/api/tnet/page/equipment-maintenance-reality -H "Accept: application/json" | python3 -c "
import json,sys
d=json.load(sys.stdin); s=d['summary']
assert s['ordersReal']==0, s
assert s['equipments']==101, s['equipments']
assert len(d['orders'])==0
print('  ✅ 端点：有效工单 0 / 设备 101 / 工单列表空')
" || ng "端点口径不符"

echo "== D 运行时：两页 =="
for r in equipment-fault-draft equipment-fault-journey; do
  node "$R" "$r" --wait-before 2500 --wait 1500 \
    --expect "真库 0 条报障单" --expect "101 台" \
    --absent "BF-2026|挤压机 EX-04|挤压机 EX-01|时效炉 RL-03|李贵|周敏|MO-2026-1188|EQ-2026|CNC-07" >/tmp/q92_$r.log 2>&1 \
    && ok "/page/${r}：真数上屏 + 无合成值" || ng "/page/${r} 失败：$(grep -E '❌' /tmp/q92_$r.log | head -1)"
done

echo "== E 全量 smoke 报告 =="
REP="$ROOT/tasknet/治理-零请求页体检-20261210/Q92-全量smoke-故障两页真数-20261211.md"
[ -f "$REP" ] && ok "smoke 报告在盘：$(basename "$REP")" || ng "缺 smoke 报告 $(basename "$REP")"

echo
echo "=== Q92 结果：通过 $pass 项，失败 $fail 项 ==="
[ "$fail" -eq 0 ] || exit 1
