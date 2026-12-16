#!/usr/bin/env bash
# scan_pages_render.sh —— 全站真实渲染扫描（找「编译过、打开就崩」的页）
#
# 为什么要有它：2026-12-10 发现 /page/customer-demand 在 tsc(ts-nocheck) 与 vite 编译都过的情况下
# 整页崩（rows is not defined）。这种页只能靠真的打开一次才发现。
#
# 输出：/tmp/mes-render/scan-<时间>.tsv   每行 route \t 判定 \t 正文字数 \t 报错原文
# 判定：OK / CRASH（出现「本页暂时打不开」）/ JSERR（DOM 里带 is not defined 等）/ BLANK（正文<200字）
#
# 用法：
#   bash tasknet/scripts/scan_pages_render.sh                 # 扫 routes 默认列表
#   bash tasknet/scripts/scan_pages_render.sh --limit 40      # 只扫前 40
#   bash tasknet/scripts/scan_pages_render.sh --offset 40 --limit 40
set -u
BASE=${BASE:-http://localhost:5173}
CHROME=${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}
OUTDIR=${OUTDIR:-/tmp/mes-render}
ROUTES_FILE=${ROUTES_FILE:-$OUTDIR/routes.txt}
LIMIT=0; OFFSET=0
while [ $# -gt 0 ]; do
  case "$1" in
    --limit) LIMIT=$2; shift 2;;
    --offset) OFFSET=$2; shift 2;;
    *) shift;;
  esac
done
mkdir -p "$OUTDIR"
[ -s "$ROUTES_FILE" ] || { echo "缺路由清单 $ROUTES_FILE"; exit 2; }
TS=$(date +%H%M%S)
TSV="$OUTDIR/scan-$TS.tsv"
: >"$TSV"
PROFILE="/tmp/mes-scan-$$"

mapfile -t ALL <"$ROUTES_FILE" 2>/dev/null || ALL=($(cat "$ROUTES_FILE"))
n=${#ALL[@]}
[ "$LIMIT" -gt 0 ] && n=$LIMIT
echo "扫描 $OFFSET .. $((OFFSET+n-1))（共 ${#ALL[@]} 条）→ $TSV"

one() {
  local route="$1"
  local dom="$OUTDIR/.tmp.html"
  "$CHROME" --headless=new --no-sandbox --disable-gpu --disable-dev-shm-usage --hide-scrollbars \
    --virtual-time-budget=5000 --user-data-dir="$PROFILE" --no-first-run \
    --dump-dom "$BASE/#$route" >"$dom" 2>/dev/null &
  local pid=$! i=0
  while [ $i -lt 25 ]; do sleep 1; kill -0 "$pid" 2>/dev/null || break; i=$((i+1)); done
  kill -9 "$pid" 2>/dev/null
  python3 - "$dom" "$route" <<'PY'
import re,sys
try:
    h=open(sys.argv[1],encoding='utf-8',errors='ignore').read()
except OSError:
    print(f"{sys.argv[2]}\tNOFILE\t0\t"); raise SystemExit
t=re.sub(r'<script[\s\S]*?</script>','',h,flags=re.I)
t=re.sub(r'<style[\s\S]*?</style>','',t,flags=re.I)
text=re.sub(r'<[^>]+>',' ',t)
n=len(''.join(text.split()))
verdict='OK'; msg=''
if '本页暂时打不开' in h:
    verdict='CRASH'
    m=re.search(r'([A-Za-z_$][A-Za-z0-9_$.]* is not defined|Cannot read propert[a-z]*[^<]{0,60})', h)
    msg=(m.group(1) if m else '未知')[:90]
elif re.search(r'is not defined|Cannot read propert', h):
    verdict='JSERR'
    m=re.search(r'([A-Za-z_$][A-Za-z0-9_$.]* is not defined|Cannot read propert[a-z]*[^<]{0,60})', h)
    msg=(m.group(1) if m else '')[:90]
elif n < 200:
    verdict='BLANK'
print(f"{sys.argv[2]}\t{verdict}\t{n}\t{msg}")
PY
}

i=0
while [ $i -lt $n ]; do
  idx=$((OFFSET+i))
  [ $idx -ge ${#ALL[@]} ] && break
  one "${ALL[$idx]}" | tee -a "$TSV"
  i=$((i+1))
done

rm -rf "$PROFILE"; rm -f "$OUTDIR/.tmp.html"
echo
echo "=== 汇总 ==="
awk -F'\t' '{c[$2]++} END {for (k in c) printf "  %-7s %d\n", k, c[k]}' "$TSV" | sort
echo "=== 需要处理的页 ==="
awk -F'\t' '$2!="OK"{printf "  %-8s %-34s %s\n", $2, $1, $4}' "$TSV"
echo "报告：$TSV"
