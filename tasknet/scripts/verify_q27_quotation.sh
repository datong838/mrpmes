#!/usr/bin/env bash
# Q27 验收：报价页接价格主数据口径（3,036 / 15,933 / 74），并写明没有报价单表
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
j()  { python3 -c "import json,sys;d=json.load(sys.stdin);$1"; }

p=$(curl -s "http://127.0.0.1:8080/api/tnet/page/price-master-summary" | j "print(d['summary']['productPrice'])")
a=$(curl -s "http://127.0.0.1:8080/api/tnet/page/price-master-summary" | j "print(d['summary']['approvedPrice'])")
s=$(curl -s "http://127.0.0.1:8080/api/tnet/page/price-master-summary" | j "print(d['summary']['salePrice'])")
[ "${p}" = "3036" ] && [ "${a}" = "15933" ] && [ "${s}" = "74" ] && ok "产品价 ${p} / 通过价 ${a} / 销售价 ${s}" || ng "口径 ${p}/${a}/${s}"
if curl -s "http://127.0.0.1:8080/api/tnet/page/price-master-summary" | grep -q "没有「客户报价单」表"; then
  ok "端点 note 写明没有报价单表"
else
  ng "note 未说明"
fi

if node tasknet/scripts/render_click.mjs /page/quotation --wait-for "真实价格主数据" \
     --expect "15,933" --expect "没有「客户报价单」表" --absent "DEMO-" >/tmp/q27.log 2>&1; then
  ok "页面命中 15,933 与「无报价单表」说明，且无 DEMO-"
else
  ng "渲染校验失败：$(grep -E '❌' /tmp/q27.log | head -1)"
fi

[ "${FAIL}" = "0" ] && echo "Q27 通过：报价页口径为真，报价单据标明为演练。" || echo "Q27 未通过"
exit ${FAIL}
