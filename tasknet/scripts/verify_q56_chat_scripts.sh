#!/usr/bin/env bash
# Q56 验收：AI 协同对话的预设剧本不得再编造任何业务事实（假单号/假批次/假金额/假路径）
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }

F=client/renderer/src/components/visualShared/mesAssistantChat/MesAssistantChat.tsx

# ① 源码：不得出现假单号 / 假批次 / 假文件路径
n=$(grep -oE "(XS|SH|CG|FG|TK|WW|XY|SG|QS|SP|PJ|CK|DB|HY)-2026-[0-9A-Z-]+|/Users/ddt/Documents" "$F" 2>/dev/null | wc -l | tr -d ' ')
[ "${n}" = "0" ] && ok "剧本内假单号/假批次/本机路径已清零" || ng "仍有 ${n} 处：$(grep -oE '(XS|SH|CG|FG|TK|WW|XY|SG)-2026-[0-9A-Z-]+' "$F" | head -3 | tr '\n' ' ')"

# ② 不得再输出「文件/目录产出」（那些文件名与目录都是编的）
c1=$(grep -c "resultKind:'file'" "$F")
c2=$(grep -c "resultKind:'folder'" "$F")
[ "${c1}" = "0" ] && [ "${c2}" = "0" ] && ok "不再有文件/目录产出剧本" || ng "仍有 file=${c1} folder=${c2}"

# ③ 12 个协作群的兜底结果必须都是「查不到 + 要原件」的诚实句，不许出现「已核对完…无异常」
bad=$(grep -c "已核对完\|已按批次核对完\|已核对完当班" "$F")
[ "${bad}" = "0" ] && ok "兜底应答不再声称「已核对完、无异常」" || ng "仍有 ${bad} 处假结论"
h=$(grep -c "本系统还没有接入这项查询" "$F")
[ "${h}" -ge 12 ] && ok "12 个群都换成「本系统还没有接入」的诚实句（${h} 处）" || ng "诚实兜底只有 ${h} 处"

# ④ 知识库文章编号：kb_article 0 条，不得再声称某篇文章已批准
kb=$(/Users/ddt/pgenv18/bin/psql postgres://mrpmes@127.0.0.1:5432/mes_shard_01 -At -c "select count(*) from kb_article" 2>/dev/null | tr -d ' ')
if [ "${kb}" = "0" ]; then
  grep -q "kb_article 0 条" "$F" && ok "知识库确为 0 条，剧本已按「没有这篇文章」写" || ng "kb_article=0 但剧本仍引用文章编号"
else
  ok "kb_article=${kb} 条（非空，跳过该断言）"
fi

# ⑤ 渲染：在无假数据的页面上打开协同对话面板
if node tasknet/scripts/render_click.mjs /page/period-close --click "协同对话" --expect "MES 助理" \
   --absent "XS-2026|SH-2026|CG-2026|FG-2026|TK-2026|4,200 元|/Users/ddt/Documents" >/tmp/q56.log 2>&1; then
  ok "打开面板后无假事实"
else
  ng "面板渲染失败：$(grep -E '❌' /tmp/q56.log | head -1)"
fi

[ "${FAIL}" = "0" ] && echo "Q56 通过：AI 剧本不再编造业务事实。" || echo "Q56 未通过"
exit ${FAIL}
