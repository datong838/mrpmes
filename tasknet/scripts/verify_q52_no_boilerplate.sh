#!/usr/bin/env bash
# Q52 验收：页面不得再用「演练」话术给假数据开脱；AI 台词不得含假单号
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }

# ① 我加的「办理流程演练」声明必须清零
n=$(grep -ro "办理流程演练" client/renderer/src --include=*.tsx --include=*.ts 2>/dev/null | wc -l | tr -d ' ')
[ "${n}" = "0" ] && ok "「办理流程演练」声明已清零" || ng "仍有 ${n} 处演练声明"

# ② 三个 AI 台词文件不得再有假单号
for f in components/chainNav/roleReviewScripts.ts components/chainNav/workspaceReviewScripts.ts components/visualShared/journeyStuck.ts; do
  c=$(grep -oE "(SC|XS|QS|WW|XY|CG|JS|PAY|HX)-2026-[0-9]{3}" "client/renderer/src/$f" 2>/dev/null | wc -l | tr -d ' ')
  [ "${c}" = "0" ] && ok "$(basename $f) 假单号清零" || ng "$(basename $f) 仍有 ${c} 处假单号"
done

# ③ 中文句子里假单号被杀掉后不能出现「本单2026」这类断句
bad=$(grep -ro "本单-2026-\|本单2026-" client/renderer/src 2>/dev/null | wc -l | tr -d ' ')
[ "${bad}" = "0" ] && ok "无断句残留" || ng "断句残留 ${bad} 处"

# ④ 页面渲染：抽检 3 页不得出现「演练」
for r in /page/period-close /page/account-access /page/quality-case; do
  if node tasknet/scripts/render_click.mjs "$r" --absent "演练" >/tmp/q52-$(echo "$r"|tr -c 'a-z' '_').log 2>&1; then
    ok "${r} 渲染不含「演练」"
  else
    ng "${r} 仍含「演练」：$(grep -E '❌' /tmp/q52-*.log | head -1)"
  fi
done

[ "${FAIL}" = "0" ] && echo "Q52 通过：演练话术清零，AI 台词无假单号。" || echo "Q52 未通过"
exit ${FAIL}
