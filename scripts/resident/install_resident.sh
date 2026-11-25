#!/bin/bash
# 安装/卸载「开机自动拉起常驻总控」（launchd 版）
#
# 为什么要在【你自己的终端】里跑：
#   launchctl 与 launchd 通信需要正常的用户会话权限。在 WorkBuddy 的工具体里执行
#   会报 "Bootstrap failed: 5: Input/output error"（连最小 plist 也装不上），
#   这是环境权限限制，不是 plist 写错。你在 Terminal 里跑就没这个问题。
#
# 装：bash install_resident.sh
# 查：launchctl print gui/$(id -u)/com.mrpmes.swarm | head -20
# 卸：bash install_resident.sh uninstall

set -uo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
PLIST_SRC="$HERE/com.mrpmes.swarm.plist"
PLIST_DST="$HOME/Library/LaunchAgents/com.mrpmes.swarm.plist"
LABEL="com.mrpmes.swarm"
DOMAIN="gui/$(id -u)"

case "${1:-install}" in
  uninstall|remove)
    launchctl bootout "$DOMAIN/$LABEL" 2>/dev/null
    rm -f "$PLIST_DST"
    echo "已卸载 $LABEL（开机不再自动拉起）"
    exit 0
    ;;
esac

[ -f "$PLIST_SRC" ] || { echo "找不到 $PLIST_SRC"; exit 1; }
mkdir -p "$HOME/Library/LaunchAgents" "$HOME/Library/Logs"
cp "$PLIST_SRC" "$PLIST_DST"

launchctl bootout "$DOMAIN/$LABEL" 2>/dev/null
if launchctl bootstrap "$DOMAIN" "$PLIST_DST" 2>&1; then
  echo "✅ 已安装：开机登录即自动拉起常驻总控"
else
  echo "❌ 安装失败。试一下：launchctl load -w $PLIST_DST"
  exit 1
fi
sleep 2
launchctl print "$DOMAIN/$LABEL" 2>/dev/null | grep -E "state|pid|last exit code" | head -5
echo
echo "日志：tail -f ~/Library/Logs/mrpmes-swarm.out.log"
echo "手动重启：launchctl kickstart -k $DOMAIN/$LABEL"
