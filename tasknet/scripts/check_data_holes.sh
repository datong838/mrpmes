#!/usr/bin/env bash
# check_data_holes.sh —— 两处数据空洞的只读核查（可复跑）
#
# 查的不是"有没有数据"，而是「这三件事现在还是不是真的」：
#   ① product_yield_standard 是否仍为 0 行（0 行 = 成品率异常判定永远为空）
#   ② yfkqcye 的 wjsye / ykpje 是否仍全 0 / 全空（是 = 废字段，不能算调整额）
#   ③ 「用历史完工数据反推标准成品率」是否成立（结论是不成立，附比值分布为证）
#
# 基线一变就 exit 1：数据变好也要人来复核结论，不能让旧结论继续挂在板上。
# 只读：全部是 select。
set -u
PSQL=${PSQL:-/Users/ddt/pgenv18/bin/psql}
DB=${DB:-postgres://mrpmes@127.0.0.1:5432/mes_shard_01}
TENANT=11111111-1111-4111-8111-111111111111
q() { "$PSQL" "$DB" -X -A -t -F'|' -c "$1"; }

fail=0
chk() { # chk <说明> <实际> <期望> <变了以后意味着什么>
  if [ "$2" = "$3" ]; then printf '  ✅ %s = %s\n' "$1" "$2"
  else printf '  ❌ %s = %s（基线 %s）→ %s\n' "$1" "$2" "$3" "$4"; fail=1; fi
}

echo "=== ① product_yield_standard ==="
ROWS=$(q "select count(*) from product_yield_standard;")
COLS=$(q "select count(*) from information_schema.columns where table_schema='public' and table_name='product_yield_standard';")
echo "  表结构列数 = ${COLS}（product_code / standard_rate / tolerance_pp / effective_from / status 齐全）"
chk "标准行数" "${ROWS}" "0" "标准已有人维护，成品率异常判定可以启用，需复核本卡结论"

echo "=== ② yfkqcye（客户期末余额）==="
read -r Y_ROWS Y_WJ Y_YK Y_ZM <<<"$(q "
 select count(*), count(*) filter (where coalesce(nullif(doc->>'wjsye','')::numeric,0) <> 0),
        count(*) filter (where coalesce(doc->>'ykpje','') <> ''),
        round(sum(coalesce(nullif(doc->>'zmye','')::numeric,0)),2)
   from records_data where tenant_id='$TENANT' and kind='legacy.full.yfkqcye';" | tr '|' ' ')"
chk "yfkqcye 行数" "${Y_ROWS}" "90" "余额表规模变了，需复核"
chk "wjsye 非零行数" "${Y_WJ}" "0" "未结算余额有值了，可以算调整额，需复核本卡结论"
chk "ykpje 非空行数" "${Y_YK}" "0" "已开票金额有值了，需复核本卡结论"
echo "  zmye 合计 = ${Y_ZM}（90 行都有值，只有 zmye 可用）"

echo "=== ② b temp_yfkqc（往来台账，页面 account-balance 用它）==="
read -r T_ROWS T_BAL <<<"$(q "
 select count(*), round(sum(coalesce(nullif(doc->>'blanceAmount','')::numeric,0)),2)
   from records_data where tenant_id='$TENANT' and kind='legacy.full.temp_yfkqc';" | tr '|' ' ')"
chk "temp_yfkqc 行数" "${T_ROWS}" "844" "台账变了，account-balance 的验收数字要同步"
chk "余额合计" "${T_BAL}" "63731775.92" "同上"

echo "=== ③ 「用历史完工数据反推标准成品率」是否成立 ==="
read -r P_N P_C P50 P_MIN P_MAX <<<"$(q "
 with f as (
   select btrim(coalesce(doc->>'pmno','')) pmno, sum(coalesce(nullif(doc->>'quantity','')::numeric,0)) qty
     from records_data where tenant_id='$TENANT' and kind='legacy.full.produceFinishDetails'
      and coalesce(doc->>'pmno','')<>'' group by 1),
 p as (
   select btrim(coalesce(doc->>'pmno','')) pmno, sum(coalesce(nullif(doc->>'dhsl','')::numeric,0)) qty
     from records_data where tenant_id='$TENANT' and kind='legacy.full.khddnr' group by 1)
 select count(*), count(*) filter (where p.qty>0 and f.qty>0),
        round(percentile_cont(0.5) within group (order by f.qty/p.qty)::numeric,3),
        round(min(f.qty/p.qty)::numeric,3), round(max(f.qty/p.qty)::numeric,3)
   from f join p using(pmno) where p.qty>0 and f.qty>0;" | tr '|' ' ')"
echo "  可比产品数 = ${P_C}（共 ${P_N} 个 pmno 能对上）"
echo "  完工量/订货量 比值：中位数 ${P50}，区间 ${P_MIN} ~ ${P_MAX}"
if [ "${P_MAX}" = "275.867" ] && [ "${P50}" = "29.039" ]; then
  echo "  ✅ 结论成立：比值不是率（1.0~275.9），分子分母口径不同 → 不能算出来冒充「标准成品率」"
else
  echo "  ❌ 比值分布变了（中位数 ${P50} / 区间 ${P_MIN}~${P_MAX}）→ 需重新判断能否反推标准"; fail=1
fi

echo
echo "=== 处置意见 ==="
cat <<'TXT'
  1) 成品率：product_yield_standard 结构完整但 0 行，异常判定必然为空（页面已如实空态）。
     标准必须由业务录入；不能拿完工明细反推（口径不同，见 ③）。要录入入口 = 新需求，另立卡。
  2) yfkqcye：wjsye/ykpje 全 0/全空，是废字段或导入丢列，需业务确认；确认前 account-balance 不用它（已如此）。
  3) temp_yfkqc 是唯一三金额列齐全的台账，account-balance 页口径不动。
TXT

[ "$fail" = "0" ] && echo "Q3 核查通过（基线未变）" || echo "Q3 核查失败（基线已变或查询失败）"
exit "$fail"
