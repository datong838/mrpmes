#!/usr/bin/env bash
# Q60 验收：六个旅程页删掉编造单据（模具/采购/委外/客诉/质量异常/工程），改真数 + 空态
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }

FAKE="MJ-2026|JB-2026|SY-2026|WH-2026|CG-2026|WW-2026|XY-2026|FC-2026|HS-2026|CY-2026|KS-2026|SC-2026|JY-2026|XQ-2026|A-01-03|演练客户|华源材料|张建国|王磊|何静|周敏"

# ① 六个目录源码不得再有编造单据/人名
n=$(grep -rnoE "$FAKE" client/renderer/src/pages/d/{toolingJourneyVisual,purchaseJourneyVisual,subcontractJourneyVisual,complaintJourneyVisual,qualityExceptionJourneyVisual,engineeringJourneyVisual}/ 2>/dev/null | wc -l | tr -d ' ')
[ "${n}" = "0" ] && ok "六页源码假单据/假人名清零" || ng "仍有 ${n} 处：$(grep -rnoE "$FAKE" client/renderer/src/pages/d/{toolingJourneyVisual,purchaseJourneyVisual,subcontractJourneyVisual}/ 2>/dev/null | head -3 | tr '\n' ' ')"

# ② 示例行数组必须清空
check_empty() {
  grep -qE "^[[:space:]]*(export )?const $2[[:space:]]*=[[:space:]]*\[[[:space:]]*\];" "client/renderer/src/pages/d/$1" \
    && ok "$(basename $1) 的 $2 已清空" || ng "$(basename $1) 的 $2 仍有示例数据"
}
check_empty toolingJourneyVisual/ToolingJourney.tsx rows
check_empty purchaseJourneyVisual/PurchaseJourney.tsx rows
check_empty subcontractJourneyVisual/SubcontractJourney.tsx rows

# ③ 六页渲染无假数据
for r in /page/tooling-journey /page/purchase-journey /page/subcontract-journey \
         /page/complaint-journey /page/quality-exception-journey /page/engineering-journey; do
  if node tasknet/scripts/render_click.mjs "$r" --absent "$FAKE" >/tmp/q60-$(echo "$r"|tr -c 'a-z' '_').log 2>&1; then
    ok "${r} 无假数据"
  else
    ng "${r} 失败：$(grep -E '❌' /tmp/q60-*.log | head -1)"
  fi
done

# ④ 四页必须上屏真库数字（与端点一致）
expect_num() { # 路由 期望文本
  node tasknet/scripts/render_click.mjs "$1" --expect "$2" >/tmp/q60e.log 2>&1 \
    && ok "${1} 命中「$2」" || ng "${1} 未命中「$2」"
}
expect_num /page/tooling-journey "10,924"
expect_num /page/purchase-journey "4,070"
expect_num /page/subcontract-journey "2,029"
expect_num /page/engineering-journey "10,473"

[ "${FAIL}" = "0" ] && echo "Q60 通过：六页改为真数 + 空态。" || echo "Q60 未通过"
exit ${FAIL}
