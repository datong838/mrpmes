#!/usr/bin/env bash
# Q55 验收：应付导入样例行 + 收付款假单号/假公司/假金额 清除，页面走空态或中性指代
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }

# ① 源码层
n1=$(grep -cE "CG-2026-[0-9]{4}|宏泰|永盛|新亚|周琳" client/renderer/src/pages/d/payableImportVisual/PayableImport.tsx 2>/dev/null)
[ "${n1}" = "0" ] && ok "应付导入页假数据清零" || ng "应付导入页仍有 ${n1} 处"
n2=$(grep -cE "PAY-2026-[0-9]{3}|南山铝业|10,000\.0000|7,000\.0000" client/renderer/src/pages/d/paymentsVisual/PaymentsWorkspace.tsx 2>/dev/null)
[ "${n2}" = "0" ] && ok "收付款页假单号/假公司/假金额清零" || ng "收付款页仍有 ${n2} 处"

# ② 样例行必须是空数组
grep -q "const ROWS = \[\];" client/renderer/src/pages/d/payableImportVisual/PayableImport.tsx && ok "应付明细样例行已清空" || ng "ROWS 未清空"
grep -q "const BATCHES = \[\];" client/renderer/src/pages/d/payableImportVisual/PayableImport.tsx && ok "导入批次样例已清空" || ng "BATCHES 未清空"

# ③ 渲染
if node tasknet/scripts/render_click.mjs /page/payable-import --expect "当前没有待导入的应付款明细" \
   --absent "CG-2026|宏泰|永盛|新亚|周琳" >/tmp/q55a.log 2>&1; then ok "应付导入页空态命中"; else ng "应付导入页失败：$(grep -E '❌' /tmp/q55a.log|head -1)"; fi
if node tasknet/scripts/render_click.mjs /page/payments \
   --absent "PAY-2026|南山铝业|10,000.0000|7,000.0000|2026-10-23" >/tmp/q55b.log 2>&1; then ok "收付款页无假数据"; else ng "收付款页失败：$(grep -E '❌' /tmp/q55b.log|head -1)"; fi

[ "${FAIL}" = "0" ] && echo "Q55 通过：应付导入走空态，收付款改中性指代。" || echo "Q55 未通过"
exit ${FAIL}
