-- dbo.look_order_store  [SQL_STORED_PROCEDURE]  created=2018-09-16 16:25:49  modified=2018-09-16 16:25:49  params=6  encrypted=0






create PROCEDURE [dbo].[look_order_store] 
@rksjStart datetime,
@rksjEnd datetime,
@khdm varchar(16),
@mjxh varchar(16),
@mjzt varchar(2),
@result char(2) output
AS
--mjzt:'01'试模及待试模
--     '02'正常使用
--     '03'报废
--     '08'申请报废
--     '09'模具在外
declare @bfsj datetime
set @bfsj=getdate()
--先搜索待试模数据
if @mjzt = '' 
begin
	select storePosition,rtrim(mjbh) mjbh,gg,khjc,rksj,sum(smcx) as smcx,
		   round(sum(sccl)/1000,4) as cldw,
		   ysqx ,gysdm,rtrim(cldm) cldm ,bz,bfsj,sfbf,sfsq 
	into #ccc
	from 
	(
	select clshdnr.storePosition,clshdnr.cldm,clshdnr.ph as mjbh,clshdml.gysdm,
		   clshdml.rksj,pubkhxx.khjc,clshdnr.wlgg gg ,clshdnr.ysqx as ysqx,clshdnr.bz,
		   case when mjsyjl.mjzt='02' then mjsyjl.produceWeight else 0 end as sccl,
		   case when  mjsyjl.mjzt='01' then 1 else 0 end as smcx,isnull(jl.zdrq,@bfsj) as bfsj,
		   case when  jl.zdrq is null then case when clshdnr.modalState =0 then 'yes' else 'no' end else 'yes' end as sfbf , -- newid() as xxxcx ,
		   case when  ml.zdrq is null then 'no' else 'yes' end as sfsq
		   from ((((( clshdnr left join clshdml on clshdnr.shdh=clshdml.shdh)
					  left join pubkhxx on pubkhxx.khdm=clshdml.gysdm)
					  left join mjsyjl as jl on jl.mjbh=clshdnr.ph and jl.cldm=clshdnr.cldm and jl.mjzt='03' and jl.zdrq>=clshdml.rksj) 
					  left join mjsyjl as ml on ml.mjbh=clshdnr.ph and ml.cldm=clshdnr.cldm and ml.mjzt='08' and ml.zdrq>=clshdml.rksj)                  
					  left join mjsyjl on clshdnr.cldm=mjsyjl.cldm 
					  and clshdnr.ph=mjsyjl.mjbh and mjsyjl.zdrq>=dateadd(day,-3,clshdml.rksj) and mjsyjl.zdrq<isnull(jl.zdrq,@bfsj))
	where clshdnr.modalFlag = 1
		  and clshdml.rksj>=@rksjstart
		  and clshdml.rksj<=@rksjend
		  and (@khdm = 'all' or clshdml.gysdm = @khdm)
		  and (@mjxh = 'all' or clshdnr.ph like '%'+@mjxh+'%')
    union all
    select clshdnr.storePosition,clshdnr.cldm,clshdnr.ph as mjbh,clshdml.gysdm,
		   clshdml.rksj,pubkhxx.khjc,clshdnr.wlgg gg ,clshdnr.ysqx as ysqx,clshdnr.bz,
		   case when  a.modelFunction='生产' then (a.stickQuantity*a.stickLen*a.stickDiameter/2*a.stickDiameter/2*3.1415926)*2.7*0.7/1000/1000  else 0 end as sccl,
		   case when  a.modelFunction ='试模' then 1 else 0 end as smcx,isnull(jl.zdrq,@bfsj) as bfsj,
		   case when  jl.zdrq is null then case when clshdnr.modalState =0 then 'yes' else 'no' end else 'yes' end as sfbf , -- newid() as xxxcx ,
		   case when  ml.zdrq is null then 'no' else 'yes' end as sfsq
		   from ((((( clshdnr left join clshdml on clshdnr.shdh=clshdml.shdh)
					  left join pubkhxx on pubkhxx.khdm=clshdml.gysdm)
					  left join mjsyjl as jl on jl.mjbh=clshdnr.ph and jl.cldm=clshdnr.cldm and jl.mjzt='03' and jl.zdrq>=clshdml.rksj) 
					  left join mjsyjl as ml on ml.mjbh=clshdnr.ph and ml.cldm=clshdnr.cldm and ml.mjzt='08' and ml.zdrq>=clshdml.rksj)                  
					  left join produceFinishDetails a on 
					  clshdnr.ph=a.mjbh and a.finishDate>=dateadd(day,-3,clshdml.rksj) and a.finishDate<isnull(jl.zdrq,@bfsj))
	where clshdnr.modalFlag = 1
		  and clshdml.rksj>=@rksjstart
		  and clshdml.rksj<=@rksjend
		  and (@khdm = 'all' or clshdml.gysdm = @khdm)
		  and (@mjxh = 'all' or clshdnr.ph like '%'+@mjxh+'%')		  
	)
	as c    
	group by storePosition,cldm,mjbh,gysdm, rksj,khjc,gg,ysqx,bz,bfsj,sfbf,sfsq
  select distinct #ccc.*,
    case when sfbf='yes' then '03' 
      else
        case when sfsq ='yes' then '08'
           else  '02'
        end 
      end as tt,#ccc.cldm mjzt ,#ccc.cldm iOut,cldw sjmz,cldw llmz  
  from #ccc 
  order by #ccc.mjbh
  drop table #ccc
end
if @mjzt = '03' 
begin
	select storePosition,rtrim(mjbh) mjbh,gg,khjc,rksj,sum(smcx) as smcx,
		   round(sum(sccl)/1000,4) as cldw,
		   ysqx ,gysdm,rtrim(cldm) cldm ,bz,bfsj,sfbf,sfsq 
	into #ddd
	from 
	(
	select clshdnr.storePosition,clshdnr.cldm,clshdnr.ph as mjbh,clshdml.gysdm,
		   clshdml.rksj,pubkhxx.khjc,clshdnr.wlgg gg ,clshdnr.ysqx as ysqx,clshdnr.bz,
		   case when mjsyjl.mjzt='02' then mjsyjl.produceWeight else 0 end as sccl,
		   case when  mjsyjl.mjzt='01' then 1 else 0 end as smcx,null bfsj,
		   'yes' sfbf , -- newid() as xxxcx ,
		   null sfsq
		   from  clshdnr left join clshdml on clshdnr.shdh=clshdml.shdh
					  left join pubkhxx on pubkhxx.khdm=clshdml.gysdm
					--  left join mjsyjl as jl on jl.mjbh=clshdnr.ph and jl.cldm=clshdnr.cldm and jl.mjzt='03' and jl.zdrq>=clshdml.rksj 
					  left join mjsyjl on clshdnr.cldm=mjsyjl.cldm 
					  and clshdnr.ph=mjsyjl.mjbh and mjsyjl.zdrq>=dateadd(day,-3,clshdml.rksj) --and mjsyjl.zdrq<isnull(jl.zdrq,@bfsj)
	where clshdnr.modalFlag = 1
		  and clshdml.rksj>=@rksjstart
		  and clshdml.rksj<=@rksjend
		  and (@khdm = 'all' or clshdml.gysdm = @khdm)
		  and (@mjxh = 'all' or clshdnr.ph like '%'+@mjxh+'%')
          and (clshdnr.modalState=0 or exists(select * from mjsyjl as jl where jl.mjbh=clshdnr.ph and jl.cldm=clshdnr.cldm and jl.mjzt='03' and jl.zdrq>=clshdml.rksj ))
	union all
	
	select clshdnr.storePosition,clshdnr.cldm,clshdnr.ph as mjbh,clshdml.gysdm,
		   clshdml.rksj,pubkhxx.khjc,clshdnr.wlgg gg ,clshdnr.ysqx as ysqx,clshdnr.bz,
		   case when a.modelFunction ='生产' then 
		     (a.stickQuantity*a.stickLen*a.stickDiameter/2*a.stickDiameter/2*3.1415926)*2.7*0.7/1000/1000 else 0 end as sccl,
		   case when a.modelFunction ='试模' then 1 else 0 end as smcx,null bfsj,
		   'yes' sfbf , -- newid() as xxxcx ,
		   null sfsq
		   from  clshdnr left join clshdml on clshdnr.shdh=clshdml.shdh
					  left join pubkhxx on pubkhxx.khdm=clshdml.gysdm
					--  left join mjsyjl as jl on jl.mjbh=clshdnr.ph and jl.cldm=clshdnr.cldm and jl.mjzt='03' and jl.zdrq>=clshdml.rksj 
					  left join produceFinishDetails  a on  
					   clshdnr.ph=a.mjbh and a.finishDate>=dateadd(day,-3,clshdml.rksj) --and mjsyjl.zdrq<isnull(jl.zdrq,@bfsj)
	where clshdnr.modalFlag = 1
		  and clshdml.rksj>=@rksjstart
		  and clshdml.rksj<=@rksjend
		  and (@khdm = 'all' or clshdml.gysdm = @khdm)
		  and (@mjxh = 'all' or clshdnr.ph like '%'+@mjxh+'%')
          and (clshdnr.modalState=0 or exists(select * from mjsyjl as jl where jl.mjbh=clshdnr.ph and jl.cldm=clshdnr.cldm and jl.mjzt='03' and jl.zdrq>=clshdml.rksj ))
	)
	as c    
	group by storePosition,cldm,mjbh,gysdm, rksj,khjc,gg,ysqx,bz,bfsj,sfbf,sfsq
    select distinct #ddd.*,
    case when sfbf='yes' then '03' 
      else
        case when sfsq ='yes' then '08'
           else  '02'
        end 
      end as tt,#ddd.cldm mjzt ,#ddd.cldm iOut,cldw sjmz,cldw llmz  
  from #ddd 
  order by #ddd.mjbh
  drop table #ddd
end

if @mjzt = '08' 
begin
	select storePosition,rtrim(mjbh) mjbh,gg,khjc,rksj,sum(smcx) as smcx,
		   round(sum(sccl)/1000,4) as cldw,
		   ysqx ,gysdm,rtrim(cldm) cldm ,bz,bfsj,sfbf,sfsq 
	into #eee
	from 
	(
	select clshdnr.storePosition,clshdnr.cldm,clshdnr.ph as mjbh,clshdml.gysdm,
		   clshdml.rksj,pubkhxx.khjc,clshdnr.wlgg gg ,clshdnr.ysqx as ysqx,clshdnr.bz,
		   case when mjsyjl.mjzt='02' then mjsyjl.produceWeight else 0 end as sccl,
		   case when  mjsyjl.mjzt='01' then 1 else 0 end as smcx,null bfsj,
		   'no' sfbf , -- newid() as xxxcx ,
		   'yes' sfsq
		   from  mjsyjl ml,clshdnr left join clshdml on clshdnr.shdh=clshdml.shdh
					  left join pubkhxx on pubkhxx.khdm=clshdml.gysdm
					  left join mjsyjl on clshdnr.cldm=mjsyjl.cldm 
					  and clshdnr.ph=mjsyjl.mjbh and mjsyjl.zdrq>=dateadd(day,-3,clshdml.rksj) --and mjsyjl.zdrq<isnull(jl.zdrq,@bfsj)
	where clshdnr.modalFlag = 1
		  and clshdml.rksj>=@rksjstart
		  and clshdml.rksj<=@rksjend
		  and (@khdm = 'all' or clshdml.gysdm = @khdm)
		  and (@mjxh = 'all' or clshdnr.ph like '%'+@mjxh+'%')
          --and  exists( select * from mjsyjl  ml where ml.mjbh=clshdnr.ph and ml.cldm=clshdnr.cldm and ml.mjzt='08' and ml.zdrq>=clshdml.rksj )
          and ml.mjbh=clshdnr.ph and ml.cldm=clshdnr.cldm and ml.mjzt='08' and ml.zdrq>=clshdml.rksj
    union all
    select clshdnr.storePosition,clshdnr.cldm,clshdnr.ph as mjbh,clshdml.gysdm,
		   clshdml.rksj,pubkhxx.khjc,clshdnr.wlgg gg ,clshdnr.ysqx as ysqx,clshdnr.bz,
		   case when a.modelFunction ='生产' then 
		     (a.stickQuantity*a.stickLen*a.stickDiameter/2*a.stickDiameter/2*3.1415926)*2.7*0.7/1000/1000 else 0 end as sccl,
		   case when a.modelFunction ='试模' then 1 else 0 end as smcx,null bfsj,
		   'no' sfbf , -- newid() as xxxcx ,
		   'yes' sfsq
		   from  mjsyjl ml,clshdnr left join clshdml on clshdnr.shdh=clshdml.shdh
					  left join pubkhxx on pubkhxx.khdm=clshdml.gysdm
					  left join produceFinishDetails a on
					  clshdnr.ph=a.mjbh and a.finishDate>=dateadd(day,-3,clshdml.rksj) --and mjsyjl.zdrq<isnull(jl.zdrq,@bfsj)
	where clshdnr.modalFlag = 1
		  and clshdml.rksj>=@rksjstart
		  and clshdml.rksj<=@rksjend
		  and (@khdm = 'all' or clshdml.gysdm = @khdm)
		  and (@mjxh = 'all' or clshdnr.ph like '%'+@mjxh+'%')
          --and  exists( select * from mjsyjl  ml where ml.mjbh=clshdnr.ph and ml.cldm=clshdnr.cldm and ml.mjzt='08' and ml.zdrq>=clshdml.rksj )
          and ml.mjbh=clshdnr.ph and ml.cldm=clshdnr.cldm and ml.mjzt='08' and ml.zdrq>=clshdml.rksj      
          
	)
	as c    
	group by storePosition,cldm,mjbh,gysdm, rksj,khjc,gg,ysqx,bz,bfsj,sfbf,sfsq
   select distinct #eee.*,
    case when sfbf='yes' then '03' 
      else
        case when sfsq ='yes' then '08'
           else  '02'
        end 
      end as tt,#eee.cldm mjzt ,#eee.cldm iOut,cldw sjmz,cldw llmz  
    from #eee 
    order by #eee.mjbh
    drop table #eee
end

if @mjzt = '02' 
begin
	select storePosition,rtrim(mjbh) mjbh,gg,khjc,rksj,sum(smcx) as smcx,
		   round(sum(sccl)/1000,4) as cldw,
		   ysqx ,gysdm,rtrim(cldm) cldm ,bz,bfsj,sfbf,sfsq 
	into #fff
	from 
	(
	select clshdnr.storePosition,clshdnr.cldm,clshdnr.ph as mjbh,clshdml.gysdm,
		   clshdml.rksj,pubkhxx.khjc,clshdnr.wlgg gg ,clshdnr.ysqx as ysqx,clshdnr.bz,
		   case when mjsyjl.mjzt='02' then mjsyjl.produceWeight else 0 end as sccl,
		   case when  mjsyjl.mjzt='01' then 1 else 0 end as smcx,null bfsj,
		   'no'  sfbf , -- newid() as xxxcx ,
		   'no'  sfsq
		   from  clshdnr left join clshdml on clshdnr.shdh=clshdml.shdh
					  left join pubkhxx on pubkhxx.khdm=clshdml.gysdm
					--  left join mjsyjl as jl on jl.mjbh=clshdnr.ph and jl.cldm=clshdnr.cldm and jl.mjzt='03' and jl.zdrq>=clshdml.rksj) 
					--  left join mjsyjl as ml on ml.mjbh=clshdnr.ph and ml.cldm=clshdnr.cldm and ml.mjzt='08' and ml.zdrq>=clshdml.rksj)                  
					  left join mjsyjl on clshdnr.cldm=mjsyjl.cldm 
					  and clshdnr.ph=mjsyjl.mjbh and mjsyjl.zdrq>=dateadd(day,-3,clshdml.rksj) --and mjsyjl.zdrq<isnull(jl.zdrq,@bfsj)
	where clshdnr.modalFlag = 1
		  and clshdml.rksj>=@rksjstart
		  and clshdml.rksj<=@rksjend
		  and (@khdm = 'all' or clshdml.gysdm = @khdm)
		  and (@mjxh = 'all' or clshdnr.ph like '%'+@mjxh+'%')
          and not exists(select * from  mjsyjl  jl where jl.mjbh=clshdnr.ph and jl.cldm=clshdnr.cldm and jl.mjzt='03' and jl.zdrq>=clshdml.rksj) 
          and not exists( select * from mjsyjl  ml where ml.mjbh=clshdnr.ph and ml.cldm=clshdnr.cldm and ml.mjzt='08' and ml.zdrq>=clshdml.rksj)
    union all
    select clshdnr.storePosition,clshdnr.cldm,clshdnr.ph as mjbh,clshdml.gysdm,
		   clshdml.rksj,pubkhxx.khjc,clshdnr.wlgg gg ,clshdnr.ysqx as ysqx,clshdnr.bz,
		    case when a.modelFunction ='生产' then 
		     (a.stickQuantity*a.stickLen*a.stickDiameter/2*a.stickDiameter/2*3.1415926)*2.7*0.7/1000/1000 else 0 end as sccl,
		   case when a.modelFunction ='试模' then 1 else 0 end as smcx,null bfsj,
		   'no'  sfbf , -- newid() as xxxcx ,
		   'no'  sfsq
		   from  clshdnr left join clshdml on clshdnr.shdh=clshdml.shdh
					  left join pubkhxx on pubkhxx.khdm=clshdml.gysdm
					  left join produceFinishDetails a on  
					   clshdnr.ph=a.mjbh and a.finishDate>=dateadd(day,-3,clshdml.rksj) --and mjsyjl.zdrq<isnull(jl.zdrq,@bfsj)
	where clshdnr.modalFlag = 1
		  and clshdml.rksj>=@rksjstart
		  and clshdml.rksj<=@rksjend
		  and (@khdm = 'all' or clshdml.gysdm = @khdm)
		  and (@mjxh = 'all' or clshdnr.ph like '%'+@mjxh+'%')
          and not exists(select * from  mjsyjl  jl where jl.mjbh=clshdnr.ph and jl.cldm=clshdnr.cldm and jl.mjzt='03' and jl.zdrq>=clshdml.rksj) 
          and not exists( select * from mjsyjl  ml where ml.mjbh=clshdnr.ph and ml.cldm=clshdnr.cldm and ml.mjzt='08' and ml.zdrq>=clshdml.rksj)      
	)
	as c    
	group by storePosition,cldm,mjbh,gysdm, rksj,khjc,gg,ysqx,bz,bfsj,sfbf,sfsq
    select distinct #fff.*,
      case when sfbf='yes' then '03' 
        else
          case when sfsq ='yes' then '08'
             else  '02'
          end 
        end as tt,#fff.cldm mjzt ,#fff.cldm iOut,cldw sjmz,cldw llmz  
    from #fff 
    order by #fff.mjbh
    drop table #fff
end

if @mjzt = '09' 
begin
	select storePosition,rtrim(mjbh) mjbh,gg,khjc,rksj,sum(smcx) as smcx,
		   round(sum(sccl)/1000,4) as cldw,
		   ysqx ,gysdm,rtrim(cldm) cldm ,bz,bfsj,sfbf,sfsq 
	into #gggg
	from 
	(
	select storePosition,clshdnr.cldm,clshdnr.ph as mjbh,clshdml.gysdm,
		   clshdml.rksj,pubkhxx.khjc,clshdnr.wlgg gg ,clshdnr.ysqx as ysqx,clshdnr.bz,
		   case when mjsyjl.mjzt='02' then mjsyjl.produceWeight else 0 end as sccl,
		   case when  mjsyjl.mjzt='01' then 1 else 0 end as smcx,isnull(jl.zdrq,@bfsj) as bfsj,
		   case when  jl.zdrq is null then case when clshdnr.modalState =0 then 'yes' else 'no' end else 'yes' end as sfbf , -- newid() as xxxcx ,
		   case when  ml.zdrq is null then 'no' else 'yes' end as sfsq
		   from ((((( clshdnr left join clshdml on clshdnr.shdh=clshdml.shdh)
					  left join pubkhxx on pubkhxx.khdm=clshdml.gysdm)
					  left join mjsyjl as jl on jl.mjbh=clshdnr.ph and jl.cldm=clshdnr.cldm and jl.mjzt='03' and jl.zdrq>=clshdml.rksj) 
					  left join mjsyjl as ml on ml.mjbh=clshdnr.ph and ml.cldm=clshdnr.cldm and ml.mjzt='08' and ml.zdrq>=clshdml.rksj)                  
					  left join mjsyjl on clshdnr.cldm=mjsyjl.cldm 
					  and clshdnr.ph=mjsyjl.mjbh and mjsyjl.zdrq>=dateadd(day,-3,clshdml.rksj) and mjsyjl.zdrq<isnull(jl.zdrq,@bfsj))
	where clshdnr.modalFlag = 1
		  and clshdml.rksj>=@rksjstart
		  and clshdml.rksj<=@rksjend
		  and (@khdm = 'all' or clshdml.gysdm = @khdm)
		  and (@mjxh = 'all' or clshdnr.ph like '%'+@mjxh+'%')
          and exists(select * from modelInOut x where rtrim(x.mjdm) = rtrim(clshdnr.cldm) and rtrim(x.mjbh) = rtrim(clshdnr.ph) and inorout=0)
    union all
    select storePosition,clshdnr.cldm,clshdnr.ph as mjbh,clshdml.gysdm,
		   clshdml.rksj,pubkhxx.khjc,clshdnr.wlgg gg ,clshdnr.ysqx as ysqx,clshdnr.bz,
		   case when a.modelFunction ='生产' then 
		     (a.stickQuantity*a.stickLen*a.stickDiameter/2*a.stickDiameter/2*3.1415926)*2.7*0.7/1000/1000 else 0 end as sccl,
		   case when a.modelFunction ='试模' then 1 else 0 end as smcx,isnull(jl.zdrq,@bfsj) as bfsj,
		   case when  jl.zdrq is null then case when clshdnr.modalState =0 then 'yes' else 'no' end else 'yes' end as sfbf , -- newid() as xxxcx ,
		   case when  ml.zdrq is null then 'no' else 'yes' end as sfsq
		   from ((((( clshdnr left join clshdml on clshdnr.shdh=clshdml.shdh)
					  left join pubkhxx on pubkhxx.khdm=clshdml.gysdm)
					  left join mjsyjl as jl on jl.mjbh=clshdnr.ph and jl.cldm=clshdnr.cldm and jl.mjzt='03' and jl.zdrq>=clshdml.rksj) 
					  left join mjsyjl as ml on ml.mjbh=clshdnr.ph and ml.cldm=clshdnr.cldm and ml.mjzt='08' and ml.zdrq>=clshdml.rksj)                  
					  left join produceFinishDetails a on 
					  clshdnr.ph=a.mjbh and a.finishDate>=dateadd(day,-3,clshdml.rksj) and a.finishDate<isnull(jl.zdrq,@bfsj))
	where clshdnr.modalFlag = 1
		  and clshdml.rksj>=@rksjstart
		  and clshdml.rksj<=@rksjend
		  and (@khdm = 'all' or clshdml.gysdm = @khdm)
		  and (@mjxh = 'all' or clshdnr.ph like '%'+@mjxh+'%')
          and exists(select * from modelInOut x where rtrim(x.mjdm) = rtrim(clshdnr.cldm) and rtrim(x.mjbh) = rtrim(clshdnr.ph) and inorout=0)      
	)
	as c    
	group by storePosition,cldm,mjbh,gysdm, rksj,khjc,gg,ysqx,bz,bfsj,sfbf,sfsq
  select distinct #gggg.*,
    case when sfbf='yes' then '03' 
      else
        case when sfsq ='yes' then '08'
           else  '02'
        end 
      end as tt,#gggg.cldm mjzt ,#gggg.cldm iOut,cldw sjmz,cldw llmz  
  from #gggg 
  order by #gggg.mjbh
  drop table #gggg
end




if @@error<>0 set @result='00' else set @result='01'
return







