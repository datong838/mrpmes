-- dbo.look_all_mjxx4  [SQL_STORED_PROCEDURE]  created=2025-04-12 14:56:25  modified=2025-04-17 09:59:56  params=9  encrypted=0

CREATE PROCEDURE [dbo].[look_all_mjxx4] 
@rksjStart datetime,
@rksjEnd datetime,
@khdm varchar(16),
@mjxh varchar(16),
@mjzt varchar(2),
@mjgg varchar(60),
@wlxhTestFlag int,
@modalFlag int,
@result char(2) output
AS
--mjzt:'01'试模及待试模
--     '02'正常使用
--     '03'报废
--     '08'申请报废
--     '09'模具在外
declare @bfsj datetime
set @bfsj=getdate()
if (@mjxh='all') and (@khdm='all' ) and (@mjzt='') 
begin
	select clshdnr.storePosition,clshdnr.cldm,clshdnr.ph as mjbh,clshdml.gysdm,
		   clshdml.rksj,pubkhxx.khjc,clshdnr.wlgg gg ,clshdnr.ysqx as ysqx,clshdnr.bz,
		    clshdnr.totalWeight cldw,clshdnr.testCount smcx,clshdnr.bz,
		    case when clshdnr.modalState=1 then null else  clshdnr.bfsj end bfsj,
		    ISNULL(clshdnr.mjzt,'02') mjzt,
		     case when clshdnr.modalState=0 
		         then 'yes'
		         else 'no'
		    end sfbf,
		    case when clshdnr.modalState=1 or clshdnr.mjzt<>'08'  
		         then 'no'
		         else 'yes'
		    end  sfsq,
		    pubclxx.clmc ,pubcllb.cllbmc  
		   
		   from  clshdnr with(nolock) left join clshdml on clshdnr.shdh=clshdml.shdh
					  left join pubkhxx with(nolock) on pubkhxx.khdm=clshdml.gysdm
					  left join pubclxx with(nolock) on clshdnr.cldm=pubclxx.cldm
					  left join pubcllb with(nolock) on clshdnr.cllbdm=pubcllb.cllbdm
		   where clshdml.rksj>=@rksjStart
		        and clshdml.rksj<=@rksjEnd 
		        and case when @modalFlag=1 then 1 else isnull(pubcllb.lbModalFlag,0) end=
		            isnull(pubcllb.lbModalFlag,0)
		        and exists(
		           select s1.modalRolCount
		           from wlmz  s1 with(nolock)
		             left join mjOtherWlxhs s2
		               on s1.wlxh=s2.mainWlxh 
		           where @wlxhTestFlag<=0
		             or(
		              s2.shdh=clshdnr.shdh
		             and s2.cx=clshdnr.cx
		             and ISNULL(s1.pTestFlag,0)=1
		             )
		        )
		        
end	
else
begin
  select clshdnr.storePosition,clshdnr.cldm,clshdnr.ph as mjbh,clshdml.gysdm,
		   cast(clshdml.rksj as date) rksj,pubkhxx.khjc,clshdnr.wlgg gg ,clshdnr.ysqx as ysqx,clshdnr.bz,
		    isnull(clshdnr.totalWeight,0) cldw,isnull(clshdnr.testCount,0) smcx,clshdnr.bz,
		    case when clshdnr.modalState=1 then null else  clshdnr.bfsj end bfsj,
		    clshdnr.mjzt,
		     case when clshdnr.modalState=0 
		         then 'yes'
		         else 'no'
		    end sfbf,
		    case when clshdnr.modalState=1 or clshdnr.mjzt<>'08'  
		         then 'no'
		         else 'yes'
		    end  sfsq,
		    pubclxx.clmc,pubcllb.cllbmc   
		   
		   from  clshdnr left join clshdml with(nolock) on clshdnr.shdh=clshdml.shdh
					  left join pubkhxx with(nolock) on pubkhxx.khdm=clshdml.gysdm
					  left join pubclxx with(nolock) on clshdnr.cldm=pubclxx.cldm
					  left join pubcllb with(nolock) on clshdnr.cllbdm=pubcllb.cllbdm
		   where case when @mjzt='' then @mjzt else clshdnr.mjzt end =@mjzt 
		        and (case when @mjxh='all' then @mjxh else clshdnr.cldm end =@mjxh
		            or exists(
		               select *
		               from mjOtherWlxhs s1
		               where s1.shdh=clshdnr.shdh
		                and s1.cx=clshdnr.cx
		                and s1.otherWlxh=@mjxh
		            ))	
		        and case when @khdm='all' then @khdm else clshdml.gysdm end = @khdm	 
		        and clshdml.rksj>=@rksjStart
		        and clshdml.rksj<=@rksjEnd 
		        and case when @modalFlag=1 then 1 else isnull(pubcllb.lbModalFlag,0) end=
		            isnull(pubcllb.lbModalFlag,0)
		        and case when @mjgg='' then @mjgg else clshdnr.wlgg end like ('%'+@mjgg+'%')
		        and exists(
		           select s1.modalRolCount
		           from wlmz s1 with(nolock)
		             left join mjOtherWlxhs s2
		               on s1.wlxh=s2.mainWlxh 
		           where @wlxhTestFlag<=0
		             or(
		              s2.shdh=clshdnr.shdh
		             and s2.cx=clshdnr.cx
		             and ISNULL(s1.pTestFlag,0)=1
		             )
		        )

end	        
if @@error<>0 set @result='00' else set @result='01'
return







