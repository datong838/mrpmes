#!/usr/bin/env bash
# Q68 · 单页验收 /page/quality-exemption（免检范围）
# 真源：page/quality-reality-summary（免检依据六表全 0；inspection_result 0；qaState 307,199）
# 点测：① 首屏真数 + 无编造免检单 ② 点两个链接不崩
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
R=/page/quality-exemption

api=$(curl -s --max-time 10 'http://127.0.0.1:8080/api/tnet/page/quality-reality-summary')
python3 -c '
import json,sys
d=json.loads(sys.argv[1])["summary"]
e=d["exemptions"]
s=sum(e.values())
print("EXEMPT_SUM",s)
print("RESULTS",d["inspectionResults"])
' "$api" > /tmp/q68qe_api.txt 2>/dev/null
SUM=$(awk '/EXEMPT_SUM/{print $2}' /tmp/q68qe_api.txt)
RES=$(awk '/RESULTS/{print $2}' /tmp/q68qe_api.txt)
[ "${SUM}" = "0" ] && ok "免检依据六表合计 0 行（一张免检单都没有）" || ng "免检依据合计=${SUM}，与预期 0 不一致"
[ "${RES}" = "0" ] && ok "inspection_result 0 行（检验不在独立检验单上）" || ng "inspection_result=${RES}"

if node tasknet/scripts/render_click.mjs $R --wait-for "免检依据版本" \
   --absent "MJ-2026|SH-2026|包装膜|6063 铝棒|华源|陈工|100 卷|500 千克|质量负责人" \
   --expect "没有免检范围可查" >/tmp/q68qe1.log 2>&1; then ok "首屏：真实口径上屏，无编造免检单/批次/供应商/人名"
else ng "首屏：$(grep -E '❌' /tmp/q68qe1.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-for "免检依据版本" --click "查看免检与件质量工作区" \
   --expect "免检" >/tmp/q68qe2.log 2>&1; then ok "点「查看免检与件质量工作区」：页面不崩"
else ng "点工作区链接：$(grep -E '❌' /tmp/q68qe2.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-for "免检依据版本" --click "返回质量跟进" \
   --expect "免检" >/tmp/q68qe3.log 2>&1; then ok "点「返回质量跟进」：页面不崩"
else ng "点返回链接：$(grep -E '❌' /tmp/q68qe3.log|head -1|sed 's/^ *//')"; fi

[ "${FAIL}" = "0" ] && echo "单页通过：$R" || echo "单页未通过：$R"
exit ${FAIL}
