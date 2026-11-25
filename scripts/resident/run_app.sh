#!/bin/bash
# Sim 指挥台（sim app）启动脚本 —— 被 Sim.app 双击调用
#
# 它是「驾驶舱/看板」：展示进度、开工/停止、演习、人工裁决。
# 关掉它不影响开发 —— 真正干活的是 launchd 保活的常驻总控 com.mrpmes.swarm。
#
# 防重复：已经有一个在跑就直接激活它，不再起第二个（两个驾驶舱会互相覆盖显示）。

set -uo pipefail

SIM_ROOT="/Users/ddt/work/projects/aiagent/swarmharness/sim"
LOCK="/tmp/sim-app.lock"
LOG="/tmp/sim-app.log"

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

# 已有实例：把它的窗口提到前面，然后退出
if [ -f "$LOCK" ]; then
  OLD=$(cat "$LOCK" 2>/dev/null || true)
  if [ -n "${OLD:-}" ] && kill -0 "$OLD" 2>/dev/null; then
    osascript -e 'tell application "System Events" to set frontmost of (first process whose unix id is '"$OLD"') to true' 2>/dev/null || true
    echo "Sim 指挥台已在运行（pid $OLD），已尝试置前。"
    exit 0
  fi
fi

PY="$(pick_python)" || {
  osascript -e 'display alert "缺少 python3.10+" message "请检查 Python 环境"' 2>/dev/null
  exit 78
}

cd "$SIM_ROOT" || exit 1
export PYTHONPATH="$SIM_ROOT"
export PYTHONUNBUFFERED=1
echo $$ > "$LOCK"
trap 'rm -f "$LOCK"' EXIT

echo "=== $(date '+%F %T') 启动 Sim 指挥台 (pid $$) ===" >> "$LOG"
exec "$PY" app/main.py >> "$LOG" 2>&1
