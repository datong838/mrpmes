-- dbo.look_2027innerStore  [SQL_STORED_PROCEDURE]  created=2025-12-21 13:15:23  modified=2025-12-21 14:22:15  params=13  encrypted=0
CREATE PROCEDURE [dbo].[look_2027innerStore]
@wllb varchar(16),
@wldm varchar(30),
@startDate  varchar(10),
@endDate varchar(10),
@bmdm varchar(16),
@gysdm varchar(16),
@mergeStation int,
@mergePh int,
@xsy varchar(16),
@gdy varchar(16),
@storePosition varchar(30),
@pTestFlag int,
@result char(2) output 
as
declare @iDate datetime
set @iDate = getDate()
--不用最终工序显示,用原始工序显示
set @result = '01';
 select f.bmGroupCode, x.gysdm,g.khjc gysmc, e.productWeight singleWeight, f.bmmc,
 case when ISNULL(e.samePmno,'')='' then  e.khcpbm else h.khcpbm end khcpbm,
 x.wlxh wldm,isnull(h.productLength,e.productLength)  iLength,
 case when ISNULL(e.samePmno,'')='' then  isnull(x.pmno,'') else e.samePmno end pmno,
 case when ISNULL(e.samePmno,'')='' then isnull(x.iColor,'') else isnull(h.iColor,e.iColor) end iColor,
 case when ISNULL(e.samePmno,'')='' then e.khdm else h.khdm end khdm,
 case when @mergeStation=1 then '' else  isnull(x.storePosition,'') end station,
   SUM(case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.initQuantity) initQuantity,
   SUM(case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.initReDoQuantity) initReDoQuantity,
   SUM(case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.initBadQuantity) initBadQuantity,
   SUM( case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.inQuantity) inQuantity,
   SUM( case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.inReDoQuantity) inReDoQuantity,
   SUM( case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.inBadQuantity) inBadQuantity,
   SUM(case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.outQuantity) outQuantity,
   SUM(case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.outReDoQuantity) outRedoQuantity,
   SUM(case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.outBadQuantity) outBadQuantity,
   SUM(case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.initQuantity
     +case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*inQuantity
     -case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.outQuantity) lastQuantity,
   SUM(case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.initReDoQuantity
     +case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*inReDoQuantity
     -case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.outReDoQuantity) lastReDoQuantity,
   SUM(case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.initBadQuantity
     +case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*inBadQuantity
     -case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.outBadQuantity) lastBadQuantity,
       
   SUM(x.initQuantity*case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end
        +x.initReDoQuantity*case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end
      --  +x.initBadQuantity*case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end
        +inQuantity*case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end
        +inReDoQuantity*case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end
       -- +inBadQuantity*case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end
        -x.outQuantity*case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end
        -x.outReDoQuantity*case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end
       -- -x.outBadQuantity*case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end
        
       ) lastTotalQuantity,
   case when SUM(x.initQuantity+x.initReDoQuantity+x.initBadQuantity
                 +inQuantity+inReDoQuantity+inBadQuantity
                 -x.outQuantity-x.outReDoQuantity-x.outBadQuantity)=0
        then null
        else SUM(x.initQuantity+inQuantity-x.outQuantity)*e.productWeight 
   end lastWeight,x.bmdm,d.khjc,b.wlmc,c.cllbmc,d.khjc bmmc,upper(case when @mergePh=1 then '' else isnull(x.ph,'') end) ph
from 
(
--期初
/**
select CAST('' as varchar(16)) gysdm, a.ph, a.bmdm,a.cldm wlxh,a.iLength,a.pmno,a.iColor,a.storePos storePosition,
  case when @gysdm='all' then '' else  a.khdm end khdm,
  sum(case when a.qaState=0 then a.hssl else 0 end) initQuantity,
  sum(case when a.qaState=1 then a.hssl else 0 end) initReDoQuantity,
  sum(case when a.qaState=2 then a.hssl else 0 end) initBadQuantity,
  
   0 inQuantity,0 inReDoQuantity,0 inBadQuantity,
   0 outQuantity,0 outReDoQuantity,0 outBadQuantity,
   SUM(a.bykcgrsl) iWeight
from clpdbnr a  with(NOLOCK)
where isnull(a.produceFlag,0) = 1
group by a.ph, a.bmdm,a.cldm,a.iLength,case when @gysdm='all' then '' else a.khdm end,a.pmno,a.iColor,a.storePos
*/
select  gysdm,a.ph,a.bmdm,a.wldm wlxh,a.iLength,a.pmno,a.iColor,a.station storePosition,
   case when @gysdm='all' then '' else  a.khdm end khdm,a.initQuantity,a.initReDoQuantity,a.initBadQuantity,
   a.inQuantity,a.inReDoQuantity,a.inBadQuantity,
   a.outQuantity,a.outRedoQuantity,a.outBadQuantity,
   a.lastWeight
from yearInitStoreForMegerPh a



union all
--成型工序
select '' gysdm, a.ph, a.cataOutputBmdm,a.wldm wlxh,a.iLength,a.pmno pmno,rtrim(isnull(b.iColor,a.iColor)) iColor,a.storePosition,
   case when @gysdm='all' then '' else  b.khdm end khdm,
   sum(case when a.finishDate<@startDate then quantity  else  0 end) initQuantity,
   0 initReDoQuantity,
   0 initBadQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then  quantity else 0 end) inQuantity,
   0 inReDoQuantity,
   0 inBadQuantity,
   0 outQuantity,0 outReDoQuantity,0 outBadQuantity,
   SUM(case when  a.finishDate<=@endDate  then a.weight else 0 end ) iWeight
from produceFinishDetails a  with(NOLOCK)
  left join wlPmNo b with(nolock) on a.wldm=b.wlxh and case when a.pmno='' then 'normalPmno' else a.pmno end=b.pmNO
  left join pubgyxx c on a.gydm=c.gydm
where  ISNULL(a.cataImportBmdm,'')=isnull(a.cataOutputBmdm,'')
  and ISNULL(c.zylx,'')='00'
  and qaState=0
  and a.finishDate>='2025-07-01'
group by a.ph,a.cataOutputBmdm, a.wldm,a.iLength,case when @gysdm='all' then '' else b.khdm end ,a.pmno,
rtrim(isnull(b.iColor,a.iColor)),a.storePosition
--产量不良转合格，合格品增加，减少不良的数；产量不良转报废，不良减少，报废增加
union all
select '' gysdm ,a.ph, a.cataOutputBmdm,a.wldm wlxh,a.iLength,a.pmno pmno,rtrim(isnull(b.iColor,a.iColor)) iColor,a.storePosition,
   case when @gysdm='all' then '' else  b.khdm end khdm,
   sum(case when a.finishDate<@startDate then case when a.qaState=0 then  quantity else 0 end  else  0 end) initQuantity,
   sum(case when a.finishDate<@startDate then quantity   else  0 end*(-1)) initReDoQuantity,
   sum(case when a.finishDate<@startDate then case when a.qaState=2 then  quantity else 0 end  else  0 end) initBadQuantity,
   
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=0 then  quantity else 0 end else 0 end) inQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=1 then  quantity else 0 end else 0 end) inReDoQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=2 then  quantity else 0 end else 0 end) inBadQuantity,
   0 outQuantity,SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then  quantity else 0 end)  outReDoQuantity,0 outBadQuantity,
   0 iWeight
from produceFinishDetails a  with(NOLOCK)
  left join wlPmNo b with(nolock) on a.wldm=b.wlxh and case when a.pmno='' then 'normalPmno' else a.pmno end=b.pmNO
  left join pubgyxx c on a.gydm=c.gydm
where  ISNULL(a.cataImportBmdm,'')=isnull(a.cataOutputBmdm,'')
  and ISNULL(c.zylx,'')<>'00'
  and a.modelFunction='返工'
  and a.finishDate>='2025-07-01'
group by a.ph,a.cataOutputBmdm, a.wldm,a.iLength,case when @gysdm='all' then '' else b.khdm end ,a.pmno,
rtrim(isnull(b.iColor,a.iColor)),a.storePosition
union all
--不良扣除良品
select '' gysdm,a.ph, a.cataOutputBmdm,a.wldm wlxh,a.iLength,a.pmno pmno,rtrim(isnull(b.iColor,a.iColor)) iColor,a.storePosition,
   case when @gysdm='all' then '' else  b.khdm end khdm,
   sum(case when a.finishDate<@startDate then  quantity*(-1)   else  0 end) initQuantity,
   sum(case when a.finishDate<@startDate then case when a.qaState=1 then quantity else 0 end  else  0 end) initReDoQuantity, 
   sum(case when a.finishDate<@startDate then case when a.qaState=2 then quantity else 0 end  else  0 end) initBadQuantity,
   0 inQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=1 then  quantity else 0 end else 0 end) inReDoQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=2 then  quantity else 0 end else 0 end) inReBadQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then quantity  else 0 end) outQuantity,
   0 outReDoQuantity,0 outBadQuantity,
   SUM(case when  a.finishDate<=@endDate  then a.weight*(-1) else 0 end ) iWeight
from produceFinishDetails a  with(NOLOCK)
  left join wlPmNo b with(nolock) on a.wldm=b.wlxh and case when a.pmno='' then 'normalPmno' else a.pmno end=b.pmNO
  left join pubgyxx c on a.gydm=c.gydm
  left join pubbmxx d on a.cataImportBmdm=d.bmdm
where  ISNULL(a.cataImportBmdm,'')=isnull(a.cataOutputBmdm,'')
  and (ISNULL(c.zylx,'')<>'00' or d.bmGroupCode<>'04')
  and qaState<>0
--  and ISNULL(a.sourcePosition,'')=''
  and a.modelFunction<>'返工'
  and a.finishDate>='2025-07-01'
group by a.ph,a.cataOutputBmdm, a.wldm,a.iLength,case when @gysdm='all' then '' else b.khdm end ,a.pmno,
rtrim(isnull(b.iColor,a.iColor)),a.storePosition

union all
--移库入目的库位
select '' gysdm,a.ph, a.cataImportBmdm,a.wldm wlxh,a.iLength,a.pmno pmno,rtrim(isnull(b.iColor,a.iColor)) iColor,a.storePosition,
   case when @gysdm='all' then '' else  b.khdm end khdm,
   sum(case when a.finishDate<@startDate then case when a.qaState=0 then  quantity else 0 end else  0 end) initQuantity,
   sum(case when a.finishDate<@startDate then case when a.qaState=1 then  quantity else 0 end else  0 end) initReDoQuantity,
   sum(case when a.finishDate<@startDate then case when a.qaState=2 then  quantity else 0 end else  0 end) initBadQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=0 then  quantity else 0 end else 0 end) inQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=1 then  quantity else 0 end else 0 end) inReDoQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=2 then  quantity else 0 end else 0 end) inBadQuantity,
   0 outQuantity,0 outReDoQuantity,0 outBadQuantity,
   SUM(case when a.finishDate<=@endDate  then a.weight else 0 end ) iWeight
from produceFinishDetails a   with(NOLOCK)
  left join wlPmNo b with(nolock) on a.wldm=b.wlxh and case when a.pmno='' then 'normalPmno' else a.pmno end=b.pmNO
where ISNULL(a.cataImportBmdm,'')=isnull(a.cataOutputBmdm,'')
  and ISNULL(a.sourcePosition,'')<>''
  and  qaState=0
  and a.finishDate>='2025-07-01'
group by a.ph,a.cataImportBmdm,a.wldm,a.iLength,case when @gysdm='all' then '' else b.khdm end ,a.pmno,
rtrim(isnull(b.iColor,a.iColor)),a.storePosition

union all 
--移库出原始库位
select  '' gysdm,a.ph,a.cataOutputBmdm,a.wldm wlxh,a.iLength,a.pmno pmno,rtrim(isnull(b.iColor,a.iColor)) iColor,a.sourcePosition,
   case when @gysdm='all' then '' else  b.khdm end khdm,
   sum(case when a.finishDate<@startDate then case when a.qaState=0 then quantity else 0 end else  0 end)*(-1) initQuantity,
   sum(case when a.finishDate<@startDate then case when a.qaState=1 then quantity else 0 end else  0 end)*(-1) initReDoQuantity,
   sum(case when a.finishDate<@startDate then case when a.qaState=2 then quantity else 0 end else  0 end)*(-1) initBadQuantity,
   0 inQuantity,0 inReDoQuantity,0 inBadQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=0 then  quantity else 0 end else 0 end)  outQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=1 then  quantity else 0 end else 0 end)  outReDoQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=2 then  quantity else 0 end else 0 end)  outBadQuantity,
   SUM(case when  a.finishDate<=@endDate  then a.weight else 0 end )*(-1) iWeight
from produceFinishDetails a  with(NOLOCK)
  left join wlPmNo b with(nolock) on a.wldm=b.wlxh and case when a.pmno='' then 'normalPmno' else a.pmno end=b.pmNO
where ISNULL(a.cataImportBmdm,'')=isnull(a.cataOutputBmdm,'')
  and ISNULL(a.sourcePosition,'')<>''
  and a.finishDate>='2025-07-01'
group by a.ph,a.cataOutputBmdm,a.wldm,a.iLength,case when @gysdm='all' then '' else b.khdm end ,a.pmno,
rtrim(isnull(b.iColor,a.iColor)),a.sourcePosition

union all
--成品调拨出库
select '' gysdm,a.ph, a.cataOutputBmdm, a.wldm wlxh,a.iLength,a.pmno pmno,isnull(b.iColor,a.iColor),a.sourcePosition,
   case when @gysdm='all' then '' else case when a.ddhc<=0 then '' else  b.khdm end end,
   SUM(case when a.finishDate<@startDate then case when a.qaState=0 then  quantity*(-1) else 0 end else 0 end ) initQuantity,
   SUM(case when a.finishDate<@startDate then case when a.qaState=1 then  quantity*(-1) else 0 end else 0 end ) initReDoQuantity,
   SUM(case when a.finishDate<@startDate then case when a.qaState=2 then  quantity*(-1) else 0 end else 0 end ) initBadQuantity,
   0 inQuantity,0 inReDoQuantity,0 inBadQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=0 then  a.quantity else 0 end else 0 end) outQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=1 then  a.quantity else 0 end else 0 end) outReDoQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=2 then  a.quantity else 0 end else 0 end) outBadQuantity,
   SUM(case when a.finishDate<=@endDate then a.weight else 0 end*(-1)) iWeight
from produceFinishDetails a  with(NOLOCK)
  left join wlPmNo b with(nolock) on a.wldm=b.wlxh and case when a.pmno='' then 'normalPmno' else a.pmno end=b.pmNO
where ISNULL(a.cataImportBmdm,'')<>isnull(a.cataOutputBmdm,'')
and a.finishDate>='2025-07-01'
group by a.ph,a.cataOutputBmdm,a.wldm,a.iLength
,case when @gysdm='all' then '' else case when a.ddhc<=0 then '' else  b.khdm end end,
a.pmno,isnull(b.iColor,a.iColor),a.sourcePosition

union all
--成品调拨入库
select '' gysdm,a.ph, a.cataImportBmdm, a.wldm wlxh,a.iLength,a.pmno pmno,isnull(b.iColor,a.iColor),a.storePosition,
   case when @gysdm='all' then '' else b.khdm  end khdm,
   sum(case when a.finishDate<@startDate then case when a.qaState=0 then  quantity else 0 end else 0 end ) initQuantity,
   sum(case when a.finishDate<@startDate then case when a.qaState=1 then  quantity else 0 end else 0 end ) initReDoQuantity,
   sum(case when a.finishDate<@startDate then case when a.qaState=2 then  quantity else 0 end else 0 end ) initBadQuantity,
   
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=0 then quantity else 0 end else 0 end) inQuantity, 
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=1 then quantity else 0 end else 0 end) inReDoQuantity, 
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=2 then quantity else 0 end else 0 end) inBadQuantity, 
   0 outQuanity,0 outReDoQuanity,0 outBadQuanity,
   SUM(case when a.finishDate<=@endDate then a.weight else 0 end) iWeight
from produceFinishDetails a  with(NOLOCK)
  left join wlPmNo b with(nolock) on a.wldm=b.wlxh and case when a.pmno='' then 'normalPmno' else a.pmno end=b.pmNO
where ISNULL(a.cataImportBmdm,'')<>isnull(a.cataOutputBmdm,'')
and a.finishDate>='2025-07-01'
group by a.ph,a.cataImportBmdm,a.wldm,a.iLength,case when @gysdm='all' then '' else  b.khdm end,
a.pmno,isnull(b.iColor,a.iColor),a.storePosition

--委外入库
union all
select '' gysdm,a.ph,
      b.bmdm cataImportBmdm,a.cpdm wlxh,a.iLength,a.pmno,ISNULL(a.iColor,c.iColor) iColor,'' storePosition,
      case when @gysdm='all' then '' else b.gysdm  end khdm,
      sum(case when b.fsrq<@startDate then case when a.scrapFlag=0 then a.iQuantity else 0 end else 0 end ) initQuantity,
      sum(case when b.fsrq<@startDate then case when a.scrapFlag=2 then a.iQuantity else 0 end else 0 end ) initRedQuantity,
      sum(case when b.fsrq<@startDate then case when a.scrapFlag=1 then a.iQuantity else 0 end else 0 end ) initRedQuantity,
      
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate then case when a.scrapFlag=0 then  a.iQuantity else 0 end else 0 end) inQuantity, 
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate then case when a.scrapFlag=2 then  a.iQuantity else 0 end else 0 end) inReDoQuantity, 
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate then case when a.scrapFlag=1 then  a.iQuantity else 0 end else 0 end) inBadQuantity, 
      
       0 outQuanity,0 outReDoQuanity,0 outBadQuanity,
      SUM(case when b.fsrq<=@endDate then a.iWeight else 0 end) iWeight
from outDoRkDetails a  with(NOLOCK)
 left join outDoRkdCata b with(NOLOCK) on a.djbh=b.djbh
 left join wlPmNo c with(nolock)
    on a.cpdm=c.wlxh and case when isnull(a.pmno,'')='' then 'normalPmno' else a.pmno end=c.pmno
 left join pubgyxx d on a.gydm=d.gydm 
where a.isMaterialFlag=0
 and b.fsrq >='2025-07-01'
 group by b.bmdm, b.fsrq,a.cpdm,a.iLength,a.pmno,ISNULL(a.iColor,c.iColor),
      case when @gysdm='all' then '' else b.gysdm  end,a.ph 
      
--委外入库减少外协供应商的库存      
union all
select b.gysdm, a.ph,
      '1' cataImportBmdm,a.cpdm wlxh,case when c.fixLength =0 then d.produceLength else c.fixLength end iLength,
      a.pmno,ISNULL(a.iColor,c.iColor) iColor,'' storePosition,
      case when @gysdm='all' then '' else b.gysdm  end khdm,
      
      sum(case when b.fsrq<@startDate 
               then case when a.scrapFlag=0 or a.scrapFlag=1 
                         then a.iQuantity*case when a.iLength<case when c.fixLength=0 then d.produceLength else c.fixLength end*2 
                                                    then 1
                                                    else case when a.iLength=0 or case when c.fixLength=0 then d.produceLength else c.fixLength end=0
                                                              then 1 
                                                              else round(a.iLength/case when c.fixLength=0 then d.produceLength else c.fixLength end,0) 
                                                         end
                                               end  
                         else 0 
                    end 
               else 0 
          end )*(-1) initQuantity,
      sum(case when b.fsrq<@startDate 
               then case when a.scrapFlag=2 
                         then a.iQuantity*case when a.iLength<case when c.fixLength=0 then d.produceLength else c.fixLength end*2 
                                                    then 1
                                                    else case when a.iLength=0 or case when c.fixLength=0 then d.produceLength else c.fixLength end=0
                                                              then 1 
                                                              else round(a.iLength/case when c.fixLength=0 then d.produceLength else c.fixLength end,0) 
                                                         end
                                               end 
                         else 0 
                    end 
               else 0 
          end )*(-1) initRedQuantity,
      0 initRedQuantity,
      0 inQuantity,0 inReDoQuantity,0 inBadQuantity,     
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate 
               then case when a.scrapFlag=0  or a.scrapFlag=1 
                         then  a.iQuantity*case when a.iLength<case when c.fixLength=0 then d.produceLength else c.fixLength end*2 
                                                    then 1
                                                    else case when a.iLength=0 or case when c.fixLength=0 then d.produceLength else c.fixLength end=0
                                                              then 1 
                                                              else round(a.iLength/case when c.fixLength=0 then d.produceLength else c.fixLength end,0) 
                                                         end
                                               end 
                         else 0 
                    end 
               else 0 
          end) outQuanity, 
      
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate 
               then case when a.scrapFlag=2 
                         then  a.iQuantity*case when a.iLength<case when c.fixLength=0 then d.produceLength else c.fixLength end*2 
                                                    then 1
                                                    else case when a.iLength=0 or case when c.fixLength=0 then d.produceLength else c.fixLength end=0
                                                              then 1 
                                                              else round(a.iLength/case when c.fixLength=0 then d.produceLength else c.fixLength end,0) 
                                                         end
                                               end 
                         else 0 
                    end 
               else 0 
          end) outReDoQuanity, 
      --委外报废入，视同合格品入 
      0 outBadQuanity, 
      SUM(case when b.fsrq<=@endDate then a.iWeight else 0 end) iWeight
from outDoRkDetails a with(NOLOCK)
 left join outDoRkdCata b with(NOLOCK) on a.djbh=b.djbh
 left join wlPmNo c with(nolock)
    on a.cpdm=c.wlxh and case when isnull(a.pmno,'')='' then 'normalPmno' else a.pmno end=c.pmno 
 left join wlmz d  with(nolock) on a.cpdm=d.wlxh
 left join pubgyxx e on a.gydm=e.gydm
where a.isMaterialFlag=0
 and b.fsrq >='2025-07-01'
and ISNULL(e.zylx,'')<>'00' --委外成型工序不计算库存
group by b.gysdm, a.cpdm,case when c.fixLength=0 then d.produceLength else c.fixLength end,
  a.pmno,ISNULL(a.iColor,c.iColor),
      case when @gysdm='all' then '' else b.gysdm  end,a.ph       
--委外出库
union all
select '' gysdm, a.ph,
      b.bmdm cataImportBmdm,a.cpdm wlxh,a.iLength,a.pmno,ISNULL(a.iColor,c.iColor) iColor,'' storePosition,
      case when @gysdm='all' then '' else b.gysdm  end khdm,
      sum(case when b.fsrq<@startDate then case when a.repeatDoFlag=0 then a.iQuantity*(-1) else 0 end else 0 end ) initQuantity,
      sum(case when b.fsrq<@startDate then case when a.repeatDoFlag=1 then a.iQuantity*(-1) else 0 end else 0 end ) initReDoQuantity,
      sum(case when b.fsrq<@startDate then case when a.repeatDoFlag=2 then a.iQuantity*(-1) else 0 end else 0 end ) initBadQuantity,
      
      0 inQuantity, 0 inReDoQuantity, 0 inBadQuantity,  
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate then case when a.repeatDoFlag=0 then a.iQuantity else 0 end else 0 end) outQuanity,
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate then case when a.repeatDoFlag=1 then a.iQuantity else 0 end else 0 end) outReDoQuanity,
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate then case when a.repeatDoFlag=2 then a.iQuantity else 0 end else 0 end) outBadQuanity,
      SUM(case when b.fsrq<=@endDate then a.iWeight*(-1) else 0 end) iWeight
from outDoCkDetails a with(NOLOCK)
 left join outDoCkdCata b on a.djbh=b.djbh
 left join wlPmNo c with(NOLOCK)
    on a.cpdm=c.wlxh and case when isnull(a.pmno,'')='' then 'normalPmno' else a.pmno end=c.pmno 
where a.isMaterialFlag=0
 and b.fsrq >='2025-07-01'
group by b.bmdm,a.cpdm,a.iLength,a.pmno,ISNULL(a.iColor,c.iColor),
      case when @gysdm='all' then '' else b.gysdm  end,a.ph 
union all
--外协出库增加外协厂商的库存，长度采用标准长度
select b.gysdm, a.ph,
      '1' cataImportBmdm,a.cpdm wlxh,case when c.fixLength =0 then d.produceLength else c.fixLength end iLength,
      a.pmno,ISNULL(a.iColor,c.iColor) iColor,'' storePosition,
      case when @gysdm='all' then '' else b.gysdm  end khdm,
      sum(case when b.fsrq<@startDate 
               then case when a.repeatDoFlag=0 
                         then a.iQuantity*case when a.iLength<case when c.fixLength=0 then d.produceLength else c.fixLength end*2 
                                               then 1
                                               else case when a.iLength=0 or case when c.fixLength=0 then d.produceLength else c.fixLength end=0
                                                         then 1 
                                                         else round(a.iLength/case when c.fixLength=0 then d.produceLength else c.fixLength end,0) 
                                                    end
                                           end  
                         else 0 
                    end 
               else 0 
           end ) initQuantity,
      sum(case when b.fsrq<@startDate 
               then case when a.repeatDoFlag=1 
                         then a.iQuantity*case when a.iLength<case when c.fixLength=0 then d.produceLength else c.fixLength end*2 
                                               then 1
                                               else case when a.iLength=0 or case when c.fixLength=0 then d.produceLength else c.fixLength end=0
                                                         then 1 
                                                         else round(a.iLength/case when c.fixLength=0 then d.produceLength else c.fixLength end,0) 
                                                    end
                                           end   
                         else 0 
                    end 
               else 0 
          end ) initReDoQuantity,
      sum(case when b.fsrq<@startDate 
               then case when a.repeatDoFlag=2 
                         then a.iQuantity*case when a.iLength<case when c.fixLength=0 then d.produceLength else c.fixLength end*2 
                                               then 1
                                               else case when a.iLength=0 or case when c.fixLength=0 then d.produceLength else c.fixLength end=0
                                                         then 1 
                                                         else round(a.iLength/case when c.fixLength=0 then d.produceLength else c.fixLength end,0) 
                                                    end
                                           end   
                         else 0 
                    end 
               else 0 
           end ) initBadQuantity,
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate 
               then case when a.repeatDoFlag=0 
                         then a.iQuantity*case when a.iLength<case when c.fixLength=0 then d.produceLength else c.fixLength end*2 
                                               then 1
                                               else case when a.iLength=0 or case when c.fixLength=0 then d.produceLength else c.fixLength end=0
                                                         then 1 
                                                         else round(a.iLength/case when c.fixLength=0 then d.produceLength else c.fixLength end,0) 
                                                    end
                                           end  
                         else 0 
                    end 
               else 0 
           end) inQuantity,
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate 
               then case when a.repeatDoFlag=1 
                         then a.iQuantity*case when a.iLength<case when c.fixLength=0 then d.produceLength else c.fixLength end*2 
                                               then 1
                                               else case when a.iLength=0 or case when c.fixLength=0 then d.produceLength else c.fixLength end=0
                                                         then 1 
                                                         else round(a.iLength/case when c.fixLength=0 then d.produceLength else c.fixLength end,0) 
                                                    end
                                           end 
                         else 0 
                    end 
               else 0 
          end) inReDoQuantity,
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate
               then case when a.repeatDoFlag=2 
                         then a.iQuantity*case when a.iLength<case when c.fixLength=0 then d.produceLength else c.fixLength end*2 
                                               then 1
                                               else case when a.iLength=0 or case when c.fixLength=0 then d.produceLength else c.fixLength end=0
                                                         then 1 
                                                         else round(a.iLength/case when c.fixLength=0 then d.produceLength else c.fixLength end,0) 
                                                    end
                                           end  
                         else 0 
                    end 
                    else 0 
           end) inBadQuantity,
      0 outQuanity,0 outReDoQuanity,0 outBadQuanity,
      SUM(case when b.fsrq<=@endDate then a.iWeight*(-1) else 0 end) iWeight
from outDoCkDetails a  with(NOLOCK)
 left join outDoCkdCata b with(NOLOCK) on a.djbh=b.djbh
 left join wlPmNo c with(nolock)
    on a.cpdm=c.wlxh and case when isnull(a.pmno,'')='' then 'normalPmno' else a.pmno end=c.pmno 
 left join wlmz d with(nolock) on a.cpdm=d.wlxh
 left join pubgyxx e on a.gydm=e.gydm
where a.isMaterialFlag=0
 and e.zylx<>'00'
  and b.fsrq >='2025-07-01'
group by b.gysdm, a.cpdm,case when c.fixLength =0 then d.produceLength else c.fixLength end,
  a.pmno,ISNULL(a.iColor,c.iColor),
      case when @gysdm='all' then '' else b.gysdm  end,a.ph 
     
union all
--销售
select '' gysdm, e.ph, c.bmdm, a.wldm wlxh,a.iLength,isnull(d.pmno,a.pmno) pmno,isnull(d.iColor,a.iColor),isnull(e.storePosition,'初始-N') station,
  case when @gysdm='all' then '' else  isnull(b.khdm,c.khdm) end khdm,
  sum(case when c.fhrq<@startDate 
           then isnull(e.hssl,a.hssl)*
                case when isnull(c.thbs,0)=1 
                     then 1 
                     else -1 
                end 
           else 0 
       end ) initQuantity,
     0  initReDoQuantity,0 initBadQuantity,
  SUM( case when c.fhrq>=@startDate and c.fhrq<=@endDate 
            then isnull(e.hssl,a.hssl)*case when isnull(c.thbs,0)=1 then 1 else 0 end
            else 0
       end) inQuantity ,0 inReDoQuantity,0 inBadQuantity,
  SUM(case when c.fhrq>=@startDate and c.fhrq<=@endDate 
            then isnull(e.hssl,a.hssl)*case when isnull(c.thbs,0)=0 then 1 else 0 end
            else 0
      end) outQuantity,0 outReDoQuantity,0 outBadQuantity,
  SUM(
      case when  c.fhrq<=@endDate 
           then isnull(e.fhsl,a.fhsl)*case when isnull(c.thbs,0)=1 then 1 else -1 end
           else 0
      end
      ) iWeight 
from xsfhdnr a  with(NOLOCK)
  left join khddml b with(nolock) on a.ddbh=b.wfddbh
  left join xsfhdml c with(NOLOCK) on a.xsfhdh=c.xsfhdh
  left join khddnr d with(nolock) on   a.ddbh=d.wfddbh and a.ddhc=d.cx
  left join xsfhdFlow e with(NOLOCK) on a.xsfhdh=e.xsfhdh and a.cx=e.cx
where  c.fhrq >='2025-07-01'
group by e.ph,c.bmdm,a.wldm,a.iLength,case when @gysdm='all' then '' else  isnull(b.khdm,c.khdm) end,
isnull(d.pmno,a.pmno),isnull(d.iColor,a.iColor),isnull(e.storePosition,'初始-N')

) as x left join pubkhxx d on x.khdm=d.khdm
       left join wlPmNo e on x.wlxh=e.wlxh and case when x.pmno='' then 'normalPmno' else x.pmno end=e.pmNO
       left join wlPmNo h on x.wlxh=h.wlxh and e.samePmno=h.pmNO 
       left join pubkhxx g on x.gysdm =g.khdm
       ,wlmz b,pubcllb c,pubbmxx f
where x.bmdm<>'020504' 

and case when @pTestFlag<> 1 then @pTestFlag else isnull(b.pTestFlag,0) end = @pTestFlag 
and (@xsy='' or d.xsy=@xsy)
and (@gdy='' or d.zjm=@gdy) 
and (@storePosition='' or x.storePosition=@storePosition)
and x.wlxh=b.wlxh
and b.wllb=c.cllbdm 
and ISNULL(x.iLength,0)<>1
and x.bmdm=f.bmdm
--and x.khdm=d.khdm
and (case when @bmdm='' then @bmdm else  x.bmdm end =@bmdm)
and (case when @wllb='' then '' else  b.wllb end =@wllb )
and (case when @wldm='' then '' else  x.wlxh end =@wldm)
and (case when @gysdm='' or @gysdm='all' then @gysdm else  x.khdm end =@gysdm)
--转至车间不计算
and x.bmdm<>'0299'
group by f.bmGroupCode, g.khjc, x.gysdm, e.productWeight,f.bmmc,x.bmdm, x.wlxh,isnull(h.productLength,e.productLength),
 case when ISNULL(e.samePmno,'')='' then e.khdm else h.khdm end ,
 d.khjc,b.wlmc,c.cllbmc,case when ISNULL(e.samePmno,'')='' then  isnull(x.pmno,'') else e.samePmno end,
   case when ISNULL(e.samePmno,'')='' then isnull(x.iColor,'') else isnull(h.iColor,e.iColor) end,
   case when @mergeStation=1 then '' else  isnull(x.storePosition,'') end,
   case when ISNULL(e.samePmno,'')='' then  e.khcpbm else h.khcpbm end,
  case when @mergePh=1 then '' else isnull(x.ph,'') end 
order by len(x.wlxh),x.wlxh,case when ISNULL(e.samePmno,'')='' then  isnull(x.pmno,'') else e.samePmno end,
upper(case when @mergePh=1 then '' else isnull(x.ph,'') end),x.bmdm,
case when ISNULL(e.samePmno,'')='' then e.khdm else h.khdm end      
if @@error<>0  set @result='00'          