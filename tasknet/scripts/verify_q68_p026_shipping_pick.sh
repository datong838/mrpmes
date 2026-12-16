#!/usr/bin/env bash
# Q68 · 单页验收 /page/shipping-pick（发货拣配预览）
# 真源：page/warehouseJourney?status=PARTIAL_DELIVERED（1,289 行有未发量）
# 点测：① 首屏真数 ② 切第二个批次 ③ 不填数量点预览给校验提示
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
R=/page/shipping-pick

if node tasknet/scripts/render_click.mjs $R --wait-for "所属仓库" \
   --absent "FH-2026|FG-2026|恒广|铝型材 A-01" \
   --expect "需发量 = 订单未发量" >/tmp/q68sp1.log 2>&1; then ok "首屏：批次/仓库/需发现存全真数，无编造发货单"
else ng "首屏：$(grep -E '❌' /tmp/q68sp1.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-before 2500 --click "2YC加强钢材" --expect "XD-27-0003" >/tmp/q68sp2.log 2>&1; then ok "切批次：详情切到 XD-27-0003"
else ng "切批次：$(grep -E '❌' /tmp/q68sp2.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-before 2500 --click "预览拣配" --expect "请输入 1 至" >/tmp/q68sp3.log 2>&1; then ok "空数量点预览：给出数量校验提示"
else ng "空数量点预览：$(grep -E '❌' /tmp/q68sp3.log|head -1|sed 's/^ *//')"; fi

[ "${FAIL}" = "0" ] && echo "单页通过：/page/shipping-pick" || echo "单页未通过：/page/shipping-pick"
exit ${FAIL}
