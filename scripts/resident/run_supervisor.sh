#!/bin/bash
# 常驻总控启动脚本（launchd / 手动都走它，参数只在这里维护一处）
#
# 为什么要有这层 wrapper：
#   1. python3 路径不能写死 —— 系统的 /usr/bin/python3 是 3.9.6，跑不了 `X | None`
#      这种 3.10+ 语法；而实际带依赖的解释器在工作目录之外。这里逐个探测。
#   2. launchd 的 PATH 极小（/usr/bin:/bin），不能指望 `python3` 就对了。
#   3. 参数集中在这，改参数不用重新装 plist（改完 kickstart 一下即可）。
#
# 用法：
#   bash run_supervisor.sh                 # 前台跑（调试）
#   launchctl kickstart -k gui/$(id -u)/com.mrpmes.swarm   # 让 launchd 重启它

set -euo pipefail

SIM_ROOT="/Users/ddt/work/projects/aiagent/swarmharness/sim"
BATTLE_ROOT="/Users/ddt/work/projects/aiagent/mrpmes"
RUN_DIR="$SIM_ROOT/projects/mes/live"

pick_python() {
  local c v
  for c in \
    "$HOME/.workbuddy/binaries/python/versions/3.13.12/bin/python3" \
    /opt/homebrew/bin/python3.13 /opt/homebrew/bin/python3.12 /opt/homebrew/bin/python3 \
    /usr/local/bin/python3.13 /usr/local/bin/python3.12 /usr/local/bin/python3 \
    "$(command -v python3.13 || true)" "$(command -v python3.12 || true)" \
    "$(command -v python3 || true)"; do
    [ -n "$c" ] && [ -x "$c" ] || continue
    v=$("$c" -c 'import sys;print(sys.version_info[0]*100+sys.version_info[1])' 2>/dev/null || true)
    if [ -n "$v" ] && [ "$v" -ge 310 ]; then
      echo "$c"; return 0
    fi
  done
  return 1
}

PY="$(pick_python)" || { echo "找不到 python3.10+，请检查环境" >&2; exit 78; }

cd "$SIM_ROOT"
export PYTHONPATH="$SIM_ROOT"
export PYTHONUNBUFFERED=1

exec "$PY" -m sim.run_resident \
  --project "$SIM_ROOT/projects/mes/project.json" \
  --run-dir "$RUN_DIR" \
  --workers 5 \
  --worker-mode proc \
  --sleep 2 \
  --idle-sleep 60 \
  --beat-ttl 45 \
  --stall 90 \
  --merge-policy batch \
  --batch-size 10 \
  --battle-root "$BATTLE_ROOT" \
  --repo-map "{\"cloud\":\"$BATTLE_ROOT/cloud\",\"client\":\"$BATTLE_ROOT/client\"}"
