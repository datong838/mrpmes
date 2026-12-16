#!/usr/bin/env bash
# Q72 · 单页验收 /page/quality（隔离品用途与处置）
# 真源：page/quality-disposition-reality（处置决定/范围/证据/观察/测量/不合格/放行/检验结果 全 0；
#       真检验单 0 张、inspection 仅 1 条 LEGACY 锚点；material_lot 6,413 批全部待检；
#       完工明细 307,199 行 qaState 0/1/2，老库无字典 → 只给原值计数）
# 点测：① 首屏去掉 GL/JY/NG-2026-203、600 kg、0.86 mm、林工周工 ② 登记不合格来源区去掉 SYN-Q3 / 0.86 / WALL_THIN
#       ③ 「整理并交审阅」被真库无原件阻断 ④ 分层明细显示尚无处置决定
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
R=/page/quality
FAKE='GL-2026-203|JY-2026-203|NG-2026-203|JGB-2026-203|600 kg|300 kg|0\.86|0\.90|样件 S-01|DD-2026-218|KH-2026-008|A-03|A-05|QLT-2026-001|CZ-2026-203|ZJ-2026-008|林工|周工|赵工|SYN-Q3|WALL_THIN|SURFACE_SCRATCH|120\.000001'

api=$(curl -s --max-time 10 'http://127.0.0.1:8080/api/tnet/page/quality-disposition-reality')
AVAIL=$(python3 -c 'import json,sys;print(json.loads(sys.argv[1])["caseAvailable"])' "$api" 2>/dev/null || echo 'ERR')
[ "$AVAIL" = "False" ] && ok "端点真底数：caseAvailable=False（无不合格单与隔离范围）" || ng "端点 caseAvailable=$AVAIL"

if node tasknet/scripts/render_click.mjs $R --wait-for "隔离品用途与处置" --wait-before 1500 \
   --expect "无（处置范围 0 行）" --expect "6,413" --absent "$FAKE" >/tmp/q72a.log 2>&1; then ok "首屏：合成批次号/600 kg/0.86 mm/林工周工 全部清零，真底数上屏"
else ng "首屏：$(grep -E '❌' /tmp/q72a.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-for "隔离品用途与处置" --wait-before 1500 \
   --click "登记不合格来源" --expect "真库没有隔离批次与失败检验原件" --absent "SYN-Q3|SYN-NC|0\.86|WALL_THIN|SURFACE_SCRATCH|120\.000001" >/tmp/q72b.log 2>&1; then ok "登记不合格来源：合成批次/样本值/缺陷代码清零，明写阻断理由"
else ng "登记不合格来源：$(grep -E '❌' /tmp/q72b.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-for "隔离品用途与处置" --wait-before 1500 \
   --click "整理并交审阅" --expect "不能登记处置意见" >/tmp/q72c.log 2>&1; then ok "整理并交审阅：被真库无原件阻断"
else ng "整理并交审阅：$(grep -E '❌' /tmp/q72c.log|head -1|sed 's/^ *//')"; fi

if node tasknet/scripts/render_click.mjs $R --wait-for "隔离品用途与处置" --wait-before 1500 \
   --click "查看分层明细" --expect "尚无处置决定" --absent "600|GL-2026|JY-2026" >/tmp/q72d.log 2>&1; then ok "分层明细：尚无处置决定、无原隔离范围数字"
else ng "分层明细：$(grep -E '❌' /tmp/q72d.log|head -1|sed 's/^ *//')"; fi

[ "${FAIL}" = "0" ] && echo "单页通过：$R" || echo "单页未通过：$R"
exit ${FAIL}
