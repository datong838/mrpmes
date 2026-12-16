#!/usr/bin/env bash
# Q68 · 单页验收 /page/design-overview（常用界面与交互 · 状态实例）
# 这页是界面状态规范：保留 8 类状态语义，去掉编造单号/人名/数量金额（单据号降级为单据类型）。
# 点测：① 首屏 8 条状态 ② 点状态筛选 ③ 点行看明细
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
R=/page/design-overview

if node tasknet/scripts/render_click.mjs $R \
   --absent "CG-2026|SH-2026|GZ-2026|BG-2026|WJ-2026|BJ-2026|周敏|何强|赵鹏|郑浩|孙倩|林悦|1,000 千克|680 KB" \
   --expect "状态为界面呈现口径" >/tmp/q68do1.log 2>&1; then ok "首屏：无编造单号/人名/数量金额，状态语义保留"
else ng "首屏：$(grep -E '❌' /tmp/q68do1.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-before 1500 --click "离线待同步" --expect "离线待同步" >/tmp/q68do2.log 2>&1; then ok "点状态单元格：切到「离线待同步」"
else ng "点状态单元格：$(grep -E '❌' /tmp/q68do2.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-before 1500 --click "报工回执" --expect "单据类型 报工回执" >/tmp/q68do3.log 2>&1; then ok "点行：明细区显示「单据类型 报工回执」"
else ng "点行：$(grep -E '❌' /tmp/q68do3.log|head -1|sed 's/^ *//')"; fi

[ "${FAIL}" = "0" ] && echo "单页通过：/page/design-overview" || echo "单页未通过：/page/design-overview"
exit ${FAIL}
