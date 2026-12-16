#!/usr/bin/env bash
# Q68 批 6 验收：报工 / 销售协同总览 / 任务筛选 三页
#   调研结论：报工产出记录真（307,199 行）但无派工任务表；销售总览六张卡原为编造单据；
#            任务筛选页 8 条任务全编，admin/task-routes 实测 total 0。
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }

check() {
  if node tasknet/scripts/render_click.mjs "$1" --absent "$2" ${3:+--expect "$3"} >/tmp/q68h.log 2>&1; then ok "$4"
  else ng "$4：$(grep -E '❌' /tmp/q68h.log|head -1|sed 's/^ *//')"; fi
}

check /page/reporting           'SC-2026|LOT-2026|WO-2026|已报 60'    '307,199' '报工页（无编造生产单/待报量，真报工 307,199 上屏）'
check /page/sales-review-overview 'BJ-2026|XS-2026|¥ 200,000|20 吨'  ''        '销售协同总览（六张卡无编造单据号与金额）'
check /page/task-filter-recovery-workspace 'CG-2026|JY-2026|XS-2026|SC-2026|PG-2026' '0 条' '任务筛选页（8 条编造任务清空）'

# 端点对账：报工产出真行数 + 任务路由为空
python3 - "$(curl -s --max-time 8 'http://127.0.0.1:8080/api/tnet/page/outputHistory?pageSize=1')" \
          "$(curl -s --max-time 8 'http://127.0.0.1:8080/api/tnet/admin/task-routes?pageSize=1')" <<'PY' || FAIL=1
import json,sys
o=json.loads(sys.argv[1]); t=json.loads(sys.argv[2])
ok = o.get('total')==307199 and t.get('total')==0
print(('  ✅ ' if ok else '  ❌ ')+f"报工产出 {o.get('total')} 行；任务路由 {t.get('total')} 条")
if not ok: raise SystemExit(1)
PY

[ "${FAIL}" = "0" ] && echo "Q68 批 6 通过：三页去假值，报工真数上屏。" || echo "Q68 批 6 未通过"
exit ${FAIL}
