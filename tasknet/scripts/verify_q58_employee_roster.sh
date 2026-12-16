#!/usr/bin/env bash
# Q58 验收：人员名册改真库（删掉 28 人写死名单），登录人/群成员不再出现编造姓名
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }

L=client/renderer/src/lib/loginSession.ts

# ① 源码：28 个假姓名不得再出现
FAKE="李伟|王芳|陈静|刘洋|赵磊|张工|孙强|周敏|马涛|吴涛|李海|郑洁|余敏|冯雪|何军|许亮|邓超|曹颖|彭飞|苏晴|卢佳|蒋楠|韩梅|谢刚|罗琳|高翔|唐宇|刘大海"
n=$(grep -oE "$FAKE" "$L" 2>/dev/null | wc -l | tr -d ' ')
[ "${n}" = "0" ] && ok "loginSession.ts 假姓名清零" || ng "仍有 ${n} 处假姓名"

# ② 名册必须是运行时加载的空数组，不得再有写死的 28 条常量
grep -q "const roster: StaffEntry\[\] = \[\];" "$L" && ok "名册改为运行时数组（初始为空）" || ng "名册仍写死"
grep -q "page/employee-roster" "$L" && ok "名册来源指向真库端点" || ng "未接真库端点"
grep -q "export function staffByRole(_roleId: string)" "$L" && ok "岗位→人 映射未建立时不再返回编造人员" || ng "staffByRole 仍按岗位取人"

# ③ 端点与库对账
api=$(curl -s "http://127.0.0.1:8080/api/tnet/page/employee-roster?limit=5")
python3 - "$api" <<'PY' || FAIL=1
import json,sys
s=json.loads(sys.argv[1])['summary']
want={'employees':4030,'active':3460,'left':570,'accounts':466,'linkedAccounts':0,'roles':5}
bad=[k for k,v in want.items() if s.get(k)!=v]
print('  '+('✅' if not bad else '❌')+f' 端点口径 employees/active/left/accounts/linked/roles = '
      + '/'.join(str(s.get(k)) for k in want))
if bad:
    print('     不符：', {k:(s.get(k),want[k]) for k in bad}); raise SystemExit(1)
PY
db=$(/Users/ddt/pgenv18/bin/psql postgres://mrpmes@127.0.0.1:5432/mes_shard_01 -At -c \
  "select count(*) filter (where status='active')||'/'||count(*) from employee where tenant_id='11111111-1111-4111-8111-111111111111'" | tr -d ' ')
[ "${db}" = "3460/4030" ] && ok "库直查 employee 在岗/总数 = ${db}" || ng "库内 ${db} 与端点不一致"

# ④ 渲染：登录页有真员工与口径说明；顶栏未选人员；协同对话无假姓名
if node tasknet/scripts/render_click.mjs /page/session-preview --expect "在岗 3,460" --expect "岗位与员工的映射还没有建立" \
     --absent "$FAKE" >/tmp/q58a.log 2>&1; then ok "登录页显示真名册与口径说明"; else ng "登录页失败：$(grep -E '❌' /tmp/q58a.log|head -1)"; fi
if node tasknet/scripts/render_click.mjs /page/period-close --expect "未选择人员" --absent "$FAKE" >/tmp/q58b.log 2>&1; then
  ok "顶栏显示「未选择人员」，不再默认成编造姓名"; else ng "顶栏失败：$(grep -E '❌' /tmp/q58b.log|head -1)"; fi
if node tasknet/scripts/render_click.mjs /page/period-close --click "协同对话" --absent "$FAKE" >/tmp/q58c.log 2>&1; then
  ok "协同对话面板无编造发言人"; else ng "面板失败：$(grep -E '❌' /tmp/q58c.log|head -1)"; fi

# ⑤ 群初始消息不再冒充某人
# 只看「群初始消息」：真实 IM 收到的消息（remote）不算
c=$(grep -c "initial:\[{id:[0-9]*,sender:'[^']*',text:" client/renderer/src/components/visualShared/mesAssistantChat/MesAssistantChat.tsx)
[ "${c}" = "0" ] && ok "12 个群的初始消息不再冒充个人发言" || ng "仍有 ${c} 条预置个人发言"

[ "${FAIL}" = "0" ] && echo "Q58 通过：名册与登录人全部来自真库。" || echo "Q58 未通过"
exit ${FAIL}
