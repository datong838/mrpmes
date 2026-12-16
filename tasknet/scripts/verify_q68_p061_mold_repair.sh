#!/usr/bin/env bash
# Q68 · 单页验收 /page/mold-repair（模具返修与资格）
# 真源：page/mold-trial-summary（mold 10,924 全 pending_qualification / maintenance 0 / life_event 0 / use 0）
# 点测：① 首屏真数 + 编造模具号/返修单/人名/台位/次数清零 ② 切复验环节
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
R=/page/mold-repair

api=$(curl -s --max-time 10 'http://127.0.0.1:8080/api/tnet/page/mold-trial-summary')
MD=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1])["summary"]["molds"])' "$api" 2>/dev/null || echo '')
MT=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1])["summary"]["maintenances"])' "$api" 2>/dev/null || echo '')
[ "${MD}" = "10924" ] && ok "模具档案 10,924 副" || ng "molds=${MD}"
[ "${MT}" = "0" ] && ok "维修记录 0 条" || ng "maintenances=${MT}"

if node tasknet/scripts/render_click.mjs $R --wait-for "10,924 副" \
   --expect "维修记录 0 条" --absent "MJ-2026-031|WX-2026-072|陈志强|周敏|张建国|8,000 次|B-1 台位" \
   >/tmp/q68mr1.log 2>&1; then ok "首屏：真模具数 + 编造模具号/单号/人名清零"
else ng "首屏：$(grep -E '❌' /tmp/q68mr1.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-for "10,924 副" --wait-before 800 \
   --click "复验" --expect "无复验记录" >/tmp/q68mr2.log 2>&1; then ok "复验环节：无记录即空态"
else ng "复验：$(grep -E '❌' /tmp/q68mr2.log|head -1|sed 's/^ *//')"; fi

[ "${FAIL}" = "0" ] && echo "单页通过：$R" || echo "单页未通过：$R"
exit ${FAIL}
