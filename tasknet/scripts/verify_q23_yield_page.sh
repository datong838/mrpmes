#!/usr/bin/env bash
# Q23 验收：成品率页「看起来空白」回归 —— 四处叠加故障都必须修掉
# ① 端点：全部口径 1,456，只有 bad/warn 才 0（因为标准表为空）
# ② 页签计数用后端 counts/totalAll，不是当前页行数
# ③ 首屏在「判不出异常但有批次」时自动落到「全部」，看到的是数据不是空态
# ④ 表格关掉 TableAutoPager（否则又多一根「每页 20 条」的分页条）
set -u
cd "$(dirname "$0")/../.." || exit 1
API="http://127.0.0.1:8080/api/tnet/yield-exception"
SRC=client/renderer/src/pages/d/yieldExceptionVisual/YieldException.tsx
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
j()  { python3 -c "import json,sys;d=json.load(sys.stdin);$1"; }

echo "① 端点口径"
t=$(curl -s "$API?pageSize=1" | j "print(d['total'])")
a=$(curl -s "$API?pageSize=1" | j "print(d['totalAll'])")
c=$(curl -s "$API?pageSize=1" | j "print(d['counts']['bad']+d['counts']['warn'])")
u=$(curl -s "$API?pageSize=1" | j "print(d['counts']['unknown'])")
p=$(curl -s "$API?pageSize=1" | j "print(d['counts']['pending'])")
[ "${a}" = "1456" ] && [ "${t}" = "1456" ] && ok "全部 ${a} / 默认口径 ${t}" || ng "total=${t} totalAll=${a}"
[ "${c}" = "0" ] && [ "${u}" = "343" ] && [ "${p}" = "1113" ] && ok "预警异常 ${c} / 无标准 ${u} / 待完工 ${p}（合计 1,456）" || ng "counts 异常 bad+warn=${c} unknown=${u} pending=${p}"

echo "② 页签计数不是当前页行数（源码判据）"
grep -q '全部<strong>{totalAll' "${SRC}" && ok "「全部」用 totalAll" || ng "「全部」仍用当前页行数"
grep -q 'counts.bad + counts.warn' "${SRC}" && ok "「预警与异常」用后端 counts" || ng "「预警与异常」计数来源不对"

echo "③ 首屏自动落到「全部」，直接看到数据"
if node tasknet/scripts/render_click.mjs /page/yield-exception --wait-for "共 1,456 条" \
     --expect "共 1,456 条" >/tmp/q23-a.log 2>&1; then
  ok "首屏即显示「共 1,456 条」的数据列表"
else
  ng "首屏仍是空态：$(grep -E '❌' /tmp/q23-a.log | head -1)"
fi

echo "④ 关掉 TableAutoPager（否则多一根每页 20 条的分页条）"
grep -q 'data-no-pager' "${SRC}" && ok "表格已标 data-no-pager" || ng "表格未标 data-no-pager"

echo
[ "${FAIL}" = "0" ] && echo "Q23 通过：成品率页不再空白，页签计数与翻页都接后端。" || echo "Q23 未通过"
exit ${FAIL}
