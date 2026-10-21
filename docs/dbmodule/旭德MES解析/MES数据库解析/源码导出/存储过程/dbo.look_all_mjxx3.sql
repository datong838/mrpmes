-- dbo.look_all_mjxx3  [SQL_STORED_PROCEDURE]  created=2021-08-28 12:31:19  modified=2024-07-18 20:56:14  params=7  encrypted=0
CREATE PROCEDURE [dbo].[look_all_mjxx3] 
@rksjStart datetime,
@rksjEnd datetime,
@khdm varchar(16),
@mjxh varchar(16),
@mjzt varchar(2),
@mjgg varchar(60),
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
		    pubclxx.clmc   
		   
		   from  clshdnr left join clshdml on clshdnr.shdh=clshdml.shdh
					  left join pubkhxx on pubkhxx.khdm=clshdml.gysdm
					  left join pubclxx on clshdnr.cldm=pubclxx.cldm
		   where clshdml.rksj>=@rksjStart
		        and clshdml.rksj<=@rksjEnd 
		        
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
		    pubclxx.clmc   
		   
		   from  clshdnr left join clshdml on clshdnr.shdh=clshdml.shdh
					  left join pubkhxx on pubkhxx.khdm=clshdml.gysdm
					  left join pubclxx on clshdnr.cldm=pubclxx.cldm
		   where case when @mjzt='' then @mjzt else clshdnr.mjzt end =@mjzt 
		        and case when @mjxh='all' then @mjxh else clshdnr.cldm end =@mjxh	
		        and case when @khdm='all' then @khdm else clshdml.gysdm end = @khdm	 
		        and clshdml.rksj>=@rksjStart
		        and clshdml.rksj<=@rksjEnd 
		        and case when @mjgg='' then @mjgg else clshdnr.wlgg end like ('%'+@mjgg+'%')

end	        
if @@error<>0 set @result='00' else set @result='01'
return







