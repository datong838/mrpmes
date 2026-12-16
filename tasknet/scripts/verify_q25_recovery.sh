#!/usr/bin/env bash
# Q25 验收：恢复生产两个工作区接真实边界（待排余量 / 欠料 / 派工记录 0）
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
j()  { python3 -c "import json,sys;d=json.load(sys.stdin);$1"; }

echo "① 三个真实口径"
r=$(curl -s "http://127.0.0.1:8080/api/tnet/production-remainder?pageSize=1" | j "print(d['summary']['orders'])")
q=$(curl -s "http://127.0.0.1:8080/api/tnet/production-remainder?pageSize=1" | j "print(int(d['summary']['remainderQty']))")
s=$(curl -s "http://127.0.0.1:8080/api/tnet/page/warehouseJourney?negative=1&pageSize=1" | j "print(d['total'])")
a=$(curl -s "http://127.0.0.1:8080/api/tnet/production/demands?pageSize=1" | j "print(d['summary']['allocatedGroups'])")
[ "${r}" = "11149" ] && [ "${q}" = "6924064" ] && ok "待排余量 ${r} 单 / ${q} kg" || ng "余量口径 ${r}/${q}"
[ "${s}" = "41" ] && ok "欠料（负结存）${s} 条" || ng "欠料 ${s}"
[ "${a}" = "0" ] && ok "新实体派工记录 ${a} 组（恢复动作一条都没有）" || ng "派工记录 ${a}"

echo "② 两个页面都显示真实口径（真实渲染）"
for route in /page/recovery-scheduling /page/recovery-execution; do
  if node tasknet/scripts/render_click.mjs "${route}" --wait-for "真实待排余量" \
       --expect "11,149" --expect "欠料" >/tmp/q25.log 2>&1; then
    ok "${route} 命中 11,149 与欠料口径"
  else
    ng "${route} 未显示真实口径：$(grep -E '❌' /tmp/q25.log | head -1)"
  fi
done

echo "③ 页头写明「库里没有恢复记录」"
if node tasknet/scripts/render_click.mjs /page/recovery-scheduling --wait-for "真实待排余量" \
     --expect "没有任何「恢复/重排」动作记录" >/tmp/q25b.log 2>&1; then
  ok "已写明恢复记录为 0"
else
  ng "未写明恢复记录为 0：$(grep -E '❌' /tmp/q25b.log | head -1)"
fi

echo
[ "${FAIL}" = "0" ] && echo "Q25 通过：恢复页边界真实，案例标明为演练。" || echo "Q25 未通过"
exit ${FAIL}
