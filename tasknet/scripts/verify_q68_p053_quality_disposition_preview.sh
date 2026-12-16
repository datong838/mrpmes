#!/usr/bin/env bash
# Q68 · 单页验收 /page/quality-disposition-preview（质量处置建议）
# 真源：page/quality-reality-summary（inspection_result 0；处置决定/隔离转移 0）
# 点测：① 首屏真数 + 无编造批次 ② 切让步接收 + 填数量 → 预览
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
R=/page/quality-disposition-preview

api=$(curl -s --max-time 10 'http://127.0.0.1:8080/api/tnet/page/quality-reality-summary')
RES=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1])["summary"]["inspectionResults"])' "$api" 2>/dev/null || echo '')
[ "${RES}" = "0" ] && ok "inspection_result 0 行" || ng "inspectionResults=${RES}"

if node tasknet/scripts/render_click.mjs $R --wait-for "检验批次" \
   --absent "JY-2026|6063 铝棒|40 支|仓储隔离中" --expect "无批次待处理" >/tmp/q68qdp1.log 2>&1; then ok "首屏：真数 + 空态，无编造批次/数量"
else ng "首屏：$(grep -E '❌' /tmp/q68qdp1.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-before 2000 --select "处理方式|申请让步接收" \
   --type "按现场原件填写|40" --click "预览处置建议" --expect "让步接收" >/tmp/q68qdp2.log 2>&1; then ok "处置建议：切让步接收 + 填 40 → 预览成功"
else ng "处置建议：$(grep -E '❌' /tmp/q68qdp2.log|head -1|sed 's/^ *//')"; fi

[ "${FAIL}" = "0" ] && echo "单页通过：$R" || echo "单页未通过：$R"
exit ${FAIL}
