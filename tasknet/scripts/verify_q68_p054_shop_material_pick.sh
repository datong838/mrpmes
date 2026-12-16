#!/usr/bin/env bash
# Q68 · 单页验收 /page/shop-material-pick-draft（现场领料草稿）
# 真源：page/finance-reality-summary（material_requisition 4,328 / line 9,408）
# 点测：① 首屏真数 + 无编造生产单 ② 填 120 → 预览草稿
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
R=/page/shop-material-pick-draft

api=$(curl -s --max-time 10 'http://127.0.0.1:8080/api/tnet/page/finance-reality-summary')
REQ=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1])["summary"]["requisitions"])' "$api" 2>/dev/null || echo '')
[ "${REQ}" = "4328" ] && ok "领料申请 4,328 张" || ng "requisitions=${REQ}"

if node tasknet/scripts/render_click.mjs $R --wait-for "领料申请" \
   --absent "SC-2026|6063 型材|1,000 千克|600 / 400|一车间甲班" --expect "4,328" >/tmp/q68smp1.log 2>&1; then ok "首屏：真数 + 空态，无编造生产单/需求/已领未领"
else ng "首屏：$(grep -E '❌' /tmp/q68smp1.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-before 2000 --type "按领料单原件填写|120" \
   --click "预览领料草稿" --expect "不指定（本页不绑定单据）" >/tmp/q68smp2.log 2>&1; then ok "领料草稿：本地预览、不动库存"
else ng "领料草稿：$(grep -E '❌' /tmp/q68smp2.log|head -1|sed 's/^ *//')"; fi

[ "${FAIL}" = "0" ] && echo "单页通过：$R" || echo "单页未通过：$R"
exit ${FAIL}
