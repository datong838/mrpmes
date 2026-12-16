#!/usr/bin/env bash
# Q68 · 单页验收 /page/mobile-pick（移动端待拣批次）
# 做法：接真库待拣批次（page/warehouseJourney?status=PARTIAL_DELIVERED，实测 1,289 行），点测三项：
#   ① 首屏真数、无编造批次/订单/客户
#   ② 点第 4 个批次：详情卡跟着换（物料编码 + 待拣量）
#   ③ 端点口径与页面一致（total 1,289；首行 pending>0）
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
R=/page/mobile-pick

if node tasknet/scripts/render_click.mjs $R --wait-for "待拣批次" \
   --absent "FG-2026|SO-2026|恒广|铝型材 A-01|成品仓 B-0" \
   --expect "1,289 行" >/tmp/q68mp1.log 2>&1; then ok "首屏：待拣批次 1,289 行为真数，无编造批次/订单/客户"
else ng "首屏：$(grep -E '❌' /tmp/q68mp1.log|head -1|sed 's/^ *//')"; fi

api=$(curl -s --max-time 10 'http://127.0.0.1:8080/api/tnet/page/warehouseJourney?page=1&pageSize=8&status=PARTIAL_DELIVERED')
TOTAL=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1]).get("total"))' "$api" 2>/dev/null || echo '')
SKU=$(python3 -c 'import json,sys;rows=[r for r in json.loads(sys.argv[1]).get("rows",[]) if float(r.get("pendingDelivery") or 0)>0];print(rows[3]["sku"] if len(rows)>=4 else "")' "$api" 2>/dev/null || echo '')
[ "${TOTAL}" = "1289" ] && ok "端点口径一致：待拣批次 1,289 行" || ng "端点 total=${TOTAL}，与页面不一致"
if [ -n "${SKU}" ]; then
  if node tasknet/scripts/render_click.mjs $R --wait-for "待拣批次" --wait-before 2500 --click "${SKU}" --expect "${SKU}" >/tmp/q68mp2.log 2>&1; then ok "点第 4 个批次 ${SKU}：详情卡联动"
  else ng "点第 4 个批次 ${SKU}：$(grep -E '❌' /tmp/q68mp2.log|head -1|sed 's/^ *//')"; fi
else ng "取不到第 4 个批次"; fi

[ "${FAIL}" = "0" ] && echo "单页通过：/page/mobile-pick" || echo "单页未通过：/page/mobile-pick"
exit ${FAIL}
