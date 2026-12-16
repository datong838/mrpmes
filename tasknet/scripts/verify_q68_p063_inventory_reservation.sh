#!/usr/bin/env bash
# Q68 · 单页验收 /page/inventory-reservation（库存预约与领退）
# 真源：page/inventory-reservation-reality（预约/hold 转移 0 行；批次 6,413 / 库位 93 / 工单 39,035 / 余额 1 行）
# 点测：① 首屏真底数 + 编造工单/批次/库位/人名/数量清零 ② 切退料环节
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
R=/page/inventory-reservation

api=$(curl -s --max-time 10 'http://127.0.0.1:8080/api/tnet/page/inventory-reservation-reality')
RS=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1])["summary"]["reservations"])' "$api" 2>/dev/null || echo '')
LT=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1])["summary"]["lots"])' "$api" 2>/dev/null || echo '')
[ "${RS}" = "0" ] && ok "预约记录 0 条" || ng "reservations=${RS}"
[ "${LT}" = "6413" ] && ok "可核对批次 6,413 批" || ng "lots=${LT}"

if node tasknet/scripts/render_click.mjs $R --wait-for "6,413 批" \
   --expect "6,413 批" --absent "MO-2026-073|FG-2026-031|B-02|李敏|60 支|100 支" \
   >/tmp/q68ir1.log 2>&1; then ok "首屏：真底数 + 编造工单/批次/库位/人名/数量清零"
else ng "首屏：$(grep -E '❌' /tmp/q68ir1.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-for "6,413 批" --wait-before 800 \
   --click "退料跟进" --expect "无退料记录" >/tmp/q68ir2.log 2>&1; then ok "退料环节：无记录即空态"
else ng "退料：$(grep -E '❌' /tmp/q68ir2.log|head -1|sed 's/^ *//')"; fi

[ "${FAIL}" = "0" ] && echo "单页通过：$R" || echo "单页未通过：$R"
exit ${FAIL}
