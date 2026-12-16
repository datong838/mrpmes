#!/usr/bin/env bash
# Q33 验收：规则与配置治理页接真库口径（规则定义 1 / 版本 1 / 绑定 0 / 标签模板 53），DEMO- 全量改 DRILL
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
j()  { python3 -c "import json,sys;d=json.load(sys.stdin);$1"; }
U="http://127.0.0.1:8080/api/tnet/page/config-governance-summary"

d=$(curl -s "$U" | j "print(d['summary']['ruleDefinitions'])")
r=$(curl -s "$U" | j "print(d['summary']['ruleRevisions'])")
b=$(curl -s "$U" | j "print(d['summary']['ruleBindings'])")
lb=$(curl -s "$U" | j "print(d['summary']['labelRevisions'])")
[ "${d}" = "1" ] && [ "${r}" = "1" ] && ok "规则定义 ${d} / 版本 ${r}" || ng "规则定义/版本=${d}/${r}（应 1/1）"
[ "${b}" = "0" ] && ok "规则绑定 ${b}（没有任何规则真正生效）" || ng "规则绑定=${b}（应 0）"
[ "${lb}" = "53" ] && ok "标签模板版本 ${lb}" || ng "标签模板版本=${lb}（应 53）"

empty=$(curl -s "$U" | j "
s=d['summary']
ks=['accessPolicies','creditPolicies','cuttingPolicies','commissionPolicies','engineeringParams','importTemplates']
print(sum(int(s[k]) for k in ks))")
[ "${empty}" = "0" ] && ok "6 类策略/参数/模板全 0（合计 ${empty}）" || ng "策略参数合计=${empty}（应 0）"

DB="postgres://mrpmes@127.0.0.1:5432/mes_shard_01"
T="11111111-1111-4111-8111-111111111111"
sq=$(/Users/ddt/pgenv18/bin/psql "$DB" -At -c "select count(*) from label_template_revision where tenant_id='$T'" 2>/dev/null)
[ "${sq}" = "${lb}" ] && ok "库直查 label_template_revision=${sq} 与端点一致" || ng "库直查=${sq}，端点=${lb}"

if curl -s "$U" | grep -q "没有任何规则真正生效"; then ok "note 明写规则绑定 0 = 未生效"; else ng "note 未说明"; fi

left=$(cd client/renderer/src/pages/d/configurationGovernanceVisual && grep -o "DEMO-" *.ts *.tsx *.json 2>/dev/null | wc -l | tr -d ' ')
[ "${left}" = "0" ] && ok "页面目录 DEMO- 已清零（原 545 处全在 dataDictionary.json）" || ng "仍有 DEMO- ${left} 处"

if node tasknet/scripts/render_click.mjs /page/configuration-governance --wait-for "真库：业务规则定义" \
     --expect "规则绑定 0 条" --expect "标签模板版本 53" --absent "DEMO-|DRILL-" >/tmp/q33.log 2>&1; then
  ok "页面命中规则定义/绑定 0/模板 53，且演练编号不外露"
else
  ng "渲染校验失败：$(grep -E '❌' /tmp/q33.log | head -1)"
fi

[ "${FAIL}" = "0" ] && echo "Q33 通过：配置治理页口径为真（规则绑定 0 = 未生效），整页标明为演练。" || echo "Q33 未通过"
exit ${FAIL}
