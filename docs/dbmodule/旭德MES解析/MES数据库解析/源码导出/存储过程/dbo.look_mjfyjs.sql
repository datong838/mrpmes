-- dbo.look_mjfyjs  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:48:00  modified=2018-01-30 08:52:46  params=4  encrypted=0



CREATE PROCEDURE [dbo].[look_mjfyjs]
@khdm char(16),
@startdate datetime,
@enddate datetime,
@result char (2) output
AS
declare @jssj datetime
set @jssj=getdate()
select cldm,mjbh,sum(smcx) as smcx,
round(isnull(sum(sccl/1000),0),4) as cldw
into #ddd
from 
(
select clshdnr.cldm,clshdnr.ph as mjbh,
       case when mjsyjl.mjzt='02'  then mjsyjl.produceWeight else 0 end  sccl,
       case when  mjsyjl.mjzt='01' then 1 else 0 end as smcx
       from  clshdnr 
             left join clshdml on clshdnr.shdh=clshdml.shdh
             left join mjsyjl as jl on jl.mjbh=clshdnr.ph and jl.cldm=clshdnr.cldm and (jl.mjzt='03' or jl.mjzt='08') 
                               and  jl.zdrq>=clshdml.rksj 
                  left join mjsyjl on clshdnr.cldm=mjsyjl.cldm 
                               and ltrim(rtrim(clshdnr.ph))=ltrim(rtrim(mjsyjl.mjbh)) 
                               and mjsyjl.zdrq>=clshdml.rksj    
                               and mjsyjl.zdrq<=isnull(jl.zdrq,@jssj)
                  left join cljhcgdnr on clshdnr.ph=cljhcgdnr.mjbh and cljhcgdnr.cldm=clshdnr.cldm            
                  where clshdnr.modalFlag = 1 and ( clshdml.gysdm=@khdm or @khdm='all' ) 
                  and clshdml.rksj>=@startdate and  clshdml.rksj<=@enddate 
                  and isnull(clshdnr.sl,0)>0 
      union all	
	select clshdnr.cldm,clshdnr.ph,
		   case when a.modelFunction ='生产' then 
		     (a.stickQuantity*a.stickLen*a.stickDiameter/2*a.stickDiameter/2*3.1415926)*2.7*0.7/1000/1000 else 0 end as sccl,
		   case when a.modelFunction ='试模' then 1 else 0 end as smcx
		   from  clshdnr left join clshdml on clshdnr.shdh=clshdml.shdh
					  left join cljhcgdnr on clshdnr.ph=cljhcgdnr.mjbh and cljhcgdnr.cldm=clshdnr.cldm    
					  left join produceFinishDetails  a on 
					  clshdnr.ph=a.mjbh and a.finishDate>=dateadd(day,-3,clshdml.rksj) 
	where clshdnr.modalFlag = 1 and ( clshdml.gysdm=@khdm or @khdm='all' ) 
		  and clshdml.rksj>=@startdate
		  and clshdml.rksj<=@enddate
)
as c    
group by cldm,mjbh

select  mjbh,gg,khjc,rksj,smcx,cldw,
ysqx,gysdm,cldm,yddw,dhjg,jssj,bfsj,cgqx,jhsmcs
into #ccc
from (
select a.cldm,a.cldw,a.mjbh,a.smcx,b.wlgg gg,d.khjc,c.rksj rksj,
  b.ysqx,c.gysdm,b.ydcl/1000 yddw,
       ltrim(str(b.dj/b.sl,15,2)) dhjg,
       isnull(jl.zdrq,@jssj) as jssj,
       case when jl.zdrq is null 
                then case when b.modalstate = 0 then c.rksj else @jssj end
            else jl.zdrq 
       end  bfsj,e.cgqx,e.smcs jhsmcs     
from #ddd a
  left join clshdnr b on a.mjbh = b.ph and a.cldm=b.cldm
  left join clshdml c on b.shdh=c.shdh
  left join pubkhxx d on c.gysdm=d.khdm
  left join mjsyjl as jl on jl.mjbh=b.ph and jl.cldm=b.cldm and (jl.mjzt='03' or jl.mjzt='08') 
                               and  jl.zdrq>=c.rksj 
  left join cljhcgdnr e on b.ph=e.mjbh and e.cldm=a.cldm 
   where b.modalFlag = 1 and ( c.gysdm=@khdm or @khdm='all' ) 
                  and c.rksj>=@startdate and  c.rksj<=@enddate 
                  and isnull(b.sl,0)>0  
                                         
) as p

select cgqx,jhsmcs,mjbh,cldm,gg,khjc,gysdm,rksj,smcx,ysqx,yddw,cldw,dhjg,
case when (mjzt='03' or mjzt='08') then bfsj else null end bfsj,
case when DATEDIFF(DAY,cgqx,rksj ) <=0 then 0
  else DATEDIFF(DAY,cgqx,rksj ) 
end  delayDays,
case when (mjzt = '03' or mjzt='08') then
          case when  DATEADD(month,6,rksj)<=bfsj  then dhjg else jsmjfy end 
     else  case when  DATEADD(month,6,rksj)<=jssj  then dhjg else jsmjfy end 
end jsmjfy
,jssj as endjsrq,mjzt from
(
select distinct #ccc.mjbh,#ccc.gg,#ccc.khjc,#ccc.rksj,#ccc.smcx,#ccc.jhsmcs,#ccc.cgqx,
#ccc.cldw,#ccc.ysqx ,#ccc.gysdm,#ccc.cldm,#ccc.yddw,#ccc.dhjg,#ccc.jssj,#ccc.bfsj,
 case when  #ccc.yddw=0 then #ccc.dhjg else
       case when   #ccc.dhjg*#ccc.cldw/case when #ccc.yddw=0 then 3 else #ccc.yddw  end>#ccc.dhjg  then round(#ccc.dhjg,2) 
            else round(#ccc.dhjg*#ccc.cldw/case when #ccc.yddw=0 then 3 else #ccc.yddw  end,2) 
       end
 end  as jsmjfy,
 case 
      when exists (select * from mjsyjl where mjsyjl.cldm=#ccc.cldm 
                      and mjsyjl.mjbh=#ccc.mjbh and (mjzt='03' or mjzt='08') ) or
				  exists(select * from clshdnr where clshdnr.cldm=#ccc.cldm 
                      and clshdnr.ph=#ccc.mjbh and modalState=0 )
           then '03' else  '01' end as mjzt
 from #ccc
) as d
 order by rksj
drop table #ccc
drop table #ddd
if @@error<>0 set @result='00' else set @result='01' 
return