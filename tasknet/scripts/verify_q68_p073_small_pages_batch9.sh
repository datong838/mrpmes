#!/usr/bin/env bash
# Q68 · 批 9 小页验收（3 页）：报表与下载状态 / 报价采纳 / 不合格处置拆分
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }

echo "--- /page/report-capability ---"
if node tasknet/scripts/render_click.mjs /page/report-capability --wait-for "生产日报 /" \
   --expect "2026-" --absent "RPT-2026-025|RPT-2026-023|· 案例|SC-2026-026" >/tmp/q68b9a.log 2>&1; then ok "报表能力：接真日报 1,462 张，编造 RPT 单号清零"
else ng "报表能力：$(grep -E '❌' /tmp/q68b9a.log|head -1|sed 's/^ *//')"; fi

echo "--- /page/quote-adoption ---"
if node tasknet/scripts/render_click.mjs /page/quote-adoption --wait-for "报价单" \
   --expect "0 张" --absent "BJ-2026-052|铝型材 A-01|安装支架 B-02|120 元/支" >/tmp/q68b9b.log 2>&1; then ok "报价采纳：customer_quote 0 张即空态"
else ng "报价采纳：$(grep -E '❌' /tmp/q68b9b.log|head -1|sed 's/^ *//')"; fi

echo "--- /page/quality-disposition-split ---"
if node tasknet/scripts/render_click.mjs /page/quality-disposition-split --wait-for "返工 0" \
   --expect "0 批" --absent "NG-2026-018|JY-2026-036|赵班长|陈工|王琳|周敏" >/tmp/q68b9c.log 2>&1; then ok "不合格处置：处置记录 0 即 0 分量"
else ng "不合格处置：$(grep -E '❌' /tmp/q68b9c.log|head -1|sed 's/^ *//')"; fi

[ "${FAIL}" = "0" ] && echo "批 9 全部通过" || echo "批 9 存在未通过页"
exit ${FAIL}
