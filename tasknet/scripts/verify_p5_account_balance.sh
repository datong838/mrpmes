#!/usr/bin/env bash
# verify_p5_account_balance.sh —— P5 验收：客户往来余额页
#
# 四层：① 汇总口径 136 客户 / 844 笔 / 6,373.18 万  ② 明细 844 行
#       ③ 方向筛选（贷 614 笔 / 6,810.03 万）  ④ 页面三挂点 + vite 编译 200
set -u
cd "$(dirname "$0")/../.." || exit 1
API=http://127.0.0.1:8080/api/tnet/page/account-balance
fail=0
ok() { printf '  ✅ %s\n' "$*"; }
ng() { printf '  ❌ %s\n' "$*"; fail=1; }

# ① 汇总视图
S=$(curl -s "$API?view=summary&pageSize=1")
echo "$S" | grep -q '"customers": *136' && ok "汇总：136 个客户" || ng "汇总客户数不是 136"
echo "$S" | grep -q '"bills": *844' && ok "汇总：844 笔往来" || ng "汇总笔数不是 844"
echo "$S" | grep -q '"balanceTotal": *63731775.92' && ok "汇总：余额 63,731,775.92" || ng "余额合计不对"

# ② 明细视图
D=$(curl -s "$API?view=detail&pageSize=1")
echo "$D" | grep -q '"total": *844' && ok "明细：844 行（一行一单）" || ng "明细 total 不是 844"

# ③ 方向筛选（贷 = 614 笔 / 68,100,299.44）
C=$(curl -s "$API?view=summary&pageSize=1&direction=%E8%B4%B7")
echo "$C" | grep -q '"bills": *614' && ok "方向=贷：614 笔" || ng "方向=贷 笔数不对"
echo "$C" | grep -q '"balanceTotal": *68100299.44' && ok "方向=贷：68,100,299.44" || ng "方向=贷 余额不对"

# ④ 三挂点 + 编译
for f in client/renderer/src/routes/domains.tsx client/renderer/src/components/AppShell.tsx client/renderer/src/lib/visualRouteIndex.ts; do
  if grep -q "account-balance" "$f"; then ok "挂点 $f"; else ng "挂点 $f 缺少 account-balance"; fi
done
code=$(curl -s -o /tmp/p5_mod.js -w '%{http_code}' http://localhost:5173/src/pages/d/accountBalanceVisual/AccountBalance.tsx)
if [ "$code" = "200" ] && grep -q "__vite__cjsImport0_react_jsxDevRuntime" /tmp/p5_mod.js; then
  ok "页面模块 vite 编译 200"
else
  ng "页面模块编译异常（HTTP $code）"
fi

[ "$fail" = "0" ] && echo "P5 验收通过" || echo "P5 验收失败"
exit "$fail"
