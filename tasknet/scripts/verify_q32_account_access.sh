#!/usr/bin/env bash
# Q32 验收：账号与权限页接真库口径（账号 466 / 权限 162 是真的，治理动作 0 次），DEMO- 全量改 DRILL
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
j()  { python3 -c "import json,sys;d=json.load(sys.stdin);$1"; }
U="http://127.0.0.1:8080/api/tnet/page/account-access-summary"

# 1) 真有的：账号 466（正常 465 / 停用 1）、角色绑定 5、权限点 162、员工 4,030
a=$(curl -s "$U" | j "print(d['summary']['accounts'])")
ac=$(curl -s "$U" | j "print(d['summary']['activeAccounts'])")
dc=$(curl -s "$U" | j "print(d['summary']['disabledAccounts'])")
rb=$(curl -s "$U" | j "print(d['summary']['roleBindings'])")
pm=$(curl -s "$U" | j "print(d['summary']['permissions'])")
em=$(curl -s "$U" | j "print(d['summary']['employees'])")
[ "${a}" = "466" ] && ok "账号 ${a} 个" || ng "账号=${a}（应 466）"
[ "${ac}" = "465" ] && [ "${dc}" = "1" ] && ok "正常 ${ac} / 停用 ${dc}" || ng "正常/停用=${ac}/${dc}"
[ "${rb}" = "5" ] && ok "角色绑定 ${rb}" || ng "角色绑定=${rb}"
[ "${pm}" = "162" ] && ok "权限点 ${pm}" || ng "权限点=${pm}（应 162）"
[ "${em}" = "4030" ] && ok "员工 ${em}" || ng "员工=${em}（应 4030）"

# 2) 治理动作必须全 0
tot=$(curl -s "$U" | j "
s=d['summary']
ks=['roleRevisions','roleRules','roleAssignments','scopeRevisions','scopeSelectors','delegations','emergencyGrants','ownershipReviews']
print(sum(int(s[k]) for k in ks))")
[ "${tot}" = "0" ] && ok "8 类权限治理动作合计 ${tot} 条（一次都没执行过）" || ng "治理动作合计=${tot}（应 0）"

# 3) 库直查交叉验证
DB="postgres://mrpmes@127.0.0.1:5432/mes_shard_01"
T="11111111-1111-4111-8111-111111111111"
sq=$(/Users/ddt/pgenv18/bin/psql "$DB" -At -c "select count(*) from user_account where tenant_id='$T'" 2>/dev/null)
[ "${sq}" = "${a}" ] && ok "库直查 user_account=${sq} 与端点一致" || ng "库直查=${sq}，端点=${a}"
sqp=$(/Users/ddt/pgenv18/bin/psql "$DB" -At -c "select count(*) from permission where tenant_id='$T'" 2>/dev/null)
[ "${sqp}" = "${pm}" ] && ok "库直查 permission=${sqp} 与端点一致" || ng "库直查 permission=${sqp}，端点=${pm}"

# 4) note 必须写明治理动作 0
if curl -s "$U" | grep -q "全部 0 行"; then ok "note 明写治理表全 0 行"; else ng "note 未说明"; fi

# 5) 目录内 DEMO- 清零 + 真渲染
left=$(cd client/renderer/src/pages/d/accountAccessVisual && grep -o "DEMO-" *.ts *.tsx *.js *.json 2>/dev/null | wc -l | tr -d ' ')
[ "${left}" = "0" ] && ok "页面目录 DEMO- 已清零（原 2,102 处）" || ng "仍有 DEMO- ${left} 处"

if node tasknet/scripts/render_click.mjs /page/account-access --wait-for "真库：账号" \
     --expect "权限点 162" --expect "合计 0 条权限治理动作" --absent "DEMO-|DRILL-" >/tmp/q32.log 2>&1; then
  ok "页面命中账号/权限点/0 条治理动作，且演练编号不外露"
else
  ng "渲染校验失败：$(grep -E '❌' /tmp/q32.log | head -1)"
fi

[ "${FAIL}" = "0" ] && echo "Q32 通过：账号权限页口径为真（账号权限点是真、治理动作 0），整页标明为演练。" || echo "Q32 未通过"
exit ${FAIL}
