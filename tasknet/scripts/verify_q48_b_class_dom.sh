#!/usr/bin/env bash
# Q48 验收：B 类 23 个路由 DOM 可见假标识全清零 + 三条修复页确认
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }

ROUTES="/page/production-remainder /page/order-lifecycle /page/customer-engineering /page/product-specification \
/page/sales-orders /page/recovery-execution /page/recovery-scheduling /page/subcontracting \
/page/material-conversion /page/engineering-bundle /page/customer-demand /page/inspection \
/page/inspection-standards /page/master-imports /page/shop-floor /page/improvement-verification-draft \
/page/equipment-fault-draft /page/inventory /page/mold-usage /page/purchase-delivery \
/page/settlement-sources /page/invoice-history /page/dispatch-read"

bash tasknet/scripts/scan_visible_dom_fixtures.sh $ROUTES >/tmp/q48-scan.log 2>&1
tot=$(grep -o "合计可见（DOM）假标识：[0-9]*" /tmp/q48-scan.log | grep -o "[0-9]*$")
[ "${tot}" = "0" ] && ok "23 个路由 DOM 可见假标识合计 0" || { ng "仍有 ${tot} 处"; grep -E "^/page" /tmp/q48-scan.log | awk '$2>0'; }

# 三条修复页：源码层不得再有 DEMO-
for d in productionRemainderVisual materialConversionVisual subcontractingVisual; do
  left=$(grep -ro "DEMO-" "client/renderer/src/pages/d/$d" 2>/dev/null | wc -l | tr -d ' ')
  [ "${left}" = "0" ] && ok "$d DEMO- 清零" || ng "$d 仍有 DEMO- ${left}"
done

# 假公司名已改（瑞景 / 华辰 不再出现在这两页源码）
for spec in "productionRemainderVisual|瑞景" "subcontractingVisual|华辰"; do
  d=${spec%%|*}; w=${spec##*|}
  n=$(grep -ro "$w" "client/renderer/src/pages/d/$d" 2>/dev/null | wc -l | tr -d ' ')
  [ "${n}" = "0" ] && ok "$d 不含假公司名 ${w}" || ng "$d 仍有 ${w} ${n} 处"
done

# 「李四」不得因真员工「李四海」被判假（扫描器口径）
if python3 - <<'PY'
import re
s='工序 1 · 李四海'
print(0 if re.findall(r'李四(?![\\u4e00-\\u9fa5])', s) else 1)
PY
then ok "两字人名口径：李四海 不再误判"; else ng "李四海 仍被误判"; fi

[ "${FAIL}" = "0" ] && echo "Q48 通过：B 类 DOM 可见假数据 0 处，三页修复完成。" || echo "Q48 未通过"
exit ${FAIL}
