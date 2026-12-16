#!/usr/bin/env bash
# Q65 验收：恢复页从「合成产能/审批沙盒」改为「真实边界 + 四步说明」
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }

D=client/renderer/src/pages/d/recoveryVisual

# ① 合成模型与批准原件必须删除
for f in recoveryPlanningModel.ts recoveryPlanningApproval.json recoveryExecutionModel.ts; do
  [ ! -f "$D/$f" ] && ok "$f 已删除" || ng "$f 仍存在"
done

# ② 目录内不得再有编造的人名/编号（注释提及不算）
n=$(grep -rnoE "DEMO-|林舟|陆正|苏芮|方衡" "$D" 2>/dev/null | grep -v ": *//" | grep -v "':" | wc -l | tr -d ' ')
[ "${n}" = "0" ] && ok "目录内假人名/假编号清零（仅注释说明来源）" || ng "仍有 ${n} 处：$(grep -rnoE 'DEMO-|林舟|陆正|苏芮|方衡' "$D" | head -3 | tr '\n' ' ')"

# ③ 真数上屏 + 不再有排产结果
for r in /page/recovery-scheduling /page/recovery-execution; do
  if node tasknet/scripts/render_click.mjs "$r" --absent "DEMO-|林舟|陆正|苏芮|方衡" --expect "待排余量 [0-9,]+ 单" >/tmp/q65_render.log 2>&1; then
    ok "$r 上屏真实待排余量、无合成人名"
  else ng "$r：$(grep -E '❌' /tmp/q65_render.log|head -1|sed 's/^ *//')"; fi
done
node tasknet/scripts/render_click.mjs /page/recovery-scheduling --expect "恢复／重排动作在库里是 0 次" >/tmp/q65_zero.log 2>&1 \
  && ok "明写恢复动作 0 次" || ng "缺 0 次声明"

# ④ 与库对账（真数不许写飘）
api=$(curl -s --max-time 8 "http://127.0.0.1:8080/api/tnet/production-remainder?pageSize=1")
python3 - "$api" <<'PY' || FAIL=1
import json,sys
d=json.loads(sys.argv[1]); t=d.get('total')
print(('  ✅ ' if t==11149 else '  ❌ ')+f'待排余量 {t} 单（页面同口径）')
if t!=11149: raise SystemExit(1)
PY

[ "${FAIL}" = "0" ] && echo "Q65 通过：恢复安排/执行两页改为真实边界 + 四步说明。" || echo "Q65 未通过"
exit ${FAIL}
