#!/usr/bin/env bash
# 一次拉起 MES 本地三服务（幂等：已在跑的不重复起）
#   5432 PG  — 本项目 PG18（pg-local.sh 默认 5432），不占 Hindsight 的 5433
#   8080 后端 — launchd com.datong.mes-server（KeepAlive）优先；未托管时回退 serve-local.sh
#   5173 前端 — vite dev server（独立进程，不依赖任何交互会话）
# 用法：bash scripts/start-mes.sh
set -uo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PGBIN="${PGBIN:-$HOME/pgenv18/bin}"
PGDATA="${PGDATA:-$HOME/pgdata18}"
PGPORT="${PGPORT:-5432}"
SERVER_PORT="${SERVER_PORT:-8080}"
RENDERER_PORT="${RENDERER_PORT:-5173}"

say() { printf '%-14s %s\n' "$1" "$2"; }
listening() { lsof -nP -iTCP:"$1" -sTCP:LISTEN >/dev/null 2>&1; }

echo "== MES 本地三服务启动（幂等）=="

# 1) PG
if listening "$PGPORT"; then
  say "PG:$PGPORT" "✅ 已在监听"
else
  if [ -x "$PGBIN/pg_ctl" ]; then
    "$PGBIN/pg_ctl" -D "$PGDATA" -o "-p $PGPORT -k /tmp -c listen_addresses=127.0.0.1" \
      -l "$PGDATA/server.log" start >/dev/null 2>&1
    sleep 2
    listening "$PGPORT" && say "PG:$PGPORT" "✅ 已启动" || { say "PG:$PGPORT" "❌ 启动失败"; exit 1; }
  else
    say "PG:$PGPORT" "❌ 未找到 $PGBIN/pg_ctl"; exit 1
  fi
fi

# 2) 后端 8080
if listening "$SERVER_PORT"; then
  say "server:$SERVER_PORT" "✅ 已在监听"
else
  echo "  (未监听 —— 尝试 launchd Kickstart com.datong.mes-server)"
  launchctl kickstart -k "gui/$(id -u)/com.datong.mes-server" >/dev/null 2>&1 || true
  sleep 4
  if ! listening "$SERVER_PORT"; then
    # 回退：直接起 serve-local.sh（脱离本脚本 输出落日志）
    ( cd "$ROOT/cloud/server" && nohup ./scripts/serve-local.sh "$SERVER_PORT" 127.0.0.1 \
        > /tmp/mes-server-manual.log 2>&1 & )
    sleep 4
  fi
  listening "$SERVER_PORT" && say "server:$SERVER_PORT" "✅ 已启动" || { say "server:$SERVER_PORT" "❌ 启动失败"; exit 1; }
fi

# 3) 前端 5173（独立进程）
if listening "$RENDERER_PORT"; then
  say "renderer:$RENDERER_PORT" "✅ 已在监听"
else
  ( cd "$ROOT/client/renderer" && nohup ./node_modules/.bin/vite --port "$RENDERER_PORT" --host 127.0.0.1 \
      > /tmp/mes-renderer-manual.log 2>&1 & )
  sleep 5
  listening "$RENDERER_PORT" && say "renderer:$RENDERER_PORT" "✅ 已启动" || { say "renderer:$RENDERER_PORT" "❌ 启动失败（看 /tmp/mes-renderer-manual.log）"; exit 1; }
fi

echo
echo "URL: http://127.0.0.1:$RENDERER_PORT/#/overview"
