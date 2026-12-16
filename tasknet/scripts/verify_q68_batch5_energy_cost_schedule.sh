#!/usr/bin/env bash
# Q68 批 5 验收：能源分摊 / 成本来源 / 排产冲突 三页（调研结论已定：前两页有真数可接，第三页纯空态）
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }

check() {
  if node tasknet/scripts/render_click.mjs "$1" --absent "$2" ${3:+--expect "$3"} >/tmp/q68g.log 2>&1; then ok "$4"
  else ng "$4：$(grep -E '❌' /tmp/q68g.log|head -1|sed 's/^ *//')"; fi
}

check /page/energy-allocation-preview 'FT-2026|12,000|0\.68|何静|罗成|SD-2026|DB-2026' '没有分摊明细可列' '能源分摊页（无总表读数/分摊行/人名）'
check /page/cost-sources 'LL-2026|BG-2026|NY-2026|FY-2026|SC-2026|罗敏|何芮|韩斌|8,500' '77,466,129' '成本来源页（无编造单据/金额/人名，工时真数上屏）'
check /page/scheduling-conflict 'SC-2026|EX-01|EX-02|100 千克' '0 次' '排产冲突页（无编造生产单/设备占用/缺件）'

# 端点对账：成本与工时
python3 - "$(curl -s --max-time 8 http://127.0.0.1:8080/api/tnet/page/finance-reality-summary)" \
          "$(curl -s --max-time 8 http://127.0.0.1:8080/api/tnet/page/cost-monthly)" <<'PY' || FAIL=1
import json,sys
f=json.loads(sys.argv[1]).get('summary') or {}
c=json.loads(sys.argv[2]).get('labor') or {}
ok = f.get('costCalcs')==0 and f.get('costAllocs')==0 and c.get('records')==4577 and c.get('totalMinutes')==77466129 and c.get('workers')==839
print(('  ✅ ' if ok else '  ❌ ')+f"成本计算 {f.get('costCalcs')} / 来源分摊 {f.get('costAllocs')}；工时 {c.get('records')} 条 / {c.get('totalMinutes')} 分钟 / {c.get('workers')} 人")
if not ok: raise SystemExit(1)
PY

[ "${FAIL}" = "0" ] && echo "Q68 批 5 通过：分摊与排产走空态，成本接真工时。" || echo "Q68 批 5 未通过"
exit ${FAIL}
