#!/usr/bin/env bash
set -u
BIN="/Users/ddt/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell"
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
for R in "/documents/journey" "/documents/knowledge" "/master/version-comparison" "/system/role-browse" "/stock/receipts" "/delivery/shipping" "/stock/material-flow"; do
  P="/tmp/mes-hs-one"; rm -rf "$P"
  "$BIN" --remote-debugging-port=9223 --no-sandbox --disable-gpu --user-data-dir="$P" about:blank >/dev/null 2>&1 &
  CPID=$!
  for _ in $(seq 1 16); do curl -s -m 1 -o /dev/null http://127.0.0.1:9223/json/version && break; sleep 0.5; done
  OUT="/tmp/one$(echo $R | tr '/' '_').txt"
  node "$HERE/_one_page.mjs" "$R" "$OUT" >/dev/null 2>&1
  kill $CPID 2>/dev/null; pkill -f "user-data-dir=$P" 2>/dev/null; sleep 1
  echo "=== $R ==="
  python3 -c "
import re,sys
try: t=open('$OUT').read()
except OSError: print('  NO_TEXT'); sys.exit()
if not t: print('  EMPTY'); sys.exit()
CN=r'[\u4e00-\u9fa5]'
SNAKE=re.compile(r'\b[a-z][a-z0-9]*(?:_[a-z0-9]+)+\b')
DOT=re.compile(r'\b[a-z][a-z0-9_]{2,}\.[a-z_][a-z0-9_]{2,}\b')
ALLOW={'ok','id','ids','api','url','pdf','csv','xlsx','kg','mm','cnc','qc','pdca','sop','bom','mes','erp','sku','uom','usd','cny','asap'}
bad=[]
for w in ['老库','真库','新实体','老系统','legacy']:
    if w in t: bad.append('迭代词:'+w)
for m in set(SNAKE.findall(t)):
    if m.lower() not in ALLOW: bad.append('表名:'+m)
for m in set(DOT.findall(t)): bad.append('点号:'+m)
print('  ' + ('✓ 干净' if not bad else '✗ ' + ', '.join(sorted(set(bad))[:6])))
"
done
