#!/usr/bin/env bash
# Q47 验收：B 类可见假数据（DOM 口径）清零
#
# 关键点：innerText 扫不出 input value / textarea 的默认文案，
# 客需页与工程包页的「明远」正好藏在那里 → 必须按 DOM 扫。
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
j()  { python3 -c "import json,sys;d=json.load(sys.stdin);$1"; }

# ① 主资料端点口径
le=$(curl -s http://127.0.0.1:8080/api/tnet/page/master-imports-summary | j "print(d['summary']['legalEntities'])")
nm=$(curl -s http://127.0.0.1:8080/api/tnet/page/master-imports-summary | j "print(d['summary']['legalEntityName'])")
pt=$(curl -s http://127.0.0.1:8080/api/tnet/page/master-imports-summary | j "print(d['summary']['partners'])")
it=$(curl -s http://127.0.0.1:8080/api/tnet/page/master-imports-summary | j "print(d['summary']['importTemplates'])")
[ "${le}" = "1" ] && ok "法人 ${le} 个（${nm}）" || ng "法人=${le}（应 1）"
[ "${pt}" = "648" ] && ok "商业伙伴 ${pt}" || ng "伙伴=${pt}（应 648）"
[ "${it}" = "0" ] && ok "受控导入模板 ${it} 个（从未发布）" || ng "导入模板=${it}（应 0）"

DB="postgres://mrpmes@127.0.0.1:5432/mes_shard_01"
T="11111111-1111-4111-8111-111111111111"
sq=$(/Users/ddt/pgenv18/bin/psql "$DB" -At -c "select count(*) from business_partner where tenant_id='$T'" 2>/dev/null)
[ "${sq}" = "${pt}" ] && ok "库直查 business_partner=${sq} 一致" || ng "库直查=${sq}，端点=${pt}"

# ② DOM 层假标识清零（含 input value / placeholder / title）
bash tasknet/scripts/scan_visible_dom_fixtures.sh >/tmp/q47-scan.log 2>&1
tot=$(grep -o "合计可见（DOM）假标识：[0-9]*" /tmp/q47-scan.log | grep -o "[0-9]*$")
[ "${tot}" = "0" ] && ok "六页 DOM 可见假标识 0 处" || { ng "DOM 假标识 ${tot} 处"; grep -E "^/page" /tmp/q47-scan.log | awk '$2>0'; }

# ③ 三处已修页真渲染确认
for spec in "/page/master-imports|真库：法人主体|DEMO-|明远|示例数据" \
            "/page/customer-demand||明远|DEMO-|示例数据" \
            "/page/engineering-bundle||明远|DEMO-|示例数据"; do
  route=${spec%%|*}; rest=${spec#*|}; wf=${rest%%|*}; ab=${rest##*|}
  args=(--absent "$ab")
  [ -n "$wf" ] && args+=(--wait-for "$wf")
  if node tasknet/scripts/render_click.mjs "$route" "${args[@]}" >/tmp/q47-$(echo "$route"|tr -c 'a-z' '_').log 2>&1; then
    ok "$route 渲染通过（不含 ${ab}）"
  else
    ng "$route 渲染失败：$(grep -E '❌' /tmp/q47-*.log | head -1)"
  fi
done

[ "${FAIL}" = "0" ] && echo "Q47 通过：B 类六页 DOM 可见假数据清零（含 input value 口径）。" || echo "Q47 未通过"
exit ${FAIL}
