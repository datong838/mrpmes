#!/usr/bin/env bash
# sweep-all.sh —— 分批跑全站文案扫描
# 背景：系统 Chrome 与 playwright chromium 在 macOS 15.7 上跑十几个页面就崩
#（CVDisplayLink + crashpad），单进程扫 61 路由必挂。这里每批 8 个页、批前重启浏览器。
set -u
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BIN="/Users/ddt/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell"
TOTAL=${1:-61}
BATCH=${2:-8}
OUT="/tmp/sweep-all.log"
: > "$OUT"

idx=0
while [ "$idx" -lt "$TOTAL" ]; do
  PROFILE="/tmp/mes-hs-batch-$idx"
  rm -rf "$PROFILE"

  "$BIN" --remote-debugging-port=9223 --no-sandbox --disable-gpu \
    --user-data-dir="$PROFILE" about:blank >/dev/null 2>&1 &
  CPID=$!

  # 等 CDP 就绪（最多 8s）
  ready=0
  for _ in $(seq 1 16); do
    if curl -s -m 1 -o /dev/null http://127.0.0.1:9223/json/version; then ready=1; break; fi
    sleep 0.5
  done

  if [ "$ready" -ne 1 ]; then
    echo "BATCH $idx: CDP_NOT_READY" >> "$OUT"
  else
    python3 "$HERE/sweep-wording.py" --start "$idx" --count "$BATCH" >> "$OUT" 2>&1
  fi

  kill "$CPID" 2>/dev/null
  pkill -f "user-data-dir=$PROFILE" 2>/dev/null
  wait "$CPID" 2>/dev/null
  sleep 1
  idx=$((idx + BATCH))
done

echo "========== 汇总 ==========" >> "$OUT"
echo "页面总数: $(grep -cE '^  [✓✗]' "$OUT")" >> "$OUT"
echo "CDP失败 : $(grep -c 'CDP_ERROR' "$OUT")" >> "$OUT"
echo "问题页  :" >> "$OUT"
grep -E '^  ✗' "$OUT" | grep -v 'CDP_ERROR' >> "$OUT" || true
cat "$OUT" | tail -20
