#!/usr/bin/env bash
# Q68 · 单页验收 /page/interface-states（收货与报工终端状态）
# 要点：八类界面状态是规范，保留；单号降级单据类型、人名降级岗位、数量与交期 —（无任何真实单据绑定）
# 点测：① 首屏无编造单号/人名/数量 ② 状态筛选 ③ 搜索后点查看联动
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
R=/page/interface-states

if node tasknet/scripts/render_click.mjs $R \
   --absent "CG-2026|SH-2026|GZ-2026|BG-2026|WJ-2026|BJ-2026|周敏|何强|赵鹏|郑浩|孙倩|林悦|6063 铝棒|96 支|680 KB|12 吨" \
   --expect "状态实例" >/tmp/q68is1.log 2>&1; then ok "首屏：八类状态保留，无编造单号/人名/数量"
else ng "首屏：$(grep -E '❌' /tmp/q68is1.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-before 2000 --select "状态|结果未知" \
   --expect "共 1 条" >/tmp/q68is2.log 2>&1; then ok "状态筛选：结果未知 → 共 1 条"
else ng "状态筛选：$(grep -E '❌' /tmp/q68is2.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-before 2000 --type "输入单号或对象|工资条" \
   --expect "共 1 条" >/tmp/q68is3.log 2>&1; then ok "搜索：工资条 → 共 1 条"
else ng "搜索：$(grep -E '❌' /tmp/q68is3.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-before 2000 --type "输入单号或对象|工资条" --click "查看 →" \
   --expect "单据类型 工资条" >/tmp/q68is4.log 2>&1; then ok "点查看：明细联动到该行"
else ng "点查看：$(grep -E '❌' /tmp/q68is4.log|head -1|sed 's/^ *//')"; fi

[ "${FAIL}" = "0" ] && echo "单页通过：$R" || echo "单页未通过：$R"
exit ${FAIL}
