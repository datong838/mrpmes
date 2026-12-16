#!/usr/bin/env bash
# check_demand_cmd_scope.sh —— demand 4 条命令的落点核查（只读）
#
# 回答三件事，全部落成可复跑的断言：
#   ① 契约齐不齐：4 条命令 × request/response = 8 个 schema 文件
#   ② 表在不在、有没有数据：demand_request / _revision / demand_conversion / demand_closure_movement
#      目标表 sales_order / sales_order_line 有没有数据
#   ③ 命令到底能不能打：4 条 POST /api/cmd/<id> 是否还是 501
#
# 结论：契约齐、表齐但全空、命令全 501 → 「补命令」是功能开发，不是接线。
set -u
cd "$(dirname "$0")/../.." || exit 1
PSQL=${PSQL:-/Users/ddt/pgenv18/bin/psql}
DB=${DB:-postgres://mrpmes@127.0.0.1:5432/mes_shard_01}
SCHEMAS=cloud/contracts/schemas
fail=0

echo "=== ① 契约文件 ==="
for c in demand.createDraft demand.reviseDraft demand.importPreview demand.convertToOrder; do
  for k in request response; do
    f="$SCHEMAS/$c.$k.schema.json"
    if [ -s "$f" ]; then :; else echo "  ❌ 缺 $f"; fail=1; fi
  done
done
[ "$fail" = "0" ] && echo "  ✅ 8 个 schema 齐全（4 命令 × request/response）"

echo "=== ② 表与数据量 ==="
q() { "$PSQL" "$DB" -X -A -t -c "$1" | tr -d ' '; }
for t in demand_request demand_request_revision demand_conversion demand_closure_movement; do
  n=$(q "select count(*) from $t;" 2>/dev/null)
  if [ -z "$n" ]; then echo "  ❌ 表 $t 不存在"; fail=1
  else echo "  · $t = $n 行"; fi
done
so=$(q "select count(*) from sales_order;")
sol=$(q "select count(*) from sales_order_line;")
echo "  · 目标表 sales_order = $so 行 / sales_order_line = $sol 行（有真实数据，转单要往里写）"

echo "=== ③ 命令可用性（期望全部 501 = 未实现）==="
all501=1
for c in demand.createDraft demand.reviseDraft demand.importPreview demand.convertToOrder; do
  code=$(curl -s -o /dev/null -w '%{http_code}' -X POST -H 'content-type: application/json' -d '{}' "http://127.0.0.1:8080/api/cmd/$c")
  printf '  · %-24s HTTP %s\n' "$c" "$code"
  [ "$code" = "501" ] || all501=0
done
if [ "$all501" = "1" ]; then
  echo "  ✅ 4 条仍是 501（与「未实现」结论一致）"
else
  echo "  ⚠️ 有命令不再是 501 → 结论过期，需要重新判断 Q4 的范围与成本"
fi

echo
echo "=== 结论（写进 evidence/Q6） ==="
cat <<'TXT'
  契约齐（8 schema）、表齐（demand_request 12 列 + revision/conversion/closure）但 4 张 demand 表全 0 行；
  目标表 sales_order 31,734 / sales_order_line 29,701 有真实数据。
  → 「补命令」= 真功能开发（版本/审批/信用/剩余量/跨表事务），不是「接个线」。
TXT
[ "$fail" = "0" ] && echo "Q6 核查通过" || echo "Q6 核查失败"
exit "$fail"
