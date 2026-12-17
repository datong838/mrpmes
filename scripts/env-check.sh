#!/usr/bin/env bash
# env-check.sh -- 真机开工环境自检（只读，不改任何东西）
set -uo pipefail
HERE="$(cd "$(dirname "$0")/.." && pwd)"
ok=0; warn=0; bad=0

say() { printf "%-42s %s\n" "$1" "$2"; }
have() { command -v "$1" >/dev/null 2>&1; }

echo "== 工具链 =="
for c in node pnpm python3 git; do
  if have "$c"; then say "$c" "✅ $($c --version 2>/dev/null | head -1)"; ok=$((ok+1))
  else say "$c" "❌ 未安装"; bad=$((bad+1)); fi
done

echo
echo "== 数据库 / 容器 =="
PGBIN="${PGBIN:-$HOME/pgenv18/bin}"
if [ -x "$PGBIN/postgres" ]; then
  say "PostgreSQL" "✅ $("$PGBIN/postgres" --version | awk '{print $3}')（本机，非容器）"; ok=$((ok+1))
  if "$PGBIN/pg_ctl" -D "$HOME/pgdata18" status >/dev/null 2>&1; then
    say "PG 实例 5432" "✅ 运行中 / 库 mrpmes"; ok=$((ok+1))
  else say "PG 实例 5432" "⚠ 未启动（bash cloud/db/pg-local.sh start）"; warn=$((warn+1)); fi
else say "PostgreSQL" "❌ 未安装（cloud/db/pg-local.sh 依赖 ~/pgenv18）"; bad=$((bad+1)); fi
if have docker; then say "docker" "✅ $(docker --version 2>/dev/null)"; else say "docker" "— 未装（仅云端部署需要，本机不需要）"; fi

echo
echo "== 仓库资产 =="
[ -f "$HERE/tasknet/mes-project.json" ] \
  && say "任务网 tasknet/mes-project.json" "✅ $(python3 -c "import json;d=json.load(open('$HERE/tasknet/mes-project.json'));print(d['total_cards'],'卡 /',d['total_human_days'],'人日')")" \
  || { say "任务网" "❌ 缺失"; bad=$((bad+1)); }
[ -f "$HERE/cloud/contracts/INDEX.json" ] \
  && say "契约 cloud/contracts" "✅ $(python3 -c "import json;print(json.load(open('$HERE/cloud/contracts/INDEX.json'))['total'],'契约')")" \
  || { say "契约" "❌ 缺失"; bad=$((bad+1)); }
[ -f "$HERE/cloud/db/baseline-161/model-proposal.json" ] \
  && say "数据库基线 baseline-161" "✅ 911 表模型已冻结" \
  || { say "数据库基线" "⚠ 缺失"; warn=$((warn+1)); }

echo
echo "== 闸门 =="
if python3 "$HERE/scripts/gate/gate_daemon.py" --selftest >/dev/null 2>&1; then
  say "gate 自测" "✅ 通过"; ok=$((ok+1))
else say "gate 自测" "❌ 失败"; bad=$((bad+1)); fi

echo
echo "== 依赖安装 =="
for unit in cloud client; do
  if [ -d "$HERE/$unit/node_modules" ] || [ -f "$HERE/$unit/pnpm-lock.yaml" ]; then
    say "$unit 依赖" "✅ 已就绪（pnpm install 完成）"; ok=$((ok+1))
  else say "$unit 依赖" "⚠ 未安装（cd $unit && pnpm install）"; warn=$((warn+1)); fi
done

echo
echo "== 云/端物理隔离 =="
if grep -ril docker "$HERE/client" --include='*.json' --include='*.yml' --include='*.yaml' --include='*.ts' --include='*.js' >/dev/null 2>&1; then
  say "端不含 docker" "❌ client/ 里出现了 docker 引用"; bad=$((bad+1))
else say "端不含 docker" "✅ client/ 干净（Docker 只在 cloud/）"; ok=$((ok+1)); fi

echo
echo "小结：✅ $ok    ⚠ $warn    ❌ $bad"
[ "$bad" -eq 0 ] || exit 1
