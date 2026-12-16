#!/usr/bin/env bash
# Q88 · /page/document-revision-draft 待办改真库
# 背景：revisionTodos 三条写死（编号、文件名、版本 V2/V1/V4、文件编制人姓名全编的），
#       初始草稿写死「补充交班检查要求」，例外说明写死某编号的 V2。
#       真库 document 2 行（1 行 LEGACY_DEFAULT + 1 行 2023050001 draft）、document_revision 1 行。
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }

PAGE=client/renderer/src/pages/d/documentRevisionDraftVisual/DocumentRevisionDraft.tsx

# ① 源码级：假待办清零
for pat in "DOC-2026" "挤压作业指导书" "来料检验记录模板" "设备点检异常处置流程" "吴敏" "郑昊" "补充交班检查要求"; do
  grep -q "$pat" "$PAGE" && ng "仍含 ${pat}" || ok "源码：无 ${pat}"
done
grep -q "revisionTodos" "$PAGE" && ng "仍引用写死待办常量" || ok "源码：写死待办常量已移除"
grep -q "document-revision-reality" "$PAGE" && ok "页面：接真端点" || ng "页面未接真端点"

# ② 端点级
API=http://localhost:8080/api/tnet/page/document-revision-reality
json=$(curl -s "$API" -H 'Accept: application/json')
echo "$json" | grep -q '"documents": *2' && ok "端点：document 2 行" || ng "端点 document 数不对"
echo "$json" | grep -q '"validDocuments": *1' && ok "端点：非占位 1 行" || ng "端点非占位数不对"
echo "$json" | grep -q '"revisions": *1' && ok "端点：revision 1 行" || ng "端点 revision 数不对"
echo "$json" | grep -q "2023050001" && ok "端点：真文档 2023050001" || ng "端点缺真文档"

# ③ 运行时
log=/tmp/q88_first.log
if node tasknet/scripts/render_click.mjs document-revision-draft --wait-before 2500 --wait 1500 \
   --expect "2023050001" \
   --absent "DOC-2026|挤压作业指导书|来料检验记录模板|设备点检异常处置流程|吴敏|郑昊|补充交班检查要求" >"$log" 2>&1; then
  ok "首屏：真文档上屏，假待办已清"
else
  ng "首屏：$(grep -E '❌' "$log" | head -1 | sed 's/^ *//')"
fi

log=/tmp/q88_na.log
if node tasknet/scripts/render_click.mjs document-revision-draft --wait-before 2500 --wait 1200 \
   --expect "标题未填" >"$log" 2>&1; then
  ok "标题缺失如实显示「标题未填」"
else
  ng "标题兜底未生效：$(grep -E '❌' "$log" | head -1 | sed 's/^ *//')"
fi

# ④ 全量 smoke 报告
rep="tasknet/治理-零请求页体检-20261210/Q88-全量smoke-文档修订真数-20261211.md"
[ -f "$rep" ] && grep -q "异常 0" "$rep" && ok "全量 smoke：344 路由 0 异常" || ng "缺全量 smoke 报告或存在异常"

[ "${FAIL}" = "0" ] && echo "验收通过：Q88 文档修订真数" || echo "验收未通过：Q88"
exit ${FAIL}
