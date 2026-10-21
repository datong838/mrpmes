-- dbo.look_overMjfyjs  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:48:00  modified=2016-04-06 10:58:23  params=5  encrypted=0



CREATE PROCEDURE [dbo].[look_overMjfyjs]
@khdm char(16),
@startdate datetime,
@enddate datetime,
@cludeFlag char(2),
@result char (2) output
AS
declare @jssj datetime
set @jssj=getdate()
declare @mjbmbs varchar(16)
select @mjbmbs=ltrim(rtrim(msxx)) from pubdmxx where lb='MJBMBS'
select mjbh ,zdrq
into #overModal
from mjsyjl 
where zdrq >=@startdate 
	and zdrq <= @enddate
	and mjzt = '03' 
select cldm,bfsj,khjc,gysdm,clmc,gg,mjbh,rksj,dhjg,jsDate jssj,ysqx,
	isnull(jhcldw, substring(rtrim(c.bz),1,CHARINDEX('/',rtrim(c.bz))-1) ) as yddw,
	isnull(jhsmcs,substring(rtrim(c.bz),CHARINDEX('/',rtrim(c.bz))+1,len(rtrim(c.bz))-CHARINDEX('/',rtrim(c.bz)))) as ydsmcx,
	sum(smcx) smcx,
	round(isnull(sum(sccl*xlen*xr/2*xr/2*3.1415926),0)*2.7*0.7/1000/1000/1000,3) as cldw,
	ycsj*50 ycfy
into #ccc
from (
	select c.cldm,#overModal.zdrq bfsj,j.khjc,c.wlgg  gg,f.clmc,c.gysdm ,a.mjbh,d.rksj,getdate() jsDate,
		DATEADD (month,5,d.rksj) as ysqx ,
		c.bz ,e.cldw jhcldw, e.smcs jhsmcs,
		case when a.mjzt='02' then a.cs5sccl else 0 end sccl,
		case when  a.mjzt='01' then 1 else 0 end smcx,
		a.cs3sbcd xlen,
		a.cs4jccd as xr,
		ltrim(str(c.dj/case when isnull(c.sl,0) = 0 then 1 else c.sl end,15,2)) dhjg,
		case when  DATEDIFF(day,e.cgqx,d.rksj)>0 and len(ltrim(rtrim(e.mjbh)))>4 then  str(DATEDIFF(day,e.cgqx,d.rksj)) else '0' end as ycsj
        
	from clshdnr  c 
        left join #overModal
             on c.ph = #overModal.mjbh 
		left join mjsyjl a
			on ltrim(rtrim(c.ph))=ltrim(rtrim(a.mjbh))
		left join clshdml d
			on  c.shdh=d.shdh
		left join cljhcgdnr e
			on c.ph=e.mjbh and c.cldm=e.cldm 
        left join pubclxx f
		    on c.cldm = f.cldm   
        left join pubkhxx j
            on c.gysdm = j.khdm  
	where a.zdrq>=d.rksj 
		 and  charindex(@mjbmbs,c.cldm)=1 and ( d.gysdm=@khdm or @khdm='all' )      
		 and #overModal.mjbh is not null
) as c
group by  cldm,mjbh,rksj,dhjg,jsDate,ysqx,bz,jhcldw,jhsmcs,gg,clmc,khjc,ycsj,gysdm,bfsj
if(@cludeFlag = 'ys')
begin
	select 
		cldm,bfsj,khjc,gysdm,clmc,gg,mjbh,rksj,dhjg, jssj endjsrq,ysqx,yddw,ydsmcx,smcx,cldw,ycfy,
		case when  smcx-ydsmcx>0 then  (smcx-ydsmcx)*50 else   0 end as smfy,
		case when  yddw=0 then dhjg else
		case when   dhjg*cldw/ case when yddw=0 then 4 else yddw  end>dhjg  then round(dhjg,2) 
            else round(dhjg*cldw/case when yddw=0 then 4 else yddw  end,2) end
       end  as jsmjfy,'03' mjzt
	from #ccc
end
else
begin
	select 
		cldm,bfsj,khjc,gysdm,clmc,gg,mjbh,rksj,dhjg, jssj endjsrq,ysqx,yddw,ydsmcx,smcx,cldw,ycfy,
		case when  smcx-ydsmcx>0 then  (smcx-ydsmcx)*50 else   0 end as smfy,
		case when  yddw=0 then dhjg else
		case when   dhjg*cldw/ case when yddw=0 then 4 else yddw  end>dhjg  then round(dhjg,2) 
            else round(dhjg*cldw/case when yddw=0 then 4 else yddw  end,2) end
       end  as jsmjfy,'03' mjzt
	from #ccc
    where ysqx>=bfsj
end



drop table #ccc
drop table #overModal
if @@error<>0 set @result='00' else set @result='01' 
return