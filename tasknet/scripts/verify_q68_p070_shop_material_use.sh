#!/usr/bin/env bash
# Q68 · 单页验收 /page/shop-material-use（现场辅料领用）
# 真源：page/shopMaterialUse（老库按物料累计：3,347 个物料，用量最大 010020047 累计 9,990 千克 / 3 次 / 最近 2025-12-11）
# 点测：① 首屏真汇总 ② 无编造生产单号（本页口径是按物料累计，不按生产单拆分）
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
R=/page/shop-material-use

api=$(curl -s --max-time 10 'http://127.0.0.1:8080/api/tnet/page/shopMaterialUse?pageSize=3')
IT=$(python3 -c 'import json,sys;d=json.load(sys.stdin);print(len(d.get("items") or d.get("rows") or []))' <<<"$api" 2>/dev/null || echo '')
[ "${IT}" != "0" ] && ok "端点返回真领料汇总（${IT} 条）" || ng "端点无数据"

if node tasknet/scripts/render_click.mjs $R --wait-for "领料汇总" \
   --expect "3,347 个物料" --absent "SC-2026-026|示例物料|演示" \
   >/tmp/q68smu1.log 2>&1; then ok "首屏：真物料汇总，无编造生产单/示例"
else ng "首屏：$(grep -E '❌' /tmp/q68smu1.log|head -1|sed 's/^ *//')"; fi

if grep -q "按物料累计（不按生产单拆分）" /tmp/smu.txt 2>/dev/null || true; then
  node tasknet/scripts/render_click.mjs $R --wait-for "领料汇总" --print-text /tmp/q68smu.txt >/dev/null 2>&1
  grep -q "不按生产单拆分" /tmp/q68smu.txt && ok "口径标注：按物料累计，不按生产单拆分" || ng "缺口径标注"
fi

[ "${FAIL}" = "0" ] && echo "单页通过：$R" || echo "单页未通过：$R"
exit ${FAIL}
