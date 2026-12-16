#!/usr/bin/env bash
# Q54 验收：期初四类静态样例删除（假批次/假库存行/假人名/假单号 → 空态）
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }

# ① 源码：期初目录不得再有假批次号、假人名、假单号
n=$(grep -oE "OP-(STK|SHP|AR|AP)-2026-[0-9]{2}|(XS|SC)-2026-[0-9]{3}|周敏|罗敏|陈静|何静|王芳|陈立|马涛" \
    client/renderer/src/pages/d/openingBalanceVisual/*.ts \
    client/renderer/src/pages/d/openingBalanceVisual/*.tsx 2>/dev/null | wc -l | tr -d ' ')
[ "${n}" = "0" ] && ok "期初目录假数据清零" || ng "仍有 ${n} 处假数据"

# ② 四类样例行必须是空数组
for name in stockRows shipmentRows arRows apRows; do
  grep -qE "const ${name} = \[\];" client/renderer/src/pages/d/openingBalanceVisual/openingConfigs.ts \
    && ok "${name} 为空数组" || ng "${name} 仍含样例行"
done

# ③ 四页渲染：不含假数据
for r in /page/opening-stocktake /page/opening-shipment /page/opening-receivable /page/opening-payable; do
  if node tasknet/scripts/render_click.mjs "$r" --absent "2026-0|演练|周敏|罗敏|陈静|何静|王芳|陈立|马涛|XS-2026" >/tmp/q54-$(echo "$r"|tr -c 'a-z' '_').log 2>&1; then
    ok "${r} 无假数据"
  else
    ng "${r} 仍有假数据：$(grep -E '❌' /tmp/q54-*.log | head -1)"
  fi
done

# ④ 三个有详情区的页面必须命中空态（库存页配置无 detail，不查）
for r in /page/opening-shipment /page/opening-receivable /page/opening-payable; do
  if node tasknet/scripts/render_click.mjs "$r" --expect "当前没有期初" >/tmp/q54e-$(echo "$r"|tr -c 'a-z' '_').log 2>&1; then
    ok "${r} 空态命中"
  else
    ng "${r} 未命中空态"
  fi
done

[ "${FAIL}" = "0" ] && echo "Q54 通过：期初四类走空态，无静态样例。" || echo "Q54 未通过"
exit ${FAIL}
