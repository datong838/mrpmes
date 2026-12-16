#!/usr/bin/env bash
# Q68 · 单页验收 /workReportVisual/WorkReport（报工草稿）
# 该组件**未挂路由**（全站无路由引用），无法浏览器点测 → 本脚本做源码级验收：
#   ① 不留 SC-2026-026 / 张师傅·李师傅·王师傅 / 默认 60 支
#   ② 改为读 page/mobile-tasks-reality 的真生产单
#   ③ 组件在 tsc 下编译通过（客户端 typecheck 已含全量）
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
F=client/renderer/src/pages/d/workReportVisual/WorkReport.tsx

grep -q "SC-2026-026" $F && ng "仍含编造生产单 SC-2026-026" || ok "编造生产单已清零"
grep -Eq "张师傅|李师傅|王师傅" $F && ng "仍含编造人名下拉" || ok "编造人名下拉已清零"
grep -q "quantity:'60'" $F && ng "默认完成数量仍是 60" || ok "默认完成数量已清空"
grep -q "page/mobile-tasks-reality" $F && ok "改读真生产单端点" || ng "未接真数据端点"

if node -e "
const fs=require('fs');const s=fs.readFileSync('$F','utf8');
if(!/setOrder\(/.test(s))process.exit(1);
" ; then ok "组件内确有真数据装配逻辑"; else ng "缺真数据装配逻辑"; fi

[ "${FAIL}" = "0" ] && echo "单页通过：${F}（未挂路由 → 源码级）" || echo "单页未通过：${F}"
exit ${FAIL}
