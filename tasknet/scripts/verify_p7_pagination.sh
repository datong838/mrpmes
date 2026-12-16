#!/usr/bin/env bash
# verify_p7_pagination.sh —— P7 验收：11 个页面「一次拉 200 条冒充全量」是否真的修好
#
# 三层都过才算过（缺一层就是假绿）：
#   ① 静态：全站没有「写死 pageSize 且 total 大于它、又没翻页」的页面
#   ② 接口：每个被修的端点，统计数字必须与库里有独立来源的口径对得上
#   ③ 前端：10 个改过的页面模块必须能被 vite 编译出来（200），不是语法坏文件
#
# 用法：bash tasknet/scripts/verify_p7_pagination.sh
#
# 注意：下面的期望数字是**冻结演练库 mes_shard_01 的实测值**（2026-12-10 核对）。
# 库里的数据一旦变（补迁/换库），这些数字必须同步更新——它们就是「接口口径」的锚点。
set -u
cd "$(dirname "$0")/../.." || exit 1
API=http://127.0.0.1:8080/api/tnet/page
VITE=http://localhost:5173/src
fail=0

say() { printf '%s\n' "$*"; }
bad() { printf '  ❌ %s\n' "$*"; fail=1; }
good() { printf '  ✅ %s\n' "$*"; }

# 取 JSON 里某个字段（数字），失败返回空
jget() {
  python3 - "$1" "$2" <<'PY' 2>/dev/null
import json,sys
url,path=sys.argv[1],sys.argv[2]
import urllib.request
try:
    with urllib.request.urlopen(url, timeout=30) as r:
        d=json.loads(r.read().decode())
except Exception:
    sys.exit(1)
cur=d
for k in path.split('.'):
    if isinstance(cur,dict) and k in cur: cur=cur[k]
    else: sys.exit(1)
print(cur)
PY
}

say "① 静态扫描：页面写死 pageSize 却没有翻页"
if python3 tasknet/scripts/check_page_truncation.py >/tmp/p7_trunc.txt 2>&1; then
  good "$(grep -E '扫描 [0-9]+ 处端点引用' /tmp/p7_trunc.txt)"
else
  bad "仍有页面静默截断："; tail -12 /tmp/p7_trunc.txt | sed 's/^/     /'
fi

say "② 接口口径：统计数字必须与库里对得上（同时校验分项之和 = 总数）"
chk() { # chk <说明> <url> <path> <期望值>
  local got; got=$(jget "$2" "$3")
  if [ "$got" = "$4" ]; then good "$1 = $got"; else bad "$1 期望 $4，实际 ${got:-<取不到>}（$2）"; fi
}

chk "工程任务 total"          "$API/engineeringTaskRoute?pageSize=1" "total"    19959
chk "工程任务 项目数"          "$API/engineeringTaskRoute?pageSize=1" "stats.projects" 566
chk "工程任务 规格号"          "$API/engineeringTaskRoute?pageSize=1" "stats.specs"    521
chk "工程任务 工艺路径"        "$API/engineeringTaskRoute?pageSize=1" "stats.routes"   250
chk "工程任务 订单号"          "$API/engineeringTaskRoute?pageSize=1" "stats.orders"   16538

chk "仓储待办 total"           "$API/warehouseTaskRoute?pageSize=1" "total" 13092
chk "仓储待办 入库"            "$API/warehouseTaskRoute?pageSize=1" "stats.inbound"  4610
chk "仓储待办 出库"            "$API/warehouseTaskRoute?pageSize=1" "stats.outbound" 8482

chk "销售待交付 total"         "$API/salesTaskRoute?pageSize=1" "total" 6366
chk "销售待交付 订单数"        "$API/salesTaskRoute?pageSize=1" "stats.orders" 6366

chk "资金待办 total"           "$API/financeTaskRoute?pageSize=1" "total" 1601
chk "资金待办 收款"            "$API/financeTaskRoute?pageSize=1" "stats.receive" 1353
chk "资金待办 付款"            "$API/financeTaskRoute?pageSize=1" "stats.pay"      248

chk "生产旅程 total"           "$API/productionJourney?pageSize=1" "total" 643
chk "差异跟进 total"           "$API/correction-journey?pageSize=1" "total" 4778

chk "仓库旅程 total（无筛选）"  "$API/warehouseJourney?pageSize=1" "total" 2165
chk "仓库旅程 totalAll"         "$API/warehouseJourney?pageSize=1" "totalAll" 2165

chk "人员档案 total"           "$API/peopleJourney?pageSize=1" "total" 1026
chk "人员 在职"                "$API/peopleJourney?pageSize=1" "stats.inJob"  454
chk "人员 已离职"              "$API/peopleJourney?pageSize=1" "stats.left"   572
chk "人员 待续签"              "$API/peopleJourney?pageSize=1" "stats.expiring" 0

say "② b 分项之和 = 总数（分页/筛选下推后最容易错的就是这里）"
sum3() { # sum3 <说明> <u1> <u2> <u3> <期望总数>
  local a b c
  a=$(jget "$2" "total"); b=$(jget "$3" "total"); c=$(jget "$4" "total")
  if [ $(( ${a:-0} + ${b:-0} + ${c:-0} )) -eq "$5" ]; then good "$1: $a + $b + $c = $5"
  else bad "$1: $a + $b + $c ≠ $5"; fi
}
PH="http://127.0.0.1:8080/api/tnet/page/peopleJourney?pageSize=1&status="
sum3 "人员状态三分类" "${PH}$(python3 -c 'import urllib.parse;print(urllib.parse.quote("在职"))')" \
     "${PH}$(python3 -c 'import urllib.parse;print(urllib.parse.quote("待续签"))')" \
     "${PH}$(python3 -c 'import urllib.parse;print(urllib.parse.quote("已离职"))')" 1026

WH="http://127.0.0.1:8080/api/tnet/page/warehouseJourney?pageSize=1&negative="
sum3 "仓库结存 欠料/在库" "${WH}1" "${WH}0" "http://127.0.0.1:8080/api/tnet/page/warehouseJourney?pageSize=1&q=__none__" 2165

say "③ 前端模块编译（vite 返回 200 且不是错误页）"
for m in engineeringTaskRouteVisual/EngineeringTaskRoute warehouseTaskRouteVisual/WarehouseTaskRoute \
         salesTaskRouteVisual/SalesTaskRoute correctionJourneyVisual/CorrectionJourney \
         warehouseJourneyVisual/WarehouseJourney productionJourneyVisual/ProductionJourney \
         financeTaskRouteVisual/FinanceTaskRoute peopleJourneyVisual/PeopleJourney \
         laborEntryVisual/LaborEntry yieldExceptionVisual/YieldException; do
  code=$(curl -s -o /tmp/p7_mod.js -w '%{http_code}' "$VITE/pages/d/$m.tsx")
  if [ "$code" = "200" ] && grep -q "__vite__cjsImport0_react_jsxDevRuntime" /tmp/p7_mod.js; then
    good "$m.tsx 编译 200"
  else
    bad "$m.tsx 编译异常（HTTP $code）"
  fi
done

if [ "$fail" = "0" ]; then say "P7 验收通过"; else say "P7 验收失败"; fi
exit "$fail"
