#!/usr/bin/env bash
# gate.py 演练：21 个用例，重点验证"该拒绝的确实拒绝"
# 用法：bash _drill/run_drill.sh
set -u

SRC="$(cd "$(dirname "$0")/.." && pwd)"
BASE=/tmp/gate-drill
GOV="$BASE/gov"
REPO="$BASE/repo"

rm -rf "$BASE"
mkdir -p "$GOV/notes" "$REPO"
cp "$SRC/gate.py" "$GOV/gate.py"

cat > "$GOV/board.json" <<'JSON'
{
  "meta": {
    "project": "drill",
    "version": 1,
    "repo_root": "/tmp/gate-drill/repo",
    "wip_limit": 1,
    "stall_days": 2,
    "max_active_lines": 300,
    "active_docs": [],
    "exempt_docs": ["BOARD.md"]
  },
  "tasks": [
    {"id":"T1","batch":"drill","title":"任务一","deps":[],"status":"pending","started_at":null,"closed_at":null,
     "verify":[{"cmd":"exit 1","expect":"exit0"}],"evidence":[],"plan":"","next_action":"做第一步","blocked_on":"none","note":"","last_check":null},
    {"id":"T2","batch":"drill","title":"任务二","deps":["T1"],"status":"pending","started_at":null,"closed_at":null,
     "verify":[{"cmd":"echo ok","expect":"exit0"}],"evidence":[],"plan":"","next_action":"做第二步","blocked_on":"none","note":"","last_check":null},
    {"id":"T3","batch":"drill","title":"任务三","deps":[],"status":"pending","started_at":null,"closed_at":null,
     "verify":[{"cmd":"echo ok","expect":"exit0"}],"evidence":[],"plan":"","next_action":"做第三步","blocked_on":"none","note":"","last_check":null}
  ]
}
JSON

: > "$GOV/ledger.jsonl"
echo "real evidence" > "$REPO/ok.txt"
echo "# note for T1" > "$GOV/notes/T1.md"
: > "$BASE/empty.txt"
echo "# orphan doc without task mark" > "$GOV/orphan.md"

G="python3 $GOV/gate.py"
PASS=0; FAIL=0

run() {
  local name="$1" exp="$2"; shift 2
  local out rc
  out=$("$@" 2>&1); rc=$?
  if [ "$rc" -eq "$exp" ]; then
    printf 'PASS | %-42s | exit=%s\n' "$name" "$rc"; PASS=$((PASS+1))
  else
    printf 'FAIL | %-42s | 期望 %s 实际 %s\n' "$name" "$exp" "$rc"
    echo "$out" | sed 's/^/       /' | tail -4; FAIL=$((FAIL+1))
  fi
}

set_verify() {  # $1=id  $2=cmd
  python3 - "$GOV/board.json" "$1" "$2" <<'PY'
import json,sys
p,tid,cmd=sys.argv[1],sys.argv[2],sys.argv[3]
b=json.load(open(p,encoding='utf-8'))
for t in b['tasks']:
    if t['id']==tid:
        t['verify']=[{"cmd":cmd,"expect":"exit0"}] if cmd else []
json.dump(b,open(p,'w',encoding='utf-8'),ensure_ascii=False,indent=2)
PY
}

set_started() {  # $1=id  $2=ISO 或 "" 清空
  python3 - "$GOV/board.json" "$1" "$2" <<'PY'
import json,sys
p,tid,ts=sys.argv[1],sys.argv[2],sys.argv[3]
b=json.load(open(p,encoding='utf-8'))
for t in b['tasks']:
    if t['id']==tid:
        t['started_at']=ts or None
json.dump(b,open(p,'w',encoding='utf-8'),ensure_ascii=False,indent=2)
PY
}

# 停滞是按"最后活动"算的（ledger 优先），所以要连 ledger 一起改旧，才模拟得出停滞
age_ledger() {  # $1=id  $2=days
  python3 - "$GOV/ledger.jsonl" "$1" "$2" <<'PY'
import json,sys
from datetime import datetime,timedelta
p,tid,days=sys.argv[1],sys.argv[2],float(sys.argv[3])
old=(datetime.now()-timedelta(days=days)).replace(microsecond=0).isoformat()
out=[]
for line in open(p,encoding='utf-8'):
    line=line.strip()
    if not line: continue
    e=json.loads(line)
    if e.get('id')==tid: e['ts']=old
    out.append(json.dumps(e,ensure_ascii=False))
open(p,'w',encoding='utf-8').write("\n".join(out)+"\n")
PY
}

set_runtime() {  # $1=id $2=route
  python3 - "$GOV/board.json" "$1" "$2" <<'PY'
import json,sys
p,tid,route=sys.argv[1],sys.argv[2],sys.argv[3]
b=json.load(open(p,encoding='utf-8'))
for t in b['tasks']:
    if t['id']==tid:
        t['runtime_check']={'routes':[route],'min':1}
json.dump(b,open(p,'w',encoding='utf-8'),ensure_ascii=False,indent=2)
PY
}

echo "===== 演练开始（沙盘 ${BASE}）====="

run "D01 resume 空账本可开工"                  0 $G resume
run "D02 start T1 正常启动"                    0 $G start T1
run "D03 start T3 被 WIP=1 拒绝"               1 $G start T3
run "D04 close T1 未 check 被拒"               1 $G close T1 --evidence notes/T1.md
run "D05 check T1 verify 失败被拒"             1 $G check T1

set_verify T1 "echo ok"
run "D06 check T1 改对后通过"                  0 $G check T1
run "D07 close T1 无 --evidence 被拒"          1 $G close T1
run "D08 close T1 证据为空文件被拒"            1 $G close T1 --evidence "$BASE/empty.txt"
run "D09 close T1 证据真实通过"                0 $G close T1 --evidence notes/T1.md

run "D10 start T2 依赖已满足可启动"            0 $G start T2
run "D11 pause T2 无 --next 被拒"              1 $G pause T2
run "D12 pause T2 --next 空话被拒"             1 $G pause T2 --next "继续"
run "D13 pause T2 写了可执行下一步"            0 $G pause T2 --next "出对齐表第2段"
run "D14 start T2 从 paused 恢复"              0 $G start T2

PAST=$(python3 -c "from datetime import datetime,timedelta;print((datetime.now()-timedelta(days=5)).replace(microsecond=0).isoformat())")
set_started T2 "$PAST"
age_ledger T2 5
run "D15 resume 停滞 5 天返回非 0"             1 $G resume
run "D16 pause 停滞任务留交接"                 0 $G pause T2 --next "接着做第三步并复核"
run "D17 start T3 WIP 释放后可启动"            0 $G start T3

set_verify T3 ""
run "D18 check T3 无验收命令被拒"              1 $G check T3
set_verify T3 "echo ok"

run "D19 status 正常输出"                      0 $G status
run "D20 render 生成看板与月日志"              0 $G render

test -s "$GOV/BOARD.md" && { printf 'PASS | %-42s | %s\n' "D20a BOARD.md 已生成" "$(wc -l < "$GOV/BOARD.md") 行"; PASS=$((PASS+1)); } || { echo "FAIL | D20a BOARD.md 未生成"; FAIL=$((FAIL+1)); }
ls "$GOV"/04-执行记录/日志-*.md >/dev/null 2>&1 && { printf 'PASS | %-42s | %s\n' "D20b 月日志已生成" "$(ls "$GOV"/04-执行记录/日志-*.md | wc -l) 份"; PASS=$((PASS+1)); } || { echo "FAIL | D20b 月日志未生成"; FAIL=$((FAIL+1)); }

run "D21 archive --dry-run 列出候选"           0 $G archive --days 0 --dry-run

# ── 运行时闸门（TTL 已按用户要求移除：机制只管不遗漏）──
run "D22 准备：check T3 通过"                  0 $G check T3
set_runtime T3 "/page/foo"
run "D23 无验收 CSV 时被拒"                    1 $G close T3 --evidence notes/T1.md

mkdir -p "$BASE/数据契约卡"
printf '页面,设计件,声明端点,业务请求数,请求明细,失败请求,异常,文本长度,表格行数,404页,有空态提示,禁词\n"/page/foo","","",3,"","","","100","1","","",""\n' > "$BASE/数据契约卡/验收-有请求页-20261209.csv"
set_runtime T3 "/page/notincsv"
run "D24 页不在 CSV 被拒（提示重抓）"          1 $G close T3 --evidence notes/T1.md
set_runtime T3 "/page/foo"
run "D25 请求数达标可 close"                   0 $G close T3 --evidence notes/T1.md

# 最新 CSV 优先（按 mtime，不是文件名）
run "D26 start T2 准备 mtime 测试"             0 $G start T2
set_runtime T2 "/page/foo"
run "D27 check T2"                             0 $G check T2
sleep 1
printf '页面,设计件,声明端点,业务请求数,请求明细,失败请求,异常,文本长度,表格行数,404页,有空态提示,禁词\n"/page/foo","","",0,"","","","100","1","","",""\n' > "$BASE/数据契约卡/验收-有请求页-20261210.csv"
run "D28 最新 CSV 优先（新文件=0 应拒）"       1 $G close T2 --evidence notes/T1.md
run "D29 pause T2 收尾"                        0 $G pause T2 --next "mtime 测试完成，恢复暂停"

echo "----- 附加事实核对 -----"
python3 - "$GOV/board.json" "$GOV/ledger.jsonl" <<'PY'
import json,sys
b=json.load(open(sys.argv[1],encoding='utf-8'))
st={t['id']:t['status'] for t in b['tasks']}
print("board 终态：", st)
led=[json.loads(l) for l in open(sys.argv[2],encoding='utf-8') if l.strip()]
print("ledger 事件数：", len(led), "｜事件类型：", sorted({e['event'] for e in led}))
ok = st.get('T1')=='done' and st.get('T3')=='done' and st.get('T2')=='paused'
print("关键断言：T1 done、T3 done（运行时达标后）、T2 paused =", ok)
PY

echo "===== 结果：PASS=$PASS  FAIL=$FAIL ====="
[ "$FAIL" -eq 0 ] || exit 1
