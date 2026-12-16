#!/usr/bin/env bash
# Q68 批 4 验收：来料检验标准 / 模具试模 / 外币核销 三页
#   共同做法：先查真表行数 → 能接端点的接真数（inspectionStandards / mold-trial-summary / foreignCurrencyMatch/*）
#             → 编好的单号·金额·人名撤掉 → render_click --absent 钉住
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }

check() {
  if node tasknet/scripts/render_click.mjs "$1" --absent "$2" ${3:+--expect "$3"} >/tmp/q68f.log 2>&1; then ok "$4"
  else ng "$4：$(grep -E '❌' /tmp/q68f.log|head -1|sed 's/^ *//')"; fi
}

check /page/quality-standards 'JY-2026|SH-2026|华源材料|陈工|李岚|王琳|CUST-6063|QY-6063' '检验项类型' '来料检验标准页（无编造检验单/标准/人名）'
check /page/mold-trial      'MJ-2026|李静|张建国|周敏|EX-01|8,000' '10,924' '模具试模页（无编造模具号/试模数据/人名）'
check /page/foreign-currency-match 'YS-2026|WSK-2026|HX-2026|72,000|72,200|周宁' '外币收款' '外币核销页（无编造单号/金额/汇率/人名）'

# 三个端点的真数（不是估算）
python3 - "$(curl -s --max-time 8 http://127.0.0.1:8080/api/tnet/page/inspectionStandards)" \
          "$(curl -s --max-time 8 http://127.0.0.1:8080/api/tnet/page/mold-trial-summary)" \
          "$(curl -s --max-time 8 http://127.0.0.1:8080/api/tnet/page/foreignCurrencyMatch/receipts)" <<'PY' || FAIL=1
import json,sys
ins=json.loads(sys.argv[1]); mold=json.loads(sys.argv[2]); fx=json.loads(sys.argv[3])
m=mold.get('summary') or {}
bad=[]
if ins.get('totalItemTypes')!=7 or ins.get('totalStandards')!=0: bad.append(f"检验项类型 {ins.get('totalItemTypes')}/标准 {ins.get('totalStandards')}")
if m.get('molds')!=10924 or m.get('uses')!=0 or m.get('acceptances')!=0: bad.append(f"模具 {m.get('molds')}/试模 {m.get('uses')}/验收 {m.get('acceptances')}")
if fx.get('total')!=0: bad.append(f"外币收款 {fx.get('total')}")
print(('  ✅ ' if not bad else '  ❌ ')+f"检验项类型 {ins.get('totalItemTypes')} / 标准 {ins.get('totalStandards')}；模具 {m.get('molds')} 全 pending、试模 {m.get('uses')}；外币收款 {fx.get('total')}")
if bad: print('     '+'; '.join(bad)); raise SystemExit(1)
PY

[ "${FAIL}" = "0" ] && echo "Q68 批 4 通过：三页接真数、假值清零。" || echo "Q68 批 4 未通过"
exit ${FAIL}
