-- dbo.look_new_yfzkmxz  [SQL_STORED_PROCEDURE]  created=2022-02-28 19:52:32  modified=2022-02-28 19:53:02  params=4  encrypted=0
CREATE PROCEDURE [dbo].[look_new_yfzkmxz]
@kjqj varchar(6),
@khdm varchar(16),
@wllx  varchar(2),
@result varchar(2) output
AS
--declare @kjqj char(6)
--declare @khdm char(16)
--declare @wllx char(2)
--set @wllx='02'
--set @khdm='001-106'
--set @kjqj='200403'
declare @startfk datetime
declare @starttime datetime
declare @endtime datetime
select @startfk=msxx from pubdmxx where lb='STARTYFK'
select @starttime=ksrq,@endtime=jsrq from kjqj where qj=@kjqj

--期初余额
select zy,fssj,khdm,khjc,qcye,qcwkpje,cgje,fkje,kpje,feeFlag,PayAmount,paydate,sourceType, docId  from (
--期初余额
select '期初余额' zy,cast('2021-01-31' as datetime) as fssj,yfkqcye.khdm,pubkhxx.khjc  khjc,
       yfkqcye.zmye qcye,yfkqcye.wjsye qcwkpje,
       null cgje,null fkje,
       round(ykpje,2) -
       (select isnull(SUM(ob.Amount),0) 
          from outDoBillDet ob,outDoBillCata cob 
          where ob.billNO=cob.billNO
                and  rtrim(isnull(ob.sourceBillNo,''))=''
               -- and ob.sourceBillRow=clshdnr.cx
                and ob.sourceType=4
                and yfkqcye.khdm= cob.billKhdm
                and cob.bookDate>@endtime) kpje,
       0 feeFlag,
       ISNULL(yfkqcye.payAmount,0) payAmount,'2021-02-01' paydate, 4 sourceType,'' docId 
from yfkqcye
     left join pubkhxx on yfkqcye.khdm=pubkhxx.khdm
where (@startfk<@starttime)
    and (yfkqcye.khdm=@khdm or @khdm='')
--委外开票开票数抵扣
union all
select '费用'+a.docBillNo+','+
  cast(DATEPART(yyyy,a.billDate) as varchar)+'-'+
  cast(DATEPART(mm,a.billDate) as varchar)+'-'+
  cast(DATEPART(dd,a.billDate) as varchar)  zy,
  isnull(a.bookDate,a.billDate) fssj,a.billKhdm,b.khjc,
null  qcye,null qcwkpje,
SUM(case when isnull(c.sourceType,0)=0 then c.Amount else 0 end)  cgje,null fkje, 
sum(c.Amount) kpje,a.feeFlag,
case when GETDATE()>= a.payDate then  sum(c.Amount) else null end PayAmount,
payDate,-1 sourceType,'' docId  
from outDoBillDet c,outDoBillCata a
   left join pubkhxx b on a.billKhdm=b.khdm
where isnull(a.bookDate,a.billDate) > '2021-01-31'
     and  isnull(a.bookDate,a.billDate) <=@endtime 
     and (a.billKhdm=@khdm or @khdm='') 
     and ISNULL(c.sourceType,0)=0   
     and c.billNO=a.billNO
group by a.docBillNo,a.billDate,a.bookDate,a.billKhdm,b.khjc,a.feeFlag,a.payDate     
--委外出库结算金额,非直发
union all
select '委外出:'+a.djbh+','+a.jsNote zy,b.fsrq fssj,
 b.gysdm  khdm,c.khjc,
null  as qcye,null qcwkpje,
sum(a.jssl*a.jsdj) cgje,null fkje,
 null kpje,0 feeFlag,null payAmount,null payDate,6 sourceType,a.djbh docId 
from  outDoCkdCata b,pubkhxx c,outDoCkDetails a
    left join pubgyxx d on a.gydm = d.gydm and a.gydm is not null
    left join pubclxx f on a.cldm=f.cldm and isnull(a.isMaterialFlag,0)=1
where  a.djbh = b.djbh
       and isnull(b.outDeliveryFlag,0)=0
       and b.gysdm  = c.khdm
       and ISNULL(a.jsjl,0)<>0
       and b.fsrq > '2021-01-31'
       and b.fsrq <=@endtime 
       and ( b.gysdm=@khdm or @khdm='')
group by a.djbh,a.jsNote,b.fsrq,b.gysdm,c.khjc       
--委外出库结算金额,直发
union all
select '委外出:'+a.djbh+','+a.jsNote zy,b.fsrq fssj,
case when isnull(a.jsdj,0)<0 then b.gysdm else b.deliveryGysdm end khdm,c.khjc,
null  as qcye,null qcwkpje,
sum(a.jssl*a.jsdj) cgje,null fkje,
null kpje,0 feeFlag,
null payAmount,null payDate,7 sourceType,a.djbh docId 
from  outDoCkdCata b,pubkhxx c,outDoCkDetails a
    left join pubgyxx d on a.gydm = d.gydm and a.gydm is not null
    left join pubclxx f on a.cldm=f.cldm and isnull(a.isMaterialFlag,0)=1
where  a.djbh = b.djbh 
       and isnull(b.outDeliveryFlag,0)=1
       and case when isnull(a.jsdj,0)<0 then b.gysdm else b.deliveryGysdm end = c.khdm
       and ISNULL(a.jsjl,0)<>0
       and b.fsrq > '2021-01-31'
       and b.fsrq <=@endtime 
       and (case when isnull(a.jsdj,0)<0 then b.gysdm else b.deliveryGysdm end=@khdm or @khdm='') 
group by a.djbh,a.jsNote,b.fsrq,case when isnull(a.jsdj,0)<0 then b.gysdm else b.deliveryGysdm end,c.khjc                     
--委外入库
union all
select '委外入:'+b.djbh zy,b.fsrq fssj,
b.gysdm khdm,c.khjc,
null  as qcye,null qcwkpje,
case when ISNULL(b.kpje,0)<>0 then sum(ROUND(a.jssl*a.jsdj,2)) else  sum(a.jssl*a.jsdj) end cgje,null fkje,
b.kpje - (select isnull(SUM(ob.Amount),0) 
          from outDoBillDet ob,outDoBillCata cob 
          where ob.billNO=cob.billNO
                and  ob.sourceBillNo=b.djbh
                and ob.sourceType=1
                and cob.bookDate>@endtime) kpje 

,0 feeFlag,
null payAmount,null payDate,1 sourceType,b.djbh docId 
from outDoRkdCata b,pubkhxx c,outDoRkDetails a
where  a.djbh = b.djbh 
       and b.gysdm = c.khdm
       and ISNULL(a.jsjl,0)<>0
       and b.fsrq > '2021-01-31'
       and (b.gysdm=@khdm or @khdm='')  
       and b.fsrq<=@endtime  
group by b.djbh,b.fsrq,b.gysdm,c.khjc,b.kpje
 
        

      
               
union all
select '材料采购'+case when ISNULL(clrkdml.returnFlag,0)=1 then '[退货]' else ''+':' end+clrkdml.rkdh zy,
clrkdml.rksj fssj,
clrkdml.kpkhdm  khdm, pubkhxx.khjc khjc,
null as qcye,null qcwkpje,
sum(round(clrkdnr.sl*clrkdnr.dj,2)*case when ISNULL(clrkdml.returnFlag,0)=1 then -1 else 1 end) cgje,null fkje,
clrkdml.kpje-
(select isnull(SUM(ob.Amount),0) 
          from outDoBillDet ob,outDoBillCata cob 
          where ob.billNO=cob.billNO
                and  ob.sourceBillNo=clrkdml.rkdh
                and ob.sourceType=2
                and cob.bookDate>@endtime)
 kpje,

0 feeFlag,
null payAmount,null payDate,2 sourceType,clrkdml.rkdh docId 
from clrkdml
      left join clrkdnr on clrkdml.rkdh = clrkdnr.rkdh
      left join pubkhxx on clrkdml.gysdm=pubkhxx.khdm
      left join pubygxx on clrkdml.jsr=pubygxx.ygdm
where clrkdml.rkly='01' 
 and clrkdml.rksj>@startfk 
 and (@startfk<@starttime) 
 and clrkdml.rksj<=@endtime
 and clrkdml.rksj>='2021-02-01'
 and (clrkdml.kpkhdm=@khdm or @khdm='')
 group by '材料采购'+case when ISNULL(clrkdml.returnFlag,0)=1 then '[退货]' else ''+':' end+clrkdml.rkdh ,
 clrkdml.rksj,clrkdml.kpkhdm,pubkhxx.khjc,clrkdml.kpje,clrkdml.rkdh 
--模具 
union all
select '模具采购:'+clshdml.shdh zy,
clshdml.rksj fssj,
clshdml.gysdm  khdm, pubkhxx.khjc khjc,
null as qcye,null qcwkpje,
sum(clshdnr.sl*clshdnr.dj) cgje,null fkje,
sum(clshdnr.ykpje
   )-
-(select isnull(SUM(ob.Amount),0) 
          from outDoBillDet ob,outDoBillCata cob 
          where ob.billNO=cob.billNO
                and  ob.sourceBillNo=clshdml.shdh
               -- and ob.sourceBillRow=clshdnr.cx
                and ob.sourceType=3
                and cob.bookDate>@endtime) kpje,0 feeFlag,
null payAmount,null payDate,2 sourceType,clshdml.shdh docId 
from clshdml
      left join clshdnr on clshdml.shdh = clshdnr.shdh
      left join pubkhxx on clshdml.gysdm=pubkhxx.khdm
      left join pubygxx on clshdml.jsr=pubygxx.ygdm
where  clshdml.rksj>@startfk 
 and clshdml.rksj>='2018-08-01'
 and (@startfk<@starttime) 
 and clshdml.rksj<=@endtime
 and clshdml.rksj>='2021-02-01'
 and (clshdml.gysdm=@khdm or @khdm='')
 group by '模具采购:'+clshdml.shdh ,
 clshdml.rksj,clshdml.gysdm,pubkhxx.khjc,clshdml.shdh  
--付款余额
union all
select case when a.outputBankAccNumber is not null then '付款:' else '来款:' end
  +a.pjid+','+a.detail zy,a.fsrq  fssj,a.khdm,b.khjc,
null as qcye,null qcwkpje,null cgje,
case when a.outputBankAccNumber is not null then a.je else a.je*(-1) end fkje,null kpje,
0 feeFlag,null payAmount,a.fsrq paydate,-2 sourceType,'' docId 
from hkhl a
     left join pubkhxx b on a.khdm=b.khdm and a.khdm is not null
     left join pubygxx c on a.zdr=c.ygdm
where  (@startfk<@starttime) 
       and a.fsrq>@startfk 
       and a.khdm is not null
       and a.fsrq<=@endtime
       and a.fsrq>='2021-02-01'      
    --   and ( b.khlb='02' or  (b.khlb='03' and isnull(b.accType,0)=0))
       and ((a.khdm=@khdm and a.khdm is not null) or @khdm='')
       and ISNULL(b.nonAccFlag,0)<>1
       and ISNULL(a.wllx,'01')='02'
--往来调整
union all
select '调整：('+rtrim(isnull(pubdmxx.msxx,'--'))+')'
       +rtrim(yfwlztz.bz)
    zy,
   yfwlztz.zdrq  fssj, 
   pubkhxx.khdm  khdm,pubkhxx.khjc  khjc,
   null as qcye,null qcwkpje,yfwlztz.je cgje,null fkje,
   yfwlztz.je-
   (select isnull(SUM(ob.Amount),0) 
          from outDoBillDet ob,outDoBillCata cob 
          where ob.billNO=cob.billNO
                and  ob.sourceBillNo=yfwlztz.djid
               -- and ob.sourceBillRow=clshdnr.cx
                and ob.sourceType=5
                and cob.bookDate>@endtime)
   
    kpje,
   0 feeFlag,null payAmount,null payDate,
   5 sourceType,djid docId 
from yfwlztz
     left join pubkhxx on yfwlztz.khdm=pubkhxx.khdm
     left join pubygxx on yfwlztz.khdm=pubygxx.ygdm
     left join pubdmxx on pubdmxx.id=yfwlztz.yy and pubdmxx.lb='YFWLZDZYY'
where yfwlztz.zdrq<=@endtime 
      and yfwlztz.zdrq>@startfk
      and (yfwlztz.khdm=@khdm or @khdm='')
      and ISNULL(pubkhxx.nonAccFlag,0)<>1
      and yfwlztz.zdrq > '2021-01-31'  
) as c order by fssj
if @@error<>0 set @result='00' else set @result='01'
return
