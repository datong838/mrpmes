#!/usr/bin/env bash
# Q66 验收：销售订单页从「预烘焙结果模拟器」改为「真库口径 + 边界规则」
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }

D=client/renderer/src/pages/d/salesOrdersVisual

# ① 目录内不得再有编造标识/假人名/假客户单号
python3 - "$D" <<'PYSCAN' || FAIL=1
import os,re,sys
pat=re.compile(r'DEMO-|陈宁|林岚|周涵|赵程|MY-PO-|XS-2026')
hits=[]
for root,_,fs in os.walk(sys.argv[1]):
    for f in fs:
        if not f.endswith(('.ts','.tsx','.json')): continue
        for i,l in enumerate(open(os.path.join(root,f),encoding='utf-8',errors='ignore'),1):
            code=l.split('//')[0]
            if pat.search(code): hits.append(f'{f}:{i}:{pat.search(code).group(0)}')
print(('  ✅ ' if not hits else '  ❌ ')+f'目录内 DEMO-/假人名/假客户单号清零'+('' if not hits else f'，仍有 {len(hits)} 处：'+', '.join(hits[:3])))
if hits: raise SystemExit(1)
PYSCAN

# ② 预烘焙的 13 个任务与编造订单必须不存在
grep -q "knownOrder" "$D/orderModel.ts" && ng "orderModel 仍保留编造订单 knownOrder()" || ok "编造订单 knownOrder() 已删"
grep -q "initialOrdersState\|ordersReducer" "$D/orderModel.ts" && ng "orderModel 仍保留案例状态机" || ok "案例状态机（13 任务 fixture）已删"

# ③ 边界规则与动作口径保留
python3 - "$D/orderModel.ts" <<'PY' || FAIL=1
import re,sys
s=open(sys.argv[1],encoding='utf-8').read()
b=re.search(r'export const boundaries = \[(.*?)\n\];', s, re.S)
n=len(re.findall(r"^\s*'", b.group(1), re.M)) if b else 0
a=len(re.findall(r"^\s{2}\w+: \[", s, re.M))
print(('  ✅ ' if n>=18 and a==5 else '  ❌ ')+f'边界规则 {n} 条、动作口径 {a} 条')
if n<18 or a!=5: raise SystemExit(1)
PY

# ④ 上屏真数（真库对账：订单 31,734 / 明细 29,701 / 客户 35）
node tasknet/scripts/render_click.mjs /page/sales-orders \
  --absent "DEMO-|陈宁|林岚|周涵|赵程|MY-PO-" \
  --expect "销售订单 31,734 张" >/tmp/q66_main.log 2>&1 \
  && ok "主视图上屏真库订单 31,734 张、无编造标识" || ng "主视图：$(grep -E '❌' /tmp/q66_main.log|head -1|sed 's/^ *//')"

for b in "办理订单与分批" "核对订单资料" "进入订单草稿"; do
  node tasknet/scripts/render_click.mjs /page/sales-orders --click "其他订单办理入口" --click "$b" \
    --absent "DEMO-|陈宁|林岚|周涵|赵程|MY-PO-" >/tmp/q66_sub.log 2>&1 \
    && ok "子入口「${b}」无编造标识" || ng "子入口「${b}」：$(grep -E '❌' /tmp/q66_sub.log|head -1|sed 's/^ *//')"
done

api=$(curl -s --max-time 8 "http://127.0.0.1:8080/api/tnet/page/order-lifecycle-summary")
python3 - "$api" <<'PY' || FAIL=1
import json,sys
s=(json.loads(sys.argv[1]).get('summary') or {})
want={'orders':31734,'lines':29701,'customers':35}
bad=[f'{k}={s.get(k)}≠{v}' for k,v in want.items() if s.get(k)!=v]
st={x.get('status') for x in (s.get('orderStatus') or [])}
ok = not bad and st=={'draft'}
print(('  ✅ ' if ok else '  ❌ ')+f"订单 {s.get('orders')} / 明细 {s.get('lines')} / 客户 {s.get('customers')} / 状态 {st}")
if not ok: print('     '+'; '.join(bad)); raise SystemExit(1)
PY

[ "${FAIL}" = "0" ] && echo "Q66 通过：订单页改为真库口径 + 18 条边界 + 5 动作，预烘焙结果与假人名清零。" || echo "Q66 未通过"
exit ${FAIL}
