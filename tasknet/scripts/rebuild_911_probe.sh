#!/usr/bin/env bash
# 911 演练库一致性重建（分阶段、可中断、可审计）
#
# 为什么需要「重建」而不是「补跑」：
#   导入器在 13:13 做过一次全量，之后又修了 20 多个坑（幽灵引用、配对主键、锚点繁殖…）。
#   补跑只覆盖「本次算出来的 id」，旧代码算出来的行留在库里 —— 
#   于是外键核查里永远有一批"两边都有数据、就是对不上"的悬空，无法判定是代码问题还是历史残留。
#   重建一次 = 库里只剩一版代码的产物，全绿才有意义。
#
# 分期（每期都要人看一眼再进下一期）：
#   P1 主链    produceFinishDetails  → production_order / work_operation / production_report(+line)
#   P2 报工工时 produceWorkers        → labor_entry(+data)
#   P3 其余    其它源表
#
# 用法：
#   bash tasknet/scripts/rebuild_911_probe.sh fresh         # 空库建表（截取 0001 的 Up 段，仅新库用）
#   bash tasknet/scripts/rebuild_911_probe.sh ddl           # 增量 DDL（0002 起，幂等）
#   bash tasknet/scripts/rebuild_911_probe.sh snapshot      # 只导出行数快照
#   bash tasknet/scripts/rebuild_911_probe.sh wipe          # 清空 911 表 + legacy 旁表
#   bash tasknet/scripts/rebuild_911_probe.sh seed          # 预置单例/主数据
#   bash tasknet/scripts/rebuild_911_probe.sh p1|p2|p3      # 分期导入
#   bash tasknet/scripts/rebuild_911_probe.sh post          # 收尾链：D3+D2+modalTmpl+状态留痕+FK
#   bash tasknet/scripts/rebuild_911_probe.sh fk            # 外键核查
#   bash tasknet/scripts/rebuild_911_probe.sh verify        # 端到端验收（accept_911 + A 批）
set -uo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
TASKNET="$(dirname "$HERE")"
ROOT="$(dirname "$TASKNET")"
export DATABASE_URL="${DATABASE_URL:-postgres://mrpmes@127.0.0.1:5432/mes_911_ddl_probe}"
export TENANT_ID="${TENANT_ID:-11111111-1111-4111-8111-111111111111}"
cd "$TASKNET" || exit 1

Q() { node --max-old-space-size=1536 "$HERE/q.mjs" "$1"; }
LOAD() { # LOAD <老表> [额外参数...]
  local t="$1"; shift
  node --max-old-space-size=3072 "$HERE/load_911.mjs" --tables "$t" \
    --fk-policy placeholder --promote-anchors --seq-state "/tmp/seq_$t.json" "$@" \
    2>&1 | grep -E '^\[ok\]|^\[FAIL\]|^\[drop\]|锚点复用|未验证 FK|Error|error:' || true
}
# 大表分窗：LOAD_WIN <老表> <窗口行数>
LOAD_WIN() {
  local t="$1" w="${2:-20000}" total
  total=$(wc -l < "$ROOT/cloud/db/import/full-legacy/_jsonl/$t.jsonl")
  rm -f "/tmp/seq_$t.json"
  for ((off=0; off<total; off+=w)); do
    printf '  %s off=%d/%d ' "$t" "$off" "$total"
    LOAD "$t" --offset "$off" --limit "$w"
  done
}

case "${1:-}" in
  fresh)
    # 0001_911_full.sql 是 golang-migrate 格式：前半 Up（建 911 张表），后半 Down（全部 DROP）。
    # 用 psql -f 整份执行 = 建完立刻删光（2026-12-03 踩过：跑完 0 张表、rc 还是 0）。
    # 所以这里截取 "-- +migrate Down" 之前的 Up 段；且必须用 psql 逐条执行，
    # 走 q.mjs 的单事务会 out of shared memory（911 表 + 约束一次提交撑爆）。
    SQL="$ROOT/cloud/db/migration/0001_911_full.sql"
    PSQL="${PSQL_BIN:-/Users/ddt/pgenv18/bin/psql}"
    [ -x "$PSQL" ] || PSQL="$(command -v psql || true)"
    if [ -z "$PSQL" ]; then
      echo "[fresh] 找不到 psql，请设置 PSQL_BIN 指向 psql 可执行文件" >&2
      exit 1
    fi
    UP_ONLY="$(mktemp -t 911up)"
    awk '/-- \+migrate Down/{exit} {print}' "$SQL" > "$UP_ONLY"
    echo "[fresh] Up 段 $(wc -l < "$UP_ONLY" | tr -d ' ') 行 → $(echo "$DATABASE_URL" | sed 's#.*/##')"
    "$PSQL" "$DATABASE_URL" -v ON_ERROR_STOP=1 -f "$UP_ONLY" > /dev/null || { echo "[fresh] DDL 失败" >&2; exit 1; }
    # records_data 不在 0001 里（它是老系统留档表，结构由服务端 0002_business.sql 定义，
    # 但那份带 auth.tenant 外键，演练库不需要）。这里按演练库实际结构建，供 load_full 灌数。
    node --max-old-space-size=1024 "$HERE/q.mjs" "CREATE TABLE IF NOT EXISTS records_data (
      tenant_id uuid NOT NULL, kind text NOT NULL, key text NOT NULL, doc jsonb NOT NULL,
      version bigint NOT NULL DEFAULT 1, created_at timestamptz NOT NULL, updated_at timestamptz NOT NULL,
      PRIMARY KEY (tenant_id, kind, key))" > /dev/null
    node --max-old-space-size=1024 "$HERE/q.mjs" "CREATE INDEX IF NOT EXISTS records_data_kind_idx ON records_data (tenant_id, kind)" > /dev/null
    node --max-old-space-size=1024 "$HERE/q.mjs" "CREATE INDEX IF NOT EXISTS records_data_created_idx ON records_data (tenant_id, created_at)" > /dev/null
    # 911 DDL 里 88 张表是 PARTITION BY 的父表，但不含任何分区。
    # 不补 DEFAULT 分区，导入第一步就报「no partition of relation ... found for row」
    # （2026-12-03 在全新库上踩到；演练库当年是手工补的 _default 分区，所以没暴露）。
    node --max-old-space-size=2048 "$HERE/ensure_default_partitions.mjs"
    node --max-old-space-size=1024 "$HERE/q.mjs" "select 'public 表 '||count(*)::text||' 张' x from pg_tables where schemaname='public'" 
    ;;
  ddl)
    # 0001_911_full.sql 只在空库跑一次（非幂等）；之后所有增量列都走这里。
    # 新库顺序：psql 0001_911_full.sql → 本阶段 → seed → p1 → p2 → p3 → post。
    for f in "$ROOT"/cloud/db/migration/0002_*.sql "$ROOT"/cloud/db/migration/000[3-9]_*.sql; do
      [ -e "$f" ] || continue
      echo "[ddl] $(basename "$f")"
      node --max-old-space-size=1024 "$HERE/q.mjs" -f "$f" > /dev/null || exit 1
    done
    echo '[ddl] 完成'
    ;;
  snapshot)
    Q "select string_agg(format('%s|%s', tablename, (xpath('/row/n/text()', query_to_xml(format('select count(*) n from %I', tablename), false, true, '')))[1]::text), E'\n' order by tablename) from pg_tables where schemaname='public'"
    ;;
  wipe)
    # 保留三个单例节点（site/tenant/legal_entity）：它们是"全库唯一"的组织锚，
    # 清掉再重建只会引入新的 code 不一致（load_911 认 XIDE-01，seed 认 LEGACY_DEFAULT_site）。
    # 坑 129：还必须保留 public.records_data —— 它是老系统全量留档（110 kind / 139 万行），
    # 不是 911 的产物，却被放在 public schema 里。旧的"除三张单例外全 TRUNCATE"会把它一起清掉，
    # 那等于把「100% 承接老数据」的唯一库内凭证删了。业务产物该清，留档凭证不清。
    node -e '
      const {Client}=require("'"$HERE"'/node_modules/pg");
      (async()=>{
        const KEEP="\u0027site\u0027,\u0027tenant\u0027,\u0027legal_entity\u0027,\u0027records_data\u0027";
        const c=new Client({connectionString:process.env.DATABASE_URL,statement_timeout:600000});
        await c.connect();
        const t=(await c.query("select tablename from pg_tables where schemaname=\u0027public\u0027 and tablename not in ("+KEEP+") order by 1")).rows.map(r=>"\""+r.tablename+"\"");
        await c.query("TRUNCATE TABLE "+t.join(",")+" CASCADE");
        await c.query("truncate table legacy.id_map, legacy.attribute, legacy.unmapped, legacy.load_log");
        console.log("[wipe] 清空 "+(t.length)+" 张业务表（site/tenant/legal_entity/records_data 保留）");
        await c.end();
      })();'
    ;;
  seed)
    node --max-old-space-size=2048 "$HERE/seed_911_master.mjs" 2>&1 | tail -20
    ;;
  p1)
    # 单进程全量，不分窗。分窗的代价已经量出来了：每窗都是新进程，行号/锚点状态与库内已有行
    # 对不齐，报工行 29 万对里有 1.9 万条配不上（实测）。单进程 26 分钟跑完 30.7 万行。
    node --max-old-space-size=8192 "$HERE/load_911.mjs" --tables produceFinishDetails \
      --fk-policy placeholder --promote-anchors 2>&1 | grep -E '^\[ok\]|^\[FAIL\]|\[drop\]' || true
    ;;
  p2)
    node --max-old-space-size=10240 "$HERE/load_911.mjs" --tables produceWorkers \
      --fk-policy placeholder --promote-anchors 2>&1 | grep -E '^\[ok\]|^\[FAIL\]|\[drop\]' || true
    ;;
  p3)
    # 除已单独跑过的三大表外，其余源表一次性导入（外键触发器已关，顺序无关）。
    # 注意：绝不能用 --all —— 它会把 produceFinishDetails/produceWorkers 也整表读进内存，直接 OOM。
    BIG="produceFinishDetails produceWorkers"
    LIST=$(ls "$ROOT/cloud/db/import/full-legacy/_jsonl"/*.jsonl 2>/dev/null \
      | xargs -n1 basename | sed 's/\.jsonl$//' \
      | grep -v -x -e produceFinishDetails -e produceWorkers | paste -sd, -)
    echo "[p3] 源表 $(echo "$LIST" | tr ',' '\n' | wc -l | tr -d ' ') 张"
    # --stats-csv 产出 ⑤-E 逐表对账的原始数据（每次重建都刷新，不再用手工的旧 CSV）。
    # 退出码用 PIPESTATUS 取，别让 grep 把失败吞成 0（2026-12-03 假绿教训）。
    node --max-old-space-size=3072 "$HERE/load_911.mjs" --tables "$LIST" \
      --fk-policy placeholder --promote-anchors \
      --stats-csv "$TASKNET/911-逐表对账.csv" > /tmp/p3.log 2>&1
    rc=${PIPESTATUS[0]:-$?}
    grep -E '^\[ok\]|^\[FAIL\]' /tmp/p3.log || true
    [ "$rc" -ne 0 ] && { echo "[p3] 失败 rc=$rc"; exit "$rc"; }
    ;;
  post)
    # 全量重建的收尾链：D3 商务修订 → D2 岗位区间 → modalTmpl → 状态层留痕 → 外键。
    # 这四步都不在 p1~p3 里，漏跑会得到「行数对、但 D3/D2/状态事件全空」的假全绿。
    set -e
    echo '[post] D3 采购商务修订'
    node --max-old-space-size=2048 "$HERE/load_D3_price_basis.mjs" --commit 2>&1 | tail -3
    echo '[post] D2 岗位区间'
    node --max-old-space-size=2048 "$HERE/load_D2_assignment_interval.mjs" --commit 2>&1 | tail -3
    echo '[post] modalTmpl'
    ( cd "$ROOT/cloud/server" && node "$HERE/import_modalTmpl.mjs" --commit 2>&1 | tail -2 )
    echo '[post] 状态层迁移初始态事件'
    node --max-old-space-size=2048 "$HERE/load_state_migration_events.mjs" --commit 2>&1 | tail -2
    # 主线跨表回指（2026-12-03 加入）：
    #   ① 发货明细 → 销售订单行：源单 ddbh/ddhc 是组合键，单列映射只能落锚点；
    #   ② 销售订单 → 客户：排产/明细来源的订单头没有 khdm，要经 khddml 回查。
    # 两步都是幂等后处理，漏跑会让「订单主线穿透」从 7,505 掉到接近 0（历史上就是 61 个订单行）。
    echo '[post] 发货明细 → 订单行 回指'
    node --max-old-space-size=2048 "$HERE/link_delivery_order_line.mjs" --commit 2>&1 | tail -3
    echo '[post] 销售订单 → 客户 回填'
    node --max-old-space-size=2048 "$HERE/fix_sales_order_customer.mjs" --commit 2>&1 | tail -3
    echo '[post] 外键'
    node --max-old-space-size=2048 "$HERE/check_911_fk.mjs" --csv 911-悬空外键.csv 2>&1 | tail -3
    ;;
  fk)
    node --max-old-space-size=2048 "$HERE/check_911_fk.mjs" --csv 911-悬空外键.csv 2>&1 | tail -40
    ;;
  verify)
    set -e
    echo '=== 1/2 主数据链硬验收 ==='
    node --max-old-space-size=2048 "$HERE/accept_911.mjs"
    echo '=== 2/2 A 批 + D1 + 状态层 + 发货域硬口径 ==='
    node --max-old-space-size=2048 "$HERE/verify_911_A.mjs"
    ;;
  *)
    sed -n '1,25p' "$0"
    ;;
esac
