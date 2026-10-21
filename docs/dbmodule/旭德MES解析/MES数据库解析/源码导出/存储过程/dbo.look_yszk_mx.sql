-- dbo.look_yszk_mx  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:48:00  modified=2024-07-10 11:32:16  params=6  encrypted=0


CREATE PROCEDURE [dbo].[look_yszk_mx]
@khdm char(16),
@qmye float,
@jffsehj float,
@dffsehj float,
@dx char(2),
@result char (2) output 
AS
declare @startBookDate datetime
--获取记帐开始日期
select @startBookDate = dl 
from pubdmxx
where msxx = '开始记帐' and lb = 'book'
select fsrq,zy,jffse,dffse,jsr from(
select null as fsrq,'期初余额' as zy,
wlkqcye.zmye+wlkqcye.wjsye as jffse,null as dffse,null as jsr,newid() as cx
from wlkqcye  where wllx='01' and wlkqcye.khdm=@khdm
--回笼数据
union all
select hkhl.fsrq ,case when yeswlkhl='0' then '[退款]' else '' end +'票据流水号：'+rtrim(pjid)+'；'+'原始号码：'+rtrim(pjhm)+
+'('+rtrim(pubdmxx.msxx)+')',null as jffse,  
  je*hl*case when  hkhl.importBankAccNumber is not null then 1 else -1 end  as  dffse,pubygxx.ygxm as jsr ,newid() as cx
from (((hkhl left join pubdmxx on hkhl.pjzl=pubdmxx.id and pubdmxx.lb='PJZL')
       left join pubygxx on pubygxx.ygdm=hkhl.jsr)
       left join pubkhxx on  hkhl.khdm=pubkhxx.khdm)   
where hkhl.wllx='01' and ( hkhl.khdm=@khdm or @khdm=pubkhxx.glqy )
      and ISNULL(hkhl.accType,0)=0
      and ISNULL(hkhl.nonAcc,0)<>1
      and ( isnull(hkhl.abcFlag,0)<>1 or 
            hkhl.khdm not in ('szaln','gqjs','zjghxly','qt')
          )
--结算数据
union all
select xsjsdml.jsrq as fsrq,
case when xsjsdml.thbs='1' then '结算单号：'+rtrim(xsjsdml.jsdh)+'；'+rtrim(xsjsdml.bz) else
 '(退货)结算单号：'+rtrim(xsjsdml.jsdh)+'；'+rtrim(xsjsdml.bz) end
 as zy,
case when @dx='03' and xsjsdml.thbs='0' then xsjsdml.zje*(-1.00) else xsjsdml.zje end   as jffse,null as dffse,pubygxx.ygxm as jsr,newid() as cx
from (( xsjsdml left join pubygxx on pubygxx.ygdm=xsjsdml.zdrdm)
        left join pubkhxx on  xsjsdml.khdm=pubkhxx.khdm)   
where (xsjsdml.khdm=@khdm or @khdm=pubkhxx.glqy) 
   and xsjsdml.jsrq>@startBookDate
--模具压金
--union
--select clcgsqdml.zdrq as fsrq,'模具预收款：'+rtrim(clcgsqdml.sqdh)+'(采购申请单号)' as zy,
--sum(clcgsqdnr.pfsl*clcgsqdnr.pfdj) as jffse,null as dffse,null as jsr,newid() as cx
--      from ((clcgsqdnr left join clcgsqdml on clcgsqdnr.sqdh=clcgsqdml.sqdh)    
--               left join pubkhxx on clcgsqdnr.mbkh=pubkhxx.khdm)
--               where ltrim(rtrim(clcgsqdnr.mbkh))=ltrim(rtrim(@khdm)) and clcgsqdnr.yesornotsf='1'          
--               group by clcgsqdml.zdrq,'模具预收款：'+rtrim(clcgsqdml.sqdh)+'(采购申请单号)'
--往来调帐
UNION all
select wlztz.zdrq as fsrq,case  when wlztz.je<0  then '[冲减]：' else '增加：' end +
       '往来调整('+rtrim(pubdmxx.msxx)+rtrim(wlztz.bz)+')'+'//调整单据号'+rtrim(wlztz.djid)  as zy,
       case when @dx<>'03' then  abs(wlztz.je) else wlztz.je end  as  jffse,null as dffse,pubygxx.ygxm as jsr, newid() as cx
       from ((( wlztz left join pubygxx on wlztz.zdr=pubygxx.ygdm)
                     left join pubdmxx on wlztz.yy=pubdmxx.id and pubdmxx.lb='WLZDZYY') 
                     left join pubkhxx on wlztz.khdm=pubkhxx.khdm)   
where wlztz.khdm=@khdm or @khdm=glqy
                 
) as c 
union all
select CONVERT(varchar(100), GETDATE()+1, 23),'(小计)期末余额:'+str(@qmye,15,2),@jffsehj,@dffsehj,null
order by fsrq
if @@error<>0 set @result='00' else set @result='01'
return





