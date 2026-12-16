#!/usr/bin/env bash
# Q94 自检：人事两页（personnel-change / payroll-sources）改真库口径（2026-12-11）
# 口径：employee 4,030（在册 3,460）/ assignment 1,039 / contract 115；payroll_run 仅 1 行迁移占位
set -uo pipefail
cd "$(dirname "$0")/../.." || exit 1
ROOT=$(pwd)
PC="$ROOT/client/renderer/src/pages/d/personnelChangeVisual/PersonnelChange.tsx"
PS="$ROOT/client/renderer/src/pages/d/payrollSourcesVisual/PayrollSources.tsx"
R="tasknet/scripts/render_click.mjs"
pass=0; fail=0
ok(){ echo "  ✅ $1"; pass=$((pass+1)); }
ng(){ echo "  ❌ $1"; fail=$((fail+1)); }

echo "== A 源码：合成值清零（两页） =="
for pat in "ZY-2026" "RY-2026" "EMP-2026" "GZ-2026" "张明" "李明" "林薇" "质检员" "质量二班" "挤压班组" "2026 年 11 月"; do
  if grep -q "$pat" "$PC" "$PS" 2>/dev/null; then ng "源码仍含「${pat}」"; else ok "源码无「${pat}」"; fi
done

echo "== B 源码：改真端点 =="
for f in "$PC" "$PS"; do
  b=$(basename "$f")
  grep -q "people-reality" "$f" && ok "${b}：读真端点" || ng "${b}：未读端点"
  grep -q "useEffect" "$f" && ok "${b}：effect 加载" || ng "${b}：缺 effect"
done
grep -q "buildAssignment" "$PC" && ok "personnel-change：真任职映射函数存在" || ng "personnel-change：缺映射"
grep -q "真库没有任职记录" "$PC" && ok "personnel-change：空态说明存在" || ng "personnel-change：缺空态"

echo "== C 端点：真库口径 =="
curl -s http://localhost:8080/api/tnet/page/people-reality -H "Accept: application/json" | python3 -c "
import json,sys
d=json.load(sys.stdin); s=d['summary']
assert s['employees']==4030, s['employees']
assert s['employeesActive']==3460, s['employeesActive']
assert s['assignments']==1039, s['assignments']
assert s['contracts']==115, s['contracts']
assert s['payrollRuns']==1, s['payrollRuns']
assert d['available'] is True
assert len(d['assignments'])>0 and len(d['employees'])>0
print('  ✅ 端点：员工 4030 / 在册 3460 / 任职 1039 / 合同 115 / 草算 1（占位）')
" || ng "端点口径不符"

echo "== D 运行时：两页 =="
node "$R" personnel-change --wait-before 2500 --wait 1500 \
  --expect "现有任职" --absent "ZY-2026|RY-2026|张明|林薇|李明|EMP-2026" >/tmp/q94_pc.log 2>&1 \
  && ok "/page/personnel-change：真任职上屏 + 无合成值" || ng "/page/personnel-change 失败：$(grep -E '❌' /tmp/q94_pc.log | head -1)"

node "$R" payroll-sources --wait-before 2500 --wait 1500 \
  --expect "真库在册员工 4,030 人" --expect "草算编号未取得" \
  --absent "李明|EMP-2026|GZ-2026|2026 年 11 月|挤压班组" >/tmp/q94_ps.log 2>&1 \
  && ok "/page/payroll-sources：真员工上屏 + 无合成值" || ng "/page/payroll-sources 失败：$(grep -E '❌' /tmp/q94_ps.log | head -1)"

echo "== E 全量 smoke 报告 =="
REP="$ROOT/tasknet/治理-零请求页体检-20261210/Q94-全量smoke-人事真数-20261211.md"
[ -f "$REP" ] && ok "smoke 报告在盘：$(basename "$REP")" || ng "缺 smoke 报告 $(basename "$REP")"

echo
echo "=== Q94 结果：通过 $pass 项，失败 $fail 项 ==="
[ "$fail" -eq 0 ] || exit 1
