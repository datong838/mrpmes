-- dbo.look_yfkye  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:47:59  modified=2025-10-05 15:28:53  params=4  encrypted=0
CREATE PROCEDURE [dbo].[look_yfkye]
@kjqj char(6),
@endDate varchar(10),
@khdm varchar(16),
@result char(2) output
AS
--declare @kjqj char(6)
--set @kjqj='200403'
declare @startfk datetime
declare @starttime datetime
declare @endtime datetime
select @startfk=msxx from pubdmxx where lb='STARTYFK'
select @starttime=ksrq,@endtime=jsrq from kjqj where qj=@kjqj
if LEN(rtrim(@endDate))>0 
  set @endtime = @endDate
select row_number()over(order by round(sum(qcye-fkje+wjsye+bykp),2) desc ) rowNo, c.khdm,
c.khjc,w.xyed,w.buyLeader,w.buyDoc,
case when isnull(w.xyed,0)<>0 then '铺底:'+cast(w.xyed as varchar) else '' end
	+ isnull(case 
		   when isnull(w.jsfs,'') = '02' then '日结'
  		   when isnull(w.jsfs,'') = '03' then '月结'
           when isnull(w.jsfs,'') <> '01' and isnull(w.jsfs,'') <> '02' and isnull(w.jsfs,'') <> '03'  then ''
      end
    + case when isnull(w.jsfs,'') = '03' then  case when isnull(w.monthBookDay,0) = 0 then '月底' else cast ( isnull(w.monthBookDay,0) as varchar) +'号' end else '' end,'')
	+ case when isnull(w.jstcts,0)<>0  then cast(w.jstcts as varchar)+'天' else '' end jsfs,
c.dqdm,
round(sum(qcye),2) as qcye,round(sum(wjsye),2) as wjsye,
round(sum(fkje),2) as fkje,
round(sum(cgje),2) as cgje,round(sum(qcye-fkje+bykp),2) as zmye,
round(sum(payAmount-case when paydate<=GETDATE() then  fkje else 0 end),2) payAmount,
round(sum(qcye-fkje+wjsye+bykp),2) as zmyehj ,
round(sum(byfk),2) as byfk,round(sum(bycg),2) as bycg,
round(sum(monthKp),2) as monthKp

 from  (
--期初余额
select @startfk as fssj,yfkqcye.khdm,
       pubkhxx.khjc khjc,pubkhxx.dqdm,
       yfkqcye.zmye as qcye,ISNULL(yfkqcye.payAmount,0) payAmount,
       yfkqcye.wjsye,0.00 bykp,0 as fkje,0 as cgje ,0 as bycg,0 as byfk,0.00 monthKp,@starttime payDate 
from yfkqcye
     left join pubkhxx on yfkqcye.khdm=pubkhxx.khdm
where (@startfk<@starttime)
    and (yfkqcye.khdm=@khdm or @khdm='')
    and isnull(pubkhxx.nonAccFlag,0)<>1
--委外开票开票数抵扣
union all
select a.createDate fssj,a.billKhdm,b.khjc,b.dqdm,
0.00  as qcye,
case when GETDATE()>=a.payDate then round(c.Amount,2) else 0 end payAmount,
--case when isnull(c.sourceType,0)=0 or c.busiKhdm<>a.billKhdm then 0.00 else  round(c.Amount*(-1),2) end wjsye,
--改成业务数据的未开票
case when isnull(c.sourceType,0)=0 or c.busiKhdm<>a.billKhdm then 0.00 else  0 end wjsye,
round(c.Amount,2)  bykp,
0 as fkje,0 as cgje ,
case when isnull(c.sourceType,0)=0 and isnull(a.bookDate,a.billDate)<@endtime and isnull(a.bookDate,a.billDate)>=@starttime 
     then round(c.Amount,2)  
     else null 
end  bycg,0 as byfk,
case when isnull(a.bookDate,a.billDate)>@starttime then ROUND(c.Amount,2) else 0.00 end monthKp,@starttime payDate 
from outDoBillCata a
   left join pubkhxx b on a.billKhdm=b.khdm
   left join outDoBillDet c on a.billNO=c.billNO
where isnull(a.bookDate,a.billDate) > ISNULL(b.accYfkStartDate,'2017-01-01') 
     and  isnull(a.bookDate,a.billDate) <=@endtime 
     and isnull(b.nonAccFlag,0)<>1
     and (a.billKhdm=@khdm or @khdm='') 
   --  and ( b.khlb='02' or  (b.khlb='03' and isnull(b.accType,0)=0))
--委外出库结算金额,非直发
union all
select b.fsrq fssj,
case when isnull(b.outDeliveryFlag,0)=0 then b.gysdm else b.deliveryGysdm end khdm,c.khjc,
c.dqdm,
0.00  as qcye,0.00 payAmount,
a.jssl*a.jsdj wjsye,
0.00 bykp,0 as fkje,0 as cgje ,
case when b.fsrq>=@starttime then a.jssl*a.jsdj else null end bycg,0 as byfk,0.00 monthKp,@starttime payDate  
from outDoCkDetails a,outDoCkdCata b,pubkhxx c
where  a.djbh = b.djbh
       and isnull(b.outDeliveryFlag,0)=0
       and ISNULL(a.jsjl,0)<>0
       and b.gysdm=c.khdm
       and isnull(c.nonAccFlag,0)<>1
       and b.fsrq > ISNULL(c.accYfkStartDate,'2017-01-01') 
       and b.fsrq <=@endtime 
       and (b.gysdm=@khdm or @khdm='')
    --   and ( c.khlb='02' or  (c.khlb='03' and isnull(c.accType,0)=0))
--委外出库结算金额,直发，
union all
select b.fsrq fssj,
case when  isnull(a.jsdj,0)<0 then b.gysdm else b.deliveryGysdm end khdm,c.khjc,
c.dqdm,
0.00  as qcye,0.00 payAmount,
a.jssl*a.jsdj wjsye,
0.00 bykp,0 as fkje,0 as cgje ,
case when b.fsrq>=@starttime then a.jssl*a.jsdj else null end bycg,0 as byfk,0.00 monthKp,@starttime payDate  
from outDoCkDetails a,outDoCkdCata b,pubkhxx c
where  a.djbh = b.djbh
       and isnull(b.outDeliveryFlag,0)=1
       and case when isnull(a.jsdj,0)<0 then b.gysdm else b.deliveryGysdm end = c.khdm
       and ISNULL(a.jsjl,0)<>0
       and b.fsrq > ISNULL(c.accYfkStartDate,'2017-01-01') 
       and b.fsrq <=@endtime 
       and isnull(c.nonAccFlag,0)<>1
       and (case when  isnull(a.jsdj,0)<0 then b.gysdm else b.deliveryGysdm end=@khdm or @khdm='')   
   --    and ( c.khlb='02' or  (c.khlb='03' and isnull(c.accType,0)=0))    
       
--委外入库
union all
select b.fsrq fssj,
b.gysdm khdm,c.khjc,
c.dqdm,
0.00  as qcye,0.00 payAmount,
a.jssl*a.jsdj-case when a.cx=1 then ISNULL(b.kpje,0) else 0 end wjsye,
0.00 bykp,0 as fkje,0 as cgje ,
case when b.fsrq>=@starttime then a.jssl*a.jsdj else null end   bycg,0 as byfk,0.00 monthKp,@starttime payDate  
from outDoRkDetails a,outDoRkdCata b,pubkhxx c
where  a.djbh = b.djbh
       and b.gysdm = c.khdm
       and ISNULL(a.jsjl,0)<>0
       and b.fsrq > ISNULL(c.accYfkStartDate,'2017-01-01')
       and (b.gysdm=@khdm or @khdm='')  
       and b.fsrq<=@endtime  
       and isnull(c.nonAccFlag,0)<>1
   --    and ( c.khlb='02' or  (c.khlb='03' and isnull(c.accType,0)=0))
--采购金额            
union all
select clrkdml.rksj as fssj,
clrkdml.kpkhdm  khdm,
pubkhxx.khjc  khjc,
pubkhxx.dqdm,
0 as qcye,0.00 payAmount,
sum((clrkdnr.je-ISNULL(clrkdnr.ykpje,0))*case when ISNULL(clrkdml.returnFlag,0)=1 then -1 else 1 end) wjsye,
0.00 byke,0 as fkje,
sum(clrkdnr.je*case when ISNULL(clrkdml.returnFlag,0)=1 then -1 else 1 end)  cgje ,
case when clrkdml.rksj>=@starttime then sum(clrkdnr.je) else 0 end bycg,
0 as  fkje,0.00 monthKp,@starttime payDate 
  from clrkdml
      left join clrkdnr on clrkdml.rkdh=clrkdnr.rkdh
      left join pubkhxx on clrkdml.gysdm=pubkhxx.khdm
      left join pubygxx on clrkdml.jsr=pubygxx.ygdm
where clrkdml.rkly='01' 
 and clrkdml.rksj>@startfk 
 --and ( pubkhxx.khlb='02' or  (pubkhxx.khlb='03' and isnull(pubkhxx.accType,0)=0))
 and (@startfk<@starttime) 
 and clrkdml.rksj<=@endtime
 and clrkdml.rksj>=isnull(pubkhxx.accYfkStartDate,'2017-01-01')
 and (clrkdml.kpkhdm=@khdm or @khdm='')
 and isnull(pubkhxx.nonAccFlag,0)<>1
 group by clrkdml.rksj ,
clrkdml.kpkhdm,pubkhxx.dqdm,
pubkhxx.khjc
-- 模具费

union all
select clshdml.rksj as fssj,
clshdml.gysdm  khdm,
pubkhxx.khjc  khjc,
pubkhxx.dqdm,
0 as qcye,0.00 payAmount,
sum(case when ISNULL(clshdnr.ykpsl,0)=0 then  clshdnr.sl*clshdnr.dj else 0 end ) wjsye,
0.00 byke,0 as fkje,
sum(case when ISNULL(clshdnr.ykpsl,0)=0 then  clshdnr.sl*clshdnr.dj else clshdnr.ykpje end )  cgje ,
case when clshdml.rksj>=@starttime then 
   sum(case when ISNULL(clshdnr.ykpsl,0)=0 then  clshdnr.sl*clshdnr.dj else clshdnr.ykpje end) 
   else 0 end bycg,
0 as  fkje,0.00 monthKp,@starttime payDate 
  from clshdml
      left join clshdnr on clshdml.shdh=clshdnr.shdh
      left join pubkhxx on clshdml.gysdm=pubkhxx.khdm
      left join pubygxx on clshdml.jsr=pubygxx.ygdm
where clshdml.rksj>='2018-08-01' 
 and clshdml.rksj>@startfk 
 --and ( pubkhxx.khlb='02' or  (pubkhxx.khlb='03' and isnull(pubkhxx.accType,0)=0))
 and (@startfk<@starttime) 
 and clshdml.rksj<=@endtime
 and clshdml.rksj>=isnull(pubkhxx.accYfkStartDate,'2017-01-01')
 and (clshdml.gysdm=@khdm or @khdm='')
 and isnull(pubkhxx.nonAccFlag,0)<>1
 group by clshdml.rksj ,
clshdml.gysdm,pubkhxx.dqdm,
pubkhxx.khjc

--车辆运费
union all
select b.busiDate fssj,
b.carCompany khdm,c.khjc,
c.dqdm,
0.00  as qcye,0.00 payAmount,
ISNULL(a.jsFeeAmount,0)-ISNULL(a.kpAmount,0) wjsye,
0.00 bykp,0 as fkje,0 as cgje ,
case when b.busiDate>=@starttime then a.jsFeeAmount else null end   bycg,0 as byfk,0.00 monthKp,@starttime payDate  
from carManageDet a,carManageCata b,pubkhxx c
where  a.djid = b.djid
  --     and ( c.khlb='02' or  (c.khlb='03' and isnull(c.accType,0)=0))
       and b.carCompany = c.khdm
       and a.jsFeeAmount is not null
       and b.busiDate > ISNULL(c.accYfkStartDate,'2017-01-01')
       and (b.carCompany=@khdm or @khdm='')  
       and b.busiDate<=@endtime 
       and isnull(c.nonAccFlag,0)<>1


--付款余额
union all
select a.fsrq as fssj,
a.khdm,
b.khjc,
b.dqdm,
0 as qcye,0.00 payAmount,
case when  isnull(nonGoodsFlag,0)=1 then 
     case when a.outputBankAccNumber is not null then a.je else a.je*(-1) end
     else 0
end wjsye,0.00 byke,
case when a.outputBankAccNumber is not null then a.je else a.je*(-1) end fkje,0 as cgje, 
0 as bycg,   
case when a.fsrq>=@starttime and a.fsrq<=@endtime then 
  case when a.outputBankAccNumber is not null then  a.je else a.je*(-1) end 
else 0 end as byfk,0.00 monthKp,isnull(a.payDate,@starttime) payDate  
from hkhl a
     left join pubkhxx b on a.khdm=b.khdm and a.khdm is not null
     left join pubygxx c on a.zdr=c.ygdm
where  (@startfk<@starttime) 
       and a.fsrq>@startfk 
       and a.khdm is not null
       and a.fsrq<=@endtime
       and a.fsrq>=isnull(b.accYfkStartDate,'2017-01-01')
    --   and ( b.khlb='02' or  (b.khlb='03' and isnull(b.accType,0)=0))
       and ISNULL(a.accType,0)=1
       and ((a.khdm=@khdm and a.khdm is not null) or @khdm='')
       and ISNULL(b.nonAccFlag,0)<>1
       and isnull(a.nonAcc,0)<>1
--往来调整
union all
select yfwlztz.zdrq as fssj,
   pubkhxx.khdm  khdm,
   pubkhxx.khjc  khjc,pubkhxx.dqdm,
   0 as qcye,0.00 payAmount,
   yfwlztz.je-isnull(yfwlztz.kpje,0) wjsye,
  -- case when yfwlztz.zdrq>=isnull(pubkhxx.accYfkStartDate,'2017-01-01') and yfwlztz.zdrq<=@endtime then yfwlztz.je else 0 end as wjsye,
   0.00 byke,0 as fkje,
   case when yfwlztz.zdrq>=@starttime and yfwlztz.zdrq<=@endtime then yfwlztz.je else 0 end cgje,
   case when yfwlztz.zdrq>=@starttime and yfwlztz.zdrq<=@endtime then yfwlztz.je else 0 end bycg,
   0.00 byfk,0.00 monthKp,@starttime payDate 
from yfwlztz
     left join pubkhxx on yfwlztz.khdm=pubkhxx.khdm
where yfwlztz.zdrq<=@endtime 
      and yfwlztz.zdrq>@startfk
      and (yfwlztz.khdm=@khdm or @khdm='')
   --   and ( pubkhxx.khlb='02' or  (pubkhxx.khlb='03' and isnull(pubkhxx.accType,0)=0))
      and ISNULL(pubkhxx.nonAccFlag,0)<>1
) as c,pubkhxx w 
where c.khdm=w.khdm 
 group by c.khdm,c.khjc,c.dqdm,w.xyed,w.jsfs,w.monthBookDay,w.jstcts,w.buyLeader,w.buyDoc
 order by c.dqdm,round(sum(qcye+cgje+bykp-fkje+wjsye),2) desc
if @@error<>0 set @result='00' else set @result='01'return
