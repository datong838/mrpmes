#!/usr/bin/env bash
# Q95 自检：/page/people（PeopleQualificationsWorkspace + PersonAttachments）改真库口径（2026-12-11）
# 口径：employee 4,030 / assignment 1,039 / contract 115；证件证书无对应表 → 显性未取得
set -uo pipefail
cd "$(dirname "$0")/../.." || exit 1
ROOT=$(pwd)
W="$ROOT/client/renderer/src/pages/d/peopleVisual/PeopleQualificationsWorkspace.tsx"
A="$ROOT/client/renderer/src/pages/d/peopleVisual/PersonAttachments.tsx"
R="tasknet/scripts/render_click.mjs"
pass=0; fail=0
ok(){ echo "  ✅ $1"; pass=$((pass+1)); }
ng(){ echo "  ❌ $1"; fail=$((fail+1)); }

echo "== A 源码：合成值清零 =="
for pat in "EMP-2026" "林薇" "陈晓" "张明" "ZY-2026" "ZG-2026" "HT-2026" "DOC-ROOT" "CERT-EMP" "RY-2026"; do
  if grep -q "$pat" "$W" "$A" 2>/dev/null; then ng "源码仍含「${pat}」"; else ok "源码无「${pat}」"; fi
done

echo "== B 源码：改真端点 =="
for f in "$W" "$A"; do
  b=$(basename "$f")
  grep -q "people-reality" "$f" && ok "${b}：读真端点" || ng "${b}：未读端点"
  grep -q "useEffect" "$f" && ok "${b}：effect 加载" || ng "${b}：缺 effect"
done
grep -q "reviewData={employee:realEmployees" "$W" && ok "reviewData 来自真员工" || ng "reviewData 未换源"
grep -q "const KINDS" "$A" && ok "附件类型筛选常量仍在" || ng "KINDS 丢失"
grep -q "无附件记录" "$A" && ok "附件空态：无记录不显示齐备" || ng "附件空态缺失"

echo "== C 端点：真库口径 =="
curl -s http://localhost:8080/api/tnet/page/people-reality -H "Accept: application/json" | python3 -c "
import json,sys
d=json.load(sys.stdin); s=d['summary']
assert s['employees']==4030 and s['assignments']==1039 and s['contracts']==115, s
assert len(d['assignments'])==10 and len(d['contracts'])==10
print('  ✅ 端点：员工 4030 / 任职 1039 / 合同 115（各返回 10 条明细）')
" || ng "端点口径不符"

echo "== D 运行时：首屏 + 附件选人 + 四个页签 =="
node "$R" people --wait-before 2500 --wait 1800 \
  --expect "王元铭" --absent "EMP-2026|林薇|陈晓|ZY-2026|ZG-2026|HT-2026|张明|李明|周敏|DOC-ROOT|CERT-EMP|LEGACY-" >/tmp/q95_a.log 2>&1 \
  && ok "首屏：真任职上屏 + 无合成值" || ng "首屏失败：$(grep -E '❌' /tmp/q95_a.log | head -1)"

node "$R" people --wait-before 2500 --wait 1500 --select "人员|贺珍燕" --wait 900 \
  --expect "劳动合同" --absent "EMP-2026|DOC-ROOT|CERT-EMP" >/tmp/q95_b.log 2>&1 \
  && ok "附件选人：真合同上屏" || ng "附件选人失败：$(grep -E '❌' /tmp/q95_b.log | head -1)"

for t in "员工档案" "任职变更" "合同续签" "资格认证"; do
  node "$R" people --wait-before 2200 --click "$t" --wait 800 \
    --absent "EMP-2026|林薇|陈晓|LEGACY-" >/tmp/q95_t.log 2>&1 \
    && ok "页签「${t}」：无合成值" || ng "页签「${t}」失败：$(grep -E '❌' /tmp/q95_t.log | head -1)"
done

echo "== E 全量 smoke 报告 =="
REP="$ROOT/tasknet/治理-零请求页体检-20261210/Q95-全量smoke-人员页真数-20261211.md"
[ -f "$REP" ] && ok "smoke 报告在盘：$(basename "$REP")" || ng "缺 smoke 报告 $(basename "$REP")"

echo
echo "=== Q95 结果：通过 $pass 项，失败 $fail 项 ==="
[ "$fail" -eq 0 ] || exit 1
