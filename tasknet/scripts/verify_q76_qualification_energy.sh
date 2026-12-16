#!/usr/bin/env bash
# Q76 · 设备验收与能源分摊两个口径对照页验收
# 真源：page/energy-qualification-reality
#   设备 102 台（全 active）；equipment_acceptance / _acceptance_test / equipment_commissioning /
#   equipment_maintenance_completion / equipment_downtime 全 0；
#   energy_boundary_revision / energy_allocation_run / _line / energy_charge_event 全 0；
#   energy_meter 仅 1 条 LEGACY 锚点（真电表 0 个）
# 点测：两页给真底数、编造情形编号与人名/部门名清零
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }

api=$(curl -s --max-time 10 'http://127.0.0.1:8080/api/tnet/page/energy-qualification-reality')
eval "$(python3 -c '
import json,sys
d=json.loads(sys.argv[1]); s=d["summary"]
print("EQ=%s AC=%s RUN=%s METER=%s" % (s["equipments"], s["acceptances"], s["runs"], s["metersReal"]))' "$api" 2>/dev/null)" || true
[ "${EQ:-}" = "102" ] && [ "${AC:-}" = "0" ] && [ "${RUN:-}" = "0" ] && [ "${METER:-}" = "0" ] \
  && ok "端点真底数：设备 102 台、验收 0、分摊运行 0、真电表 0" \
  || ng "端点底数不对：EQ=${EQ:-} AC=${AC:-} RUN=${RUN:-} METER=${METER:-}"

if node tasknet/scripts/render_click.mjs /page/equipment-qualification --wait-for "验收" --wait-before 1800 \
   --expect "真库没有设备验收与投用记录" \
   --absent "YR-2026|TY-2026|WX-2026|YS-2026|SB-2026|RL-2026|ZG-2026|ZY-2026|DT-2026|HF-2026|赵工|周工|陈工" >/tmp/q76a.log 2>&1; then
  ok "设备验收页：真底数上屏，编造情形/单据/设备/人名清零"
else ng "设备验收页：$(grep -E '❌' /tmp/q76a.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs /page/energy-allocation --wait-for "分摊" --wait-before 1800 \
   --expect "真库没有能源边界与分摊运行" \
   --absent "FT-2026|YL-2026|DB-2026|赵工|周工|许会计|生产一部|生产二部" >/tmp/q76b.log 2>&1; then
  ok "能源分摊页：真底数上屏，编造情形/单据/人名/部门名清零"
else ng "能源分摊页：$(grep -E '❌' /tmp/q76b.log|head -1|sed 's/^ *//')"; fi

# 源码级：两个模型不再含编造编号
if grep -qE "(FT|YL|DB|YR|TY|WX|YS|SB|RL|ZG|ZY)-2026-" \
   client/renderer/src/pages/d/energyAllocationVisual/allocationModel.ts \
   client/renderer/src/pages/d/equipmentQualificationVisual/qualificationModel.ts; then
  ng "源码级：两个对照模型仍有编造编号"
else ok "源码级：两个对照模型已无编造编号"; fi

[ "${FAIL}" = "0" ] && echo "验收通过：Q76 设备验收 + 能源分摊" || echo "验收未通过：Q76"
exit ${FAIL}
