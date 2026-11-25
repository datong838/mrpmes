#!/usr/bin/env bash
# 任务网单一真相：mrpmes/tasknet/mes-project.json
# sim（通用产品）只消费副本；改完这里跑一次，App 里就能看到。
set -euo pipefail
HERE="$(cd "$(dirname "$0")/.." && pwd)"
SRC="$HERE/tasknet/mes-project.json"
DST="$HERE/../swarmharness/sim/projects/mes/project.json"
[ -f "$SRC" ] || { echo "缺少 $SRC"; exit 1; }
cp "$SRC" "$DST"
echo "已同步到 sim: $(du -h "$DST" | cut -f1)"
