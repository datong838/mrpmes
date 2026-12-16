#!/usr/bin/env bash
# Q68 · 单页验收 /page/cash-handoff（现金交接核对）
# 真源：page/finance-reality-summary（cash_vault 0 / custody 0 / opening 0 / movement 0）
# 要点：没有交接单也没有交出金额基准 → 基准改由办理人填，纯本地试算；双方分别清点规则保留
# 点测：① 首屏真数 + 四卡横排 ② 填基准 5000 / 清点 4980 → 短少 ¥20.00 ③ 清空
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
R=/page/cash-handoff

f=$(curl -s --max-time 10 'http://127.0.0.1:8080/api/tnet/page/finance-reality-summary')
SUM=$(python3 -c 'import json,sys;s=json.loads(sys.argv[1])["summary"];print(s["cashVaults"]+s["cashCustody"]+s["cashOpenings"]+s["cashMovements"])' "$f" 2>/dev/null || echo '')
[ "${SUM}" = "0" ] && ok "金库 / 保管事件 / 期初 / 流水合计 0" || ng "现金域合计=${SUM}"

if node tasknet/scripts/render_click.mjs $R --wait-for "金库" \
   --absent "XJ-2026|5,000|林明|周宁|2026-11-13|2026 年 11 月" \
   --expect "现金交接单" >/tmp/q68ch1.log 2>&1; then ok "首屏：真数 + 空态，无编造交接单/人名/金额"
else ng "首屏：$(grep -E '❌' /tmp/q68ch1.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-before 2000 --type "填写交出方清点金额|5000" --type "填写本次清点金额|4980" \
   --click "预览清点结果" --expect "短少 ¥ 20.00" >/tmp/q68ch2.log 2>&1; then ok "本地试算：5000 交出 / 4980 清点 → 短少 ¥20.00"
else ng "本地试算：$(grep -E '❌' /tmp/q68ch2.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-before 2000 --type "填写交出方清点金额|5000" --type "填写本次清点金额|5000" \
   --click "预览清点结果" --expect "一致" >/tmp/q68ch3.log 2>&1; then ok "本地试算：金额一致 → 仍需双方分别确认"
else ng "金额一致用例：$(grep -E '❌' /tmp/q68ch3.log|head -1|sed 's/^ *//')"; fi

[ "${FAIL}" = "0" ] && echo "单页通过：$R" || echo "单页未通过：$R"
exit ${FAIL}
