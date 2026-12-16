#!/usr/bin/env bash
# Q68 · 批 13 小页验收（3 页）：设备工作区 / 能源复核 / 设备同步
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }

echo "--- /page/equipment ---"
if node tasknet/scripts/render_click.mjs /page/equipment --wait-for "设备工作区" \
   --expect "设备定义" --absent "800 kg/h|6,000 mm|设备岗 周敏|计划岗 林安|12 料框位" >/tmp/q68b13a.log 2>&1; then ok "设备工作区：编造产能/棒长/人名清零"
else ng "设备工作区：$(grep -E '❌' /tmp/q68b13a.log|head -1|sed 's/^ *//')"; fi

echo "--- /page/energy-review-walkthrough ---"
if node tasknet/scripts/render_click.mjs /page/energy-review-walkthrough --wait-for "换表记录" \
   --expect "未编号" --absent "HB-2026-021|SD-2026-114|18,420|2,200|曹阳" >/tmp/q68b13b.log 2>&1; then ok "能源复核：编造表号/读数/抄表员清零"
else ng "能源复核：$(grep -E '❌' /tmp/q68b13b.log|head -1|sed 's/^ *//')"; fi

echo "--- /page/device-sync ---"
if node tasknet/scripts/render_click.mjs /page/device-sync --wait-for "回执" \
   --expect "未编号" --absent "BG-2026-041|JY-2026-036" >/tmp/q68b13c.log 2>&1; then ok "设备同步：编造单号清零"
else ng "设备同步：$(grep -E '❌' /tmp/q68b13c.log|head -1|sed 's/^ *//')"; fi

[ "${FAIL}" = "0" ] && echo "批 13 全部通过" || echo "批 13 存在未通过页"
exit ${FAIL}
