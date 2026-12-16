#!/usr/bin/env bash
# Q68 · 单页验收 p039–p042（design 四页：版式版本 / 状态与反馈 / 报价明细 / 附件与上传）
# 共同点：同一套「八类界面状态」模板，原来挂编造单据 + 人名 + 数量；现在单号降级单据类型、人名降级岗位、数量 —
# 点测：每页各跑首屏 --absent + 一次交互（筛选/输入/切换流程）
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
ABSENT="CG-2026|SH-2026|GZ-2026|BG-2026|WJ-2026|BJ-2026|周敏|何强|赵鹏|郑浩|孙倩|林悦|6063 铝棒|96 支|680 KB|12 吨"

# ── p039 版式版本
if node tasknet/scripts/render_click.mjs /page/design-versions --absent "$ABSENT" --expect "查看产品规格版本" >/tmp/q68dv1.log 2>&1; then ok "p039 版式版本：无编造单据/人名/数量"
else ng "p039 版式版本：$(grep -E '❌' /tmp/q68dv1.log|head -1|sed 's/^ *//')"; fi
if node tasknet/scripts/render_click.mjs /page/design-versions --wait-before 1500 --select "状态|结果未知" --expect "共 1 条" >/tmp/q68dv2.log 2>&1; then ok "p039 状态筛选：结果未知 → 共 1 条"
else ng "p039 状态筛选：$(grep -E '❌' /tmp/q68dv2.log|head -1|sed 's/^ *//')"; fi

# ── p040 状态与反馈
if node tasknet/scripts/render_click.mjs /page/design-states --absent "$ABSENT" --expect "状态与反馈" >/tmp/q68ds1.log 2>&1; then ok "p040 状态与反馈：无编造单据/人名/数量"
else ng "p040 状态与反馈：$(grep -E '❌' /tmp/q68ds1.log|head -1|sed 's/^ *//')"; fi
if node tasknet/scripts/render_click.mjs /page/design-states --wait-before 1500 --type "输入单号或对象|工资条" --expect "共 1 条" >/tmp/q68ds2.log 2>&1; then ok "p040 搜索：工资条 → 共 1 条"
else ng "p040 搜索：$(grep -E '❌' /tmp/q68ds2.log|head -1|sed 's/^ *//')"; fi

# ── p041 报价明细查看
if node tasknet/scripts/render_click.mjs /page/design-forms --absent "$ABSENT" --expect "报价明细查看与预览" >/tmp/q68df1.log 2>&1; then ok "p041 报价明细查看：无编造单据/人名/数量"
else ng "p041 报价明细查看：$(grep -E '❌' /tmp/q68df1.log|head -1|sed 's/^ *//')"; fi
if node tasknet/scripts/render_click.mjs /page/design-forms --wait-before 1500 --select "状态|超时重新登录" --expect "共 1 条" >/tmp/q68df2.log 2>&1; then ok "p041 状态筛选：超时重新登录 → 共 1 条"
else ng "p041 状态筛选：$(grep -E '❌' /tmp/q68df2.log|head -1|sed 's/^ *//')"; fi

# ── p042 附件与上传
if node tasknet/scripts/render_click.mjs /page/design-attachments --absent "$ABSENT|来料检验标准" --expect "附件与上传" >/tmp/q68da1.log 2>&1; then ok "p042 附件与上传：无编造附件名/单据/人名"
else ng "p042 附件与上传：$(grep -E '❌' /tmp/q68da1.log|head -1|sed 's/^ *//')"; fi
if node tasknet/scripts/render_click.mjs /page/design-attachments --wait-before 1500 --click "选择本机文件" --click "上传失败情形" --click "重试原附件" --expect "重试通过" >/tmp/q68da2.log 2>&1; then ok "p042 上传流程：选择 → 失败 → 重试通过"
else ng "p042 上传流程：$(grep -E '❌' /tmp/q68da2.log|head -1|sed 's/^ *//')"; fi

[ "${FAIL}" = "0" ] && echo "通过：p039–p042 四页" || echo "未通过：p039–p042"
exit ${FAIL}
