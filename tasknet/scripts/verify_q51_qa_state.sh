#!/usr/bin/env bash
# Q51 验收：检验数据的真实载体 = 完工明细 qaState（不是空的 jcyzl 台账）
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
j()  { python3 -c "import json,sys;d=json.load(sys.stdin);$1"; }
U="http://127.0.0.1:8080/api/tnet/page/quality-case-summary"

# ① 端点：qaState 三项与库直查一致
fr=$(curl -s "$U" | j "print(d['summary']['legacyFinishRows'])")
q1=$(curl -s "$U" | j "print(d['summary']['legacyQaPass1'])")
q2=$(curl -s "$U" | j "print(d['summary']['legacyQaState2'])")
q0=$(curl -s "$U" | j "print(d['summary']['legacyQaZero'])")
[ "${fr}" = "307199" ] && ok "完工明细 ${fr} 行" || ng "完工明细=${fr}（应 307199）"
[ "${q1}" = "3509" ] && ok "qaState=1 有 ${q1} 行" || ng "qaState=1=${q1}（应 3509）"
[ "${q2}" = "26070" ] && ok "qaState=2 有 ${q2} 行" || ng "qaState=2=${q2}（应 26070）"
[ "${q0}" = "277620" ] && ok "qaState=0 有 ${q0} 行" || ng "qaState=0=${q0}（应 277620）"

DB="postgres://mrpmes@127.0.0.1:5432/mes_shard_01"
T="11111111-1111-4111-8111-111111111111"
sq=$(/Users/ddt/pgenv18/bin/psql "$DB" -At -c "select count(*) from records_data where tenant_id='$T' and kind='legacy.full.produceFinishDetails' and doc->>'qaState'='2'" 2>/dev/null)
[ "${sq}" = "${q2}" ] && ok "库直查 qaState=2 计数 ${sq} 一致" || ng "库直查=${sq}，端点=${q2}"

# ② 三项相加必须等于完工明细总行数（说明没有第四种状态被漏掉）
sum=$((q0 + q1 + q2))
[ "${sum}" = "${fr}" ] && ok "0+1+2 = ${sum} 与完工明细行数一致（无遗漏状态）" || ng "合计=${sum} ≠ ${fr}"

# ③ note 必须写明「检验结论记在 qaState 上」
note=$(curl -s "$U" | j "print(d['note'])")
case "$note" in *"qaState"*) ok "note 写明 qaState 载体";; *) ng "note 未说明 qaState";; esac
case "$note" in *"未迁移"*) ng "note 仍残留「未迁移」";; *) ok "note 已无「未迁移」";; esac

# ④ 页面真渲染
if node tasknet/scripts/render_click.mjs /page/quality-case --wait-for "完工明细" \
     --expect "qaState=1 有 3,509 行" --absent "未迁移|没迁移" >/tmp/q51.log 2>&1; then
  ok "质量案件页命中 qaState 口径且无旧说法"
else
  ng "渲染失败：$(grep -E '❌' /tmp/q51.log | head -1)"
fi

[ "${FAIL}" = "0" ] && echo "Q51 通过：检验数据载体已查实（完工明细 qaState），口径上屏。" || echo "Q51 未通过"
exit ${FAIL}
