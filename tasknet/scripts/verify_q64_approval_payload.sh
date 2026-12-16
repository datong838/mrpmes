#!/usr/bin/env bash
# Q64 验收：合成审批/发布 payload 下线
#   ① productSpecification/publicationFixtures.json（579 行「既存已批草稿/报告/依赖/批准」）删除
#   ② salesOrdersVisual/orderApprovals.ts（306 行「DEMO-INDEPENDENT-APPROVAL-*」）删除
#   ③ 规格页发布动作一律阻断，上屏真库底数
#   ④ 规格页可见 DOM 不再出现编造的型号/客户/图号
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }

S=client/renderer/src/pages/d/productSpecification
O=client/renderer/src/pages/d/salesOrdersVisual

# ① 合成批准/发布 payload 必须不存在
[ ! -f "$S/publicationFixtures.json" ] && ok "productSpecification/publicationFixtures.json（579 行既存已批）已删除" || ng "publicationFixtures.json 仍存在"
[ ! -f "$O/orderApprovals.ts" ] && ok "salesOrdersVisual/orderApprovals.ts（306 行独立批准原件）已删除" || ng "orderApprovals.ts 仍存在"

# ② 代码里不得再引用这两个文件
if grep -rn "publicationFixtures" client/renderer/src --include=*.ts --include=*.tsx | grep -v "^.*//" | grep -q .; then
  ng "仍有代码 import publicationFixtures"
else ok "无代码引用 publicationFixtures"; fi
if grep -rn "orderApprovals" client/renderer/src --include=*.ts --include=*.tsx | grep -v "^[^:]*:[0-9]*: *//" | grep -q .; then
  ng "仍有代码 import orderApprovals"
else ok "无代码引用 orderApprovals（仅注释提及）"; fi

# ③ 发布不再能借一份既存批准办成功
grep -q "publicationApproval(){return null;}" "$S/specificationModel.ts" && ok "发布批准函数恒为空（无既存批文可借）" || ng "publicationApproval 仍返回合成批准"
grep -q "本系统还没有独立的审批与发布服务" "$S/specificationModel.ts" && ok "validate() 阻断发布并写明原因" || ng "validate() 未阻断发布"

# ④ 上屏真数（端点对账）
api=$(curl -s --max-time 8 "http://127.0.0.1:8080/api/tnet/page/engineering-change-summary")
python3 - "$api" <<'PY' || FAIL=1
import json,sys
try: d=json.loads(sys.argv[1])
except Exception as e: print('  ❌ 端点不可用:',e); raise SystemExit(1)
s=d.get('summary') or {}
want={'specs':10473,'specRevisions':329493,'routeRevisions':16661,'routeSteps':16493}
bad=[f'{k}={s.get(k)}≠{v}' for k,v in want.items() if s.get(k)!=v]
if s.get('approvalBusiness')!=0: bad.append(f"业务审批 {s.get('approvalBusiness')}≠0")
print('  '+('❌ ' if bad else '✅ ')+f"规格 {s.get('specs')} / 规格版本 {s.get('specRevisions')} / 路线版本 {s.get('routeRevisions')} / 工序 {s.get('routeSteps')} / 业务审批 {s.get('approvalBusiness')}")
if bad: print('     '+'; '.join(bad)); raise SystemExit(1)
PY

# ⑤ 真渲染：规格页六个族 + 草稿会话，DOM 里不许有编造标识
FAKE="DEMO-|客户A|6063|华澄|DWG-"
for extra in "" "|物料身份|编制物料身份草稿" "|客户产品规格身份|编制规格身份草稿" "|工程参数固定定义|编制参数定义草稿" "|计量单位身份|编制计量单位草稿" "|物料专用单位换算|编制物料单位换算草稿"; do
  args=(--click "进入规格编制工作区")
  IFS='|' read -r _ a b <<< "$extra"
  [ -n "${a:-}" ] && args+=(--click "$a")
  [ -n "${b:-}" ] && args+=(--click "$b")
  if node tasknet/scripts/render_click.mjs /page/product-specification "${args[@]}" --absent "$FAKE" >/tmp/q64_spec.log 2>&1; then
    ok "规格工作区(${a:-技术规格正文})无编造标识"
  else ng "规格工作区(${a:-技术规格正文})：$(grep -E '❌' /tmp/q64_spec.log|head -1|sed 's/^ *//')"; fi
done

node tasknet/scripts/render_click.mjs /page/product-specification --click "开始编制产品规格" --absent "$FAKE" >/tmp/q64_sess.log 2>&1 \
  && ok "规格草稿会话不再预填某型号的尺寸/牌号" || ng "草稿会话：$(grep -E '❌' /tmp/q64_sess.log|head -1)"

node tasknet/scripts/render_click.mjs /page/product-specification --click "进入规格编制工作区" --click "计量单位身份" --click "批准发布计量单位" --expect "发布动作在本系统不办理" >/tmp/q64_pub.log 2>&1 \
  && ok "发布动作上屏阻断说明" || ng "发布阻断说明未上屏"

node tasknet/scripts/render_click.mjs /page/sales-orders >/tmp/q64_order.log 2>&1 \
  && ok "/page/sales-orders 渲染通过（审批闸门恒拦）" || ng "订单页渲染失败：$(grep -E '❌' /tmp/q64_order.log|head -1)"

[ "${FAIL}" = "0" ] && echo "Q64 通过：两处合成审批/发布 payload 下线，规格页上屏真库底数。" || echo "Q64 未通过"
exit ${FAIL}
