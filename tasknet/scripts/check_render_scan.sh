#!/usr/bin/env bash
# check_render_scan.sh —— 校验最近一次全站渲染扫描报告
#
# 为什么要有它：scan_pages_render.sh 扫一次要 14 分钟，不能塞进 gate.py check 每次都跑。
# 所以把报告落盘成证据（evidence/Q5-render-scan-400.tsv），check 只校验这份报告：
#   ① 行数 = 400（证据目录里的 routes 条数）
#   ② 判定全是 OK（没有 CRASH / JSERR / BLANK / NOFILE）
#   ③ 有正文字数那一列且不是 0（防止"扫描器自己坏了全判 OK"）
#
# 要重新扫：bash tasknet/scripts/scan_pages_render.sh --limit 400
#           然后 cp /tmp/mes-render/scan-*.tsv tasknet/治理-零请求页体检-20261210/evidence/Q5-render-scan-400.tsv
set -u
cd "$(dirname "$0")/../.." || exit 1
TSV="tasknet/治理-零请求页体检-20261210/evidence/Q5-render-scan-400.tsv"
[ -s "$TSV" ] || { echo "缺扫描报告 $TSV"; exit 1; }

LINES=$(wc -l <"$TSV" | tr -d ' ')
BAD=$(awk -F'\t' '$2!="OK"' "$TSV" | wc -l | tr -d ' ')
ZERO=$(awk -F'\t' '$3+0 < 200' "$TSV" | wc -l | tr -d ' ')

echo "报告行数 = ${LINES}（期望 400）"
echo "非 OK 行数 = ${BAD}（期望 0）"
echo "正文 <200 字的行数 = ${ZERO}（期望 0）"

fail=0
[ "$LINES" = "400" ] || { echo "  ❌ 报告不是 400 行，说明没扫全"; fail=1; }
[ "$BAD" = "0" ] || { echo "  ❌ 有页面不通过："; awk -F'\t' '$2!="OK"{printf "     %-8s %-36s %s\n",$2,$1,$4}' "$TSV"; fail=1; }
[ "$ZERO" = "0" ] || { echo "  ❌ 有页面正文不足 200 字（白屏嫌疑）"; fail=1; }

if [ "$fail" = "0" ]; then
  echo "✅ 全站 400 条路由渲染全部正常"
else
  echo "❌ 渲染扫描不通过"
fi
exit "$fail"
