-- dbo.look_yszk_zz  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:48:00  modified=2026-01-13 14:27:48  params=4  encrypted=0




CREATE PROCEDURE  [dbo].[look_yszk_zz]
@kjqj char(6),
@dqdm char(16),
@xsy  char(16),
@result char(2) output
AS
declare @startBookDate datetime
declare @startdate datetime
declare @enddate datetime
declare @endBillDate varchar(10)
select @startdate=ksrq,@enddate=jsrq from kjqj where @kjqj=qj
--获取记帐开始日期
select @startBookDate = dl 
from pubdmxx
where msxx = '开始记帐' and lb = 'book'
--获取开票截止日期
select @endBillDate = dl 
from pubdmxx
where msxx = '开票截止' and lb = 'bill'

--select xsy,khjc,khdm,qcye,hlhk,byjsje,byhlhk,wjsye,jsje,zfhje,ljmjyj,bymjyj,zmye
--from 
--(
select w.initCancelFlag,c.xsy,c.khjc+'..'+case when isnull(w.xyed,0)<>0 then '铺底:'+cast(w.xyed as varchar)+';' else '' end
	+ isnull(case 
		   when isnull(w.jsfs,'') = '02' then '日结'
  		   when isnull(w.jsfs,'') = '03' then '月结'
           when isnull(w.jsfs,'') <> '01' and isnull(w.jsfs,'') <> '02' and isnull(w.jsfs,'') <> '03'  then ''
      end
    + case when isnull(w.jsfs,'') = '03' then  case when isnull(w.monthBookDay,0) = 0 then '月底' else cast ( isnull(w.monthBookDay,0) as varchar) +'号' end else '' end,'')
	+ case when isnull(w.jstcts,0)<>0  then cast(w.jstcts as varchar)+'天' else '' end
+' ' khjc,
c.khdm ,round(sum(qcye),2) as qcye,round(sum(hlhk),2)as hlhk,
round(sum(byjsje),2) as byjsje,round(sum(byhlhk),2) as byhlhk,
round(sum(wjsye),2) as wjsye ,round(sum(jsje),2) as jsje,
round(sum(zfhje),2) as zfhje ,sum(ljmjyj) as ljmjyj,sum(bymjyj) as bymjyj,
round(sum(qcye+ljmjyj+round(jsje,2)-hlhk),2) as zmye,
round(  case when (sum(qcye+ljmjyj+jsje-hlhk-noPayDate) > sum(qcye+ljmjyj+jsje-hlhk-pt) or sum(pt) = 0 ) and w.jsfs <>'01'
             then case when sum(qcye+ljmjyj+jsje-hlhk-noPayDate) >0 
			           then sum(qcye+ljmjyj+jsje-hlhk-noPayDate) 
                       else 0 
                  end
             else case when sum(qcye+ljmjyj+jsje-hlhk-pt) >0 
			           then sum(qcye+ljmjyj+jsje-hlhk-pt) 
                       else 0 
                  end   
         end
 ,2) 
  as outDateBalance,
round(sum(case when abs(round(isnull(wkpje,0)+0.00001,2))>=0.01 then round(isnull(wkpje,0)+0.00001,2) else 0 end ),2) as wkpje,
round(sum(nowMonth),2) as nowMonth,
ROUND(SUM(totalBillAmount),2) totalBillAmount,SUM(totalKpje) totalKpje
from
(
--期初数据
select pubkhxx.xsy, case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then  pubkhxx.khjc else glkh.khjc end as khjc ,
       case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then pubkhxx.dqdm else glkh.dqdm end as dqdm,
       case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then wlkqcye.khdm else pubkhxx.glqy  end as khdm , --有关联企业取关联企业
       wlkqcye.zmye as qcye,0 as hlhk,0 as byjsje,0 as byhlhk, 0 as wjsye,
       cast(wlkqcye.wjsye as decimal(9,2)) as jsje,0 as zfhje,  ---wlkqcye.wjsye
       0 as ljmjyj,0 as bymjyj,newid() as cx,wlkqcye.wjsye as wkpje,0.00 as nowMonth,0.00 noPayDate,0.00 pt,
       0.00 totalBillAmount,0.00 totalKpje
from (( wlkqcye left join pubkhxx on wlkqcye.khdm=pubkhxx.khdm)
       left join pubkhxx as glkh on pubkhxx.glqy=glkh.khdm)
 where wlkqcye.wllx='01' 
 and pubkhxx.khjc<>'零星户' 
 
  
--铺底数
  union all
   select pubkhxx.xsy, case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then  pubkhxx.khjc else glkh.khjc end as khjc ,
       case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then pubkhxx.dqdm else glkh.dqdm end as dqdm,
       case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then pubkhxx.khdm else pubkhxx.glqy  end as khdm , --有关联企业取关联企业
       0.00 as qcye,0 as hlhk,0 as byjsje,0 as byhlhk, 0 as wjsye,0 as jsje,0 as zfhje,  ---wlkqcye.wjsye
       0 as ljmjyj,0 as bymjyj,newid() as cx,0.00 as wkpje,0.00 as nowMonth,0.00 noPayDate, isnull(pubkhxx.xyed,0) pt,
       0.00 totalBillAmount,0.00 totalKpje
 from pubkhxx left join pubkhxx as glkh on pubkhxx.glqy=glkh.khdm
         where  isnull(pubkhxx.khlb,'')<> '02' and ( pubkhxx.dqdm=@dqdm or rtrim(ltrim(@dqdm))='0' ) 
         and  (pubkhxx.xsy=@xsy or rtrim(ltrim(@xsy))='0' ) 
         and pubkhxx.khjc<>'零星户' 
 
--回笼数据
union all
 select pubkhxx.xsy, case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then pubkhxx.khjc else glkh.khjc end as khjc,
        case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then pubkhxx.dqdm else glkh.dqdm end as dqdm, 
        case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then hkhl.khdm else pubkhxx.glqy  end as khdm ,
        0 as qcye,case when hkhl.importBankAccNumber is not null then round(hkhl.je*hkhl.hl+0.00001,2) 
                       else round((-1)*hkhl.je*hkhl.hl+0.00001,2) end as hlhk,0 as byjsje,0 as byhlhk,0 as wjsye,0 as jsje,0 as zfhje,
        0 as ljmjyj,0 as bymjyj,newid() as cx,0.00 as wkpje,0.00 as nowMonth,0.00 noPayDate,0.00 pt,
        0.00 totalBillAmount,0.00 totalKpje
        from (( hkhl left join pubkhxx on hkhl.khdm=pubkhxx.khdm)
                     left join pubkhxx as glkh on pubkhxx.glqy=glkh.khdm) 
              where hkhl.wllx='01'
                    and pubkhxx.khjc<>'零星户' 
					and hkhl.fsrq>='2026-01-01'
                    and hkhl.fsrq<=@enddate
                    and  ISNULL(hkhl.nonAcc,0)<>1
                    and ISNULL(hkhl.accType,0)=0
                    and  ( isnull(hkhl.abcFlag,0)<>1 or 
                           hkhl.khdm not in ('szaln','gqjs','zjghxly','qt')
                         )

--本月回笼
union all
 select pubkhxx.xsy, case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then pubkhxx.khjc else glkh.khjc end as khjc,
        case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then pubkhxx.dqdm else glkh.dqdm end as dqdm, 
        case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then hkhl.khdm else pubkhxx.glqy  end as khdm ,
        0 as qcye,0 as hlhk,0 as byjsje,case when hkhl.importBankAccNumber is not null then round(hkhl.je*hkhl.hl,2) else round((-1)*hkhl.je*hkhl.hl,2) end as  byhlhk,0 as wjsye,0 as jsje,0 as zfhje,
        0 as ljmjyj,0 as bymjyj,newid() as cx,0.00 as wkpje,0.00 as nowMonth,0.00 noPayDate,0.00 pt,
        0.00 totalBillAmount,0.00 totalKpje
        from (( hkhl left join pubkhxx on hkhl.khdm=pubkhxx.khdm)
                     left join pubkhxx as glkh on pubkhxx.glqy=glkh.khdm) 
              where hkhl.wllx='01' and fsrq>=@startdate 
                     and fsrq<=@enddate 
                     and  ltrim(pubkhxx.khjc)<>'零星户'
                     and  ISNULL(hkhl.nonAcc,0)<>1
                     and  ISNULL(hkhl.accType,0)=0
					 and hkhl.fsrq>='2026-01-01'
                     and ( isnull(hkhl.abcFlag,0)<>1 or 
                            hkhl.khdm not in ('szaln','gqjs','zjghxly','qt')
                         )
--结算数据
union all
select pubkhxx.xsy,case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then pubkhxx.khjc else glkh.khjc end as khjc,
       case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then pubkhxx.dqdm else glkh.dqdm end as dqdm, 
       case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then xsjsdml.khdm else pubkhxx.glqy  end as khdm ,
0 as qcye,0 as hkhl,0 as byjsje,0 as byhlhk,0 as wjsye,
    --case when xsjsdml.thbs='1' then xsjsdml.zje  else (-1)*xsjsdml.zje end as jsje,
    case when xsjsdml.thbs='1' then 1  else (-1) end*
    round(case when xsjsdnr.jsjl= '01' then xsjsdnr.sl 
               when xsjsdnr.jsjl= '02' then xsjsdnr.hssl 
               when xsjsdnr.jsjl= '03' then cast(xsjsdnr.iLength*1.00/1000.00*xsjsdnr.hssl as decimal(9,2))
               end*xsjsdnr.dj,2) jsje,              
    0 as zfhje,
    0 as ljmjyj,0 as bymjyj,newid() as cx,
case when xsjsdml.jsrq<=@endBillDate then 0.00 else 
	   case when xsjsdml.thbs='1' then 1.00  else (-1.00) end*
	   round(
	         case when xsjsdnr.jsjl= '01' then xsjsdnr.sl 
                  when xsjsdnr.jsjl= '02' then xsjsdnr.hssl 
                  when xsjsdnr.jsjl= '03' then cast(xsjsdnr.iLength*1.00/1000.00*xsjsdnr.hssl as decimal(9,2))
	          end    *xsjsdnr.dj     
                 - isnull(xsjsdnr.ykpje,0)+0.00001,2)  
      end     wkpje,
	--case when xsjsdml.thbs='1' then xsjsdml.zje - isnull(xsjsdml.ykpje,0)  else (-1)*(xsjsdml.zje  - isnull(xsjsdml.ykpje,0))  end
    -- end  wkpje,
     0.00 as nowMonth,0.00 noPayDate,0.00 pt,
     case when xsjsdml.thbs='1' then 1 else (-1) end *round(isnull(xsjsdnr.ykpje,0),2) totalBillAmount,
     0.00 totalKpje
      from ((xsjsdml left join pubkhxx on xsjsdml.khdm=pubkhxx.khdm)
                     left join xsjsdnr on xsjsdml.jsdh=xsjsdnr.jsdh
                      left join pubkhxx as glkh on pubkhxx.glqy=glkh.khdm) 
where xsjsdml.jsrq<=@enddate and xsjsdml.jsrq>@startBookDate
      and pubkhxx.khjc<>'零星户'  



--未到期结算金额
union all
select pubkhxx.xsy,case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then pubkhxx.khjc else glkh.khjc end as khjc,
       case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then pubkhxx.dqdm else glkh.dqdm end as dqdm, 
       case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then xsjsdml.khdm else pubkhxx.glqy  end as khdm ,
0 as qcye,0 as hkhl,0 as byjsje,0 as byhlhk,0 as wjsye,
   0.00 jsje,0 as zfhje,
    0 as ljmjyj,0 as bymjyj,newid() as cx,
    0.00 wkpje,0.00 as nowMonth,
   case when xsjsdml.thbs='1' then xsjsdml.zje  else (-1)*xsjsdml.zje end  noPayDate,0.00 pt,
   0.00 totalBillAmount,0.00 totalKpje
      from ((xsjsdml left join pubkhxx on xsjsdml.khdm=pubkhxx.khdm)
                      left join pubkhxx as glkh on pubkhxx.glqy=glkh.khdm) 
     where xsjsdml.jsrq<=@enddate
           and xsjsdml.jsrq>@startBookDate
			and isnull(xsjsdml.payDate,'')>= getDATE()
			and pubkhxx.khjc<>'零星户' 

--本月结算数据
union all
select pubkhxx.xsy,case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then pubkhxx.khjc else glkh.khjc end as khjc,
       case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then pubkhxx.dqdm else glkh.dqdm end as dqdm,
       case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then xsjsdml.khdm else pubkhxx.glqy end  as khdm,
       0 as qcye,0 as hkhl,
      case when xsjsdml.thbs='1' then xsjsdml.zje  else (-1)*xsjsdml.zje end as byjsje,0 as byhlhk,0 as wjsye,0 as jsje,
      0 as zfhje,0 as ljmjyj,0 as bymjyj,newid() as cx,0.00 wkpje,0.00 as nowMonth,0.00 noPayDate,0.00 pt,
      0.00 totalBillAmount,0.00 totalKpje
      from (( xsjsdml  left join pubkhxx on xsjsdml.khdm=pubkhxx.khdm)
                       left join pubkhxx as glkh on pubkhxx.glqy=glkh.khdm)
      where xsjsdml.jsrq>=@startdate and xsjsdml.jsrq<=@enddate and xsjsdml.jsrq>@startBookDate 
      and pubkhxx.khjc<>'零星户' 
   
--往来账调整
union all
select pubkhxx.xsy, case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then pubkhxx.khjc else glkh.khjc end as khjc,
       case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then pubkhxx.dqdm else glkh.dqdm end as dqdm, 
       case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then wlztz.khdm else pubkhxx.glqy  end as khdm ,
       0 as qcye,0 as hkhl,0 as byjsje,0 as byhlhk,0 as wjsye,
       wlztz.je as  jsje,0 as zfhje,
       0 as ljmjyj,0 as bymjyj,newid() as cx,
	case when wlztz.zdrq<=@endBillDate then 0.00 else 
	  round(wlztz.je,2) - round(isnull(wlztz.ykpje,0),2)
     end wkpje,0.00 as nowMonth,0.00 noPayDate,0.00 pt,
     round(isnull(wlztz.ykpje,0),2) totalBillAmount,0.00 totalKpje
       from ((wlztz    left join pubkhxx on wlztz.khdm=pubkhxx.khdm)
                      left join pubkhxx as glkh on pubkhxx.glqy=glkh.khdm)
       where wlztz.wllx='1' and wlztz.zdrq<=@enddate
       and pubkhxx.khjc<>'零星户' 
      

--未到期往来账调整
union all
select pubkhxx.xsy, case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then pubkhxx.khjc else glkh.khjc end as khjc,
       case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then pubkhxx.dqdm else glkh.dqdm end as dqdm, 
       case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then wlztz.khdm else pubkhxx.glqy  end as khdm ,
       0 as qcye,0 as hkhl,0 as byjsje,0 as byhlhk,0 as wjsye,
       0.00  jsje,0 as zfhje,
       0 as ljmjyj,0 as bymjyj,newid() as cx,
	   0.00 wkpje,0.00 as nowMonth,wlztz.je noPayDate,0.00 pt,0.00 totalBillAmount,
	   0.00 totalKpje
       from ((wlztz    left join pubkhxx on wlztz.khdm=pubkhxx.khdm)
                      left join pubkhxx as glkh on pubkhxx.glqy=glkh.khdm)
       where wlztz.wllx='1' 
			and wlztz.zdrq<=@enddate
			and isnull(wlztz.payDate,
                case when pubkhxx.jsfs = '03' then 
							DATEADD(day, isnull(pubkhxx.jstcts,0),
								cast(str(year(DATEADD(month, 1,wlztz.zdrq)))+'-'+ltrim(str(month(DATEADD(month, 1,wlztz.zdrq))))+'-01' as datetime))
						else DATEADD(day, isnull(pubkhxx.jstcts,0), wlztz.zdrq) end
            ) >= getDATE()
            and pubkhxx.khjc<>'零星户' 

--本月往来账调整
union all
select pubkhxx.xsy, case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then pubkhxx.khjc else glkh.khjc end as khjc,
       case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then pubkhxx.dqdm else glkh.dqdm end as dqdm,
       case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then wlztz.khdm else pubkhxx.glqy end  as khdm,
       0 as qcye,0 as hkhl,
       wlztz.je as byjsje,0 as byhlhk,0 as wjsye,0 as jsje,
      0 as zfhje,0 as ljmjyj,0 as bymjyj,newid() as cx,
      0.00  wkpje,0.00 as nowMonth,0.00 noPayDate,0.00 pt,0.00 totalBillAmount,
      0.00 totalKpje
      from (( wlztz    left join pubkhxx on wlztz.khdm=pubkhxx.khdm)
                       left join pubkhxx as glkh on pubkhxx.glqy=glkh.khdm)
      where wlztz.zdrq>=@startdate and wlztz.zdrq<=@enddate
      and pubkhxx.khjc<>'零星户' 
 
--发货数据
union all
select pubkhxx.xsy, case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then pubkhxx.khjc else glkh.khjc end as khjc,
       case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then pubkhxx.dqdm else glkh.dqdm end as dqdm,
       case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then xsfhdml.khdm else pubkhxx.glqy end as khdm ,
       0 as qcye,0 as hklh,0 as byjsje,0 as byhkhk,
       (xsfhdnr.fhsl-xsfhdnr.yjssl)*xsfhdnr.fhjg as wjsye,0 as jsje,xsfhdnr.fhsl*fhjg as zfhje,
       0 as ljmjyj,0 as bymjyj,newid() as cx,0.00 wkpje,0.00 as nowMonth,0.00 noPayDate,0.00 pt,0.00 totalBillAmount,
       0.00 totalKpje
      from (((xsfhdnr left join xsfhdml on xsfhdnr.xsfhdh=xsfhdml.xsfhdh )
                     left join pubkhxx on xsfhdml.khdm=pubkhxx.khdm)  
                     left join pubkhxx as glkh on pubkhxx.glqy=glkh.khdm) 
where xsfhdml.fhrq<=@enddate
	and xsfhdml.fhrq>@startBookDate
	and pubkhxx.khjc<>'零星户' 
  
--本月开票数据
union all
select pubkhxx.xsy, case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then pubkhxx.khjc else glkh.khjc end as khjc,
       case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then pubkhxx.dqdm else glkh.dqdm end as dqdm,
       case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then sailBillCat.cusCode else pubkhxx.glqy end as khdm ,
       0 as qcye,0 as hklh,0 as byjsje,0 as byhkhk,
      0 as wjsye,0 as jsje,0 as zfhje,
       0 as ljmjyj,0 as bymjyj,newid() as cx,0.00 wkpje,amount as nowMonth,0.00 noPayDate,0.00 pt,0.00 totalBillAmount,
       0.00 totalKpje
      from ((sailBillCat  left join pubkhxx on sailBillCat.cusCode=pubkhxx.khdm)  
                     left join pubkhxx as glkh on pubkhxx.glqy=glkh.khdm) 
 where sailBillCat.makeDate<=@enddate and sailBillCat.makeDate >= @startDate and isnull(sailBillCat.cancelFlag,0)<>1
 and pubkhxx.khjc<>'零星户' 
--本月前的所有开票
union all
select pubkhxx.xsy, case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then pubkhxx.khjc else glkh.khjc end as khjc,
       case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then pubkhxx.dqdm else glkh.dqdm end as dqdm,
       case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then sailBillCat.cusCode else pubkhxx.glqy end as khdm ,
       0 as qcye,0 as hklh,0 as byjsje,0 as byhkhk,
      0 as wjsye,0 as jsje,0 as zfhje,
       0 as ljmjyj,0 as bymjyj,newid() as cx,0.00 wkpje,0.00 nowMonth,0.00 noPayDate,0.00 pt,0.00 totalBillAmount,
      amount totalKpje 
      from ((sailBillCat  left join pubkhxx on sailBillCat.cusCode=pubkhxx.khdm)  
                     left join pubkhxx as glkh on pubkhxx.glqy=glkh.khdm) 
 where sailBillCat.makeDate<=@enddate  and isnull(sailBillCat.cancelFlag,0)<>1
 and pubkhxx.khjc<>'零星户' 
 
--大于本月开的是本月的数据开票数
union all
select pubkhxx.xsy, case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then pubkhxx.khjc else glkh.khjc end as khjc,
       case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then pubkhxx.dqdm else glkh.dqdm end as dqdm,
       case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then sailBillCat.cusCode else pubkhxx.glqy end as khdm ,
       0 as qcye,0 as hklh,0 as byjsje,0 as byhkhk,
      0 as wjsye,0 as jsje,0 as zfhje,
       0 as ljmjyj,0 as bymjyj,newid() as cx,
       --后期开的本题的发票，要作为本期未开票数
       case when isnull(a.sourceType,'')<>'Y' 
            then
			 case when  isnull(f.fhrq,b.jsrq)<=@enddate then a.amount else 0 end 
            else
             case when  c.zdrq<=@enddate then a.amount else 0 end 
       end     wkpje,
       0.00 nowMonth,0.00 noPayDate,0.00 pt, 
       a.amount*(-1) totalBillAmount,0.00 totalKpje
      from sailBillCat left join pubkhxx on sailBillCat.cusCode=pubkhxx.khdm  
                     left join pubkhxx as glkh on pubkhxx.glqy=glkh.khdm
                     left join sailBillDet a on sailBillCat.billId = a.billId
                     left join xsjsdml b on a.sourceBillId = b.jsdh and isnull(a.sourceType,'')<>'Y'
                     left join wlztz c on a.sourceBillId = c.djid and isnull(a.sourceType,'')='Y' 
                     left join xsjsdnr d on b.jsdh=d.jsdh and a.sourceBillRowOrder = d.cx
                     left join xsfhdnr e on d.xsfhdh =e.xsfhdh and d.fhdhc=e.cx
                     left join xsfhdml f on e.xsfhdh=f.xsfhdh
 where (sailBillCat.makeDate>@enddate) 
       and isnull(sailBillCat.cancelFlag,0)<>1
       and (  
             ((isnull(a.sourceType,'')<>'Y' and isnull(f.fhrq,b.jsrq)<=@enddate)
              or (isnull(a.sourceType,'')='Y' and c.zdrq<=@enddate ) 
              )
       )   
       and (  
             
             ((isnull(a.sourceType,'')<>'Y' )
              or (isnull(a.sourceType,'')='Y' ) 
              )
       ) and pubkhxx.khjc<>'零星户'                   


) as c left join pubkhxx w on c.khdm = w.khdm
where( c.dqdm=@dqdm or rtrim(ltrim(@dqdm))='0' )
 and len(rtrim(ltrim(c.khdm)))>0  and (c.xsy=@xsy or rtrim(ltrim(@xsy))='0' )
-- and (w.khlb='01' or (khlb='03' 
and ISNULL(w.nonaccFlag,0)=0
group by  c.xsy,c.khdm,c.khjc,w.xyed ,w.jsfs,w.jstcts,w.monthBookDay,w.initCancelFlag
order by  sum(qcye+ljmjyj+jsje-hlhk)   


if @@error<>0 set @result='00' else set @result='01' 
return





