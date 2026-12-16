#!/usr/bin/env bash
# Q50 验收：更正「老库检验台账未迁移」的错误结论（源表本身 0 行，不是迁移丢失）
set -u
cd "$(dirname "$0")/../.." || exit 1
FAIL=0
ok() { echo "  ✅ $1"; }
ng() { echo "  ❌ $1"; FAIL=1; }
j()  { python3 -c "import json,sys;d=json.load(sys.stdin);$1"; }
U="http://127.0.0.1:8080/api/tnet/page/quality-case-summary"
JSONL=cloud/db/import/full-legacy/_jsonl

# ① 源数据事实：三张检验表在 JSONL 源里就是 empty
for t in jcyzl qaItem qaItemRecorder; do
  out=$(python3 -c "import json;d=json.loads(open('$JSONL/$t.jsonl').readline());doc=d.get('doc',{});print(doc.get('row_count'),doc.get('empty'))")
  rc=${out%% *}; emp=${out##* }
  [ "${rc}" = "0" ] && [ "${emp}" = "True" ] && ok "源表 ${t}：row_count=0 / empty=true（老系统没录过）" || ng "源表 ${t}：row_count=${rc} empty=${emp}"
done

# ② 端点 note 必须改口：不再说「未迁移」，要说「源表本身 0 行」
note=$(curl -s "$U" | j "print(d['note'])")
case "$note" in
  *"源表本身就是 0 行"*) ok "note 已改口为「源表本身 0 行」";;
  *) ng "note 未改口：$note";;
esac
case "$note" in
  *"没有迁移过来"*|*"未迁移"*) ng "note 仍残留「未迁移」说法";;
  *) ok "note 不再声称「未迁移」";;
esac

# ③ 前端文案同样改口
bad=$(grep -rn "探针\|未迁移\|没迁移" client/renderer/src/pages/d/qualityCaseVisual client/renderer/src/pages/d/qualityFull --include=*.ts 2>/dev/null | wc -l | tr -d ' ')
[ "${bad}" = "0" ] && ok "前端文案无「探针/未迁移」" || ng "前端仍有 ${bad} 处旧说法"

# ④ 页面真渲染：不再出现「未迁移」
for r in /page/quality /page/quality-case; do
  if node tasknet/scripts/render_click.mjs "$r" --absent "未迁移|没迁移|没有迁移" >/tmp/q50-$(echo "$r"|tr -c 'a-z' '_').log 2>&1; then
    ok "${r} 渲染不含「未迁移」"
  else
    ng "${r} 仍含旧说法：$(grep -E '❌' /tmp/q50-*.log | head -1)"
  fi
done

[ "${FAIL}" = "0" ] && echo "Q50 通过：检验台账结论已更正为「源表本身 0 行」，全链路文案一致。" || echo "Q50 未通过"
exit ${FAIL}
