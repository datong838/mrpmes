#!/usr/bin/env bash
# Q68 · 单页验收 /page/subcontract-agreement（委外加工协议草稿）
# 真源：page/subcontract-reality-summary（委外单 2,030 / 协议版本 0 / 派工 0 / 收货 1 / 直接交接 0）
# 点测：① 首屏真数 + 无编造协议 ② 切审核视角 ③ 展开草稿并预览
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
R=/page/subcontract-agreement

api=$(curl -s --max-time 10 'http://127.0.0.1:8080/api/tnet/page/subcontract-reality-summary')
ORD=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1])["summary"]["orders"])' "$api" 2>/dev/null || echo '')
COM=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1])["summary"]["commercialRevisions"])' "$api" 2>/dev/null || echo '')
[ "${ORD}" = "2030" ] && ok "委外单 2,030 张" || ng "orders=${ORD}"
[ "${COM}" = "0" ] && ok "商务版本（协议）0 条" || ng "commercialRevisions=${COM}"

if node tasknet/scripts/render_click.mjs $R --wait-for "委外单" \
   --absent "XY-2026|WW-2026|6063 型材|2,000|2026 年 11 月 28 日|100 支" \
   --expect "2,030" --expect "协议版本 0 条" >/tmp/q68sa1.log 2>&1; then ok "首屏：真数 + 空态，无编造协议号/加工方/加工费"
else ng "首屏：$(grep -E '❌' /tmp/q68sa1.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-before 2000 --click "审核视角" \
   --expect "无可审对象" >/tmp/q68sa2.log 2>&1; then ok "切审核视角：无可审对象"
else ng "切审核视角：$(grep -E '❌' /tmp/q68sa2.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-before 2000 --click "填写加工协议草稿" --type "输入加工数量|120" \
   --click "预览草稿" --expect "加工协议草稿 · 未签发" >/tmp/q68sa3.log 2>&1; then ok "草稿预览：未签发、不落库"
else ng "草稿预览：$(grep -E '❌' /tmp/q68sa3.log|head -1|sed 's/^ *//')"; fi

[ "${FAIL}" = "0" ] && echo "单页通过：$R" || echo "单页未通过：$R"
exit ${FAIL}
