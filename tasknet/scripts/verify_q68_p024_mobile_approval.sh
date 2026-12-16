#!/usr/bin/env bash
# Q68 · 单页验收 /page/mobile-approval-view（移动端采购申请查看）
# 真源：demand_request 0 / 老库请购单 0 行探针 / 审批实例 2 行占位；领料申请 4,328 张是另一条链，不顶替。
# 点测：① 首屏真数 ② 切「核对事项」页签 ③ 勾选一项后计数变化
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
R=/page/mobile-approval-view

if node tasknet/scripts/render_click.mjs $R --wait-for "采购申请" \
   --absent "SQ-2026|陈晓|20,000|1,000 千克|6063 铝棒" \
   --expect "4,328" >/tmp/q68ma1.log 2>&1; then ok "首屏：采购申请 0 / 领料申请 4,328 为真数，无编造申请单与人名"
else ng "首屏：$(grep -E '❌' /tmp/q68ma1.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-before 2500 --click "核对事项" --expect "审阅前核对" >/tmp/q68ma2.log 2>&1; then ok "点页签：切到核对事项"
else ng "点页签：$(grep -E '❌' /tmp/q68ma2.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-before 2500 --click "核对事项" --click "数量与用途" --expect "已勾选 1 / 3" >/tmp/q68ma3.log 2>&1; then ok "点勾选：计数变 1 / 3"
else ng "点勾选：$(grep -E '❌' /tmp/q68ma3.log|head -1|sed 's/^ *//')"; fi

api=$(curl -s --max-time 10 'http://127.0.0.1:8080/api/tnet/page/finance-reality-summary')
REQ=$(echo "$api" | python3 -c 'import json,sys;s=json.load(sys.stdin)["summary"];print(s.get("requisitions"),s.get("demandRequests"))' 2>/dev/null || echo '')
[ "${REQ}" = "4328 0" ] && ok "端点口径一致：领料申请 4,328 / 采购申请 0" || ng "端点口径=${REQ}（应为 4328 0）"

[ "${FAIL}" = "0" ] && echo "单页通过：/page/mobile-approval-view" || echo "单页未通过：/page/mobile-approval-view"
exit ${FAIL}
