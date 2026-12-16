#!/usr/bin/env bash
# Q61 验收：能源两页（能源跟进 / 现场抄表）+ 质量旅程页去编造，改真数 + 空态
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }

FAKE_E="DB-2026|SB-2026|QB-2026|ZQ-2026|18,420|12,000 kWh|倍率 80|曹阳|何静|罗成"
FAKE_Q="JY-2026|MJ-2026|KS-2026|SH-2026|CY-2026|CL-2026|FC-2026|NG-2026|CZ-2026|CS-2026|KC-2026|李岚|周敏|陈工|吴敏"

# ① 源码
n1=$(grep -rnoE "$FAKE_E" client/renderer/src/pages/d/{energyJourneyVisual,meterReadingVisual}/ 2>/dev/null | wc -l | tr -d ' ')
[ "${n1}" = "0" ] && ok "能源两页假表号/假读数/假人名清零" || ng "能源两页仍有 ${n1} 处"
n2=$(grep -rnoE "$FAKE_Q" client/renderer/src/pages/d/qualityJourneyVisual/ 2>/dev/null | wc -l | tr -d ' ')
[ "${n2}" = "0" ] && ok "质量旅程页假检验单/假案件/假人名清零" || ng "质量页仍有 ${n2} 处"

# ② 数据数组清空
grep -qE "^[[:space:]]*const meters[[:space:]]*(:[^=]*)?=[[:space:]]*\[[[:space:]]*\];" \
     client/renderer/src/pages/d/energyJourneyVisual/EnergyJourney.tsx \
  && ok "能源跟进页 meters 已清空" || ng "能源跟进页 meters 仍有数据"
grep -qE "^[[:space:]]*const points[[:space:]]*=[[:space:]]*\[[[:space:]]*\];" \
     client/renderer/src/pages/d/meterReadingVisual/MeterReading.tsx \
  && ok "现场抄表页 points 已清空" || ng "现场抄表页 points 仍有数据"
grep -qE "^[[:space:]]*const related[[:space:]]*=[[:space:]]*\[[[:space:]]*\];" \
     client/renderer/src/pages/d/qualityJourneyVisual/QualityJourney.tsx \
  && ok "质量页 related 已清空" || ng "质量页 related 仍有数据"

# ③ 端点与库一致
api=$(curl -s http://127.0.0.1:8080/api/tnet/page/energy-summary)
python3 - "$api" <<'PY' || FAIL=1
import json,sys
s=json.loads(sys.argv[1])['summary']
want={'meters':1,'legacyMeters':1,'bindings':0}
bad=[k for k,v in want.items() if s.get(k)!=v]
print('  '+('✅' if not bad else '❌')+' 能源端点 meters/legacy/bindings = '
      + '/'.join(str(s.get(k)) for k in want))
if bad: raise SystemExit(1)
PY
db=$(/Users/ddt/pgenv18/bin/psql postgres://mrpmes@127.0.0.1:5432/mes_shard_01 -At -c \
  "select (select count(*) from energy_meter where tenant_id='11111111-1111-4111-8111-111111111111')||'/'||(select count(*) from energy_meter_binding where tenant_id='11111111-1111-4111-8111-111111111111')" | tr -d ' ')
[ "${db}" = "1/0" ] && ok "库直查 energy_meter/binding = ${db}" || ng "库内 ${db} 与端点不一致"

# ④ 三页渲染
for r in /page/energy-journey /page/meter-reading; do
  if node tasknet/scripts/render_click.mjs "$r" --absent "$FAKE_E" >/tmp/q61e-$(echo "$r"|tr -c 'a-z' '_').log 2>&1; then
    ok "${r} 无假数据"; else ng "${r} 失败：$(grep -E '❌' /tmp/q61e-*.log|head -1)"; fi
done
if node tasknet/scripts/render_click.mjs /page/quality-journey --absent "$FAKE_Q" >/tmp/q61q.log 2>&1; then
  ok "/page/quality-journey 无假数据"; else ng "质量页失败：$(grep -E '❌' /tmp/q61q.log|head -1)"; fi

# ⑤ 三页要上屏真库口径
node tasknet/scripts/render_click.mjs /page/energy-journey --expect "表计台账" >/tmp/q61x1.log 2>&1 \
  && ok "能源页命中「表计台账」口径" || ng "能源页未上屏口径"
node tasknet/scripts/render_click.mjs /page/quality-journey --expect "检验结果" >/tmp/q61x2.log 2>&1 \
  && ok "质量页命中「检验结果」口径" || ng "质量页未上屏口径"

[ "${FAIL}" = "0" ] && echo "Q61 通过：能源两页与质量旅程页改为真数 + 空态。" || echo "Q61 未通过"
exit ${FAIL}
