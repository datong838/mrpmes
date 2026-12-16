#!/usr/bin/env bash
# Q93 自检：设备维修族最后两页（equipment-repair / equipment-task-route）改真库口径（2026-12-11）
# 口径：maintenance_order 仅 1 行 LEGACY 占位（有效 0）；equipment 101 台
set -uo pipefail
cd "$(dirname "$0")/../.." || exit 1
ROOT=$(pwd)
ER="$ROOT/client/renderer/src/pages/d/equipmentRepairVisual/EquipmentRepair.tsx"
ET="$ROOT/client/renderer/src/pages/d/equipmentTaskRouteVisual/EquipmentTaskRoute.tsx"
R="tasknet/scripts/render_click.mjs"
pass=0; fail=0
ok(){ echo "  ✅ $1"; pass=$((pass+1)); }
ng(){ echo "  ❌ $1"; fail=$((fail+1)); }

echo "== A 源码：合成值清零（两页） =="
for pat in "WX-2026" "SB-2026" "DL-2026" "TC-2026" "EX-0" "赵岩" "周敏" "陈磊" "赵工" "吴敏" "MO-2026" "SP-2026" "IR-2026" "EQ-2026" "42CrMo" "800 kg/h"; do
  if grep -q "$pat" "$ER" "$ET" 2>/dev/null; then ng "源码仍含「${pat}」"; else ok "源码无「${pat}」"; fi
done

echo "== B 源码：改真端点与硬编码标准 =="
for f in "$ER" "$ET"; do
  b=$(basename "$f")
  grep -q "equipment-maintenance-reality" "$f" && ok "${b}：读真端点" || ng "${b}：未读端点"
  grep -q "useEffect\|React.useEffect" "$f" && ok "${b}：effect 加载" || ng "${b}：缺 effect"
done
grep -q "const standardKnown = false" "$ER" && ok "复验页：检验标准不再硬编码（standardKnown=false）" || ng "复验页：标准仍硬编码"
grep -q "无法判定 · 真库没有待复验工单" "$ER" && ok "复验页：无工单时结论固定无法判定" || ng "复验页：缺无工单结论"
grep -q "真库没有可列出的待办" "$ET" && ok "任务路线页：待办空态说明存在" || ng "任务路线页：缺空态说明"

echo "== C 端点：真库口径 =="
curl -s http://localhost:8080/api/tnet/page/equipment-maintenance-reality -H "Accept: application/json" | python3 -c "
import json,sys
d=json.load(sys.stdin); s=d['summary']
assert s['ordersReal']==0 and s['equipments']==101 and len(d['orders'])==0, s
print('  ✅ 端点：有效工单 0 / 设备 101 / 工单列表空')
" || ng "端点口径不符"

echo "== D 运行时：两页 =="
node "$R" equipment-repair --wait-before 2500 --wait 1500 \
  --expect "真库 0 条维修工单" --expect "101" \
  --absent "WX-2026|EX-0|赵岩|周敏|陈磊|MO-2026|SP-2026|IR-2026|EQ-2026|42CrMo" >/tmp/q93_er.log 2>&1 \
  && ok "/page/equipment-repair：真数上屏 + 无合成值" || ng "/page/equipment-repair 失败：$(grep -E '❌' /tmp/q93_er.log | head -1)"

node "$R" equipment-task-route --wait-before 2500 --wait 1500 \
  --expect "真库没有可列出的待办" --expect "设备台账 101 台可查" \
  --absent "WX-2026|EX-0|周敏|赵岩|赵工|吴敏|SB-2026|DL-2026|TC-2026|800 kg/h|42CrMo" >/tmp/q93_et.log 2>&1 \
  && ok "/page/equipment-task-route：空态上屏 + 无合成值" || ng "/page/equipment-task-route 失败：$(grep -E '❌' /tmp/q93_et.log | head -1)"

echo "== E 全量 smoke 报告 =="
REP="$ROOT/tasknet/治理-零请求页体检-20261210/Q93-全量smoke-维修族收口-20261211.md"
[ -f "$REP" ] && ok "smoke 报告在盘：$(basename "$REP")" || ng "缺 smoke 报告 $(basename "$REP")"

echo
echo "=== Q93 结果：通过 $pass 项，失败 $fail 项 ==="
[ "$fail" -eq 0 ] || exit 1
