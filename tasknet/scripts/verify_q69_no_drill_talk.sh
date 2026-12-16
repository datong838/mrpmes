#!/usr/bin/env bash
# Q69 · 验收：全站「演练」话术清零（只保留纪律原文 5 处）
#
# 口径（2026-12-10 用户定）：
#   ① 不存在演练数据；把本机交互/合成案例说成「演练」的说明文字，逐处按语义改写，不整批删词。
#   ② 唯一允许保留的 5 处是历史纪律原文：「按用户要求（不存在演练数据，静态假数据一律去掉）」。
#
# 本脚本做两层验收：
#   A 源码层：client/renderer/src 下「演练」命中必须 ≤5，且每一处都含「不存在（「）演练数据」字样
#   B 页面层：6 个改动面最大的路由页，DOM innerText 不含「演练」
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
SRC=client/renderer/src

echo "--- A 源码层 ---"
CNT=$(grep -rn "演练" --include=*.tsx --include=*.ts $SRC | wc -l | tr -d ' ')
[ "${CNT}" = "5" ] && ok "「演练」命中 5 处（全部为纪律原文）" || ng "「演练」命中 ${CNT} 处（期望 5）"
BAD=$(grep -rn "演练" --include=*.tsx --include=*.ts $SRC | grep -vc "不存在")
[ "${BAD}" = "0" ] && ok "非纪律原文的「演练」已清零" || ng "仍有 ${BAD} 处非纪律原文"

echo "--- B 页面层（DOM 不含「演练」）---"
check_page() {
  local route="$1" kw="$2"
  if node tasknet/scripts/render_click.mjs "$route" --wait-for "$kw" --absent "演练" >/tmp/q69_$(echo $route|tr '/' '_').log 2>&1; then
    ok "$route DOM 无「演练」"
  else
    ng "$route：$(grep -E '❌' /tmp/q69_$(echo $route|tr '/' '_').log|head -1|sed 's/^ *//')"
  fi
}
check_page /page/tooling 工具
check_page /page/invoicing 税票
check_page /page/subcontracting 委外
check_page /page/costing 成本
check_page /page/quality 质量
check_page /page/quotation 报价

[ "${FAIL}" = "0" ] && echo "Q69 通过：演练话术清零（仅留纪律原文 5 处）" || echo "Q69 未通过"
exit ${FAIL}
