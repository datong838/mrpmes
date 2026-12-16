#!/usr/bin/env bash
# Q14 验收：服务端分页（数据库查询即分页），不是前端分。
# 四层：① 端点真返回 page/pageSize/total 且能翻页换内容 ② 筛选下推（换了条件 total 变）
#       ③ 页面源码里没有 fetchAllPages 取全、且把 page 传下去 ④ 真实渲染命中全量数字
set -u
cd "$(dirname "$0")/../.." || exit 1
API="http://127.0.0.1:8080/api/tnet"
FAIL=0
ok()  { echo "  ✅ $1"; }
ng()  { echo "  ❌ $1"; FAIL=1; }

j() { python3 -c "import json,sys;d=json.load(sys.stdin);$1"; }

echo "① 端点：page/pageSize 生效且翻页换内容"
for spec in "page/aluminiumPrice|2931" "page/stock-ledger|418" "material-requisition/list|4328" "page/aux-ledger|4463"; do
  ep=${spec%%|*}; exp=${spec#*|}
  t=$(curl -s "$API/$ep?page=1&pageSize=5" | j "print(d.get('total'))")
  n=$(curl -s "$API/$ep?page=1&pageSize=5" | j "print(len(d.get('items') or d.get('rows') or []))")
  if [ "$t" = "$exp" ] && [ "$n" -le 5 ] && [ "$n" -gt 0 ]; then ok "$ep total=$t 本页 $n 条"; else ng "$ep total=${t}（期望 ${exp}）本页 $n 条"; fi
done

# 翻页必须换内容（否则是前端假分页）
a=$(curl -s "$API/page/aluminiumPrice?page=1&pageSize=3" | j "print((d['items'][0])['id'])")
b=$(curl -s "$API/page/aluminiumPrice?page=2&pageSize=3" | j "print((d['items'][0])['id'])")
[ "$a" != "$b" ] && ok "铝价 page1/page2 首行不同（$a / ${b}）" || ng "铝价翻页内容没变（$a = ${b}）"

echo "② 筛选下推到 SQL（不是取全再筛）"
for m in 0 1 2; do
  t=$(curl -s "$API/page/aluminiumPrice?page=1&pageSize=2&market=$m" | j "print(d.get('total'))")
  case "$m" in 0) exp=2057;; 1) exp=241;; 2) exp=633;; esac
  [ "$t" = "$exp" ] && ok "market=$m → total=$t" || ng "market=$m → total=${t}（期望 ${exp}）"
done
s=$(curl -s "$API/page/aluminiumPrice?page=1&pageSize=1" | j "print(sum(x['count'] for x in d['summary']['platforms']))")
[ "$s" = "2931" ] && ok "三平台计数之和 = 全库 2931" || ng "平台计数之和 $s ≠ 2931"
lv=$(curl -s "$API/page/aluminiumPrice?page=1&pageSize=1" | j "print((d['summary']['latestTwo'][0])['date'])")
[ "$lv" = "2026-08-07" ] && ok "最新两条由后端给（${lv}）" || ng "latestTwo 首条 = ${lv}（期望 2026-08-07）"

echo "③ 页面源码：无取全、page 已传下去"
for f in aluminiumPriceVisual/AluminiumPrice.tsx stockLedgerVisual/StockLedger.tsx \
         materialRequisition/MaterialRequisition.tsx auxMaterialVisual/AuxMaterial.tsx; do
  p="client/renderer/src/pages/d/$f"
  if grep -q "fetchAllPages(" "$p"; then ng "$f 仍在 fetchAllPages 取全"; else ok "$f 不再取全"; fi
  if grep -qE "page: String\(|page=\\\$\{|page=\\\$\{page\}|page: page" "$p"; then ok "$f 把 page 传给后端"; else ng "$f 没把 page 传给后端"; fi
done
if grep -q "DAYS_ALL\[" client/renderer/src/pages/d/aluminiumPriceVisual/AluminiumPrice.tsx; then
  ng "铝价页仍有 DAYS_ALL[下标] 依赖（会随分页错位）"
else
  ok "铝价页已无数组下标依赖（统计全部来自 summary）"
fi

echo "④ 真实渲染命中全量数字"
for spec in "/page/aluminium-price|2,?931" "/page/stock-ledger|418" "/page/material-requisition|4,?328" "/page/aux-material|2,?057|4,?463"; do
  r=${spec%%|*}; e=${spec#*|}
  if bash tasknet/scripts/render_check.sh "$r" --expect "$e" >/tmp/q14-render.log 2>&1; then
    ok "$r 渲染正常且命中 $e"
  else
    ng "$r 渲染验收失败：$(grep -E '❌' /tmp/q14-render.log | head -2 | tr '\n' ' ')"
  fi
done

echo
if [ "$FAIL" = "0" ]; then echo "Q14 验收通过：四页分页全部在数据库层，筛选已下推。"; else echo "Q14 验收未通过"; fi
exit $FAIL
