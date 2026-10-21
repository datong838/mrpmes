-- dbo.look_percoustomer_income  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:47:59  modified=2016-04-06 10:58:22  params=6  encrypted=0



CREATE PROCEDURE [dbo].[look_percoustomer_income]
@khdm char(16),
@seller char(16),
@kjqj  char(6) ,
@total_interest float,
@nostandardcostcount integer  output,
@result  char(2)  output
AS
declare  @passxsjsdh char(16)
declare @least_draw float   ----最小保底数
declare @totalfee float
--declare @seller char(16) --销售员代码
declare @passkhdm char(16)
declare @passseller char(16)
declare @starttime datetime
declare @endtime datetime
declare @xtype varchar(16)
declare @xsort varchar(16)
declare @xcolor varchar(16)
declare @feetype char(2)
declare @amount float
declare @simplyoutput float   --同规格产品的产量
declare @carriage float
declare @decreaseincome float
declare @errorcount int
declare @maxdatetime datetime
declare @bzfa char(2)
declare @jsrq datetime
declare @bzbl char(6)
declare @bzprice float(8)
declare @bzcost float(8)
declare @baseobjectgoods char(30)
declare @goodsperprice float(8)
declare @totalzje float
declare @totalztw float
declare @type char(16)
declare @color char(16)
declare @passtype char(16)
declare @passcolor char(16)
declare @cldm char(30)
declare @cpdm char(30)
declare @newdm char(30)
declare @forejs varchar(30)
declare @lb char(1)
declare @endp integer
declare @startp integer
declare @i integer
declare @mz float
declare @passsl integer
declare @passcx integer
declare @nowddh varchar(360)
declare @passddh char(360)
declare @k integer
declare @mjbs varchar(16)
declare @consecration float  --保底数
declare @passsellsl float
declare @passprice_draw  float
declare @passprofit_draw  float
set @result='91'
select @mjbs=msxx from pubdmxx where lb='MJBMBS'
set @nostandardcostcount=0 
set @errorcount=0
select  @starttime=ksrq,@endtime=jsrq from kjqj where qj=@kjqj
-----------------------------------
--铝锭成本,标准加工费用--
-----------------------------------
--获取原材料平均单价
   select @goodsperprice=0.3+sum(sl*(dj-ywfjscs.xparameter))/sum(sl) from clrkdnr left join clrkdml on clrkdnr.rkdh=clrkdml.rkdh and clrkdnr.rkly=clrkdml.rkly
                                                                                     left join ywfjscs on ywfitem='baseobjectgoods' and clrkdnr.cldm=itemvalues
    where ywfjscs.itemvalues is not null  and clrkdml.rksj>=@starttime and clrkdml.rksj<=@endtime
 
--获取销售记录
   set @amount=0
   select  bzfa,jsrq,khdm,ygdm,cldm,wllb cllb ,cldm as ctype,iColor as ccolor,sl,je,zje,ltrim(rtrim(str(dj,8,2))) as dj,
         @amount as bzbl,@bzprice as bzprice,@bzcost as bzcost,jsdh,cx
   into #xsjl
   from
     (
       select wlmz.wllb,xsjsdml.khdm,pubkhxx.khjc,glkhxx.khjc as glqy,
       case when glkhxx.khjc is null then pubygxx.ygxm else glygxx.ygxm end as ygxm,
       case when glkhxx.khjc is null then pubygxx.ygdm else glygxx.ygdm end as ygdm,
       xsjsdnr.cldm,case when xsjsdnr.thbs='1' then xsjsdnr.sl else xsjsdnr.sl*(-1) end as sl,
       case when xsjsdnr.thbs='1' then
           case when jsjl='01' then xsjsdnr.sl*xsjsdnr.dj/xsjsdnr.jsxs else xsjsdnr.hssl*xsjsdnr.dj/xsjsdnr.jsxs end 
       else
           case when jsjl='01' then xsjsdnr.sl*xsjsdnr.dj/xsjsdnr.jsxs else xsjsdnr.hssl*xsjsdnr.dj/xsjsdnr.jsxs end *(-1)
       end as je,
       case when xsjsdml.thbs='1' then 
            case when xsjsdnr.cx=1 then xsjsdml.zje else 0 end 
       else
            case when xsjsdnr.cx=1 then xsjsdml.zje else 0 end*(-1) 
       end as zje,
       case when xsjsdnr.jsjl='01' then xsjsdnr.dj 
       else round( case when xsjsdnr.sl=0 then 0 else xsjsdnr.dj*xsjsdnr.hssl/xsjsdnr.jsxs/xsjsdnr.sl end,2 ) end as dj,
        xsjsdnr.jsjl,xsjsdnr.jsxs,xsjsdnr.thbs ,xsjsdml.jsrq as jsrq,@bzfa as bzfa,xsjsdnr.jsdh,xsjsdnr.cx,xsjsdnr.iColor
        from xsjsdnr 
        left join xsjsdml on xsjsdnr.jsdh=xsjsdml.jsdh
        left join pubkhxx on xsjsdml.khdm=pubkhxx.khdm
        left join pubkhxx as glkhxx on pubkhxx.glqy=glkhxx.khdm
        left join pubygxx on pubkhxx.xsy=pubygxx.ygdm
        left join pubygxx as glygxx  on glkhxx.xsy=glygxx.ygdm
        left join wlmz on ltrim(rtrim(xsjsdnr.cldm)) = ltrim(rtrim(wlmz.wlxh))
        where xsjsdml.jsrq>=@starttime and  xsjsdml.jsrq<=@endtime 
       ) as c
    if @@error<>0  set @errorcount=1
---获取出货时的包装比例(以截止出货时最近一次订单为准)
  declare cpxx_cursor CURSOR FOR
   select   cldm,jsrq,khdm,jsdh,cx 
   from #xsjl

  open  cpxx_cursor
   WHILE 7=7
     BEGIN
            FETCH NEXT FROM cpxx_cursor into @cldm,@jsrq,@passkhdm,@passxsjsdh,@passcx
            if @@FETCH_STATUS<>0
               begin
                close cpxx_cursor
                deallocate cpxx_cursor                
                break
               end       
            set @endp=0
            set @i=1
            set @startp=1
            set @k=0
/*
            while @i<=len(rtrim(ltrim(@cldm)))
                  begin
                         set @i=@i+1
                         if SUBSTRING(@cldm,@i,1)='-'
                               begin
                                   set @endp=@i
                                   set @nowddh=SUBSTRING(@cldm,@startp+1,@endp-@startp-1)
                                   set @startp=@endp
                                   set @k=@k+1
                                   if @k=2 
                                     set @passtype=@nowddh 
                                   if @k=4
                                     set @passcolor=SUBSTRING(@cldm,@i+1,len(ltrim(rtrim(@cldm)))-@i)
                               end
                 end
 */         
           set @maxdatetime='2100-12-31'
           select @maxdatetime=max(khddml.dhsj) from khddnr left join khddml on khddnr.wfddbh=khddml.wfddbh
                                   where khddml.khdm=@passkhdm and khddml.dhsj<=@jsrq and khddnr.cpdm=@cldm 
                                         and khddml.zt<>'01' and  khddml.zt<>'02'
          if @@error<>0  set @errorcount=2
           set @bzbl=''
           set @bzfa=''
           select @bzbl=ltrim(rtrim(isnull(khddnr.bzyq,''))),@bzfa=khddnr.bzfa from khddnr left join khddml on khddnr.wfddbh=khddml.wfddbh
                                   where khddml.khdm=@passkhdm and khddml.dhsj=@maxdatetime and khddnr.cpdm=@cldm 
                                         and khddml.zt<>'01' and  khddml.zt<>'02' and khddml.dhsj=@maxdatetime
          if @@error<>0  set @errorcount=3

           --update #xsjl set ctype=@passtype,ccolor=@passcolor where cldm=@cldm and @passkhdm=khdm
          --if @@error<>0  set @errorcount=4
           update #xsjl set bzbl=case when len(rtrim(ltrim(@bzbl)))>2 then substring(@bzbl,1,len(@bzbl)-1) else '0' end,bzfa=@bzfa where cldm=@cldm and jsrq=@jsrq and khdm=@passkhdm and jsdh=@passxsjsdh and cx=@passcx
          if @@error<>0  set @errorcount=5
    end


--获取综合销售记录
set @amount=0
select  #xsjl.jsrq,pubkhxx.khjc,
case when ltrim(isnull(wlmz.scxlb,''))<>'L' and  ltrim(isnull(wlmz.scxlb,''))<>'B' then 'L' else wlmz.scxlb end as scxlb,
pubkhxx.khdm,pubdmxx.msxx,#xsjl.ygdm,#xsjl.cllb,#xsjl.ctype,#xsjl.ccolor,#xsjl.sl,
#xsjl.je,#xsjl.zje,#xsjl.dj,@goodsperprice as goodsperprice,ywfjscs.itemvalues as standardcost,isnull(productionrate.rate,0) as prate,@amount as prate_cost,
isnull(bzywfjscs.itemvalues,0) as bzcost,#xsjl.bzbl,@amount as  complexsellfee ,@amount as simplysellfee ,@amount as perfee,@amount as carriage,@amount as decreaseincome
 into #basesellrecored
 from #xsjl
      left join pubkhxx on #xsjl.khdm=pubkhxx.khdm
      left join pubygxx on #xsjl.ygdm=pubygxx.ygdm
      left join pubdmxx on #xsjl.ccolor=pubdmxx.id and pubdmxx.lb='CPDMSZFA'
      left join ywfjscs as bzywfjscs on 'BZ'+ltrim(rtrim(isnull(#xsjl.bzfa,'')))=bzywfjscs.ywfitem
      left join wlmz on #xsjl.ctype=wlmz.wlxh and #xsjl.cllb=wlmz.wllb
      left join ywfjscs on ltrim(rtrim(#xsjl.ccolor))+'/'+case when ltrim(isnull(wlmz.scxlb,''))<>'L' and  ltrim(isnull(wlmz.scxlb,''))<>'B' then 'L' else wlmz.scxlb end =ywfjscs.ywfitem
      left join productionrate on rtrim(ltrim(#xsjl.cllb))+'-'+ltrim(rtrim(#xsjl.ctype))=productionrate.goodscode and   year(cast(ltrim(occurdate)+'-01' as datetime))=year(@starttime) --- cast(ltrim(occurdate)+'-01' as datetime)>=@starttime and cast(ltrim(occurdate)+'-01' as datetime)<=@endtime
      order by #xsjl.khdm,#xsjl.ctype,#xsjl.ccolor,#xsjl.dj
if @@error<>0  set @errorcount=6
drop table #xsjl
--获取销售冲价
  declare decreaseincome_cursor CURSOR FOR
  select wlztz.khdm,sum(isnull(wlztz.je,0)) as je,pubkhxx.xsy  from wlztz left join pubkhxx on wlztz.khdm=pubkhxx.khdm
     where zdrq>=@starttime and zdrq<=@endtime and yy='01'
  group by wlztz.khdm,pubkhxx.xsy
  open  decreaseincome_cursor
   WHILE 7=7
     BEGIN
            FETCH NEXT FROM decreaseincome_cursor into @passkhdm,@amount,@passseller
            if @@FETCH_STATUS<>0
               begin
                close decreaseincome_cursor
                deallocate decreaseincome_cursor               
                break
               end 
            if exists( select khdm from #basesellrecored where khdm=@passkhdm and sl>0) 
              begin           
                 select @totalztw=sum(abs(sl)) from #basesellrecored where khdm=@passkhdm and sl>0--获取总吨位 
                 update #basesellrecored set decreaseincome=decreaseincome+case when @totalztw=0 then 0 else @amount/@totalztw*sl end 
                   where khdm=@passkhdm and sl>0
              end
              else
              begin
                  select @totalztw=sum(abs(sl)) from #basesellrecored where ygdm=@passseller and sl>0--获取总吨位 
                 if @@error<>0  set @errorcount=7
                  update #basesellrecored set decreaseincome=decreaseincome+case when @totalztw=0 then 0 else @amount/@totalztw*sl end 
                    where ygdm=@passseller and sl>0
                 if @@error<>0  set @errorcount=8

              end

     end

--获取运费
  
  declare carriage_cursor CURSOR FOR
  select objectcustomer,sum(freightage) as freightage from carriage_details where makeoutdate>=@starttime and  makeoutdate<=@endtime 
  group by objectcustomer
  open  carriage_cursor
   WHILE 7=7
     BEGIN
            FETCH NEXT FROM carriage_cursor into @passkhdm,@amount
            if @@FETCH_STATUS<>0
               begin
                close carriage_cursor
                deallocate carriage_cursor               
                break
               end 
             select @totalztw=sum(abs(sl)) from #basesellrecored where khdm=@passkhdm and sl>0 --获取总吨位 
             if @@error<>0  set @errorcount=9
            update #basesellrecored set carriage=case when @totalztw=0 then 0 else @amount/@totalztw*sl end where khdm=@passkhdm and sl>0
            if @@error<>0  set @errorcount=10

     end


--获取其它销售费用(成本类)
  select other_sellfee_details.objectcustomer,other_sellfee_catalog.seller,
  other_sellfee_details.goodssort,other_sellfee_details.goodstype,other_sellfee_details.goodscolor,
  other_sellfee_details.feetype ,sum(case when other_sellfee_details.feeperiod='1' then  other_sellfee_details.feeamount*other_sellfee_details.sellerscale/100 else other_sellfee_details.feeamount*other_sellfee_details.sellerscale/100/12 end  ) as amount 
  into #othersellfee
  from other_sellfee_details left join other_sellfee_catalog on other_sellfee_details.billid=other_sellfee_catalog.billid
  where other_sellfee_details.occurdate>=@starttime and  (other_sellfee_details.occurdate<=@endtime or (other_sellfee_details.feeperiod='2' and year(other_sellfee_details.occurdate)=year(@endtime) )) and other_sellfee_details.feetype='01'
  group by other_sellfee_catalog.seller,other_sellfee_details.goodssort,other_sellfee_details.goodstype,
         other_sellfee_details.goodscolor,other_sellfee_details.feetype,other_sellfee_details.objectcustomer 
if @@error<>0  set @errorcount=11
--获取其它销售费用(费用类1:当月，2：当年，0：每吨)
select @totalfee=round(isnull(sum(case when other_sellfee_details.feeperiod='1' then  other_sellfee_details.feeamount*other_sellfee_details.sellerscale/100 
                                       when other_sellfee_details.feeperiod='0' then 0
                                       when other_sellfee_details.feeperiod='2' then  other_sellfee_details.feeamount*other_sellfee_details.sellerscale/100/12 end  ),0),2) 
from other_sellfee_details
 left join other_sellfee_catalog on other_sellfee_details.billid=other_sellfee_catalog.billid
 where other_sellfee_catalog.seller=@seller and other_sellfee_details.feetype<>'01'  and other_sellfee_details.occurdate>=@starttime and  (other_sellfee_details.occurdate<=@endtime or (other_sellfee_details.feeperiod='2' and year(other_sellfee_details.occurdate)=year(@endtime) )) 
if @@error<>0  set @errorcount=12
declare othersellfee_cursor CURSOR FOR select objectcustomer,seller,goodssort,goodstype,goodscolor,feetype ,amount  from #othersellfee

-----------------------
--处理其它销售费用(成本类)------
-----------------------

open  othersellfee_cursor
   WHILE 7=7
     BEGIN
            FETCH NEXT FROM othersellfee_cursor into @passkhdm,@passseller,@xsort,@xtype,@xcolor,@feetype,@amount
            if @@FETCH_STATUS<>0
               begin
                close othersellfee_cursor
                deallocate othersellfee_cursor               
                break
               end 
       if (@feetype='01') 
             begin
                 if len(ltrim(rtrim(@passkhdm)))=0 --没有指向的客户,将平均分摊至该销售下的其它客户
                     begin
                         if  ( len(ltrim(rtrim(@xtype)))=0 and  len(rtrim(ltrim(@xcolor)))=0 and len(rtrim(ltrim(@xsort)))=0 ) or (@xtype is null) --没有指向产品(或有指向但当月没有出货),将分配至所有规格
                             or ( not exists( select sl from #basesellrecored where  ygdm=@passseller
                                                 and ( ltrim(rtrim(ctype))=rtrim(ltrim(@xtype)) or len(rtrim(ltrim(@xtype)))=0 ) 
                                                 and ( rtrim(ltrim(@xcolor))=rtrim(ltrim(ccolor)) or len(rtrim(ltrim(@xcolor)))=0 ) 
                                                 and (rtrim(ltrim(@xsort))=rtrim(ltrim(cllb))or len(rtrim(ltrim(@xsort)))=0 ) )) --and sl>0     ))          --complex sell fee
                              begin
                                  select @totalztw=sum(abs(sl)) from #basesellrecored where ygdm=@passseller --and sl>0 --获取总吨位  
                                  if @@error<>0  set @errorcount=13
                                  update #basesellrecored set complexsellfee=isnull(complexsellfee,0)+case when @totalztw=0 then 0 else @amount end /case when @totalztw=0 then 1 else @totalztw end *sl 
                                         where ygdm=@passseller --and sl>0
                                if @@error<>0  set @errorcount=14
                              end
                              else
                              begin
                                    select @simplyoutput=sum(abs(sl)) from #basesellrecored where  ltrim(rtrim(ctype))=rtrim(ltrim(@xtype)) 
                                           and rtrim(ltrim(@xcolor))=rtrim(ltrim(ccolor)) and rtrim(ltrim(@xsort))=rtrim(ltrim(cllb)) 
                                           and ygdm=@passseller  --and sl>0             
                                    if @@error<>0  set @errorcount=15
                                    update #basesellrecored set simplysellfee=isnull(simplysellfee,0)+case when @simplyoutput=0 then 0 else @amount end/case when @simplyoutput=0 then 1 else @simplyoutput end*sl where ltrim(rtrim(ctype))=rtrim(ltrim(@xtype)) 
                                           and rtrim(ltrim(@xcolor))=rtrim(ltrim(ccolor)) and rtrim(ltrim(@xsort))=rtrim(ltrim(cllb)) 
                                           and  ygdm=@passseller --and sl>0
                                    if @@error<>0  set @errorcount=16
                              end

                     end
                     else
                     begin 
                       if  ( len(ltrim(rtrim(@xtype)))=0 and  len(rtrim(ltrim(@xcolor)))=0 and len(rtrim(ltrim(@xsort)))=0 ) or (@xtype is null) --没有指向产品(或有指向但当月没有出货),将分配至所有规格
                             or ( not exists( select sl from #basesellrecored where  khdm=@passkhdm
                                                 and ( ltrim(rtrim(ctype))=rtrim(ltrim(@xtype)) or len(rtrim(ltrim(@xtype)))=0 ) 
                                                 and ( rtrim(ltrim(@xcolor))=rtrim(ltrim(ccolor)) or len(rtrim(ltrim(@xcolor)))=0 ) 
                                                 and (rtrim(ltrim(@xsort))=rtrim(ltrim(cllb))or len(rtrim(ltrim(@xsort)))=0 ) )) --and sl>0    ))        
                              begin
                                    
                                    select @totalztw=sum(abs(sl)) from #basesellrecored where ygdm=@passseller  --and sl>0
                                    --select @totalztw,case when @totalztw=0 then 0 else @amount end/case when @totalztw=0 then 1 else @totalztw end
                                    if @@error<>0  set @errorcount=17
                                    update #basesellrecored set complexsellfee=isnull(complexsellfee,0)+case when @totalztw=0 then 0 else @amount end/case when @totalztw=0 then 1 else @totalztw end*abs(sl)
                                           where ygdm=@passseller --and sl>0
                                    if @@error<>0  set @errorcount=18
                              end
                              else
                              begin
                                    select @simplyoutput=sum(abs(sl)) from #basesellrecored 
                                       where   ( ltrim(rtrim(ctype))=rtrim(ltrim(@xtype)) or len(rtrim(ltrim(@xtype)))=0 ) 
                                               and ( rtrim(ltrim(@xcolor))=rtrim(ltrim(ccolor)) or len(rtrim(ltrim(@xcolor)))=0 ) 
                                               and (rtrim(ltrim(@xsort))=rtrim(ltrim(cllb))or len(rtrim(ltrim(@xsort)))=0 )
                                               and khdm=@passkhdm  --and sl>0            
                                     if @@error<>0  set @errorcount=19
                                    update #basesellrecored set simplysellfee=isnull(simplysellfee,0)+case when @simplyoutput=0 then 0 else @amount end/case when @simplyoutput=0 then 1 else @simplyoutput end*abs(sl)
                                           where  ( ltrim(rtrim(ctype))=rtrim(ltrim(@xtype)) or len(rtrim(ltrim(@xtype)))=0 ) 
                                                 and ( rtrim(ltrim(@xcolor))=rtrim(ltrim(ccolor)) or len(rtrim(ltrim(@xcolor)))=0 ) 
                                                 and (rtrim(ltrim(@xsort))=rtrim(ltrim(cllb))or len(rtrim(ltrim(@xsort)))=0 ) 
                                                 and khdm=@passkhdm  --and sl>0
                                   if @@error<>0  set @errorcount=20
                              end
                    end 
             end
    end

-----------------------
-----------------------

-----------------------
/*处理每吨perfee     
  每吨费用不存在周期的限止，即任何输入的数据在一年的每月中都计算
 */
declare perfee_cursor CURSOR FOR  
  select other_sellfee_details.objectcustomer,other_sellfee_catalog.seller,
  other_sellfee_details.goodssort,other_sellfee_details.goodstype,other_sellfee_details.goodscolor,
  other_sellfee_details.feetype ,sum(other_sellfee_details.feeamount*other_sellfee_details.sellerscale/100) as amount 
  from other_sellfee_details left join other_sellfee_catalog on other_sellfee_details.billid=other_sellfee_catalog.billid
  where year(other_sellfee_details.occurdate)=year(@endtime)  and other_sellfee_details.feeperiod='0'
  group by other_sellfee_catalog.seller,other_sellfee_details.goodssort,other_sellfee_details.goodstype,
         other_sellfee_details.goodscolor,other_sellfee_details.feetype,other_sellfee_details.objectcustomer 
if @@error<>0  set @errorcount=21
open  perfee_cursor
   WHILE 7=7     BEGIN
            FETCH NEXT FROM perfee_cursor into @passkhdm,@passseller,@xsort,@xtype,@xcolor,@feetype,@amount
            if @@FETCH_STATUS<>0
               begin
                close perfee_cursor
                deallocate perfee_cursor               
                break
               end 
            if len(ltrim(rtrim(@passkhdm)))=0 --没有指向的客户,将平均分摊至该销售下的其它客户
                     begin
                         if  ( len(ltrim(rtrim(@xtype)))=0 and  len(rtrim(ltrim(@xcolor)))=0 and len(rtrim(ltrim(@xsort)))=0 ) or (@xtype is null) --没有指向产品(或有指向但当月没有出货),将分配至所有规格
                             or ( not exists( select sl from #basesellrecored where  ygdm=@passseller
                                                 and ( ltrim(rtrim(ctype))=rtrim(ltrim(@xtype)) or len(rtrim(ltrim(@xtype)))=0 ) 
                                                 and ( rtrim(ltrim(@xcolor))=rtrim(ltrim(ccolor)) or len(rtrim(ltrim(@xcolor)))=0 ) 
                                                 and (rtrim(ltrim(@xsort))=rtrim(ltrim(cllb))or len(rtrim(ltrim(@xsort)))=0 ) )) --and sl>0     ))          --complex sell fee
                              begin
                                 update #basesellrecored set perfee=isnull(perfee,0)+@amount*sl/1000
                                        where ygdm=@passseller --and sl>0
                                 if @@error<>0  set @errorcount=22
                              end
                              else
                              begin
                                 update #basesellrecored set perfee=isnull(perfee,0)+@amount*sl/1000
                                   where  ( ltrim(rtrim(ctype))=rtrim(ltrim(@xtype)) or len(rtrim(ltrim(@xtype)))=0 ) 
                                                 and ( rtrim(ltrim(@xcolor))=rtrim(ltrim(ccolor)) or len(rtrim(ltrim(@xcolor)))=0 ) 
                                                 and (rtrim(ltrim(@xsort))=rtrim(ltrim(cllb))or len(rtrim(ltrim(@xsort)))=0 )
                                           and  ygdm=@passseller --and sl>0
                                 if @@error<>0  set @errorcount=23
                              end

                     end
                     else
                     begin 
                       if  ( len(ltrim(rtrim(@xtype)))=0 and  len(rtrim(ltrim(@xcolor)))=0 and len(rtrim(ltrim(@xsort)))=0 ) or (@xtype is null) --没有指向产品(或有指向但当月没有出货),将分配至所有规格
                             or ( not exists( select sl from #basesellrecored where  khdm=@passkhdm
                                                 and ( ltrim(rtrim(ctype))=rtrim(ltrim(@xtype)) or len(rtrim(ltrim(@xtype)))=0 ) 
                                                 and ( rtrim(ltrim(@xcolor))=rtrim(ltrim(ccolor)) or len(rtrim(ltrim(@xcolor)))=0 ) 
                                                 and (rtrim(ltrim(@xsort))=rtrim(ltrim(cllb))or len(rtrim(ltrim(@xsort)))=0 )  ))--and sl>0    ))        
                              begin
                                    update #basesellrecored set perfee=isnull(perfee,0)+@amount*sl/1000
                                           where khdm=@passkhdm --and sl>0
                                    if @@error<>0  set @errorcount=24
                              end
                              else
                              begin
                                   update #basesellrecored set perfee=isnull(perfee,0)+@amount*sl/1000
                                   where  ( ltrim(rtrim(ctype))=rtrim(ltrim(@xtype)) or len(rtrim(ltrim(@xtype)))=0 ) 
                                                 and ( rtrim(ltrim(@xcolor))=rtrim(ltrim(ccolor)) or len(rtrim(ltrim(@xcolor)))=0 ) 
                                                 and (rtrim(ltrim(@xsort))=rtrim(ltrim(cllb))or len(rtrim(ltrim(@xsort)))=0 )
                                                 and khdm=@passkhdm  --and sl>0
                                   if @@error<>0  set @errorcount=25
                              end
                    end 
    end

if @@error<>0  set @errorcount=26




----------------------
----------------------


--计算成品率成本
update #basesellrecored set prate_cost=case when prate=0 then 0
                                           else
                                              case  when scxlb='L' then standardcost*((80/prate)-1)
                                                   else standardcost*((75/prate)-1)
                                              end
                                           end
if @@error<>0  set @errorcount=27
--计算提成 
select #basesellrecored.*,case when #basesellrecored.sl>0 then
 #basesellrecored.je-#basesellrecored.goodsperprice*#basesellrecored.sl+decreaseincome-carriage-#basesellrecored.complexsellfee-
 #basesellrecored.simplysellfee-(cast(#basesellrecored.standardcost as float)+prate_cost)*sl+
 (cast(#basesellrecored.dj as float)-cast(#basesellrecored.bzcost as float))*#basesellrecored.sl*#basesellrecored.bzbl/100-perfee 
 else  
  (
  abs(#basesellrecored.je)-#basesellrecored.goodsperprice*abs(#basesellrecored.sl)+decreaseincome-carriage-#basesellrecored.complexsellfee-
   #basesellrecored.simplysellfee-(cast(#basesellrecored.standardcost as float)+prate_cost)*abs(sl)+
    (cast(#basesellrecored.dj as float)-cast(#basesellrecored.bzcost as float))*abs(#basesellrecored.sl)*#basesellrecored.bzbl/100-perfee  )*(-1)

            end as sellprofit
, #basesellrecored.je*4/1000   as sellprice_draw
into #sellrecored
from #basesellrecored
if @@error<>0  set @errorcount=28

select  IDENTITY(int, 1,1) AS roworder ,* 
into #baserecored
from
(
select  jsrq,khjc,scxlb,khdm,msxx,ygdm,cllb,ctype,ccolor,sl,round(je,2) as je,zje,round(dj,2) as dj,
round(goodsperprice,2) as goodsperprice,standardcost,prate,round(prate_cost,2) as prate_cost,bzcost,bzbl,
round(complexsellfee,2) as complexsellfee,round(simplysellfee,2) as simplysellfee,perfee,round(carriage,2) as carriage,
round(decreaseincome,2) as decreaseincome,round(sellprofit,2) as sellprofit,round(sellprice_draw,2) as sellprice_draw,
round(
        case when  sl>0  then
                 case     when abs(sellprofit/sl*1000)>=500 then   
                          case when (10+(abs(sellprofit)/sl*1000-500)/100)/100<=0.3 then sellprofit*(10+(abs(sellprofit)/sl*1000-500)/100)/100 else sellprofit*0.3 end 
                else
                          0
               end
        else
                case     when abs(sellprofit/ case when sl=0 then 1 else sl end)*1000>=500 and  sl<>0  then
                          case when (10+(abs(sellprofit)/abs(sl)*1000-500)/100)/100<=0.3 then abs(sellprofit)*(10+(abs(sellprofit)/abs(sl)*1000-500)/100)/100 else abs(sellprofit)*0.3 end 
                else
                          0
               end *(-1)

       end
    ,2) as profit_draw,null as consecration ,null as totalfee,null as total_interest  from #sellrecored
      where (khdm=@khdm) or ( @khdm='all' and ygdm=@seller )
)  as passc
order by khdm,jsrq
if @@error<>0  set @errorcount=29
-----------------------------------
-------除理保底------------
-----------------------------------
set  @consecration=0   ---保底
--declare @passprice_draw  float
--declare @passprofit_draw  float
set  @least_draw=120  --------可以调整此120以便调整提成政策
------------------------------------------------------------------
----  1) -退货不参加保底
------------------------------------------------------------------
declare leastprofit_cursor CURSOR FOR
select  khdm,sum(sl) as p_sl,sum(isnull(sellprice_draw,0)) as p_price_draw,sum(isnull(profit_draw,0))   as p_profit_draw  from #baserecored  where sl>0
group by khdm 
if @@error<>0  set @errorcount=30
open leastprofit_cursor
 while 7=7
  BEGIN
            FETCH NEXT FROM leastprofit_cursor into @passkhdm,@passsellsl,@passprice_draw,@passprofit_draw
            if @@FETCH_STATUS<>0
               begin
                  close  leastprofit_cursor
                  deallocate  leastprofit_cursor          
                  break
               end 
             update  #baserecored set  consecration=@least_draw*@passsellsl/1000-@passprice_draw-@passprofit_draw  where @least_draw*@passsellsl/1000-@passprice_draw-@passprofit_draw>0
                                 and  khdm=@passkhdm  and roworder=(select max(roworder) from  #baserecored where khdm=@passkhdm)
           if @@error<>0  set @errorcount=31
              
  end
--处理个人与厂部业务
update #baserecored set #baserecored.profit_draw=#baserecored.profit_draw*0.85,
                                       #baserecored.sellprice_draw=#baserecored.sellprice_draw*0.85
            where exists(select *  from pubkhxx where pubkhxx.khdm=#baserecored.khdm and pubkhxx.ywlb='01')
if @@error<>0  set @errorcount=32
select * from
(
select  jsrq,khjc,scxlb,khdm,msxx,ygdm,cllb,ctype,ccolor,sl,round(je,2) as je,zje,round(dj,2) as dj,
round(goodsperprice,2) as goodsperprice,standardcost,prate,round(prate_cost,2) as prate_cost,bzcost,bzbl,
round(complexsellfee,2) as complexsellfee,round(simplysellfee,2) as simplysellfee,round(perfee,2) as perfee,round(carriage,2) as carriage,
round(decreaseincome,2) as decreaseincome,round(sellprofit,2) as sellprofit,round(sellprice_draw,2) as sellprice_draw,
round(profit_draw,2) as profit_draw, round(consecration,2) as consecration,null as totalfee,null as total_interest  from #baserecored
      where (khdm=@khdm) or ( @khdm='all' and ygdm=@seller )

union --小计
select  null,'小计','','总小计','','','','','',sum(sl),sum(round(je,2)) as je,sum(zje),null as dj,null as goodsperprice,null,null,null as prate_cost,null,null,
sum(round(abs(complexsellfee),2)) as complexsellfee,sum(round(abs(simplysellfee),2)) as simplysellfee,sum(round(abs(perfee),2)) as perfee,sum(round(carriage,2)) as carriage,
sum(round(decreaseincome,2)) as decreaseincome,sum(round(sellprofit,2)) as sellprofit,round(sum(round(sellprice_draw,2)) ,2) as sellprice_draw,
sum(round(profit_draw ,2)) as profit_draw,sum(round(consecration,2))  as consecration,round(@totalfee,2),round(@total_interest,2) from #baserecored
      where (khdm=@khdm) or ( @khdm='all' and ygdm=@seller )
) as d
order by khdm,jsrq
if @@error<>0  set @errorcount=33
drop table #sellrecored
drop table #basesellrecored
drop table #othersellfee
drop table  #baserecored
if @@error<>0  set @errorcount=34
if @errorcount<>0 set @result=ltrim(rtrim(@errorcount))  else set @result='01'
return
