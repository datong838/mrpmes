#!/usr/bin/env bash
# Q63 验收：客户工程确认页从「合成审批 payload 沙盒」改为「规则说明 + 真确认单口径」
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }

D=client/renderer/src/pages/d/customerEngineeringVisual

# ① 合成 payload 与状态机必须删除
[ ! -f "$D/engineeringApprovals.ts" ] && ok "engineeringApprovals.ts（2,658 行合成审批）已删除" || ng "engineeringApprovals.ts 仍存在"
[ ! -f "$D/engineeringModel.ts" ] && ok "engineeringModel.ts（状态机）已删除" || ng "engineeringModel.ts 仍存在"

# ② 目录内不得再有编造数据
n=$(grep -rnoE "DEMO-|演练客户|林岚|陈序|许真|周宁|方衡" "$D" 2>/dev/null | wc -l | tr -d ' ')
[ "${n}" = "0" ] && ok "目录内假数据清零" || ng "仍有 ${n} 处：$(grep -rnoE 'DEMO-|演练客户' "$D" | head -3 | tr '\n' ' ')"

# ③ 规则文案保留
for token in "每个动作各自能做什么" "26 条边界规则" "冻结送审资料包"; do
  grep -q "$token" "$D/CustomerEngineeringWorkspace.tsx" "$D/engineeringFixtures.ts" \
    && ok "规则文案保留：${token}" || ng "规则文案丢失：${token}"
done

# ④ 渲染
FAKE="DEMO-|演练客户|林岚|陈序|许真|周宁|方衡|李明"
if node tasknet/scripts/render_click.mjs /page/customer-engineering --absent "$FAKE" >/tmp/q63a.log 2>&1; then
  ok "/page/customer-engineering 无假数据"; else ng "渲染失败：$(grep -E '❌' /tmp/q63a.log|head -1)"; fi
node tasknet/scripts/render_click.mjs /page/customer-engineering --expect "当前没有可展示的客户确认记录" >/tmp/q63b.log 2>&1 \
  && ok "上屏确认单空态" || ng "缺空态说明"
node tasknet/scripts/render_click.mjs /page/customer-engineering --expect "已确认 0" >/tmp/q63c.log 2>&1 \
  && ok "上屏「已确认 0」真实口径" || ng "未上屏真实确认数"

# ⑤ 与库/端点对账
api=$(curl -s "http://127.0.0.1:8080/api/tnet/page/customerConfirm/list?pageSize=200")
python3 - "$api" <<'PY' || FAIL=1
import json,sys
d=json.loads(sys.argv[1])
items=d.get('items') or []
from collections import Counter
c=Counter((i.get('status') or '').upper() for i in items)
ok = len(items)==22 and c.get('CONFIRMED',0)==0
print('  '+('✅' if ok else '❌')+f' 确认单 {len(items)} 张，状态 {dict(c)}，已确认 {c.get("CONFIRMED",0)}')
if not ok: raise SystemExit(1)
PY

[ "${FAIL}" = "0" ] && echo "Q63 通过：客户确认页改为规则说明 + 真确认单口径。" || echo "Q63 未通过"
exit ${FAIL}
