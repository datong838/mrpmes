#!/usr/bin/env bash
# Q80 · /page/quality-policy-materials 下线本地教学源包，改真库口径 + 真主数据下拉
# 背景：该页 0 请求，来源全部由 sources/sourcePackage.json（20,325 行）+ trustAnchors.json 自证，
#       上屏「独立合成质量政策企业主体 / 独立合成质量一厂 / 独立合成包装检验工序 / 千克（合成单位记录）」。
#       真库：本族前置来源（能力档案/固定采纳/发行密钥/合同 Schema/质量计划条目/免检依据/证据政策）全 0；
#             法人 1（张家港旭德铝制品有限公司）、工厂 1（旭德铝制品）、工序 87、部门 46 是真的。
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }

QP=client/renderer/src/pages/d/qualityPolicyMaterialsVisual

# ① 源码级：教学源包彻底下线
for f in sources/sourcePackage.json sources/trustAnchors.json sources/sourceCodec.ts sources/parameterShapeAlgorithm.ts; do
  [ -f "$QP/$f" ] && ng "${f} 仍存在" || ok "${f} 已删除"
done
grep -q "from './sourcePackage.json'" "$QP/sources/sourceReader.ts" && ng "sourceReader 仍 import sourcePackage.json" || ok "sourceReader：不再读本地源包（注释说明保留）"
grep -q "function verifySourcePackage" "$QP/sources/sourceReader.ts" && ng "sourceReader 仍保留合成包自证链" || ok "sourceReader：无自证链"
grep -q "/api/tnet/page/quality-policy-materials-reality" "$QP/sources/sourceReader.ts" && ok "sourceReader：改读真端点" || ng "sourceReader 未接真端点"

# ② 源码级：真主数据进入下拉（不预选、不冒充授权）
grep -q "installRealOptions" "$QP/materialModel.ts" && ok "materialModel：有 installRealOptions" || ng "materialModel 缺真选项安装"
grep -q "REAL_OPTIONS" "$QP/materialModel.ts" && ok "materialModel：REAL_OPTIONS 已接入 sourceView" || ng "sourceView 仍用空选项"
grep -q "QpmRealNote" "$QP/QualityPolicyMaterialsWorkspace.tsx" && ok "页面：真库口径块已挂载" || ng "页面缺真库口径块"

# ③ 源码级：合成主体名清零（注释也算）
if grep -rq "独立合成" "$QP" --include=*.ts --include=*.tsx --include=*.json; then
  ng "源码仍含「独立合成」"
else ok "源码：无「独立合成」"; fi

# ④ 端点级
API=http://localhost:8080/api/tnet/page/quality-policy-materials-reality
json=$(curl -s "$API" -H 'Accept: application/json')
echo "$json" | grep -q '"obligationDefinitions": *0' && ok "端点：本族义务定义 0" || ng "端点义务定义不为 0"
echo "$json" | grep -q '"capabilityProfiles": *0' && ok "端点：能力档案 0" || ng "端点能力档案不为 0"
echo "$json" | grep -q '"schemaRevisions": *0' && ok "端点：合同 Schema 0" || ng "端点 Schema 不为 0"
echo "$json" | grep -q '"authoringAvailable": *false' && ok "端点：authoringAvailable=false" || ng "端点仍认为可编制"
echo "$json" | grep -q "张家港旭德铝制品有限公司" && ok "端点：真法人 张家港旭德铝制品有限公司" || ng "端点缺真法人"
echo "$json" | grep -q "XIDE-01" && ok "端点：真工厂 XIDE-01" || ng "端点缺真工厂"

# ⑤ 运行时：首屏真库口径 + 无合成值
log=/tmp/q80_first.log
if node tasknet/scripts/render_click.mjs quality-policy-materials --wait-before 3000 --wait 1800 \
   --expect "真库质量政策前置来源口径" \
   --absent "独立合成|QPOL-|教学租户|合成单位记录|企业检验义务原文" >"$log" 2>&1; then
  ok "首屏：真库口径块已上屏，且无合成主体"
else
  ng "首屏：$(grep -E '❌' "$log" | head -1 | sed 's/^ *//')"
fi

log=/tmp/q80_entity.log
if node tasknet/scripts/render_click.mjs quality-policy-materials --wait-before 3000 --wait 1500 \
   --expect "张家港旭德铝制品有限公司（XIDE）" >"$log" 2>&1; then
  ok "首屏：真法人真名已展示"
else
  ng "真法人未展示：$(grep -E '❌' "$log" | head -1 | sed 's/^ *//')"
fi

log=/tmp/q80_block.log
if node tasknet/scripts/render_click.mjs quality-policy-materials --wait-before 3000 --wait 1500 \
   --expect "本族材料不能编制、保存或发布" >"$log" 2>&1; then
  ok "阻断口径已上屏"
else
  ng "阻断口径未上屏：$(grep -E '❌' "$log" | head -1 | sed 's/^ *//')"
fi

# ⑥ 运行时：真法人可选（下拉取真数据）
log=/tmp/q80_select.log
if node tasknet/scripts/render_click.mjs quality-policy-materials --wait-before 3000 \
   --select "真实法人|张家港旭德铝制品有限公司" --wait 800 \
   --absent "原身份尚未取得" >"$log" 2>&1; then
  ok "真实法人：可选中真法人（选中后不再是「原身份尚未取得」）"
else
  ng "真法人选择失败：$(grep -E '❌' "$log" | head -1 | sed 's/^ *//')"
fi

# ⑦ 运行时：免检族同样不读合成源包
log=/tmp/q80_family.log
if node tasknet/scripts/render_click.mjs quality-policy-materials --wait-before 3000 \
   --select "本次新材料类型|免检范围与额度" --wait 1500 \
   --expect "免检范围与额度 · 独立新稿" --absent "独立合成|QPOL-|教学租户" >"$log" 2>&1; then
  ok "免检族：切换正常且无合成值"
else
  ng "免检族：$(grep -E '❌' "$log" | head -1 | sed 's/^ *//')"
fi

# ⑧ 全量 smoke 报告
rep="tasknet/治理-零请求页体检-20261210/Q80-全量smoke-质量材料真数-20261211.md"
[ -f "$rep" ] && grep -q "异常 0" "$rep" && ok "全量 smoke：344 路由 0 异常" || ng "缺全量 smoke 报告或存在异常"

[ "${FAIL}" = "0" ] && echo "验收通过：Q80 质量材料真数底" || echo "验收未通过：Q80"
exit ${FAIL}
