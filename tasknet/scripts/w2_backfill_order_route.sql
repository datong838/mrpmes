-- ============================================================
-- w2_backfill_order_route.sql —— W2 第三步：工单回填真实工艺路线（可重入，单事务）
--
-- 只动「现在还挂在 LEGACY 锚点上的工单」，两种可判定来源：
--   A 单路线型号：该型号只有 1 条真实路线 → 直接指过去（唯一解，不猜）
--   B 多路线型号：khddnr.wfddbh = 工单号 → 取该订单行的 (cpdm, pmno) → 路线码 = cpdm#pmno
-- 其余保持锚点，不猜（30,446 张工单本身没解析出规格；1,959 张多路线但追不到模号）。
-- ============================================================
\set ON_ERROR_STOP on
set client_min_messages = warning;
begin;

-- A：单路线型号
with rc as (
  select split_part(code, '#', 1) as wlxh, count(*) as n
  from route_revision where code ~ '^[^#]+#[^#]+$' group by 1
), po as (
  select o.id, split_part(ps.code, '#', 1) as wlxh
  from production_order o
  join product_spec_revision pr on pr.id = o.spec_revision_id
  join product_spec ps on ps.id = pr.spec_id
  join route_revision anchor on anchor.id = o.route_revision_id and anchor.code like '%LEGACY%'
  where ps.code not like 'LEGACY%'
)
update production_order o
set route_revision_id = r.id, updated_at = now()
from po
join rc on rc.wlxh = po.wlxh and rc.n = 1
join route_revision r on split_part(r.code, '#', 1) = po.wlxh and r.code ~ '^[^#]+#[^#]+$'
where o.id = po.id;

-- B：多路线型号，按订单行模号追溯
with kh as (
  select distinct doc->>'wfddbh' as wf, doc->>'cpdm' as cpdm,
         coalesce(nullif(doc->>'pmno',''), 'normalPmno') as pmno
  from records_data where kind = 'legacy.full.khddnr'
), po as (
  select o.id, o.order_no
  from production_order o
  join route_revision anchor on anchor.id = o.route_revision_id and anchor.code like '%LEGACY%'
)
update production_order o
set route_revision_id = r.id, updated_at = now()
from po
join kh on kh.wf = po.order_no
join route_revision r on r.code = kh.cpdm || '#' || kh.pmno
where o.id = po.id;

-- 自检
do $$
declare a int; b int; c int;
begin
  select count(*) into a from production_order o join route_revision r on r.id=o.route_revision_id where r.code ~ '^[^#]+#[^#]+$';
  select count(*) into b from production_order o join route_revision r on r.id=o.route_revision_id where r.code like '%LEGACY%';
  select count(*) into c from production_order;
  raise notice '回填后：真实路线=%，锚点=%，工单总数=%', a, b, c;
  if a + b <> c then raise exception '工单路线引用出现未分类行：% + % <> %', a, b, c; end if;
end $$;

commit;
