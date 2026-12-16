#!/usr/bin/env bash
# Q68 · 批 16 小页验收（2 页）：角色待办浏览 / 移动样品测量草稿
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }

echo "--- /page/role-todo-browse ---"
if node tasknet/scripts/render_click.mjs /page/role-todo-browse --wait-for "待办" \
   --expect "未编号" --absent "XQ-2026-042|SH-2026-016|JY-2026-036|陈昊|何工|1,000 千克" >/tmp/q68b16a.log 2>&1; then ok "角色待办：编造需求/收货/检验单号清零"
else ng "角色待办：$(grep -E '❌' /tmp/q68b16a.log|head -1|sed 's/^ *//')"; fi

echo "--- /page/mobile-inspection-draft ---"
if node tasknet/scripts/render_click.mjs /page/mobile-inspection-draft --wait-for "外径实测值" \
   --expect "范围对照" --absent "40.00|40.02|39.8|40.2|YP-2026|JY-2026|6063 铝棒" >/tmp/q68b16b.log 2>&1; then ok "移动测量草稿：编造标准值与单号清零，不作自动判定"
else ng "移动测量草稿：$(grep -E '❌' /tmp/q68b16b.log|head -1|sed 's/^ *//')"; fi

[ "${FAIL}" = "0" ] && echo "批 16 全部通过" || echo "批 16 存在未通过页"
exit ${FAIL}
