-- dbo.look_clcxfl  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:47:59  modified=2016-04-06 10:58:22  params=2  encrypted=0




CREATE PROCEDURE [dbo].[look_clcxfl] 
@kjqj char(6),
@result char(2) output
AS
declare @ksrq datetime
declare @jsrq datetime
declare @jszcx float
declare @pdbzcx float
declare @tzxh float
select @ksrq=ksrq,@jsrq=jsrq from kjqj where qj=@kjqj
--调整当月发出差异
select clckdnr.ckbmdm,clckdnr.cldm ,clckdnr.csj as csj ,clckdnr.sl as sl
 ,10000*myclkcpdbml.clcy*clckdnr.sl/
  case when myclkcpdbml.dbsl>=0 then
     case when  myclkcpdbml.sykcsl+myclkcpdbml.bygrsl-myclkcpdbml.bykcsl=0  then 1
          when    myclkcpdbml.sykcsl+myclkcpdbml.bygrsl-myclkcpdbml.bykcsl<>0 then  myclkcpdbml.sykcsl+myclkcpdbml.bygrsl-myclkcpdbml.bykcsl
     end
   else
    case when  myclkcpdbml.sykcsl+myclkcpdbml.bygrsl+abs(myclkcpdbml.dbsl)-myclkcpdbml.bykcsl=0  then 1
         when    myclkcpdbml.sykcsl+myclkcpdbml.bygrsl+abs(myclkcpdbml.dbsl)-myclkcpdbml.bykcsl<>0 then  myclkcpdbml.sykcsl+myclkcpdbml.bygrsl+abs(myclkcpdbml.dbsl)-myclkcpdbml.bykcsl
     end  
  end
  as  clcy,
  case when len(rtrim(ltrim(clckdnr.pldh)))=0  and rtrim(clckdnr.cklx)='01' then '05'
       else clckdnr.cklx
  end 
  as cklx
  into #ccc
  from ( clckdnr left  join myclkcpdbml on clckdnr.cldm=myclkcpdbml.cldm and myclkcpdbml.kjqj=@kjqj 
    and ltrim(rtrim(clckdnr.ckbmdm))=ltrim(rtrim(myclkcpdbml.bmdm)))
  where  clckdnr.lysj>=@ksrq and clckdnr.lysj<=@jsrq

--获取分配总差异
 select @jszcx=round(sum(zcx),2) from (
 select pubdmxx.msxx,round(sum(#ccc.csj),2) as zxh,sum(sl) as sl ,round(sum(clcy)/10000,2) as zcx from
  (#ccc left join pubdmxx on pubdmxx.id=#ccc.cklx and pubdmxx.lb='CKLX')
   group by pubdmxx.msxx
  union --调整以前月份价格差异 
 select  '调整以前月份价格差异' as msxx,null as zxh,null as sl,round(sum(clcy),2) as zcx from myclkcpdbml
 where sykcsl+bygrsl-bykcsl=0 and kjqj=@kjqj ) as ccx

--获取盘点表总差异
select @pdbzcx=round(sum(clcy),2) from myclkcpdbml where kjqj=@kjqj
--获取总出库金额
select @tzxh=sum(csj) from clckdnr where lysj>=@ksrq and lysj<=@jsrq
--没有计算误差
if @jszcx=@pdbzcx 
 begin
   select pubdmxx.id,pubdmxx.msxx,round(sum(#ccc.csj),2) as zxh,sum(sl) as sl ,round(sum(clcy)/10000,2) as zcx from
   (#ccc left join pubdmxx on pubdmxx.id=#ccc.cklx and pubdmxx.lb='CKLX')
    group by pubdmxx.msxx,pubdmxx.id
   union    --调整以前月份价格差异
   select '8999'as id, '调整以前月份价格差异' as msxx,null as zxh,null as sl,round(sum(clcy),2) as zcx from myclkcpdbml
   where sykcsl+bygrsl-bykcsl=0 and kjqj=@kjqj 
   union
   select '9999' as id,'差异合计' as msxx,null as zxh,null as sl,round(@pdbzcx,2) as zcx
   order by id
 end

--有计算误差
if @jszcx<>@pdbzcx 
 begin
   select pubdmxx.id,pubdmxx.msxx,round(sum(#ccc.csj),2) as zxh,sum(sl) as sl ,round(sum(clcy)/10000,2) as zcx from
   (#ccc left join pubdmxx on pubdmxx.id=#ccc.cklx and pubdmxx.lb='CKLX')
    group by pubdmxx.msxx,pubdmxx.id
   union    --调整以前月份价格差异
   select '8999' as id, '调整以前月份价格差异' as msxx,null as zxh,null as sl,round(sum(clcy),2) as zcx from myclkcpdbml
   where sykcsl+bygrsl-bykcsl=0 and kjqj=@kjqj 
   union
   select '9999' as id,'计算误差' as msxx ,null as zxh, null as sl ,round(@pdbzcx-@jszcx,2) as zcx
   union
   select '999999' as id,'小计' as msxx,round(@tzxh,2) as zxh,null as sl,round(@pdbzcx,2) as zcx
   order by id
 end

if @@error<>0
 begin
 set @result='00' 
 end
else
 begin
 set @result='01'
 end

















