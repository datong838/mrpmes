#!/usr/bin/env bash
# Q68 · 单页验收 /page/report-amend（报工更正草稿）
# 真源：page/report-correction-reality-summary（production_report 290,635；更正申请/载荷/范围/反冲 全 0）
# 点测：① 首屏真数 + 无编造生产单 ② 填 60→57 预览 → 减少 3 ③ 缺字段时按钮禁用
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
R=/page/report-amend

api=$(curl -s --max-time 10 'http://127.0.0.1:8080/api/tnet/page/report-correction-reality-summary')
REP=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1])["summary"]["productionReports"])' "$api" 2>/dev/null || echo '')
SUM0=$(python3 -c 'import json,sys;s=json.loads(sys.argv[1])["summary"];print(s["correctionApplications"]+s["payloadRevisions"]+s["correctionScopes"]+s["completionReversals"])' "$api" 2>/dev/null || echo '')
[ "${REP}" = "290635" ] && ok "报工记录 290,635 行" || ng "productionReports=${REP}"
[ "${SUM0}" = "0" ] && ok "更正申请/载荷/范围/反冲合计 0" || ng "更正域合计=${SUM0}"

if node tasknet/scripts/render_click.mjs $R --wait-for "报工记录" \
   --absent "SC-2026|6063 型材|张师傅|60 支|57" \
   --expect "290,635" >/tmp/q68ra1.log 2>&1; then ok "首屏：真数 + 空态，无编造生产单/班组/报工量"
else ng "首屏：$(grep -E '❌' /tmp/q68ra1.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-before 2000 --type "按报工单原件填写|60" --type "按复核结果填写|57" \
   --type "填写需要更正的原因|复核后发现本次数量需调整" --click "预览更正对照" --expect "减少 3" >/tmp/q68ra2.log 2>&1; then ok "本地对照：60 → 57 减少 3"
else ng "本地对照：$(grep -E '❌' /tmp/q68ra2.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-before 2000 --expect "请输入不小于 0 的原数量" >/tmp/q68ra3.log 2>&1; then ok "空表单：给出必填提示"
else ng "空表单提示：$(grep -E '❌' /tmp/q68ra3.log|head -1|sed 's/^ *//')"; fi

[ "${FAIL}" = "0" ] && echo "单页通过：$R" || echo "单页未通过：$R"
exit ${FAIL}
