#!/usr/bin/env bash
# Q68 · 批 15 小页验收（2 页）：审批中心 / 成本来源完整性
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }

echo "--- /page/approval-center ---"
if node tasknet/scripts/render_click.mjs /page/approval-center --wait-for "审批" \
   --expect "未编号" --absent "AP-10[1-4]|JY-2026-036|SH-2026-036|华源铝业|100 千克|BJ-2026-052" >/tmp/q68b15a.log 2>&1; then ok "审批中心：四类审批要点保留，编造单号/数量清零"
else ng "审批中心：$(grep -E '❌' /tmp/q68b15a.log|head -1|sed 's/^ *//')"; fi

echo "--- /page/cost-completeness ---"
if node tasknet/scripts/render_click.mjs /page/cost-completeness --wait-for "来源" \
   --expect "未编号" --absent "LL-2026-0312|BG-2026-0451|NY-2026-0022|罗敏|吴桐|何芮|SC-2026-026" >/tmp/q68b15b.log 2>&1; then ok "成本完整性：编造来源单号/人名清零"
else ng "成本完整性：$(grep -E '❌' /tmp/q68b15b.log|head -1|sed 's/^ *//')"; fi

[ "${FAIL}" = "0" ] && echo "批 15 全部通过" || echo "批 15 存在未通过页"
exit ${FAIL}
