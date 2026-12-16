#!/usr/bin/env bash
# Q68 · 单页验收 /page/mobile-tasks（移动交接任务 · 待办）
# 真源：page/mobile-tasks-reality（生产单 39,035 / 领用申请 4,328 / 采购单 4,070；取最近 4 张真生产单）
# 点测：① 首屏真待办 + 编造 RW 编号/工序卡/人名/班组清零 ② 状态筛选可用
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
R=/page/mobile-tasks

api=$(curl -s --max-time 10 'http://127.0.0.1:8080/api/tnet/page/mobile-tasks-reality')
PO=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1])["summary"]["productionOrders"])' "$api" 2>/dev/null || echo '')
RQ=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1])["summary"]["requisitions"])' "$api" 2>/dev/null || echo '')
[ "${PO}" = "39035" ] && ok "生产单 39,035 张" || ng "productionOrders=${PO}"
[ "${RQ}" = "4328" ] && ok "领用申请 4,328 张" || ng "requisitions=${RQ}"

if node tasknet/scripts/render_click.mjs $R --wait-for "工序卡 202611" \
   --expect "生产单 39,035" --absent "RW-2026-04|SC-2026-102|张师傅|李岚|甲班" \
   >/tmp/q68mt1.log 2>&1; then ok "首屏：真生产单待办 + 编造编号/人名/班组清零"
else ng "首屏：$(grep -E '❌' /tmp/q68mt1.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-for "工序卡 202611" --wait-before 800 \
   --select "状态|待办理" --expect "待办理" >/tmp/q68mt2.log 2>&1; then ok "状态筛选：按待办理过滤可用"
else ng "筛选：$(grep -E '❌' /tmp/q68mt2.log|head -1|sed 's/^ *//')"; fi

[ "${FAIL}" = "0" ] && echo "单页通过：$R" || echo "单页未通过：$R"
exit ${FAIL}
