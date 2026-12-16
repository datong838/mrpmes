#!/usr/bin/env bash
# Q68 · 单页验收 /page/mobile-inspection（移动端检验任务）
# 真源：page/outputHistory（报工产出 307,199 行）；检验单本身是 0（inspection 1 占位 / inspection_result 0），
#      qaState 枚举语义未确认（Q51），页面只显原值。
# 点测：① 首屏真数 ② 点记录进详情 ③ 点「下一条」翻页 ④ 点 qaState 1 筛选为空
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
R=/page/mobile-inspection

if node tasknet/scripts/render_click.mjs $R --wait-for "307,199" --wait 3500 \
   --absent "JY-2026|SH-2026|SC-2026|6063 铝棒|包装材料 A|铝型材 A-01" \
   --expect "qaState 原值" >/tmp/q68mi1.log 2>&1; then ok "首屏：报工产出 307,199 行为真数，只显 qaState 原值，无编造检验单/批次"
else ng "首屏：$(grep -E '❌' /tmp/q68mi1.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-before 4500 --click "坯料" --expect "产出记录详情" >/tmp/q68mi2.log 2>&1; then ok "点记录：进入产出记录详情"
else ng "点记录：$(grep -E '❌' /tmp/q68mi2.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-before 4500 --click "坯料" --click "下一条" --expect "6 / 8" >/tmp/q68mi3.log 2>&1; then ok "点下一条：翻到 6 / 8"
else ng "点下一条：$(grep -E '❌' /tmp/q68mi3.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-before 4500 --click "qaState 1" --expect "共 0 项|没有符合条件" >/tmp/q68mi4.log 2>&1; then ok "qaState 1 筛选：本轮 8 条里没有该值，给空态"
else ng "qaState 1 筛选：$(grep -E '❌' /tmp/q68mi4.log|head -1|sed 's/^ *//')"; fi

TOTAL=$(curl -s --max-time 10 'http://127.0.0.1:8080/api/tnet/page/outputHistory?pageSize=1' | python3 -c 'import json,sys;print(json.load(sys.stdin).get("total"))' 2>/dev/null || echo '')
[ "${TOTAL}" = "307199" ] && ok "端点口径一致：报工产出 307,199 行" || ng "端点 total=${TOTAL}，与页面不一致"

[ "${FAIL}" = "0" ] && echo "单页通过：/page/mobile-inspection" || echo "单页未通过：/page/mobile-inspection"
exit ${FAIL}
