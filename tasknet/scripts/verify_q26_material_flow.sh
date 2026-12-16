#!/usr/bin/env bash
# Q26 验收：材料转换页接真实材料流水口径（出库 8,482 / 入库 4,610 / 领料 4,328）
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
j()  { python3 -c "import json,sys;d=json.load(sys.stdin);$1"; }

o=$(curl -s "http://127.0.0.1:8080/api/tnet/page/material-outbound-list?pageSize=1" | j "print(d['total'])")
i=$(curl -s "http://127.0.0.1:8080/api/tnet/page/material-inbound-list?pageSize=1" | j "print(d['total'])")
r=$(curl -s "http://127.0.0.1:8080/api/tnet/material-requisition/list?pageSize=1" | j "print(d['total'])")
[ "${o}" = "8482" ] && [ "${i}" = "4610" ] && [ "${r}" = "4328" ] && ok "出库 ${o} / 入库 ${i} / 领料 ${r}" || ng "口径 ${o}/${i}/${r}"

if node tasknet/scripts/render_click.mjs /page/material-conversion --wait-for "真实材料流水" \
     --expect "8,482" --expect "没有「转换单/炉次」专表" --absent "DEMO-" >/tmp/q26.log 2>&1; then
  ok "页面命中 8,482 与「无转换单专表」说明，且无 DEMO-"
else
  ng "渲染校验失败：$(grep -E '❌' /tmp/q26.log | head -1)"
fi

[ "${FAIL}" = "0" ] && echo "Q26 通过：材料转换页口径为真，转换案例标明为演练。" || echo "Q26 未通过"
exit ${FAIL}
