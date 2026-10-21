-- dbo.look_yszk_acc_mx  [SQL_STORED_PROCEDURE]  created=2018-12-23 23:09:31  modified=2026-01-14 13:02:01  params=7  encrypted=0

CREATE PROCEDURE [dbo].[look_yszk_acc_mx]
@period varchar(6),
@khdm varchar(16),
@qmye float,
@jffsehj float,
@dffsehj float,
@dx varchar(2),
@result varchar (2) output 
AS
declare @startBookDate datetime
declare @startDate datetime
declare @endDate datetime
select @startDate=a.ksrq,@endDate=a.jsrq
from kjqj a
where a.qj=@period
if @startDate=null 
   set @startDate='2016-01-01'
if @endDate=null 
  set @endDate = '2080-12-31'   
--获取记帐开始日期
select @startBookDate = dl 
from pubdmxx
where msxx = '开始记帐' and lb = 'book'



select fsrq,billId,pjid,zy,round(jffse,2) jffse,round(dffse,2) dffse,jsr,noCancelAmt,
  initNoCancelAmt from(
select '2025-12-31' as fsrq,'' billId,'' pjid,'期初余额' as zy,
round(wlkqcye.zmye+wlkqcye.wjsye,2) jffse,null as dffse,null as jsr,newid() as cx,
null noCancelAmt,null initNoCancelAmt 
from wlkqcye  
where wllx='01' 
      and wlkqcye.khdm=@khdm
     
--回笼数据
union all
select hkhl.fsrq ,'' billId,hkhl.pjid,
       '收款流水号：'+rtrim(isnull(pjid,''))+'；'+'原始单号：'+hkhl.pjhm+';'+isnull(hkhl.detail,'') zy,
       null as jffse,  
       case when hkhl.importBankAccNumber is not null then 1 else -1 end * je dffse,pubygxx.ygxm as jsr ,newid() as cx,
       case when hkhl.importBankAccNumber is null then -1 else 1 end * 
       case when ISNULL(hkhl.changeSourcePjid,'')<>'' 
            then 0
            else ISNULL(hkhl.initNoCancelAmt,0)-ISNULL(hkhl.hasCancelAmt,0)-ISNULL(hkhl.changedAmt,0)
       end noCancelAmt,
       case when ISNULL(hkhl.changeSourcePjid,'')<>'' 
            then 0 
            else hkhl.initNoCancelAmt-ISNULL(hkhl.changedAmt,0)
       end initNoCancelAmt    
from hkhl 
       left join pubygxx on pubygxx.ygdm=hkhl.jsr
       left join pubkhxx on  hkhl.khdm=pubkhxx.khdm   
       left join pubBankAccount a on hkhl.importBankAccNumber = a.bankAccNumber and hkhl.importBankAccNumber is not null
       left join pubBankAccount b on hkhl.outputBankAccNumber = a.bankAccNumber and hkhl.outputBankAccNumber is not null    
where  ( hkhl.khdm=@khdm or @khdm=pubkhxx.glqy )
      and isnull(hkhl.accType,0)=0
      and hkhl.fsrq>@startBookDate
      and hkhl.fsrq>='2026-01-01'
     -- and hkhl.fsrq>=@startDate 
      and hkhl.fsrq<=@endDate
      and isnull(hkhl.abcFlag,0)<>1

--模具压金
--union
--select clcgsqdml.zdrq as fsrq,'模具预收款：'+rtrim(clcgsqdml.sqdh)+'(采购申请单号)' as zy,
--sum(clcgsqdnr.pfsl*clcgsqdnr.pfdj) as jffse,null as dffse,null as jsr,newid() as cx
--      from ((clcgsqdnr left join clcgsqdml on clcgsqdnr.sqdh=clcgsqdml.sqdh)    
--               left join pubkhxx on clcgsqdnr.mbkh=pubkhxx.khdm)
--               where ltrim(rtrim(clcgsqdnr.mbkh))=ltrim(rtrim(@khdm)) and clcgsqdnr.yesornotsf='1'          
--               group by clcgsqdml.zdrq,'模具预收款：'+rtrim(clcgsqdml.sqdh)+'(采购申请单号)'
--发票
UNION all
select a.makeDate as fsrq,a.billId billId,'' pjid,'发票号：'+a.billNo  zy,
       a.amount  jffse,null as dffse,b.ygxm as jsr, newid() as cx,
       ISNULL(a.initNoCancelAmt,0)-ISNULL(a.hasCancelAmt,0) noCancelAmt,a.initNoCancelAmt
from  sailBillCat a left join pubygxx b on a.makePerson=b.ygdm                     
                     left join pubkhxx c on a.cusCode = c.khdm   
where  (a.cusCode=@khdm or @khdm=isnull(c.glqy,''))
      and a.makeDate>@startBookDate
   --   and a.makeDate>=@startDate 
      and a.makeDate<=@endDate
      and isnull(a.cancelFlag,0)<>1
    --  and a.makeDate>='2025-11-01'
      
) as c 
if @@error<>0 set @result='00' else set @result='01'
return






