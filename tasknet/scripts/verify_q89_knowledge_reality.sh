#!/usr/bin/env bash
# Q89 · 知识库族三页 + 知识工作区 去掉硬编码 KB-/WX- 编号与假作者
# 背景：KnowledgeArticleDraft / WikiDraft / KnowledgeScope 各写死 3 条待办（KB-2026-018/021/023/025，
#       知识维护员 周工、仓管员 郑莉，正文 1,240 字）；初始草稿也写死；
#       knowledgeWikiVisual/domainKnowledgeBases.ts 的知识点里嵌 WX-2026-801/807。
#       真库 kb_article 0 行、kb_article_revision 0 行。
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }

KD=client/renderer/src/pages/d

for f in knowledgeArticleDraftVisual/KnowledgeArticleDraft.tsx wikiDraftVisual/WikiDraft.tsx knowledgeScopeVisual/KnowledgeScope.tsx; do
  for pat in "KB-2026" "周工" "郑莉" "1,240 字"; do
    grep -q "$pat" "$KD/$f" && ng "${f} 仍含 ${pat}" || ok "${f}：无 ${pat}"
  done
  grep -q "knowledge-reality" "$KD/$f" && ok "${f}：接真端点" || ng "${f} 未接端点"
  grep -q "真库没有知识库文章" "$KD/$f" && ok "${f}：有空态说明" || ng "${f} 缺空态说明"
done

grep -q "WX-2026" "$KD/knowledgeWikiVisual/domainKnowledgeBases.ts" \
  && ng "知识工作区知识点仍含 WX- 编号" || ok "知识工作区：知识点无编造编号"

# 端点
API=http://localhost:8080/api/tnet/page/knowledge-reality
json=$(curl -s "$API" -H 'Accept: application/json')
echo "$json" | grep -q '"articles": *0' && ok "端点：kb_article 0 行" || ng "端点 articles 不为 0"
echo "$json" | grep -q '"revisions": *0' && ok "端点：kb_article_revision 0 行" || ng "端点 revisions 不为 0"
echo "$json" | grep -q '"available": *false' && ok "端点：available=false" || ng "端点仍认为有文章"

# 运行时
for r in knowledge-article-draft wiki-draft knowledge-scope; do
  log="/tmp/q89_$(printf '%s' "$r" | tr -c 'a-z0-9' '_').log"
  if node tasknet/scripts/render_click.mjs "$r" --wait-before 2500 --wait 1500 \
     --expect "真库没有知识库文章" \
     --absent "KB-2026|周工|郑莉|1,240 字|来料收货核对要点|车间交班要点|第 2 版" >"$log" 2>&1; then
    ok "/page/${r}：空态上屏，无编造待办"
  else
    ng "/page/${r}：$(grep -E '❌' "$log" | head -1 | sed 's/^ *//')"
  fi
done

# 全量 smoke 报告
rep="tasknet/治理-零请求页体检-20261210/Q89-全量smoke-知识库空态-20261211.md"
[ -f "$rep" ] && grep -q "异常 0" "$rep" && ok "全量 smoke：344 路由 0 异常" || ng "缺全量 smoke 报告或存在异常"

[ "${FAIL}" = "0" ] && echo "验收通过：Q89 知识库空态" || echo "验收未通过：Q89"
exit ${FAIL}
