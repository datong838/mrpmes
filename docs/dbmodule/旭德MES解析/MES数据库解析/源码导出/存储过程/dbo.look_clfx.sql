-- dbo.look_clfx  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:48:00  modified=2016-04-06 10:58:23  params=1  encrypted=0


CREATE PROCEDURE [dbo].[look_clfx] 
@result char(2) output
AS
declare @sl float
declare @starthc integer
declare @endhc integer
declare @maxjs integer
declare @js integer --中间变量记录级数
declare @maxhc integer
declare @minhc integer
declare @cpdm  char(16)
declare @i integer
declare @t integer
declare @k float
declare @j float
declare @xzh float
declare @xwa float
declare @endsj float
declare @gydm char(16)
declare @pdsj float   --排队时间
declare @pldh char(16)
declare @passzyid integer
declare @nowzyid integer
 --产生指定产品的工序临时表
select pubcpzpgxb.*,isnull(c.zhcl,0) as upzhcl,isnull(c.bzcl,0) as upbzcl,isnull(c.bzgs,0) as upbzgs
 into #b 
from (pubcpzpgxb  left join pubcpzpgxb as c on pubcpzpgxb.hc= 
            (select min(pubcpzpgxb.hc) from pubcpzpgxb where pubcpzpgxb.hc>c.hc) and c.hc>1 and pubcpzpgxb.cpdm=c.cpdm )  
--
 select pldnr.pldh,pldnr.zyid,cp.clmc as cpmc,cp.gg as gg,pldnr.wldm as cpdm,pldnr.tcsl,pldnr.ffsl,pldnr.ylysl,#b.upbzcl,#b.upbzgs,
        #b.zhcl,#b.js ,pldnr.cx as hc,pubgyxx.gymc,#b.bzcl,#b.bzgs,pubclxx.wlsx,pubgyxx.gydm,#b.czgrs,pubbmxx.bmmc, 
   case  when #b.upzhcl>pldnr.tcsl then 
             case when pubclxx.wlsx='01' then pldnr.tcsl else pldnr.ffsl-pldnr.ylysl end
        else #b.upzhcl end
  as upzhcl,
  case  when #b.bzcl>#b.upbzcl and  #b.bzcl<>0 then 
              case when pubclxx.wlsx='01' then pldnr.tcsl else pldnr.ffsl-pldnr.ylysl end 
              *(#b.bzcl-#b.upbzcl)/#b.bzcl
              else 0 
         end
  as waitcl,
  9999999999.9999 as hjsj,99999999999.99 as totzhsj,9999999999.99 as pdgs,9999999999.99 as totwaitsj, 
  9999999999.9999 as waitsj,9999999999.9999 as zhsj,9999999999.9999 as jgsj,0 as xrow
  into #ccc
  from ((((( pldnr left join #b  on pldnr.wldm=#b.cpdm and 
                                         pldnr.cldm=#b.zjcpdm and
                                         pldnr.gydm=#b.gydm )
         left join pubgyxx on #b.gydm=pubgyxx.gydm) 
         left join pubclxx on #b.zjcpdm=pubclxx.cldm)
         left join pubclxx as cp on pldnr.wldm=cp.cldm)
         left join pubbmxx on pubgyxx.bmdm=pubbmxx.bmdm)
         where  #b.hc>1  and #b.sfcljd='01' and pldnr.zyid<>0-- zyid为零标志作业停止，或已完工
         order by pldnr.zyid,pldnr.cx 
  update #ccc set totzhsj=0,totwaitsj=0,pdgs=0,waitsj=0,zhsj=0,jgsj=0,hjsj=0
  update #ccc set waitsj=
          case when bzcl>upbzcl and upbzcl<>0 and bzcl<>0 then round((
           case when wlsx='01' then tcsl else ffsl-ylysl end 
           *(bzcl-upbzcl)/bzcl)--转换待工产量
            /upbzcl*upbzgs,3)                       --转换待工时
          else 0 end,
  zhsj=
   case when upzhcl<>0 and upbzcl<>0 then round( case  when upzhcl>tcsl then 
              case when wlsx='01' then tcsl else ffsl-ylysl end
       else upzhcl end
       /upbzcl*bzgs,3) else 0 end,
  jgsj=
  case when bzcl<>0 then round(
            case when wlsx='01' then tcsl else ffsl-ylysl end
             /bzcl*bzgs,3)
       else 0 end
   set @xzh=0
   set @xwa=0
   select @endhc=count(*) from #ccc 
   print @starthc
   print @endhc
   set @t=0 
   set @i=1
   set @passzyid=0
   set @nowzyid=1
   while (@t <=@endhc)
    begin
         SELECT @t=@t+1  
         set @i=@i+1
         if not exists(select * from #ccc where hc>=@i and @nowzyid=zyid)
          begin
           set @i=2
           set @nowzyid=@nowzyid+1
           set @xzh=0
           set @xwa=0 
          end
         else   --搜索下一个工序     
          begin
             while ( not exists(select * from #ccc where hc=@i and @nowzyid=zyid))
               begin
                set @i=@i+1
               end
          end
         select  @k=zhsj,@j=waitsj from #ccc where #ccc.hc=@i and zyid=@nowzyid
         set @xzh=@xzh+@k
         set @xwa=@xwa+@j
         update #ccc set totzhsj=@xzh,totwaitsj=@xwa where #ccc.hc=@i and zyid=@nowzyid
   end
    update  #ccc set hjsj=totzhsj+totwaitsj+jgsj
     ----以下算排队时间
   select @endhc=count(*) from #ccc 
   set @t=0 
   set @i=1
   set @passzyid=0
   set @nowzyid=1
   while (@t <=@endhc)
    begin
         SELECT @t=@t+1  
         set @i=@i+1
         if not exists(select * from #ccc where hc>=@i and @nowzyid=zyid)
          begin
           update #ccc set xrow=1 where   hc=@i-1 and @nowzyid=zyid     --每个作业的最后一行作上标志         
           set @i=2 --有可能没有2????
           set @nowzyid=@nowzyid+1
          end
         else   --搜索下一个工序     
          begin
             while ( not exists(select * from #ccc where hc=@i and @nowzyid=zyid))
               begin
                set @i=@i+1
               end
          end
         if @t=@endhc 
            update #ccc set xrow=1 where   hc=@i and @nowzyid=zyid
         select @gydm=gydm from #ccc where @i=#ccc.hc and @nowzyid=zyid         
         select  @pdsj=sum(hjsj) from #ccc where  zyid<@nowzyid and gydm=@gydm 
         update #ccc set pdgs=@pdsj where #ccc.hc=@i and zyid=@nowzyid
   end
      --最后重新计算HJSJ
    update  #ccc set hjsj=isnull(totzhsj,0)+isnull(totwaitsj,0)+isnull(jgsj,0)+isnull(pdgs,0)
    select * from #ccc
    if @@error<>0
      set @result='00'
    else
     set @result='01'
    
    return

















