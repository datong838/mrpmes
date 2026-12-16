#!/usr/bin/env bash
# Q46 验收：A 类最后 7 页清零（观察/人员/模具/工资/库存/价格风险/收货）
# 3 个新端点 + 4 个复用端点；每页都要「命中真数字 + 无 DEMO-/DRILL-」
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
j()  { python3 -c "import json,sys;d=json.load(sys.stdin);$1"; }
B="http://127.0.0.1:8080/api/tnet/page"
DB="postgres://mrpmes@127.0.0.1:5432/mes_shard_01"
T="11111111-1111-4111-8111-111111111111"

# ── 端点侧 ──
rc=$(curl -s "$B/receiving-summary" | j "print(d['summary']['receipts'])")
rl=$(curl -s "$B/receiving-summary" | j "print(d['summary']['receiptLines'])")
[ "${rc}" = "4610" ] && ok "收货单 ${rc}" || ng "收货单=${rc}（应 4610）"
[ "${rl}" = "9808" ] && ok "收货明细 ${rl}" || ng "收货明细=${rl}（应 9808）"

iv=$(curl -s "$B/inventory-summary" | j "print(d['summary']['lots'])")
ib=$(curl -s "$B/inventory-summary" | j "print(d['summary']['balances'])")
[ "${iv}" = "6413" ] && ok "材料批次 ${iv}" || ng "批次=${iv}（应 6413）"
[ "${ib}" = "1" ] && ok "库存余额 ${ib} 行（LEGACY 占位）" || ng "余额=${ib}（应 1）"

pr=$(curl -s "$B/payroll-summary" | j "print(d['summary']['runs'])")
pl=$(curl -s "$B/payroll-summary" | j "print(d['summary']['lines'])")
ld=$(curl -s "$B/payroll-summary" | j "print(d['summary']['laborDays'])")
[ "${pr}" = "1" ] && [ "${pl}" = "1" ] && ok "工资批次 ${pr} / 行 ${pl}（LEGACY 占位）" || ng "工资=${pr}/${pl}"
[ "${ld}" = "95486" ] && ok "日工时 ${ld}" || ng "日工时=${ld}（应 95486）"

# 库直查交叉
sq=$(/Users/ddt/pgenv18/bin/psql "$DB" -At -c "select count(*) from goods_receipt where tenant_id='$T'" 2>/dev/null)
[ "${sq}" = "${rc}" ] && ok "库直查 goods_receipt=${sq} 一致" || ng "库直查=${sq}，端点=${rc}"
sq2=$(/Users/ddt/pgenv18/bin/psql "$DB" -At -c "select count(*) from material_lot where tenant_id='$T'" 2>/dev/null)
[ "${sq2}" = "${iv}" ] && ok "库直查 material_lot=${sq2} 一致" || ng "库直查=${sq2}，端点=${iv}"

# ── 页面侧：DEMO- 清零 ──
for d in actualObservationVisual peopleVisual toolingVisual payrollCalculationVisual inventoryVisual priceRiskPlanVisual receivingVisual; do
  left=$(cd "client/renderer/src/pages/d/$d" && grep -o "DEMO-" *.ts *.tsx *.json 2>/dev/null | wc -l | tr -d ' ')
  [ "${left}" = "0" ] && ok "$d DEMO- 清零" || ng "$d 仍有 DEMO- ${left}"
done

# ── 页面侧：真渲染 ──
chk() { # route waitfor expect name
  if node tasknet/scripts/render_click.mjs "$1" --wait-for "$2" --expect "$3" --absent "DEMO-|DRILL-" >"/tmp/q46-$4.log" 2>&1; then
    ok "$4 渲染命中"
  else
    ng "$4 渲染失败：$(grep -E '❌' "/tmp/q46-$4.log" | head -1)"
  fi
}
chk /page/actual-observation "真库：质量观察" "现场观察没有记录" observation
chk /page/people "真库：在册员工" "在册员工 4,030 人" people
chk /page/tooling "真库：模具" "模具 10,924 副" tooling
chk /page/payroll-calculation "真库：工资批次" "日工时 95,486 行" payroll
chk /page/inventory "真库：库存余额" "材料批次 6,413 个" inventory
chk /page/price-risk-plan "真库价格主数据" "产品价 3,036" pricerisk
chk /page/warehouse "真库：收货单" "收货单 4,610 张" receiving

[ "${FAIL}" = "0" ] && echo "Q46 通过：A 类最后 7 页全部接真库口径，DEMO- 清零。" || echo "Q46 未通过"
exit ${FAIL}
