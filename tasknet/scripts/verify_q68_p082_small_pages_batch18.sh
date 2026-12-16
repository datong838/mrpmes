#!/usr/bin/env bash
# Q68 · 批 18 小页验收（2 页）：报价编制 / 协作会话
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }

echo "--- /page/quotation ---"
if node tasknet/scripts/render_click.mjs /page/quotation --wait-for "报价" \
   --expect "未编号" --absent "Q-2026-018|铝型材 A-01|32.12345678" >/tmp/q68b18a.log 2>&1; then ok "报价编制：共享样例改中性（0 张报价单）"
else ng "报价编制：$(grep -E '❌' /tmp/q68b18a.log|head -1|sed 's/^ *//')"; fi

echo "--- /page/collaboration-conversation-workspace ---"
if node tasknet/scripts/render_click.mjs /page/collaboration-conversation-workspace --wait-for "协同" \
   --expect "交付协同" --absent "XS-2026-018|12 吨|8 吨|20 吨" >/tmp/q68b18b.log 2>&1; then ok "协作会话：编造订单号与分批吨数清零"
else ng "协作会话：$(grep -E '❌' /tmp/q68b18b.log|head -1|sed 's/^ *//')"; fi

[ "${FAIL}" = "0" ] && echo "批 18 全部通过" || echo "批 18 存在未通过页"
exit ${FAIL}
