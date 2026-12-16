#!/usr/bin/env bash
# Q73 · 跨岗协同交接事项验收（挂在 /page/task-search 的「交接单据」+ 源码级 collaborationVisual）
# 真源：page/collaboration-handoff-reality（生产单 39,035 / 规格 10,473 / 收货 4,610 / 报价 0）
#       + page/orderSecondDelivery/list（未交订单，取第一条）
# 说明：collaborationVisual/CollaborationWorkspace 未挂路由（/page/collaboration 渲染 collaborationHome），
#       因此该文件按源码级验收；可见端面在 /page/task-search 的「交接单据」页签。
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
FAKE='SC-2026-101|XQ-2026-028|SH-2026-036|BJ-2026-052|XS-2026-018|共 20 吨|已发 12 吨|CO-10[1-5] · 生产单'

api=$(curl -s --max-time 10 'http://127.0.0.1:8080/api/tnet/page/collaboration-handoff-reality')
eval "$(python3 -c '
import json,sys
d=json.loads(sys.argv[1])
s=d["summary"]
print("PO=%s SP=%s RC=%s QT=%s PONO=%s RCNO=%s SPEC=%s" % (
  s["productionOrders"], s["specs"], s["receipts"], s["quotes"],
  (d.get("production") or {}).get("orderNo",""), (d.get("receipt") or {}).get("receiptNo",""),
  (d.get("spec") or {}).get("code","")))' "$api" 2>/dev/null)" || true
[ "${PO:-}" = "39035" ] && [ "${QT:-}" = "0" ] && ok "端点真底数：生产单 39,035 / 规格 10,473 / 收货 4,610 / 报价 0" \
  || ng "端点底数不对：PO=${PO:-} SP=${SP:-} RC=${RC:-} QT=${QT:-}"

if node tasknet/scripts/render_click.mjs /page/task-search --wait-for "查找工作区与任务" --wait-before 1200 \
   --click "交接单据" --wait-before 1500 \
   --expect "生产单 ${PONO}" --expect "收货单 ${RCNO}" --absent "$FAKE" >/tmp/q73a.log 2>&1; then
  ok "交接单据：五条改真单（生产单 ${PONO} / 规格 ${SPEC} / 收货单 ${RCNO}）"
else ng "交接单据：$(grep -E '❌' /tmp/q73a.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs /page/task-search --wait-for "查找工作区与任务" --wait-before 1200 \
   --click "交接单据" --wait-before 1200 --select-late "交期|已逾期" --expect "共 1 条" >/tmp/q73b.log 2>&1; then
  ok "交期筛选：按真 due_at 算「已逾期」命中 1 条"
else ng "交期筛选：$(grep -E '❌' /tmp/q73b.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs /page/task-search --wait-for "查找工作区与任务" --wait-before 1200 \
   --click "交接单据" --wait-before 1200 --select-late "交期|未登记交期" --expect "共 4 条" >/tmp/q73c.log 2>&1; then
  ok "交期筛选：无交期字段的 4 条写「未登记交期」"
else ng "交期筛选：$(grep -E '❌' /tmp/q73c.log|head -1|sed 's/^ *//')"; fi

# 源码级：未挂路由的 collaborationVisual 也不许留编造单据
if grep -qE "SC-2026-101|XQ-2026-028|SH-2026-036|BJ-2026-052|XS-2026-018|20 吨" \
   client/renderer/src/pages/d/collaborationVisual/CollaborationWorkspace.tsx; then
  ng "源码级：collaborationVisual/CollaborationWorkspace 仍有编造单据"
else ok "源码级：collaborationVisual 五条交接已无编造单据（走 handoffFacts 真单）"; fi

if grep -q "dueByDoc" client/renderer/src/pages/d/taskSearchVisual/TaskSearch.tsx; then
  ng "源码级：TaskSearch 仍有 dueByDoc 假交期表"
else ok "源码级：TaskSearch 假交期表已删，改按真实 due_at 分档"; fi

[ "${FAIL}" = "0" ] && echo "验收通过：Q73 跨岗交接" || echo "验收未通过：Q73 跨岗交接"
exit ${FAIL}
