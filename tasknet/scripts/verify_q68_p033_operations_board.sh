#!/usr/bin/env bash
# Q68 · 单页验收 /page/operations-board（经营与生产概览）
# 真源：outputHistory(307,199 行 / 1,462 张日报) + orderSecondDelivery(5,369) + order-lifecycle(发货通知 24,801)
#       + quality-reality(qaState=1 3,509 / =2 26,070) + equipment-reality(102 台 / 停机 0)
# 要点：「计划达成」不可计算（排产 0 次），不编达成率；「今日」口径不做（无班次汇总表）
# 点测：① 首屏真数 + 无编造指标/人名 ② 搜索筛到 1 条 ③ 点查看联动详情 ④ 预览报表摘要
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
R=/page/operations-board

o=$(curl -s --max-time 10 'http://127.0.0.1:8080/api/tnet/page/order-lifecycle-summary')
N=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1])["summary"]["dispatch"]["notices"])' "$o" 2>/dev/null || echo '')
[ "${N}" = "24801" ] && ok "发货通知 24,801 条" || ng "发货通知=${N}"

if node tasknet/scripts/render_click.mjs $R --wait-for "未交订单" \
   --absent "12\.6|8\.4|ZB-2026|何静|周敏|李岚|何工|EX-01|HT-02|待检批次|需关注设备|84%" \
   --expect "307,199" --expect "5,369" >/tmp/q68ob1.log 2>&1; then ok "首屏：五项真数上屏，无编造指标值/人名/报表号"
else ng "首屏：$(grep -E '❌' /tmp/q68ob1.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-before 2500 --type "输入指标或岗位|未交订单" \
   --expect "共 1 条" >/tmp/q68ob2.log 2>&1; then ok "搜索筛选：未交订单 → 共 1 条"
else ng "搜索筛选：$(grep -E '❌' /tmp/q68ob2.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-before 2500 --type "输入指标或岗位|未交订单" --click "查看 →" \
   --expect "发货通知 24,801 条" >/tmp/q68ob3.log 2>&1; then ok "点查看：详情切到未交订单（发货通知 24,801 条）"
else ng "点查看：$(grep -E '❌' /tmp/q68ob3.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-before 2500 --click "预览报表" \
   --expect "指标摘要 · 未编号" >/tmp/q68ob4.log 2>&1; then ok "预览报表：摘要未编号、不落库"
else ng "预览报表：$(grep -E '❌' /tmp/q68ob4.log|head -1|sed 's/^ *//')"; fi

[ "${FAIL}" = "0" ] && echo "单页通过：$R" || echo "单页未通过：$R"
exit ${FAIL}
