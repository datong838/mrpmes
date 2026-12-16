#!/usr/bin/env bash
# Q68 · 单页验收 /page/inspection-samples（检验样品测量）
# 真源：page/inspection-samples-reality（抽样/测量全 0；收货 4,610 / 批次 6,413 / 特性 1）
# 点测：① 首屏空态带真底数 + 编造检验单/批次/物料/人名/尺寸清零 ② 筛选已测量仍为空
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
R=/page/inspection-samples

api=$(curl -s --max-time 10 'http://127.0.0.1:8080/api/tnet/page/inspection-samples-reality')
CO=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1])["summary"]["collections"])' "$api" 2>/dev/null || echo '')
OB=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1])["summary"]["observations"])' "$api" 2>/dev/null || echo '')
GR=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1])["summary"]["receipts"])' "$api" 2>/dev/null || echo '')
[ "${CO}" = "0" ] && ok "抽样记录 0 条" || ng "collections=${CO}"
[ "${OB}" = "0" ] && ok "测量原值 0 条" || ng "observations=${OB}"
[ "${GR}" = "4610" ] && ok "收货单 4,610 张（可核对真资料）" || ng "receipts=${GR}"

if node tasknet/scripts/render_click.mjs $R --wait-for "还没有任何检验样品" \
   --expect "收货单 4,610 张" --absent "JY-2026-036|SH-2026-036|6063 铝棒|华源材料|YP-0|600.2|40.02|李岚|陈工" \
   >/tmp/q68is1.log 2>&1; then ok "首屏：空态带真底数，编造检验单/尺寸/人名清零"
else ng "首屏：$(grep -E '❌' /tmp/q68is1.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-for "还没有任何检验样品" --wait-before 700 \
   --click "已测量（0）" --expect "还没有任何检验样品" >/tmp/q68is2.log 2>&1; then ok "筛选「已测量」：0 件仍为空态"
else ng "筛选：$(grep -E '❌' /tmp/q68is2.log|head -1|sed 's/^ *//')"; fi

[ "${FAIL}" = "0" ] && echo "单页通过：$R" || echo "单页未通过：$R"
exit ${FAIL}
