#!/usr/bin/env bash
# render_check.sh —— 真实渲染验收（替换「vite 编译 200」这种假验收）
#
# 为什么要它：2026-12-10 实测发现，客户需求页在 `@ts-nocheck` + vite 编译 200 的情况下
# 整页崩（「本页暂时打不开 / rows is not defined」）——编译过 ≠ 页面能开。
#
# 做法（不需要 websocket、不需要 Playwright）：
#   ① --dump-dom 抓到**渲染后的 DOM**，grep 错误标记（崩溃面板 / JS 报错原文）
#   ② --screenshot 出一张 PNG 作为人工可看的证据
#   ③ 可选 --expect <regex>：断言 DOM 里必须出现某段真实数据（例如 "19959"、"844"）
#
# 用法：
#   bash tasknet/scripts/render_check.sh /page/customer-demand
#   bash tasknet/scripts/render_check.sh /page/engineering-task-route --expect '1[0-9],?95[0-9]|19959'
#   bash tasknet/scripts/render_check.sh /page/account-balance --expect '63,?731,?775'
#
# 退出码：0 = 渲染正常（且 expect 命中）；1 = 崩了 / 没渲染出内容 / expect 没命中
set -u
BASE=${BASE:-http://localhost:5173}
CHROME=${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}
OUTDIR=${OUTDIR:-/tmp/mes-render}
ROUTE=${1:-}
shift || true
EXPECT=""
while [ $# -gt 0 ]; do
  case "$1" in
    --expect) EXPECT="${2:-}"; shift 2;;
    *) shift;;
  esac
done
[ -z "$ROUTE" ] && { echo "用法: render_check.sh <route> [--expect <regex>]"; exit 2; }
[ -x "$CHROME" ] || { echo "找不到 Chrome: $CHROME"; exit 2; }

mkdir -p "$OUTDIR"
SLUG=$(printf '%s' "$ROUTE" | tr '/#' '__' | tr -d ' ')
DOM="$OUTDIR/$SLUG.html"
PNG="$OUTDIR/$SLUG.png"
PROFILE="/tmp/mes-shot-$$"
rm -f "$DOM" "$PNG"

run() { # run <extra args...> —— 后台起、最多等 45s、到点杀掉，避免挂死
  "$CHROME" --headless=new --no-sandbox --disable-gpu --disable-dev-shm-usage \
    --hide-scrollbars --window-size=1440,1400 --virtual-time-budget=12000 \
    --remote-debugging-address=127.0.0.1 --user-data-dir="$PROFILE" --no-first-run \
    "$@" >/dev/null 2>"$OUTDIR/$SLUG.err" &
  local pid=$! i=0
  while [ $i -lt 45 ]; do sleep 1; kill -0 "$pid" 2>/dev/null || return 0; i=$((i+1)); done
  kill -9 "$pid" 2>/dev/null
  return 0
}

echo "=== 渲染验收 $ROUTE"
run --dump-dom "$BASE/#$ROUTE" >/dev/null
run --screenshot="$PNG" "$BASE/#$ROUTE"

fail=0
if [ ! -f "$DOM" ] && [ ! -s "$DOM" ]; then
  # --dump-dom 走的是 stdout，上面已重定向到 /dev/null；这里单独再抓一次
  "$CHROME" --headless=new --no-sandbox --disable-gpu --hide-scrollbars \
    --virtual-time-budget=12000 --user-data-dir="$PROFILE" --no-first-run \
    --dump-dom "$BASE/#$ROUTE" >"$DOM" 2>>"$OUTDIR/$SLUG.err" &
  pid=$!; i=0; while [ $i -lt 45 ]; do sleep 1; kill -0 $pid 2>/dev/null || break; i=$((i+1)); done
  kill -9 $pid 2>/dev/null
fi

# ① 崩溃标记
if grep -q "本页暂时打不开" "$DOM" 2>/dev/null; then
  echo "  ❌ 页面崩了：出现「本页暂时打不开」崩溃面板"
  grep -o "rows is not defined\|[A-Za-z_$][A-Za-z0-9_$.]* is not defined\|Cannot read [^<]*" "$DOM" | head -3 | sed 's/^/     原始报错: /'
  fail=1
fi
if grep -qiE "is not defined|Cannot read propert|Minified React error" "$DOM" 2>/dev/null; then
  echo "  ❌ DOM 里带 JS 运行时报错"
  grep -oiE "[A-Za-z_$][A-Za-z0-9_$.]* is not defined|Cannot read propert[a-z]*[^<]{0,40}" "$DOM" | head -3 | sed 's/^/     /'
  fail=1
fi

# ② 有没有真渲染出内容（空壳页面 = 白屏）
TEXTLEN=$(python3 - "$DOM" <<'PY'
import re,sys
try:
    h=open(sys.argv[1],encoding='utf-8',errors='ignore').read()
except OSError:
    print(0); raise SystemExit
h=re.sub(r'<script[\s\S]*?</script>','',h,flags=re.I)
h=re.sub(r'<style[\s\S]*?</style>','',h,flags=re.I)
t=re.sub(r'<[^>]+>',' ',h)
print(len(''.join(t.split())))
PY
)
if [ "${TEXTLEN:-0}" -lt 200 ]; then
  echo "  ❌ 渲染后正文仅 ${TEXTLEN} 字，近似白屏"
  fail=1
else
  echo "  ✅ 渲染正文 ${TEXTLEN} 字"
fi

# ③ 截图
if [ -f "$PNG" ]; then
  SIZE=$(wc -c <"$PNG" | tr -d ' ')
  if [ "$SIZE" -lt 20000 ]; then echo "  ⚠️  截图只有 ${SIZE} B，可能是空白页：$PNG"; else echo "  ✅ 截图 ${SIZE} B → $PNG"; fi
else
  echo "  ❌ 没生成截图"; fail=1
fi

# ④ 必须命中真实数据（可选）
if [ -n "$EXPECT" ]; then
  HIT=$(python3 - "$DOM" "$EXPECT" <<'PY'
import re,sys
h=open(sys.argv[1],encoding='utf-8',errors='ignore').read()
t=re.sub(r'<[^>]+>',' ',h)
print('1' if re.search(sys.argv[2], t) else '0')
PY
)
  if [ "$HIT" = "1" ]; then echo "  ✅ 命中真实数据 /$EXPECT/"
  else echo "  ❌ 没命中真实数据 /$EXPECT/ → 页面上看不到这份数据"; fail=1; fi
fi

rm -rf "$PROFILE"
[ "$fail" = "0" ] && echo "  结论：渲染正常" || echo "  结论：不通过"
exit "$fail"
