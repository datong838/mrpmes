#!/usr/bin/env bash
# Q42 验收：终端与设备来源页接真库口径（终端身份/绑定全 0，老库设备 100 台、账号 466 是真）
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
j()  { python3 -c "import json,sys;d=json.load(sys.stdin);$1"; }
U="http://127.0.0.1:8080/api/tnet/page/terminal-governance-summary"

z=$(curl -s "$U" | j "print(int(d['summary']['terminalIdentities'])+int(d['summary']['terminalInstances'])+int(d['summary']['meterBindings']))")
[ "${z}" = "0" ] && ok "终端身份/实例/仪表绑定 合计 ${z}（一条绑定都没有）" || ng "合计=${z}（应 0）"

dv=$(curl -s "$U" | j "print(d['summary']['legacyDevices'])")
dt=$(curl -s "$U" | j "print(d['summary']['legacyDevicesTemp'])")
ac=$(curl -s "$U" | j "print(d['summary']['accounts'])")
[ "${dv}" = "100" ] && ok "老库设备台账 ${dv} 台" || ng "设备=${dv}（应 100）"
[ "${dt}" = "82" ] && ok "临时设备 ${dt} 台" || ng "临时设备=${dt}（应 82）"
[ "${ac}" = "466" ] && ok "可登录账号 ${ac} 个" || ng "账号=${ac}（应 466）"

DB="postgres://mrpmes@127.0.0.1:5432/mes_shard_01"
T="11111111-1111-4111-8111-111111111111"
sq=$(/Users/ddt/pgenv18/bin/psql "$DB" -At -c "select count(*) from terminal_identity where tenant_id='$T'" 2>/dev/null)
[ "${sq}" = "0" ] && ok "库直查 terminal_identity=0 与端点一致" || ng "库直查=${sq}"
sq2=$(/Users/ddt/pgenv18/bin/psql "$DB" -At -c "select count(*) from records_data where tenant_id='$T' and kind='legacy.full.pubsbxx'" 2>/dev/null)
[ "${sq2}" = "${dv}" ] && ok "库直查 pubsbxx=${sq2} 与端点一致" || ng "库直查=${sq2}，端点=${dv}"

if curl -s "$U" | grep -q "没有一台被登记为受控终端来源"; then ok "note 明写无受控终端登记"; else ng "note 未说明"; fi

left=$(cd client/renderer/src/pages/d/terminalGovernanceVisual && grep -o "DEMO-" *.ts *.tsx *.json 2>/dev/null | wc -l | tr -d ' ')
[ "${left}" = "0" ] && ok "页面目录 DEMO- 已清零（原 7 处）" || ng "仍有 DEMO- ${left} 处"

if node tasknet/scripts/render_click.mjs /page/terminal-governance --wait-for "真库：终端身份" \
     --expect "老库设备台账 100 台" --expect "可登录账号 466 个" --absent "DEMO-|DRILL-" >/tmp/q42.log 2>&1; then
  ok "页面命中设备 100 台与账号 466，且演练编号不外露"
else
  ng "渲染校验失败：$(grep -E '❌' /tmp/q42.log | head -1)"
fi

[ "${FAIL}" = "0" ] && echo "Q42 通过：终端治理页口径为真（0 条绑定 + 100 台设备真），整页标明为演练。" || echo "Q42 未通过"
exit ${FAIL}
