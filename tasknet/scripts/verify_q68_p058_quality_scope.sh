#!/usr/bin/env bash
# Q68 · 单页验收 /page/quality-scope（免检与件质量）
# 真源：page/quality-scope-reality（免检五表 0 / observation 0 / attempt 0；完工明细 307,199；供应商 187；物料 6,496）
# 点测：① 首屏空态带真底数 ② 切件质量记录 tab ③ 展开草稿选真供应商并回填
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
R=/page/quality-scope

api=$(curl -s --max-time 10 'http://127.0.0.1:8080/api/tnet/page/quality-scope-reality')
ER=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1])["summary"]["exemptionRevisions"])' "$api" 2>/dev/null || echo '')
OB=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1])["summary"]["observations"])' "$api" 2>/dev/null || echo '')
FT=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1])["summary"]["finishTotal"])' "$api" 2>/dev/null || echo '')
SUP=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1])["summary"]["suppliers"])' "$api" 2>/dev/null || echo '')
[ "${ER}" = "0" ] && ok "免检基础版本 0 条" || ng "exemptionRevisions=${ER}"
[ "${OB}" = "0" ] && ok "检验观察 0 条" || ng "observations=${OB}"
[ "${FT}" = "307199" ] && ok "完工明细 307,199 行（真实质量状态载体）" || ng "finishTotal=${FT}"
[ "${SUP}" = "187" ] && ok "真供应商 187 家" || ng "suppliers=${SUP}"

if node tasknet/scripts/render_click.mjs $R --wait-for "免检范围还没有一条真实记录" \
   --expect "供应商 187 家" --absent "QF-00|QP-00|SC-2026-10|华源材料|6063 铝棒|40.02|C03-008" \
   >/tmp/q68qs1.log 2>&1; then ok "首屏：4 条编造记录清零，空态带真底数"
else ng "首屏：$(grep -E '❌' /tmp/q68qs1.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-for "免检范围还没有一条真实记录" --wait-before 1000 \
   --click "件质量记录" --expect "完工明细 307,199 行" \
   >/tmp/q68qs2.log 2>&1; then ok "件质量记录 tab：空态给出完工明细真分布"
else ng "tab：$(grep -E '❌' /tmp/q68qs2.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-for "免检范围还没有一条真实记录" --wait-before 1200 \
   --click "填写免检范围" --click "选择供应商" --click "上海信诚丰物资有限公司" --click "查看填写内容" \
   --expect "上海信诚丰物资有限公司" --absent "SUP-2026|MAT-2026" \
   >/tmp/q68qs3.log 2>&1; then ok "免检草稿：供应商取自 business_partner 真主数据并回填"
else ng "草稿：$(grep -E '❌' /tmp/q68qs3.log|head -1|sed 's/^ *//')"; fi

[ "${FAIL}" = "0" ] && echo "单页通过：$R" || echo "单页未通过：$R"
exit ${FAIL}
