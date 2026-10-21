-- dbo.look_2025khStore  [SQL_STORED_PROCEDURE]  created=2024-04-25 22:49:24  modified=2024-05-10 15:51:24  params=14  encrypted=0
CREATE PROCEDURE [dbo].[look_2025khStore]
@wllb varchar(16),
@wldm varchar(30),
@startDate  varchar(10),
@endDate varchar(10),
@bmdm varchar(16),
@gysdm varchar(16),
@mergeStation int,
@xsy varchar(16),
@gdy varchar(16),
@wfddbh varchar(16),
@storePosition varchar(30),
@mustDelivery int,
@stopStoreFlag int,
@result char(2) output 
as
declare @iDate datetime
set @iDate = getDate();
--不用最终工序显示,用原始工序显示
set @result = '01'
 select 
 x.khdm,SUM(x.initQuantity) initQuantity,
   SUM(x.inQuantity) inQuantity,
   SUM(x.outQuantity) outQuantity,
   SUM(x.initQuantity+inQuantity-x.outQuantity) lastQuantity,
   case when SUM(x.initQuantity+inQuantity-x.outQuantity)=0 
        then null
        else ROUND(SUM(x.iWeight)/SUM(x.initQuantity+inQuantity-x.outQuantity),3)
   end singleWeight,
   case when SUM(x.initQuantity+inQuantity-x.outQuantity)=0
        then null
        else round(SUM(x.iWeight),2) 
   end lastWeight,d.khjc
from 
(
--成品完工等于入库
select a.wldm wlxh,a.iLength,c.pmno pmno,rtrim(isnull(c.iColor,a.iColor)) iColor,a.storePosition,
   case when @gysdm='all' then '' else  b.khdm end khdm,
   sum(case when a.finishDate<@startDate then quantity else  0 end) initQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then  quantity else 0 end) inQuantity,
   0 outQuantity,
   SUM(case when a.finishDate>='2024-04-23' and a.finishDate<=@endDate  then a.weight else 0 end ) iWeight
from produceFinishDetails a 
  left join khddml b on a.wfddbh=b.wfddbh
  left join khddnr c on a.wfddbh= c.wfddbh and a.ddhc=c.cx
where a.finishDate>='2024-04-23'
  and isnull(a.storePosition,'')<>'车间-直发'
  and ISNULL(a.cataImportBmdm,'')=isnull(a.cataOutputBmdm,'')
  and ISNULL(a.gydm,'')='06'
  and ISNULL(a.sourcePosition,'')=''
  and (@wfddbh='' or @wfddbh=a.wfddbh or @wfddbh=a.wfddbh+'R'+CAST(a.ddhc as varchar))
  and ( (@mustDelivery=0 and @stopStoreFlag=0)
        or  exists(select * 
                      from khddml s1,khddnr s2  
                      where s1.wfddbh=s2.wfddbh
                        and s2.wfddbh=a.wfddbh 
                        and s2.cx=a.ddhc
                        --超期
                        and ( (@mustDelivery=0 
                                 or ( s2.jhsj<@iDate and s1.zt<>'04' and s2.zt<>'04' and  case when s2.syjl='01' then s2.dhsl else  s2.hssl end>=isnull(s2.sjfhsl,0) )
                                 )
                              
                            ) 
                        --呆滞     
                        and ( @stopStoreFlag=0
                             or (s1.zt='04' or s2.zt='04' or  case when s2.syjl='01' then s2.dhsl else  s2.hssl end<=isnull(s2.sjfhsl,0) )
                        )
                    )
      ) 
group by a.wldm,a.iLength,case when @gysdm='all' then '' else b.khdm end ,c.pmno,
rtrim(isnull(c.iColor,a.iColor)),a.storePosition
union all
--移库入
select a.wldm wlxh,a.iLength,c.pmno pmno,rtrim(isnull(c.iColor,a.iColor)) iColor,a.storePosition,
   case when @gysdm='all' then '' else  b.khdm end khdm,
   sum(case when a.finishDate<@startDate then quantity else  0 end) initQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then  quantity else 0 end) inQuantity,
   0 outQuantity,
   SUM(case when a.finishDate>='2024-04-23' and a.finishDate<=@endDate  then a.weight else 0 end ) iWeight
from produceFinishDetails a 
  left join khddml b on a.wfddbh=b.wfddbh
  left join khddnr c on a.wfddbh= c.wfddbh and a.ddhc=c.cx
where a.finishDate>='2024-04-23'
  and isnull(a.storePosition,'')<>'车间-直发'
  and ISNULL(a.cataImportBmdm,'')=isnull(a.cataOutputBmdm,'')
  and ISNULL(a.gydm,'')='06'
  and ISNULL(a.sourcePosition,'')<>''
  and (@wfddbh='' or @wfddbh=a.wfddbh or @wfddbh=a.wfddbh+'R'+CAST(a.ddhc as varchar))
  and ( (@mustDelivery=0 and @stopStoreFlag=0)
        or  exists(select * 
                      from khddml s1,khddnr s2  
                      where s1.wfddbh=s2.wfddbh
                        and s2.wfddbh=a.wfddbh 
                        and s2.cx=a.ddhc
                       
                        --超期
                        and ( (@mustDelivery=0 
                                 or (s2.jhsj<@iDate and s1.zt<>'04' and s2.zt<>'04' and  case when s2.syjl='01' then s2.dhsl else  s2.hssl end>=isnull(s2.sjfhsl,0) )
                                 )
                            ) 
                        --呆滞     
                        and ( @stopStoreFlag=0
                             or (s1.zt='04' or s2.zt='04' or  case when s2.syjl='01' then s2.dhsl else  s2.hssl end<=isnull(s2.sjfhsl,0) )
                        )
                    )
      ) 
group by a.wldm,a.iLength,case when @gysdm='all' then '' else b.khdm end ,c.pmno,
rtrim(isnull(c.iColor,a.iColor)),a.storePosition
union all 
--移库出
select a.wldm wlxh,a.iLength,c.pmno pmno,rtrim(isnull(c.iColor,a.iColor)) iColor,a.sourcePosition,
   case when @gysdm='all' then '' else  b.khdm end khdm,
   sum(case when a.finishDate<@startDate then quantity else  0 end)*(-1) initQuantity,
   0 inQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then  quantity else 0 end)  outQuantity,
   SUM(case when a.finishDate>='2024-04-23' and a.finishDate<=@endDate  then a.weight else 0 end )*(-1) iWeight
from produceFinishDetails a 
  left join khddml b on a.wfddbh=b.wfddbh
  left join khddnr c on a.wfddbh= c.wfddbh and a.ddhc=c.cx
where a.finishDate>='2024-04-23'
  and isnull(a.storePosition,'')<>'车间-直发'
  and ISNULL(a.cataImportBmdm,'')=isnull(a.cataOutputBmdm,'')
  and ISNULL(a.gydm,'')='06'
  and ISNULL(a.sourcePosition,'')<>''
  and (@wfddbh='' or @wfddbh=a.wfddbh or @wfddbh=a.wfddbh+'R'+CAST(a.ddhc as varchar))
  and ( (@mustDelivery=0 and @stopStoreFlag=0)
        or  exists(select * 
                      from khddml s1,khddnr s2  
                      where s1.wfddbh=s2.wfddbh
                        and s2.wfddbh=a.wfddbh 
                        and s2.cx=a.ddhc
                        
                        --超期
                        and ( (@mustDelivery=0 
                                 or (s2.jhsj<@iDate and s1.zt<>'04' and s2.zt<>'04' and  case when s2.syjl='01' then s2.dhsl else  s2.hssl end>=isnull(s2.sjfhsl,0) )
                                 )
                            
                            ) 
                        --呆滞     
                        and ( @stopStoreFlag=0
                             or (s1.zt='04' or s2.zt='04' or  case when s2.syjl='01' then s2.dhsl else  s2.hssl end<=isnull(s2.sjfhsl,0) )
                        )
                    )
      ) 
group by a.wldm,a.iLength,case when @gysdm='all' then '' else b.khdm end ,c.pmno,
rtrim(isnull(c.iColor,a.iColor)),a.sourcePosition

union all
--成品调拨出库
select a.wldm wlxh,a.iLength,c.pmno pmno,isnull(c.iColor,a.iColor),a.storePosition,
   case when @gysdm='all' then '' else case when a.ddhc<=0 then '' else  b.khdm end end,
   SUM(case when a.finishDate<@startDate then quantity*(-1) else 0 end ) initQuantity,
   0 inQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then a.quantity else 0 end) outQuantity,
   SUM(case when a.finishDate>='2024-04-23' and a.finishDate<=@endDate then a.weight else 0 end*(-1)) iWeight
from produceFinishDetails a 
  left join khddml b on a.wfddbh=b.wfddbh
  left join khddnr c on a.wfddbh=c.wfddbh and a.ddhc=c.cx
where a.finishDate>='2024-04-23'
   and isnull(a.storePosition,'')<>'车间-直发'
  and ISNULL(a.cataImportBmdm,'')<>isnull(a.cataOutputBmdm,'')
  and (ISNULL(a.gydm,'')='06') 
  and ISNULL(a.cataOutputBmdm,'')='039'
  and (@wfddbh='' or @wfddbh=a.wfddbh or @wfddbh=a.wfddbh+'R'+CAST(a.ddhc as varchar))
  and ( (@mustDelivery=0 and @stopStoreFlag=0)
        or  exists(select * 
                      from khddml s1,khddnr s2  
                      where s1.wfddbh=s2.wfddbh
                        and s2.wfddbh=a.wfddbh 
                        and s2.cx=a.ddhc
                        
                        --超期
                        and ( (@mustDelivery=0 
                                 or (s2.jhsj<@iDate and s1.zt<>'04' and s2.zt<>'04' and  case when s2.syjl='01' then s2.dhsl else  s2.hssl end>=isnull(s2.sjfhsl,0) )
                                 )
                            ) 
                        --呆滞     
                        and ( @stopStoreFlag=0
                             or (s1.zt='04' or s2.zt='04' or  case when s2.syjl='01' then s2.dhsl else  s2.hssl end<=isnull(s2.sjfhsl,0) )
                        )
                    )
      ) 
group by a.wldm,a.iLength
,case when @gysdm='all' then '' else case when a.ddhc<=0 then '' else  b.khdm end end,
c.pmno,isnull(c.iColor,a.iColor),a.storePosition
 
union all
--成品调拨入库
select a.wldm wlxh,a.iLength,c.pmno pmno,isnull(c.iColor,a.iColor),a.storePosition,
   case when @gysdm='all' then '' else b.khdm  end khdm,
   sum(case when a.finishDate<@startDate then quantity else 0 end ) initQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then  quantity else 0 end) inQuantity, 
   0 outQuanity,
   SUM(case when a.finishDate>='2024-04-23' and a.finishDate<=@endDate then a.weight else 0 end) iWeight
from produceFinishDetails a 
  left join khddml b on a.wfddbh=b.wfddbh
  left join khddnr c on a.wfddbh=c.wfddbh and a.ddhc=c.cx
where a.finishDate>='2024-04-23'
  and isnull(a.storePosition,'')<>'车间-直发'
  and ISNULL(a.cataImportBmdm,'')<>isnull(a.cataOutputBmdm,'')
  and (ISNULL(a.cataImportBmdm,'')='039')
  and (@wfddbh='' or @wfddbh=a.wfddbh or @wfddbh=a.wfddbh+'R'+CAST(a.ddhc as varchar))
  and ( (@mustDelivery=0 and @stopStoreFlag=0)
        or  exists(select * 
                      from khddml s1,khddnr s2  
                      where s1.wfddbh=s2.wfddbh
                        and s2.wfddbh=a.wfddbh 
                        and s2.cx=a.ddhc
                        
                        --超期
                        and ( (@mustDelivery=0 
                                 or (s2.jhsj<@iDate and s1.zt<>'04' and s2.zt<>'04' and  case when s2.syjl='01' then s2.dhsl else  s2.hssl end>=isnull(s2.sjfhsl,0) )
                                 )
                            ) 
                        --呆滞     
                        and ( @stopStoreFlag=0
                             or (s1.zt='04' or s2.zt='04' or  case when s2.syjl='01' then s2.dhsl else  s2.hssl end<=isnull(s2.sjfhsl,0) )
                        )
                    )
      ) 
group by a.wldm,a.iLength,case when @gysdm='all' then '' else  b.khdm end,
c.pmno,isnull(c.iColor,a.iColor),a.storePosition
union all
--销售
select a.wldm wlxh,a.iLength,isnull(d.pmno,'') pmno,isnull(d.iColor,a.iColor),isnull(e.storePosition,'') station,
  case when @gysdm='all' then '' else  isnull(b.khdm,c.khdm) end khdm,
  sum(case when c.fhrq<@startDate then isnull(e.hssl,a.hssl)*case when isnull(c.thbs,0)=1 then 1 else -1 end else 0 end ) initQuantity,
  SUM( case when c.fhrq>=@startDate and c.fhrq<=@endDate 
            then isnull(e.hssl,a.hssl)*case when isnull(c.thbs,0)=1 then 1 else 0 end
            else 0
       end) inQuantity ,
  SUM(case when c.fhrq>=@startDate and c.fhrq<=@endDate 
            then isnull(e.hssl,a.hssl)*case when isnull(c.thbs,0)=0 then 1 else 0 end
            else 0
      end) outQuantity,
  SUM(
      case when c.fhrq>='2024-04-23' and c.fhrq<=@endDate 
           then isnull(e.fhsl,a.fhsl)*case when isnull(c.thbs,0)=1 then 1 else -1 end
           else 0
      end
      ) iWeight 
from xsfhdnr a 
  left join khddml b on a.ddbh=b.wfddbh
  left join xsfhdml c on a.xsfhdh=c.xsfhdh
  left join khddnr d on  a.ddbh=d.wfddbh and a.ddhc=d.cx
  left join xsfhdFlow e on a.xsfhdh=e.xsfhdh and a.cx=e.cx
where c.bmdm='039'
  and isnull(e.storePosition,'')<>'车间-直发'
  and c.fhrq>='2024-04-23'
  and ISNULL(e.storePosition,'')<>''
  and (@wfddbh='' or @wfddbh=a.ddbh or @wfddbh=a.ddbh+'R'+CAST(a.ddhc as varchar))
  and ( (@mustDelivery=0 and @stopStoreFlag=0)
        or  exists(select * 
                      from khddml s1,khddnr s2  
                      where s1.wfddbh=s2.wfddbh
                        and s2.wfddbh=a.ddbh 
                        and s2.cx=a.ddhc
                       
                        --超期
                        and ( (@mustDelivery=0 
                                 or (s2.jhsj<@iDate and s1.zt<>'04' and s2.zt<>'04' and  case when s2.syjl='01' then s2.dhsl else  s2.hssl end>=isnull(s2.sjfhsl,0) )
                                 )
                            ) 
                        --呆滞     
                        and ( @stopStoreFlag=0
                             or (s1.zt='04' or s2.zt='04' or  case when s2.syjl='01' then s2.dhsl else  s2.hssl end<=isnull(s2.sjfhsl,0) )
                        )
                    )
      ) 
group by a.wldm,a.iLength,case when @gysdm='all' then '' else  isnull(b.khdm,c.khdm) end,
isnull(d.pmno,''),isnull(d.iColor,a.iColor),isnull(e.storePosition,'')
) as x left join pubkhxx d on x.khdm=d.khdm
       ,wlmz b,pubcllb c
where (@xsy='' or d.xsy=@xsy)
and (@gdy='' or d.zjm=@gdy) 
and (@storePosition='' or x.storePosition=@storePosition)
and x.wlxh=b.wlxh
and b.wllb=c.cllbdm 
and ISNULL(x.iLength,0)<>1
--and x.khdm=d.khdm
and (case when @wllb='' then '' else  b.wllb end =@wllb )
and (case when @wldm='' then '' else  x.wlxh end like '%'+@wldm+'%')
and (case when @gysdm='' or @gysdm='all' then @gysdm else  x.khdm end =@gysdm)
group by x.khdm,d.khjc
order by x.khdm       
if @@error<>0  set @result='00'      