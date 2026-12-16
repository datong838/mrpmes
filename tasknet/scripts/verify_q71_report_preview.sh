#!/usr/bin/env bash
# Q71 · 单页验收 /page/report-preview（报表预览）
# 真源：production ← page/outputHistory?groupBy=report（1,462 张日报）
#       stock      ← page/inventory-lots（6,413 批 / 432 物料）
#       quality    ← page/quality-scope-reality（完工明细 307,199：正常/返工/报废）
# 点测：① 首屏无 RPT-xxx / SH-2026 / 7,600 千克 / 14,700 元 ② 切「产量来源」出真日报 ③ 切「库存组成」出真批次数
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
R=/page/report-preview

if node tasknet/scripts/render_click.mjs $R --wait-for "报表" \
   --expect "产量来源" --absent "RPT-002|RPT-011|RPT-005|SH-2026-016|FG-2026-031|SC-2026-026|7,600 千克|14,700 元|BB-2026|XQ-2026-02" \
   >/tmp/q71a.log 2>&1; then ok "首屏：合成报表行清零"
else ng "首屏：$(grep -E '❌' /tmp/q71a.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-for "报表" --wait-before 1500 \
   --select "报表类型|产量来源（生产日报）" --expect "2026-" >/tmp/q71b.log 2>&1; then ok "产量来源：真日报单号与日期"
else ng "产量来源：$(grep -E '❌' /tmp/q71b.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-for "报表" --wait-before 1500 \
   --select "报表类型|库存组成（批次明细）" --expect "6,413" >/tmp/q71c.log 2>&1; then ok "库存组成：真批次 6,413 批"
else ng "库存组成：$(grep -E '❌' /tmp/q71c.log|head -1|sed 's/^ *//')"; fi

[ "${FAIL}" = "0" ] && echo "单页通过：$R" || echo "单页未通过：$R"
exit ${FAIL}
