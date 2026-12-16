#!/usr/bin/env bash
# Q68 · 单页验收 /page/delivery-risk-draft（交付风险跟进草稿）
# 做法：接真库未交订单（page/orderSecondDelivery/list，实测 5,369 单），逐项点测：
#   ① 首屏：汇总条与表格都是真数，无编造订单号/吨数/人名
#   ② 点第二行：顶部「当前选中」与右侧订单信息同步
#   ③ 未填即点「预览风险草稿」：必须给提示，不能出空预览
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
R=/page/delivery-risk-draft

# ① 首屏真数 + 无假值
if node tasknet/scripts/render_click.mjs $R --wait-for "未交订单总数" \
   --absent "XS-2026|林安|陈昊|郑昊|20 吨|12 吨|8 吨|2026-12-15" \
   --expect "5,369 单" >/tmp/q68p1.log 2>&1; then ok "首屏：未交订单 5,369 单为真数，无编造订单/吨数/人名"
else ng "首屏：$(grep -E '❌' /tmp/q68p1.log|head -1|sed 's/^ *//')"; fi

# ② 真库与页面口径一致（第一行为准）
api=$(curl -s --max-time 8 'http://127.0.0.1:8080/api/tnet/page/orderSecondDelivery/list?page=1&pageSize=8&sort=due')
python3 - "$api" <<'PY' || FAIL=1
import json,sys
d=json.loads(sys.argv[1]); rows=d.get('rows') or []
first=rows[0] if rows else {}
no=str(first.get('orderNo') or '')
print(('  ✅ ' if d.get('total')==5369 and no else '  ❌ ')+f"端点 total={d.get('total')}，首行 {no}")
if d.get('total')!=5369 or not no: raise SystemExit(1)
open('/tmp/q68_first_no','w').write(no)
PY

# ③ 点第二行：右侧订单信息跟着换
SECOND=$(curl -s --max-time 8 'http://127.0.0.1:8080/api/tnet/page/orderSecondDelivery/list?page=1&pageSize=8&sort=due' | python3 -c "import json,sys;r=json.load(sys.stdin)['rows'];print(r[1].get('orderNo') if len(r)>1 else '')")
if [ -n "${SECOND}" ]; then
  if node tasknet/scripts/render_click.mjs $R --wait-for "未交订单总数" --wait-before 3000 \
     --click "${SECOND}" --expect "${SECOND}" >/tmp/q68p2.log 2>&1; then ok "点第二行 ${SECOND}：选中与右侧信息联动"
  else ng "点第二行 ${SECOND}：$(grep -E '❌' /tmp/q68p2.log|head -1|sed 's/^ *//')"; fi
else ng "取不到第二行订单号"; fi

# ④ 未填就点预览：必须提示缺项
if node tasknet/scripts/render_click.mjs $R --wait-for "未交订单总数" --wait-before 3000 \
   --click "预览风险草稿" --expect "请填写预计影响交期" >/tmp/q68p3.log 2>&1; then ok "空表点预览：给出缺项提示"
else ng "空表点预览：$(grep -E '❌' /tmp/q68p3.log|head -1|sed 's/^ *//')"; fi

[ "${FAIL}" = "0" ] && echo "单页通过：/page/delivery-risk-draft" || echo "单页未通过：/page/delivery-risk-draft"
exit ${FAIL}
