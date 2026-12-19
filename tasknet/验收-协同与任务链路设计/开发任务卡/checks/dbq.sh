#!/bin/sh
# 只读查询本地新 MES 分片库（psql 优先 PATH；本机默认 /Users/ddt/pgenv18/bin/psql）
# 用法：dbq.sh "select ..."   （可用环境变量 MES_PSQL / MES_DSN 覆盖）
PSQL_BIN="${MES_PSQL:-}"
if [ -z "$PSQL_BIN" ]; then
  if command -v psql >/dev/null 2>&1; then
    PSQL_BIN="$(command -v psql)"
  else
    PSQL_BIN="/Users/ddt/pgenv18/bin/psql"
  fi
fi
exec "$PSQL_BIN" "${MES_DSN:-postgres://mrpmes@127.0.0.1:5432/mes_shard_01}" -v ON_ERROR_STOP=1 -tA -c "$1"
