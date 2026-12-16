-- ============================================================
-- w2_route_granularity.sql —— W2 数据部分（可重入，单事务）
--
-- 做什么：
--   ① 把 16,420 条「型号#工序序号#模号」（一工序一路线）收敛成 1,386 条「型号#模号」路线；
--   ② 把 16,347 条 route_step **保留 id** 改挂到正确路线上，step_no = 源 pmFollowOrder；
--   ③ 删掉 16,587 条已无工序、无外键引用的旧路线；
--   ④ 保留不动：1 条 LEGACY 锚点路线 + 锚点上的 73 个工序（69,322 条作业全挂它）
--      + 73 条原码无工序序号的占位工序（工序类型本身是 LEGACY_DEFAULT_operation_type）。
--
-- 为什么不能删表重建：route_step 被 9 张表 17 条外键引用，work_operation 69,322/69,322 行全在引用
-- （RESTRICT）。保留 id 改父，作业引用零影响。
--
-- 幂等：路线 id 由 md5(code) 确定性生成，重复跑不会产生新 id；insert 用 on conflict do nothing。
-- 回滚：dist/backup-w2-route-<date>.sql 恢复两张表（含唯一键回退脚本见 0012 注释）。
-- ============================================================
\set ON_ERROR_STOP on
set client_min_messages = warning;
begin;

-- 0) 解析：现行工序 → (型号, 工序序号, 模号)。code 形如 `XD-01-0042#7#0101`
create temp table w2_step_map on commit drop as
select s.id as step_id,
       split_part(r.code, '#', 1) as wlxh,
       split_part(r.code, '#', 2)::int as step_no,
       split_part(r.code, '#', 3) as pmno
from route_step s
join route_revision r on r.id = s.route_revision_id
where r.code ~ '^[^#]+#[0-9]+#[^#]+$';

-- 1) 型号 → 规格版本（沿用库内已解析结果：861 个型号各自单值，且 spec.code = 型号）
create temp table w2_spec_map on commit drop as
select split_part(code, '#', 1) as wlxh, min(spec_revision_id::text)::uuid as spec_revision_id
from route_revision
where code ~ '^[^#]+#[0-9]+#[^#]+$'
group by 1;

-- 2) 建路线：一条 = (型号, 模号)
insert into route_revision (id, tenant_id, spec_revision_id, revision_no, code, status)
select md5('w2route:' || x.wlxh || '#' || x.pmno)::uuid,
       '11111111-1111-4111-8111-111111111111',
       m.spec_revision_id,
       1,
       x.wlxh || '#' || x.pmno,
       'draft'
from (select distinct wlxh, pmno from w2_step_map) x
join w2_spec_map m on m.wlxh = x.wlxh
on conflict (tenant_id, spec_revision_id, code, revision_no) do nothing;

-- 3) 改挂工序（id 不动，只改父与序号）
update route_step s
set route_revision_id = md5('w2route:' || m.wlxh || '#' || m.pmno)::uuid,
    step_no = m.step_no,
    updated_at = now()
from w2_step_map m
where s.id = m.step_id
  and (s.route_revision_id <> md5('w2route:' || m.wlxh || '#' || m.pmno)::uuid
       or s.step_no <> m.step_no);

-- 4) 删旧路线（只删「非锚点 + 不在新集合 + 已无工序挂载」的）
delete from route_revision r
where r.code not like '%LEGACY%'
  and r.code not in (select m.wlxh || '#' || m.pmno from w2_step_map m)
  and not exists (select 1 from route_step s where s.route_revision_id = r.id);

-- 5) 事务内自检（不通过就整事务回滚）
do $$
declare
  v_routes int; v_steps int; v_bad int; v_ops int;
begin
  select count(*) into v_routes from route_revision where code ~ '^[^#]+#[^#]+$';
  select count(*) into v_steps  from route_step;
  select count(*) into v_bad from (
    select route_revision_id from route_step group by 1
    having min(step_no) <> 1 or max(step_no) <> count(*)
  ) z;
  select count(*) into v_ops from work_operation w
    left join route_step s on s.id = w.route_step_id and s.tenant_id = w.tenant_id
    where s.id is null;

  raise notice '自检：新形态路线=%（应 1386）  工序=%（应 16493）  序号断档路线=%（预期 1：锚点）  作业引用悬空=%（应 0）',
    v_routes, v_steps, v_bad, v_ops;
  raise notice '保留：占位路线（型号##模号，工序为 LEGACY 占位）=%',
    (select count(*) from route_revision where code like '%##%');

  if v_routes <> 1386 then raise exception '路线数不是 1386：%', v_routes; end if;
  if v_steps  <> 16493 then raise exception '工序数不是 16493：%', v_steps; end if;
  if v_ops    <> 0     then raise exception '作业引用出现悬空：%', v_ops; end if;
end $$;

commit;
