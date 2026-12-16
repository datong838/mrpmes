#!/usr/bin/env bash
# Q68 · 单页验收 /page/production-shortage-review（生产准备缺口）
# 真源：production/shortage-review（窗口期缺料 68 项 / 合计 939.6 / 全量 2,599）
#       page/mold-trial-summary（模具 10,924 全 pending_qualification）
#       page/equipment-reality-summary（设备 102 全 active，停机/保养/派工 0）
# 点测：① 首屏真数 + 无编造生产单/设备号 ② 展开材料明细 ③ 切模具 ④ 切设备
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
R=/page/production-shortage-review

sr=$(curl -s --max-time 10 'http://127.0.0.1:8080/api/tnet/production/shortage-review?pageSize=5')
OPEN=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1])["summary"]["openCount"])' "$sr" 2>/dev/null || echo '')
[ "${OPEN}" = "68" ] && ok "端点口径：窗口期缺料 68 项" || ng "openCount=${OPEN}，与预期 68 不一致"

eq=$(curl -s --max-time 10 'http://127.0.0.1:8080/api/tnet/page/equipment-reality-summary')
DEV=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1])["summary"]["devices"])' "$eq" 2>/dev/null || echo '')
ASG=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1])["summary"]["assignments"])' "$eq" 2>/dev/null || echo '')
[ "${DEV}" = "102" ] && [ "${ASG}" = "0" ] && ok "设备台账 102 台 / 派工 0 组" || ng "devices=${DEV} assignments=${ASG}"

md=$(curl -s --max-time 10 'http://127.0.0.1:8080/api/tnet/page/mold-trial-summary')
MOLDS=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1])["summary"]["molds"])' "$md" 2>/dev/null || echo '')
[ "${MOLDS}" = "10924" ] && ok "模具台账 10,924 副（全待资格）" || ng "molds=${MOLDS}"

if node tasknet/scripts/render_click.mjs $R --wait-for "10,924" \
   --absent "SC-2026|MJ-2026-031|EX-01|6063 型材 · 100 支|1,000 千克|900 千克|11 月 25 日|6003 铝棒" \
   --expect "68 项缺口" >/tmp/q68psr1.log 2>&1; then ok "首屏：三项真数上屏，无编造生产单/模具号/设备号"
else ng "首屏：$(grep -E '❌' /tmp/q68psr1.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-before 2500 --click "查看材料核对明细" \
   --expect "需求" --expect "缺口" >/tmp/q68psr2.log 2>&1; then ok "展开材料明细：真实缺料行（需求/可用/缺口）"
else ng "展开材料明细：$(grep -E '❌' /tmp/q68psr2.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-before 2500 --click "资格待确认" \
   --expect "pending_qualification" >/tmp/q68psr3.log 2>&1; then ok "切模具：资格待确认口径上屏"
else ng "切模具：$(grep -E '❌' /tmp/q68psr3.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-before 2500 --click "只有台账" \
   --expect "派工占用" >/tmp/q68psr4.log 2>&1; then ok "切设备：台账/停机/保养/派工口径上屏"
else ng "切设备：$(grep -E '❌' /tmp/q68psr4.log|head -1|sed 's/^ *//')"; fi

[ "${FAIL}" = "0" ] && echo "单页通过：$R" || echo "单页未通过：$R"
exit ${FAIL}
