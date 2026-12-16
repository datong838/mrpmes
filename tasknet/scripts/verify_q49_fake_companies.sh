#!/usr/bin/env bash
# Q49 验收：全站假公司名清理（源码层覆盖深层内容，不只首屏）
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }

# ① 源码层（.ts/.tsx/.json，排除测试）不得再有 9 个假公司名 + 假人名
read -r n detail <<<"$(python3 - <<'PY'
import os,re,collections
NAMES=['华星','明远','瑞景','北辰','晨光','华辰','德信','远航','恒昌']
tot=collections.Counter()
root='client/renderer/src'
for dp,_,fs in os.walk(root):
    if 'node_modules' in dp: continue
    for f in fs:
        if not f.endswith(('.ts','.tsx','.json')) or re.search(r'\.(test|spec)\.', f): continue
        p=os.path.join(dp,f)
        try: s=open(p,encoding='utf-8',errors='ignore').read()
        except OSError: continue
        for n in NAMES: 
            c=s.count(n)
            if c: tot[n]+=c
        for n in ('张三','李四','王五'):
            c=len(re.findall(re.escape(n)+r'(?![\u4e00-\u9fa5])', s))
            if c: tot[n]+=c
print(sum(tot.values()), ' '.join(f'{k}×{v}' for k,v in tot.most_common()) or '—')
PY
)"
[ "${n}" = "0" ] && ok "源码层假公司名/假人名 0 处" || ng "源码层仍有 ${n} 处（${detail}）"

# ② 23 个 B 类路由 DOM 可见假标识 = 0
ROUTES="/page/production-remainder /page/order-lifecycle /page/customer-engineering /page/product-specification \
/page/sales-orders /page/recovery-execution /page/recovery-scheduling /page/subcontracting \
/page/material-conversion /page/engineering-bundle /page/customer-demand /page/inspection \
/page/inspection-standards /page/master-imports /page/shop-floor /page/improvement-verification-draft \
/page/equipment-fault-draft /page/inventory /page/mold-usage /page/purchase-delivery \
/page/settlement-sources /page/invoice-history /page/dispatch-read"
bash tasknet/scripts/scan_visible_dom_fixtures.sh $ROUTES >/tmp/q49-scan.log 2>&1
tot=$(grep -o "合计可见（DOM）假标识：[0-9]*" /tmp/q49-scan.log | grep -o "[0-9]*$")
[ "${tot}" = "0" ] && ok "23 路由 DOM 可见假标识 0" || { ng "DOM 仍有 ${tot} 处"; grep -E "^/page" /tmp/q49-scan.log | awk '$2>0'; }

# ③ 抽检 3 页真渲染
for spec in "/page/order-lifecycle|华辰|明远|瑞景|北辰|德信|远航|华星" \
            "/page/material-conversion|华辰|明远|瑞景|北辰|DEMO-" \
            "/page/engineering-bundle|华辰|明远|DEMO-"; do
  route=${spec%%|*}; ab=${spec##*|}
  if node tasknet/scripts/render_click.mjs "$route" --absent "$ab" >/tmp/q49-$(echo "$route"|tr -c 'a-z' '_').log 2>&1; then
    ok "$route 渲染通过（不含 ${ab}）"
  else
    ng "$route 渲染失败：$(grep -E '❌' /tmp/q49-*.log | head -1)"
  fi
done

[ "${FAIL}" = "0" ] && echo "Q49 通过：假公司名全站清零（源码层 + DOM 层双口径）。" || echo "Q49 未通过"
exit ${FAIL}
