#!/usr/bin/env bash
# Q68 · 单页验收 /page/complaint-verification-workspace（客诉措施效果核对）
# 真源：page/quality-reality-summary.cases（quality_case / measure / response_fact 全 0）
# 点测：① 首屏真数 + 无编造客诉 ② 点「查看客诉措施」链接不崩
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
R=/page/complaint-verification-workspace

api=$(curl -s --max-time 10 'http://127.0.0.1:8080/api/tnet/page/quality-reality-summary')
SUM0=$(python3 -c 'import json,sys;c=json.loads(sys.argv[1])["summary"]["cases"];print(c["cases"]+c["measures"]+c["responses"])' "$api" 2>/dev/null || echo '')
[ "${SUM0}" = "0" ] && ok "客诉案件/措施/响应合计 0 行" || ng "客诉域合计=${SUM0}"

if node tasknet/scripts/render_click.mjs $R --wait-for "客诉案件" \
   --absent "KS-2026|型材包装擦伤|加强包装防护|复核运输交接" \
   --expect "没有措施可核对" >/tmp/q68cvw1.log 2>&1; then ok "首屏：真数 + 空态，无编造客诉单与措施"
else ng "首屏：$(grep -E '❌' /tmp/q68cvw1.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-before 2000 --click "查看客诉措施" \
   --expect "客诉" >/tmp/q68cvw2.log 2>&1; then ok "点「查看客诉措施」：页面不崩"
else ng "点链接：$(grep -E '❌' /tmp/q68cvw2.log|head -1|sed 's/^ *//')"; fi

[ "${FAIL}" = "0" ] && echo "单页通过：$R" || echo "单页未通过：$R"
exit ${FAIL}
