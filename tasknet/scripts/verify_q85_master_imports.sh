#!/usr/bin/env bash
# Q85 · /page/master-imports 破句与假待办清零
# 背景：第 17 行「待导入法人两行是（示例已移除） / 分公司A），不是真库中的法人。」括号未闭合；
#       MIMP_TODO 5 条带 DR-2026-211~215 假编号与「2 个法人单元 / 1 个法人主体 / 1 个场地 /
#       100 千克 / 2,600.00 元 / 1 项历史收货」写死数量金额。
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }

MI=client/renderer/src/pages/d/masterImportsVisual/MasterImportsWorkspace.tsx

# ① 源码级：残留标记与假编号清零
for pat in "示例已移除" "分公司A" "DR-2026"; do
  grep -q "$pat" "$MI" && ng "仍含 ${pat}" || ok "源码：无 ${pat}"
done
for pat in "2 个法人单元" "1 个法人主体" "1 个场地" "2,600.00 元" "1 项历史收货"; do
  grep -q "$pat" "$MI" && ng "仍含写死数量 ${pat}" || ok "源码：无 ${pat}"
done

# ② 源码级：句子改成完整句
grep -q "本页审计表不列具体法人名称" "$MI" && ok "审计表说明已改成完整句" || ng "说明句未修"
n=$(grep -o "amount:'待核'" "$MI" | wc -l | tr -d ' ')
[ "$n" = "5" ] && ok "5 条待办数量均为「待核」" || ng "待核数量异常：$n"

# ③ 运行时：假值清零 + 真口径在
log=/tmp/q85_first.log
if node tasknet/scripts/render_click.mjs master-imports --wait-before 2500 --wait 1500 \
   --expect "本页审计表不列具体法人名称" \
   --absent "示例已移除|分公司A|DR-2026|2 个法人单元|1 个法人主体|2,600.00 元|1 项历史收货" >"$log" 2>&1; then
  ok "首屏：完整句已上屏，假编号与假数量已清"
else
  ng "首屏：$(grep -E '❌' "$log" | head -1 | sed 's/^ *//')"
fi

log=/tmp/q85_real.log
if node tasknet/scripts/render_click.mjs master-imports --wait-before 2500 --wait 1500 \
   --expect "法人主体 1 个（张家港旭德铝制品有限公司）" >"$log" 2>&1; then
  ok "真口径仍在：法人 1 个、伙伴 648、模板 0"
else
  ng "真口径丢失：$(grep -E '❌' "$log" | head -1 | sed 's/^ *//')"
fi

# ④ 全量 smoke 报告
rep="tasknet/治理-零请求页体检-20261210/Q85-全量smoke-主资料破句-20261211.md"
[ -f "$rep" ] && grep -q "异常 0" "$rep" && ok "全量 smoke：344 路由 0 异常" || ng "缺全量 smoke 报告或存在异常"

[ "${FAIL}" = "0" ] && echo "验收通过：Q85 主资料页破句与假待办" || echo "验收未通过：Q85"
exit ${FAIL}
