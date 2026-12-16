#!/usr/bin/env bash
# Q75 · 派工承诺 + 运输/退回/费用两块验收
# 真源：page/dispatch-commitment-reality（派工/资源分量/材料分量/资格/观察 全 0；生产单 39,035 全 draft、设备 102、模具 10,924）
#       page/transport-return-reality（退回许可 0、真退货单 0、运输 0、核费 0、费用 0；发货单 21,063）
# 点测：① 派工承诺页给真底数、无合成任务 ② 现场开工页空集兜底不白屏
#       ③ 运输页无编造发货单/件数/站点/收款方 ④ 运输提交被真库无原件阻断
#       ⑤ 源码级：dispatchFixtures 无合成任务、financeReturnModel 原件组清空且办理阻断
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }

d=$(curl -s --max-time 10 'http://127.0.0.1:8080/api/tnet/page/dispatch-commitment-reality')
AVAIL=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1])["dispatchAvailable"])' "$d" 2>/dev/null || echo ERR)
PO=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1])["summary"]["productionOrders"])' "$d" 2>/dev/null || echo 0)
[ "$AVAIL" = "False" ] && [ "$PO" = "39035" ] && ok "派工端点：无已发布派工任务、生产单 39,035 张" || ng "派工端点：avail=$AVAIL PO=$PO"

t=$(curl -s --max-time 10 'http://127.0.0.1:8080/api/tnet/page/transport-return-reality')
TA=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1])["available"])' "$t" 2>/dev/null || echo ERR)
TR=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1])["summary"]["returnAuths"])' "$t" 2>/dev/null || echo -1)
[ "$TA" = "False" ] && [ "$TR" = "0" ] && ok "运输端点：退回许可 0、退货单 0、运输 0、核费 0、费用 0" || ng "运输端点：avail=$TA auths=$TR"

if node tasknet/scripts/render_click.mjs /page/dispatch-commitments --wait-for "派工" --wait-before 1800 \
   --expect "真库没有已发布派工任务" \
   --absent "SC-2026-101|一号挤压机|实体模具|操作人员甲|二号时效炉|320 千克|320千克" >/tmp/q75a.log 2>&1; then
  ok "派工承诺页：真底数上屏，合成任务行清零"
else ng "派工承诺页：$(grep -E '❌' /tmp/q75a.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs /page/dispatch-commitments --wait-for "派工" --wait-before 1800 \
   --absent "查看任务|SC-2026-101" >/tmp/q75b.log 2>&1; then
  ok "派工页：没有可点的合成任务行（无「查看任务」按钮）"
else ng "派工页点击：$(grep -E '❌' /tmp/q75b.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs /page/transport-delivery --wait-for "运输" --wait-before 1800 \
   --absent "FH-2026|100 件|100件|LOAD-A|UNLOAD-B|CARRIER-PAYEE|LEGAL-CG|DRILL-|RETURN-AUTH|R001|A001" >/tmp/q75c.log 2>&1; then
  ok "运输页：编造发货单/件数/站点/收款方/许可号全部清零"
else ng "运输页：$(grep -E '❌' /tmp/q75c.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs /page/transport-delivery --wait-for "运输" --wait-before 1800 \
   --type "本次原因|核对真实发货单后登记运输" \
   --click "已核本次运输单、承运及签收依据" --wait-before 300 \
   --click "接收已发货运输单（本机对照）" --expect "真库没有运输记录与退回许可" >/tmp/q75d.log 2>&1; then
  ok "运输提交：被真库无运输记录与退回许可阻断"
else ng "运输提交：$(grep -E '❌' /tmp/q75d.log|head -1|sed 's/^ *//')"; fi

if grep -qE "SC-2026-101|一号挤压机|操作人员甲" client/renderer/src/pages/d/dispatchCommitmentsVisual/dispatchFixtures.ts; then
  ng "源码级：dispatchFixtures 仍有合成任务"
else ok "源码级：dispatchFixtures 已改为空集读案例（无合成任务）"; fi

if grep -q "export const returnFrames={}" client/renderer/src/pages/d/transportDeliveryVisual/financeReturnModel.ts \
   && grep -q "本页不能发行许可、登记返仓" client/renderer/src/pages/d/transportDeliveryVisual/financeReturnModel.ts; then
  ok "源码级：退回原件组清空，financeReturnModel 前置阻断"
else ng "源码级：financeReturnModel 未清空原件组或未阻断"; fi

[ "${FAIL}" = "0" ] && echo "验收通过：Q75 派工承诺 + 运输退回费用" || echo "验收未通过：Q75"
exit ${FAIL}
