#!/usr/bin/env bash
# Q68 · 批 8 小页验收（3 页）：终端能力替代 / 生产开工前核对 / 排程资源选择
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }

echo "--- /page/terminal-capability-fallback ---"
if node tasknet/scripts/render_click.mjs /page/terminal-capability-fallback --wait-for "终端能力替代" \
   --expect "当前登录终端" --absent "NL-2026|李岚|周敏|WK-07|JY-2026-036" >/tmp/q68b8a.log 2>&1; then ok "终端能力替代：编造单号/人名/终端号清零"
else ng "终端能力替代：$(grep -E '❌' /tmp/q68b8a.log|head -1|sed 's/^ *//')"; fi

echo "--- /page/shop-start-check ---"
if node tasknet/scripts/render_click.mjs /page/shop-start-check --wait-for "202611" \
   --expect "2026111001" --absent "SC-2026-026|6063 型材 · 100 支|EX-01" >/tmp/q68b8b.log 2>&1; then ok "开工核对：真生产单 + 编造单号/产品/设备清零"
else ng "开工核对：$(grep -E '❌' /tmp/q68b8b.log|head -1|sed 's/^ *//')"; fi

echo "--- /page/resource-selector-review ---"
if node tasknet/scripts/render_click.mjs /page/resource-selector-review --wait-for "102 台" \
   --expect "102 台" --absent "EX-01|EX-02|一车间挤压资源池|SC-2026-026" >/tmp/q68b8c.log 2>&1; then ok "资源选择：设备台账 102 台 + 编造设备/资源池清零"
else ng "资源选择：$(grep -E '❌' /tmp/q68b8c.log|head -1|sed 's/^ *//')"; fi

[ "${FAIL}" = "0" ] && echo "批 8 全部通过" || echo "批 8 存在未通过页"
exit ${FAIL}
