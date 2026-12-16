#!/usr/bin/env bash
# Q68 · 批 12 小页验收（3 页）：管理指标跟进 / 改进旅程 / 初测与复测
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }

echo "--- /page/management-task-route ---"
if node tasknet/scripts/render_click.mjs /page/management-task-route --wait-for "改进事项" \
   --expect "未计算" --absent "MGT-2026|林安|陈工|周敏|82%|180,000" >/tmp/q68b12a.log 2>&1; then ok "管理指标：编造指标号/人名/达成率清零"
else ng "管理指标：$(grep -E '❌' /tmp/q68b12a.log|head -1|sed 's/^ *//')"; fi

echo "--- /page/improvement-journey ---"
if node tasknet/scripts/render_click.mjs /page/improvement-journey --wait-for "改进事项" \
   --expect "未登记" --absent "MGT-2026|林安|陈工|周敏|82%|180,000" >/tmp/q68b12b.log 2>&1; then ok "改进旅程：同上清零"
else ng "改进旅程：$(grep -E '❌' /tmp/q68b12b.log|head -1|sed 's/^ *//')"; fi

echo "--- /page/inspection-retest ---"
if node tasknet/scripts/render_click.mjs /page/inspection-retest --wait-for "初测与复测" \
   --expect "无测量记录" --absent "JY-2026-042|SH-2026-042|YP-042" >/tmp/q68b12c.log 2>&1; then ok "初测复测：测量 0 条即空态"
else ng "初测复测：$(grep -E '❌' /tmp/q68b12c.log|head -1|sed 's/^ *//')"; fi

[ "${FAIL}" = "0" ] && echo "批 12 全部通过" || echo "批 12 存在未通过页"
exit ${FAIL}
