-- dbo.look_yszk_2025mx  [SQL_STORED_PROCEDURE]  created=2026-01-13 14:45:08  modified=2026-01-13 14:50:08  params=6  encrypted=0
CREATE PROCEDURE [dbo].[look_yszk_2025mx]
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
select s.khqc, khddbh,xsfhdh,wlgg,syjl,jsPrice,jsQuantity,ykpje,fsrq,zy,jffse,dffse,jsr,iQuantity,iWeight from(

select khdm,  CAST('' as varchar(30)) khddbh,CAST('' as varchar(30) ) xsfhdh,CAST('' as varchar(100)) wlgg,CAST('' as varchar(16)) syjl,CAST(null as decimal(9,4)) jsPrice,CAST(null as decimal(8,2)) jsquantity, 
  null as fsrq,'期初余额' as zy,
cast(wlkqcye.zmye+wlkqcye.wjsye as decimal(12,2) )jffse,null as dffse,null as jsr,cast(wlkqcye.zmye as decimal(12,2)) ykpje, 
cast(null as decimal(10,2)) iQuantity,cast(null as decimal(10,2)) iWeight
from wlkqcye  
where  wlkqcye.khdm=@khdm
  
--回笼数据
union all
select hkhl.khdm, CAST('' as varchar(30)) khddbh,CAST('' as varchar(30) ) xsfhdh,CAST('' as varchar(30)) wlgg,CAST('' as varchar(16)) syjl,
 CAST(null as decimal(9,4)) jsPrice,CAST(null as decimal(8,2)) jsquantity, 
 hkhl.fsrq ,case when yeswlkhl='0' then '[退款]' else '' end +'票据流水号：'+rtrim(pjid)+'；'+'原始号码：'+rtrim(pjhm)+
+'('+rtrim(pubdmxx.msxx)+')' zy ,null as jffse,  
  je*hl*case when  hkhl.importBankAccNumber is not null then 1 else -1 end  as  dffse,pubygxx.ygxm as jsr ,null ykpje, null iQuantity,null iWeight
from (((hkhl left join pubdmxx on hkhl.pjzl=pubdmxx.id and pubdmxx.lb='PJZL')
       left join pubygxx on pubygxx.ygdm=hkhl.jsr)
       left join pubkhxx on  hkhl.khdm=pubkhxx.khdm) 
       left join pubBankAccount g
         on  case when  hkhl.importBankAccNumber is not null then hkhl.importBankAccNumber else hkhl.outputBankAccNumber end=g.bankAccNumber
where hkhl.wllx='01' and ( hkhl.khdm=@khdm or @khdm=pubkhxx.glqy )
      and ISNULL(hkhl.accType,0)=0
      and ISNULL(hkhl.nonAcc,0)<>1
      and hkhl.fsrq>='2026-01-01'
      and ( isnull(hkhl.abcFlag,0)<>1 or 
            hkhl.khdm not in ('szaln','gqjs','zjghxly','qt')
          ) 
           
--结算数据
union all
select xsjsdml.khdm, case when h.khddbh='' then f.wfddbh+'R'+CAST(f.cx as varchar) else h.khddbh end khddbh, 
       case when d.xsfhdh is null then c.jsdh else d.xsfhdh end xsfhdh, 
       case when  ISNULL(f.khcpmc,'')='' then i.khcpmc else f.khcpmc end+' '+c.cldm+c.iColor+cast(c.iLength as varchar)+'mm'+' '+ISNULL(f.bjcz,'')
        +case when ISNULL(f.heatTreat,'')<>'' then '-'+ISNULL(f.heatTreat,'') else '' end wlgg,
  case when c.jsjl='01' then 'kg'
       when c.jsjl='02' then '支'
       when c.jsjl='03' then '米'
  end syjl,
  c.dj jsPrice ,
  case when c.jsjl='01' then c.sl
       when c.jsjl='02' then c.hssl
       when c.jsjl='03' then c.hssl*c.ilength/1000.00
  end*case when @dx='03' and xsjsdml.thbs='0' then -1 else 1 end jsquantity,
 isnull(e.fhrq, xsjsdml.jsrq) as fsrq,
 case when xsjsdml.thbs='1' 
      then ISNULL(d.bz,xsjsdml.bz) 
      else '(退货),'+ISNULL(d.bz,xsjsdml.bz) 
 end zy,
  cast(case when c.jsjl='01' then c.sl
       when c.jsjl='02' then c.hssl
       when c.jsjl='03' then c.hssl*c.ilength/1000.00
      end*case when @dx='03' and xsjsdml.thbs='0' then -1 else 1 end*c.dj AS decimal(12,2) ) jffse ,null as dffse,pubygxx.ygxm as jsr,
  c.ykpje ,c.hssl*case when @dx='03' and xsjsdml.thbs='0' then -1 else 1 end ,c.sl*case when @dx='03' and xsjsdml.thbs='0' then -1 else 1 end 
from  xsjsdml 
       left join pubygxx on pubygxx.ygdm=xsjsdml.zdrdm
       left join pubkhxx on  xsjsdml.khdm=pubkhxx.khdm  
       left join xsjsdnr c
         on xsjsdml.jsdh=c.jsdh
       left join xsfhdnr d
        on c.xsfhdh=d.xsfhdh
          and c.fhdhc=d.cx 
       left join xsfhdml e
          on d.xsfhdh=e.xsfhdh
       left join khddnr f
         on d.ddbh=f.wfddbh
          and d.ddhc=f.cx
       left join khddml h 
         on f.wfddbh=h.wfddbh
       left join wlPmNo i 
         on d.wldm=i.wlxh
           and d.pmno=i.pmNO
where (xsjsdml.khdm=@khdm or @khdm=pubkhxx.glqy) 
   and xsjsdml.jsrq>@startBookDate
   
   
	--  and ISNULL(xsjsdml.nocacu,0)=0

--往来调帐
UNION all
select wlztz.khdm, 
  CAST('' as varchar(30)) khddbh,wlztz.djid xsfhdh,CAST('' as varchar(30)) wlgg,CAST('' as varchar(16)) syjl,CAST(null as decimal(9,4)) jsPrice,CAST(null as decimal(8,2)) jsquantity,
  wlztz.zdrq as fsrq,
  case  when wlztz.je<0  then '[冲减]：' else '增加：' end +
  '往来调整('+rtrim(pubdmxx.msxx)+rtrim(wlztz.bz)+')'+'//调整单据号'+rtrim(wlztz.djid)  as zy,
  case when @dx<>'03' then  abs(wlztz.je) else wlztz.je end  as  jffse,null as dffse,
  pubygxx.ygxm as jsr,wlztz.ykpje, null iQuantity,null iWeight
from ((( wlztz left join pubygxx on wlztz.zdr=pubygxx.ygdm)
                     left join pubdmxx on wlztz.yy=pubdmxx.id and pubdmxx.lb='WLZDZYY') 
                     left join pubkhxx on wlztz.khdm=pubkhxx.khdm)   
where wlztz.khdm=@khdm or @khdm=glqy
 
                
) as x
 left join pubkhxx s
  on x.khdm=s.khdm
 
order by x.fsrq
if @@error<>0 set @result='00' else set @result='01'
return





