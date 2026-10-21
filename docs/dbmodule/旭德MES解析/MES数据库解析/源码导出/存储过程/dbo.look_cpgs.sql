-- dbo.look_cpgs  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:48:00  modified=2016-04-06 10:58:23  params=4  encrypted=0


CREATE PROCEDURE [dbo].[look_cpgs]
@cpdm char(16),
@sl   float,
@endsj float output,
@result char(2) output
AS
declare @starthc integer
declare @endhc integer
declare @i integer
declare @k float
declare @j float
declare @xzh float
declare @xwa float
  --产生装配关系最终权数用以计算订单之物料需求	
     select cpdm,zjcpdm,hc,gydm,sum(yz) as qs
        into #zpgx  
        from(
        select distinct pubcpzpgxb.gydm,pubcpzpgxb.cpdm,pubcpzpgxb.zjcpdm,pubcpzpgxb.hc,
        pubcpzpgxb.zjcpsl*isnull(a.zjcpsl,1)*isnull(b.zjcpsl,1)*isnull(c.zjcpsl,1)
        *isnull(d.zjcpsl,1)*isnull(e.zjcpsl,1)*isnull(f.zjcpsl,1)  as yz,isnull(g.zjcpdm,'----') as sjcpdm
        from
        ((((((( pubcpzpgxb left join pubcpzpgxb as a on pubcpzpgxb.sjcphc=a.hc) 
              left join pubcpzpgxb as b on a.sjcphc=b.hc)
              left join pubcpzpgxb as c on b.sjcphc=c.hc) 
              left join pubcpzpgxb as d on c.sjcphc=d.hc)
              left join pubcpzpgxb as e on d.sjcphc=e.hc)
              left join pubcpzpgxb as f on e.sjcphc=f.hc)
              left join pubcpzpgxb as g on pubcpzpgxb.sjcphc=g.hc) 
       ) as xx
      where cpdm=@cpdm
      group by zjcpdm,cpdm,gydm,hc
 select @endhc=max(hc) from pubcpzpgxb where cpdm=@cpdm and sfcljd='01'
 --产生指定产品的工序临时表
  select @cpdm as cpdm,pubcpzpgxb.zhcl,pubcpzpgxb.js as js ,pubcpzpgxb.hc,pubgyxx.gymc,pubcpzpgxb.bzcl,pubcpzpgxb.bzgs,
  case  when isnull(c.zhcl,0)>@sl then 
        case when pubclxx.wlsx='01' then @sl else @sl*#zpgx.qs end
        else isnull(c.zhcl,0) end
  as upzhcl,
  case  when pubcpzpgxb.bzcl>c.bzcl and  pubcpzpgxb.bzcl<>0 then 
              case when pubclxx.wlsx='01' then @sl else @sl*#zpgx.qs end 
              *(pubcpzpgxb.bzcl-c.bzcl)/pubcpzpgxb.bzcl
              else 0 
         end
  as waitcl,
  case when pubcpzpgxb.bzcl>c.bzcl and c.bzcl<>0 and pubcpzpgxb.bzcl<>0 then round((
         case when pubclxx.wlsx='01' then @sl else @sl*#zpgx.qs end 
         *(pubcpzpgxb.bzcl-c.bzcl)/pubcpzpgxb.bzcl)--转换待工产量
           /c.bzcl*c.bzgs,3)                       --转换待工时
         else 0 end
  as waitsj,  
  case when c.zhcl<>0 and c.bzcl<>0 then round( case  when isnull(c.zhcl,0)>@sl then 
              case when pubclxx.wlsx='01' then @sl else @sl*#zpgx.qs end
       else c.zhcl end
       /c.bzcl*pubcpzpgxb.bzgs,3) else 0 end
  as zhsj,
  case when pubcpzpgxb.bzcl<>0 then round(
            case when pubclxx.wlsx='01' then @sl else @sl*#zpgx.qs end
             /pubcpzpgxb.bzcl*pubcpzpgxb.bzgs,3)
       else 0 end
  as jgsj,
  null as hjsj,99999999.99 as totzhsj,9999999999.99 as totwaitsj 
  into #ccc
  from ((((pubcpzpgxb  left join pubcpzpgxb as c on pubcpzpgxb.hc= 
            (select min(pubcpzpgxb.hc) from pubcpzpgxb where pubcpzpgxb.hc>c.hc) and c.hc>1 )
         left join pubgyxx on pubcpzpgxb.gydm=pubgyxx.gydm) 
         left join #zpgx on pubcpzpgxb.hc=#zpgx.hc)
         left join pubclxx on pubcpzpgxb.zjcpdm=pubclxx.cldm)
         where pubcpzpgxb.hc>1 and pubcpzpgxb.cpdm=@cpdm and pubcpzpgxb.sfcljd='01'
         order by pubcpzpgxb.hc  
   update #ccc set totzhsj=0,totwaitsj=0
   set @xzh=0
   set @xwa=0
   select @endhc=max(hc) from #ccc 
   set @starthc=2 --起点
   print @starthc
   print @endhc
   set @i=@starthc-1
   while (@i <@endhc)
    begin
         SELECT @i=@i+1  
         select  @k=zhsj,@j=waitsj from #ccc where #ccc.hc=@i
         set @xzh=@xzh+@k
         set @xwa=@xwa+@j
         update #ccc set totzhsj=@xzh,totwaitsj=@xwa where #ccc.hc=@i 
    end
    select @endsj=max(totzhsj+totwaitsj+jgsj)  from #ccc where hc>=@starthc and hc<=@endhc
if @@error<>0
 set @result='00'
 else
 set @result='01'








