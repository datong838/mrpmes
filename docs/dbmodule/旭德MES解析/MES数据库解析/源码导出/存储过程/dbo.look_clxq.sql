-- dbo.look_clxq  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:48:00  modified=2016-04-06 10:58:23  params=6  encrypted=0


CREATE PROCEDURE [dbo].[look_clxq]
@lb char(2),
@kjqj char(6),
@mbwl char(30),
@wlsx char(2),
@xsms char(2),
@result char(2) output
AS
if @lb='qc' begin
   --产生装配关系最终权数用以计算订单之物料需求	
        select cpdm,zjcpdm,gydm,sum(yz) as qs,hc,wlsx
        into #zpgx  
        from(
               select distinct pubcpzpgxb.gydm,pubcpzpgxb.cpdm,pubcpzpgxb.zjcpdm,pubcpzpgxb.hc,
               pubcpzpgxb.zjcpsl*isnull(a.zjcpsl,1)*isnull(b.zjcpsl,1)*isnull(c.zjcpsl,1)
               *isnull(d.zjcpsl,1)*isnull(e.zjcpsl,1)*isnull(f.zjcpsl,1)  as yz,isnull(g.zjcpdm,'----') as sjcpdm,pubclxx.wlsx
               from
                (((((((( pubcpzpgxb left join pubcpzpgxb as a on pubcpzpgxb.sjcphc=a.hc and pubcpzpgxb.cpdm=a.cpdm) 
                         left join pubcpzpgxb as b on a.sjcphc=b.hc and pubcpzpgxb.cpdm=b.cpdm)
                         left join pubcpzpgxb as c on b.sjcphc=c.hc and pubcpzpgxb.cpdm=c.cpdm) 
                         left join pubcpzpgxb as d on c.sjcphc=d.hc and pubcpzpgxb.cpdm=d.cpdm)
                         left join pubcpzpgxb as e on d.sjcphc=e.hc and pubcpzpgxb.cpdm=e.cpdm)
                         left join pubcpzpgxb as f on e.sjcphc=f.hc and pubcpzpgxb.cpdm=f.cpdm)
                         left join pubcpzpgxb as g on f.sjcphc=g.hc and pubcpzpgxb.cpdm=g.cpdm)
                         left join pubclxx on pubcpzpgxb.zjcpdm=pubclxx.cldm) 
                  ) as xx
       where sjcpdm<>zjcpdm and ( zjcpdm<>cpdm or hc=1 or @xsms='mx')
       group by zjcpdm,cpdm,gydm,hc,wlsx
    --开始拼接
      select  * into #clyq from  (
         --客户订购
         select case when #zpgx.wlsx='01' then null else #zpgx.gydm end as gydm,
                case when #zpgx.wlsx='01' then null else pubgyxx.gymc end  as gymc,
                case when #zpgx.wlsx='01' then null else pubbmxx.bmmc end  as bmmc,
                case when #zpgx.wlsx='01' then null else pubbmxx.bmdm end  as bmdm,
          #zpgx.zjcpdm as cldm,0 as qcsl,
          0 as scyjsl,0 as cgsl,0 as wrksl,0 as rksl,0 as cksl,0 as zdcbl,sum(khddnr.dhsl*#zpgx.qs) as dhsl,
          0 as fhsl, newid() as cx
         from ((( khddnr left join #zpgx on khddnr.cpdm=#zpgx.cpdm)
                left join pubgyxx on #zpgx.gydm=pubgyxx.gydm)
                left join pubbmxx on pubgyxx.bmdm=pubbmxx.bmdm)
         where khddnr.zt='05'
         group by #zpgx.zjcpdm,#zpgx.gydm,#zpgx.wlsx,pubgyxx.gymc,pubbmxx.bmmc,pubbmxx.bmdm  --确认订单，一旦投产就不算在其内！
       --发货数量
        union
	select #zpgx.gydm,pubgyxx.gymc,pubbmxx.bmmc,pubbmxx.bmdm,fhdnr.cpdm as cldm,0 as qcsl,
        0 as scyjsl,0 as cgsl,0 as wrksl,0 as rksl,0 as cksl,0 as zdcbl,0 as dhsl,sum(fhsl) as fhsl, newid() as cx
        from ((( fhdnr left join #zpgx on  fhdnr.cpdm=#zpgx.cpdm and #zpgx.hc=1 ) --客户定义BOM时，如何确认最后一道工序（即树根）？？？？
               left join pubgyxx on #zpgx.gydm=pubgyxx.gydm)
               left join pubbmxx on pubgyxx.bmdm=pubbmxx.bmdm)
        where jzbs='01' group by fhdnr.cpdm,#zpgx.gydm,pubgyxx.gymc,pubbmxx.bmmc,pubbmxx.bmdm       
        --最低储备量
       union
	select case when pubclxx.wlsx='01' then null else #zpgx.gydm  end  as gydm,
               case when pubclxx.wlsx='01' then null else pubgyxx.gymc end  as gymc,
               case when pubclxx.wlsx='01' then null else pubbmxx.bmmc end  as bmmc,
               case when pubclxx.wlsx='01' then null else pubbmxx.bmdm end  as bmdm,
               pubclxx.cldm as cldm,0 as qcsl,
               0 as scyjsl,0 as cgsl,0 as wrksl,0 as rksl,0 as cksl,sum(zdcbl) as zdcbl,0 as dhsl,0 as fhsl, newid() as cx
        from  ((( pubclxx left join #zpgx on pubclxx.cldm=#zpgx.cpdm and #zpgx.hc=1 )
               left join pubgyxx on #zpgx.gydm=pubgyxx.gydm)
               left join pubbmxx on pubgyxx.bmdm=pubbmxx.bmdm)
       where zdcbl<>0 group by pubclxx.cldm,pubclxx.wlsx,#zpgx.gydm,pubgyxx.gymc,pubbmxx.bmmc,pubbmxx.bmdm     
        --期初数据
	union
        select case when pubclxx.wlsx='01' then null else #zpgx.gydm   end as gydm,
               case when pubclxx.wlsx='01' then null else pubgyxx.gymc  end as gymc,
               case when pubclxx.wlsx='01' then null else pubbmxx.bmmc  end as bmmc,
               case when pubclxx.wlsx='01' then null else pubbmxx.bmdm  end as bmdm,
        clpdbnr.cldm as cldm,sum(bykcgrsl) as qcsl,
        0 as scyjsl,0 as cgsl,0 as wrksl,0 as rksl,0 as cksl,0 as zdcbl,0 as dhsl,0 as fhsl,newid() as cx
        from (((( clpdbnr left join pubclxx on clpdbnr.cldm=pubclxx.cldm)
               left join #zpgx on clpdbnr.cldm=#zpgx.cpdm and #zpgx.hc=1 )  --此处需更改为相应的车间工序（通常情况下定义为车间第一道工序）？？？？
               left join pubgyxx on #zpgx.gydm=pubgyxx.gydm)
               left join pubbmxx on pubgyxx.bmdm=pubbmxx.bmdm)
         where kjqj=@kjqj group by clpdbnr.cldm,pubclxx.wlsx,#zpgx.gydm,pubgyxx.gymc,pubbmxx.bmmc,pubbmxx.bmdm     
--物料计划(扣除已领用的计划)
	union
        select case when wlsx='01' then null else gydm   end as gydm,
               case when wlsx='01' then null else gymc  end as gymc,
               case when wlsx='01' then null else bmmc  end as bmmc,
               case when wlsx='01' then null else bmdm  end as bmdm,
       cldm ,0 as qcsl,sum(ffsl-ylysl) as scyjsl,0 as cgsl
      ,0 as wrksl,0 as rksl,0 as  cksl,0 as zdcbl,0 as dhsl,0 as fhsl,newid() as cx
        from 
        ( select pldnr.*,pubgyxx.gymc,pubbmxx.bmmc,pubbmxx.bmdm, #zpgx.gydm as xl,pubclxx.wlsx
           from (((( pldnr left join #zpgx on pldnr.wldm=#zpgx.cpdm and pldnr.gydm=#zpgx.gydm and pldnr.cldm=#zpgx.zjcpdm )
                  left  join pubclxx on pldnr.cldm=pubclxx.cldm)
                  left join pubgyxx on pldnr.gydm=pubgyxx.gydm)
                  left join pubbmxx on pubgyxx.bmdm=pubbmxx.bmdm)     
          ) as hhh where  xl is not null
         group by cldm,wlsx,gydm,gymc,bmdm,bmmc
	--采购数量
	union
	select null as gydm,null gymc,null bmmc,null bmdm,--此处需细化，如果采购的是自制半成品？？？
        cldm as cldm,0 as qcsl,0 as scyjsl,sum(cljhcgdnr.cgsl-cljhcgdnr.sjcgsl) as cgsl,
	0 as wrksl,0 as rksl,0 as  cksl,0 as zdcbl,0 as dhsl,0 as fhsl,newid() as cx
	from cljhcgdnr	group by cldm
	--末开票数量
	union
	select null as gydm, null as gymc,null as bmmc,null as bmdm ,cldm as cldm,0 as qcsl,0 as scyjsl,0 as cgsl,sum(hgsl-ykpsl) as wrksl,
	0 as rksl,0 as cksl,0 as zdcbl,0 as dhsl,0 as fhsl,newid() as cx
	from clshdnr group by cldm
	--入库数量
	union
	select null as gydm,null as gymc,null as bmmc,null as  bmdm,--此处需细化，如果采购的是自制半成品？？？
        cldm as cldm,0 as qcsl,0 as scyjsl,0 as cgsl,0 as wrksl,sum(sl) as rksl,0 as  cksl,0 as zdcbl,0 as dhsl,0 as fhsl,newid() as cx
	from clrkdnr where  rkdzt<>'02' and jzzt='01'	group by cldm
	--出库数量
	union
	select null as gydm,null as gymc,null as bmmc,null as bmdm,
        clckdnr.cldm as cldm,0 as qcsl,0 as scyjsl,0 as cgsl,0 as wrksl,0 as rksl,sum(sl) as  cksl,0 as zdcbl,0 as dhsl,0 as fhsl,newid() as cx
	from (clckdnr left join pubclxx on clckdnr.cldm=pubclxx.cldm)
        where   jzzt='01' group by clckdnr.cldm --,gydm,gymc,bmmc,bmdm
	) as s001
	--拼接结束
       if len(rtrim(ltrim(@mbwl)))=0
         begin
          select #clyq.gydm,#clyq.gymc,#clyq.bmdm,#clyq.bmmc, #clyq.cldm,
          sum(#clyq.scyjsl) as scyjsl,sum(#clyq.qcsl) as qcsl,
            sum(#clyq.cgsl)  as ycgsl,sum(#clyq.wrksl) as wrksl,sum(#clyq.rksl) as rksl,sum(#clyq.cksl) as cksl,
            sum(#clyq.zdcbl) as zdcbl,sum(#clyq.dhsl) as dhsl,sum(#clyq.fhsl) as fhsl,
          sum(#clyq.scyjsl)-sum(#clyq.qcsl)-sum(#clyq.cgsl)-sum(#clyq.wrksl)
          -sum(#clyq.rksl)+sum(#clyq.cksl)+sum(#clyq.zdcbl)+sum(#clyq.dhsl)+sum(#clyq.fhsl) as cgsl,
          pubclxx.jldw,pubclxx.wlsx,pubclxx.clmc,pubclxx.zgcgxj as zgcgxj,pubclxx.scdm from
          ( #clyq left join pubclxx on #clyq.cldm=pubclxx.cldm) where  ( @wlsx=pubclxx.wlsx) or (@wlsx='00')
          group by #clyq.gydm,#clyq.bmdm,#clyq.bmmc,#clyq.gymc,#clyq.cldm,pubclxx.jldw,pubclxx.clmc,pubclxx.scdm,pubclxx.wlsx,pubclxx.zgcgxj order by  #clyq.cldm
         end
        if len(rtrim(ltrim(@mbwl)))>0
         begin
            select #clyq.gydm,#clyq.gymc,#clyq.bmdm,#clyq.bmmc,#clyq.cldm,
             sum(#clyq.scyjsl) as scyjsl,sum(#clyq.qcsl) as qcsl,
             sum(#clyq.cgsl)  as ycgsl,sum(#clyq.wrksl) as wrksl,sum(#clyq.rksl) as rksl,sum(#clyq.cksl) as cksl,
             sum(#clyq.zdcbl) as zdcbl,sum(#clyq.dhsl) as dhsl,sum(#clyq.fhsl) as fhsl,
            sum(#clyq.scyjsl)-sum(#clyq.qcsl)-sum(#clyq.cgsl)-sum(#clyq.wrksl)
            -sum(#clyq.rksl)+sum(#clyq.cksl)+sum(#clyq.zdcbl)+sum(#clyq.dhsl)+sum(#clyq.fhsl) as cgsl,
            pubclxx.jldw,pubclxx.wlsx,pubclxx.clmc,sum(pubclxx.zdcbl) as zdcbl,pubclxx.zgcgxj as zgcgxj,pubclxx.scdm from
            ( #clyq left join pubclxx on #clyq.cldm=pubclxx.cldm)
            where #clyq.cldm in ( select zjcpdm from pubcpzpgxb where cpdm=@mbwl or zjcpdm=@mbwl  ) and (( @wlsx=pubclxx.wlsx) or (@wlsx='00'))
            group by #clyq.gydm,#clyq.bmdm,#clyq.bmmc,#clyq.gymc,#clyq.cldm,pubclxx.jldw,pubclxx.clmc,pubclxx.scdm ,pubclxx.wlsx,pubclxx.zgcgxj order by  #clyq.cldm
         end
 end
if @lb='my' begin
     --产生装配关系最终权数用以计算订单之物料需求	
        select cpdm,zjcpdm,gydm,sum(yz) as qs,hc,wlsx
        into #zpgx1  
        from(
        select distinct pubcpzpgxb.gydm,pubcpzpgxb.cpdm,pubcpzpgxb.zjcpdm,pubcpzpgxb.hc,
        pubcpzpgxb.zjcpsl*isnull(a.zjcpsl,1)*isnull(b.zjcpsl,1)*isnull(c.zjcpsl,1)
        *isnull(d.zjcpsl,1)*isnull(e.zjcpsl,1)*isnull(f.zjcpsl,1)  as yz,isnull(g.zjcpdm,'----') as sjcpdm,pubclxx.wlsx
        from
         (((((((( pubcpzpgxb left join pubcpzpgxb as a on pubcpzpgxb.sjcphc=a.hc and pubcpzpgxb.cpdm=a.cpdm) 
              left join pubcpzpgxb as b on a.sjcphc=b.hc and pubcpzpgxb.cpdm=b.cpdm)
              left join pubcpzpgxb as c on b.sjcphc=c.hc and pubcpzpgxb.cpdm=c.cpdm) 
              left join pubcpzpgxb as d on c.sjcphc=d.hc and pubcpzpgxb.cpdm=d.cpdm)
              left join pubcpzpgxb as e on d.sjcphc=e.hc and pubcpzpgxb.cpdm=e.cpdm)
              left join pubcpzpgxb as f on e.sjcphc=f.hc and pubcpzpgxb.cpdm=f.cpdm)
              left join pubcpzpgxb as g on f.sjcphc=g.hc and pubcpzpgxb.cpdm=g.cpdm) 
              left join pubclxx on pubcpzpgxb.zjcpdm=pubclxx.cldm) 
       ) as xx
      where sjcpdm<>zjcpdm 
      group by zjcpdm,cpdm,gydm,hc,wlsx
     --开始拼接
      select  * into #clyq1 from  (
         --客户订购
                select case when #zpgx1.wlsx='01' then null else #zpgx1.gydm end as gydm,
                case when #zpgx1.wlsx='01' then null else pubgyxx.gymc end  as gymc,
                case when #zpgx1.wlsx='01' then null else pubbmxx.bmmc end  as bmmc,
                case when #zpgx1.wlsx='01' then null else pubbmxx.bmdm end  as bmdm,         
          #zpgx1.zjcpdm as cldm,0 as qcsl,
          0 as scyjsl,0 as cgsl,0 as wrksl,0 as rksl,0 as cksl,0 as zdcbl,sum(khddnr.dhsl*#zpgx1.qs) as dhsl,
          0 as fhsl, newid() as cx
         from ((( khddnr left join #zpgx1 on khddnr.cpdm=#zpgx1.cpdm)
                left join pubgyxx on #zpgx1.gydm=pubgyxx.gydm)
                left join pubbmxx on pubgyxx.bmdm=pubbmxx.bmdm)
         where khddnr.zt='05'
         group by #zpgx1.zjcpdm,#zpgx1.gydm,#zpgx1.wlsx,pubgyxx.gymc,pubbmxx.bmmc,pubbmxx.bmdm  --确认订单，一旦投产就不算在其内！
       --发货数量
        union
	select #zpgx1.gydm,pubgyxx.gymc,pubbmxx.bmmc,pubbmxx.bmdm,fhdnr.cpdm as cldm,0 as qcsl,
        0 as scyjsl,0 as cgsl,0 as wrksl,0 as rksl,0 as cksl,0 as zdcbl,0 as dhsl,sum(fhsl) as fhsl, newid() as cx
        from ((( fhdnr left join #zpgx1 on  fhdnr.cpdm=#zpgx1.cpdm and #zpgx1.hc=1 )
               left join pubgyxx on #zpgx1.gydm=pubgyxx.gydm)
               left join pubbmxx on pubgyxx.bmdm=pubbmxx.bmdm)
        where jzbs='01' group by fhdnr.cpdm,#zpgx1.gydm,pubgyxx.gymc,pubbmxx.bmmc,pubbmxx.bmdm       
        --最低储备量
       union
	select case when pubclxx.wlsx='01' then null else #zpgx1.gydm  end  as gydm,
               case when pubclxx.wlsx='01' then null else pubgyxx.gymc end  as gymc,
               case when pubclxx.wlsx='01' then null else pubbmxx.bmmc end  as bmmc,
               case when pubclxx.wlsx='01' then null else pubbmxx.bmdm end  as bmdm,
               pubclxx.cldm as cldm,0 as qcsl,
               0 as scyjsl,0 as cgsl,0 as wrksl,0 as rksl,0 as cksl,sum(zdcbl) as zdcbl,0 as dhsl,0 as fhsl, newid() as cx
        from  ((( pubclxx left join #zpgx1 on pubclxx.cldm=#zpgx1.cpdm and #zpgx1.hc=1 )
               left join pubgyxx on #zpgx1.gydm=pubgyxx.gydm)
               left join pubbmxx on pubgyxx.bmdm=pubbmxx.bmdm)
       where zdcbl<>0 group by pubclxx.cldm,pubclxx.wlsx,#zpgx1.gydm,pubgyxx.gymc,pubbmxx.bmmc,pubbmxx.bmdm     
        --期初数据
	union
        select case when pubclxx.wlsx='01' then null else #zpgx1.gydm   end as gydm,
               case when pubclxx.wlsx='01' then null else pubgyxx.gymc  end as gymc,
               case when pubclxx.wlsx='01' then null else pubbmxx.bmmc  end as bmmc,
               case when pubclxx.wlsx='01' then null else pubbmxx.bmdm  end as bmdm,
        myclkcpdbml.cldm as cldm,sum(bykcsl) as qcsl,
        0 as scyjsl,0 as cgsl,0 as wrksl,0 as rksl,0 as cksl,0 as zdcbl,0 as dhsl,0 as fhsl,newid() as cx
        from (((( myclkcpdbml left join pubclxx on myclkcpdbml.cldm=pubclxx.cldm)
               left join #zpgx1 on myclkcpdbml.cldm=#zpgx1.cpdm and #zpgx1.hc=1 )
               left join pubgyxx on #zpgx1.gydm=pubgyxx.gydm)
               left join pubbmxx on pubgyxx.bmdm=pubbmxx.bmdm)
         where kjqj=@kjqj group by myclkcpdbml.cldm,pubclxx.wlsx,#zpgx1.gydm,pubgyxx.gymc,pubbmxx.bmmc,pubbmxx.bmdm     
--物料计划(扣除已领用的计划)
	union
        select case when wlsx='01' then null else gydm   end as gydm,
               case when wlsx='01' then null else gymc  end as gymc,
               case when wlsx='01' then null else bmmc  end as bmmc,
               case when wlsx='01' then null else bmdm  end as bmdm,
       cldm ,0 as qcsl,sum(ffsl-ylysl) as scyjsl,0 as cgsl
      ,0 as wrksl,0 as rksl,0 as  cksl,0 as zdcbl,0 as dhsl,0 as fhsl,newid() as cx
        from 
        ( select pldnr.*,pubgyxx.gymc,pubbmxx.bmmc,pubbmxx.bmdm, #zpgx1.gydm as xl,pubclxx.wlsx
           from (((( pldnr left join #zpgx1 on pldnr.wldm=#zpgx1.cpdm and pldnr.gydm=#zpgx1.gydm and pldnr.cldm=#zpgx1.zjcpdm )
                  left  join pubclxx on pldnr.cldm=pubclxx.cldm)
                  left join pubgyxx on pldnr.gydm=pubgyxx.gydm)
                  left join pubbmxx on pubgyxx.bmdm=pubbmxx.bmdm)     
          ) as hhh where  xl is not null
         group by cldm,wlsx,gydm,gymc,bmdm,bmmc
	--采购数量
	union
	select null as gydm,null gymc,null bmmc,null bmdm,--此处需细化，如果采购的是自制半成品？？？
        cldm as cldm,0 as qcsl,0 as scyjsl,sum(cljhcgdnr.cgsl-cljhcgdnr.sjcgsl) as cgsl,
	0 as wrksl,0 as rksl,0 as  cksl,0 as zdcbl,0 as dhsl,0 as fhsl,newid() as cx
	from cljhcgdnr	group by cldm
	--末开票数量
	union
	select null as gydm, null as gymc,null as bmmc,null as bmdm ,cldm as cldm,0 as qcsl,0 as scyjsl,0 as cgsl,sum(hgsl-ykpsl) as wrksl,
	0 as rksl,0 as cksl,0 as zdcbl,0 as dhsl,0 as fhsl,newid() as cx
	from clshdnr group by cldm
	--入库数量
	union
	select null as gydm,null as gymc,null as bmmc,null as  bmdm,--此处需细化，如果采购的是自制半成品？？？
        cldm as cldm,0 as qcsl,0 as scyjsl,0 as cgsl,0 as wrksl,sum(sl) as rksl,0 as  cksl,0 as zdcbl,0 as dhsl,0 as fhsl,newid() as cx
	from clrkdnr where  rkdzt<>'02' and jzzt='01'	group by cldm
	--出库数量
	union
	select null as gydm,null as gymc,null as bmmc,null as bmdm,
        clckdnr.cldm as cldm,0 as qcsl,0 as scyjsl,0 as cgsl,0 as wrksl,0 as rksl,sum(sl) as  cksl,0 as zdcbl,0 as dhsl,0 as fhsl,newid() as cx
	from (clckdnr left join pubclxx on clckdnr.cldm=pubclxx.cldm)
        where   jzzt='01' group by clckdnr.cldm --,gydm,gymc,bmmc,bmdm
	) as s001
	--拼接结束
       if len(rtrim(ltrim(@mbwl)))=0
         begin
          select #clyq1.gydm,#clyq1.gymc,#clyq1.bmdm,#clyq1.bmmc,#clyq1.cldm,
          sum(#clyq1.scyjsl) as scyjsl,sum(#clyq1.qcsl) as qcsl,
            sum(#clyq1.cgsl)  as ycgsl,sum(#clyq1.wrksl) as wrksl,sum(#clyq1.rksl) as rksl,sum(#clyq1.cksl) as cksl,
            sum(#clyq1.zdcbl) as zdcbl,sum(#clyq1.dhsl) as dhsl,sum(#clyq1.fhsl) as fhsl,
          sum(#clyq1.scyjsl)-sum(#clyq1.qcsl)-sum(#clyq1.cgsl)-sum(#clyq1.wrksl)
          -sum(#clyq1.rksl)+sum(#clyq1.cksl)+sum(#clyq1.zdcbl)+sum(#clyq1.dhsl)+sum(#clyq1.fhsl) as cgsl,
          pubclxx.jldw,pubclxx.wlsx,pubclxx.clmc,pubclxx.zgcgxj as zgcgxj,pubclxx.scdm from
          ( #clyq1 left join pubclxx on #clyq1.cldm=pubclxx.cldm) where  ( @wlsx=pubclxx.wlsx) or (@wlsx='00')
          group by #clyq1.gydm,#clyq1.bmdm,#clyq1.bmmc,#clyq1.gymc,#clyq1.cldm,pubclxx.jldw,pubclxx.clmc,pubclxx.scdm,pubclxx.wlsx,pubclxx.zgcgxj order by  #clyq1.cldm
         end
        if len(rtrim(ltrim(@mbwl)))>0
         begin
            select #clyq1.gydm,#clyq1.gymc,#clyq1.bmdm,#clyq1.bmmc,#clyq1.cldm,
             sum(#clyq1.scyjsl) as scyjsl,sum(#clyq1.qcsl) as qcsl,
             sum(#clyq1.cgsl)  as ycgsl,sum(#clyq1.wrksl) as wrksl,sum(#clyq1.rksl) as rksl,sum(#clyq1.cksl) as cksl,
             sum(#clyq1.zdcbl) as zdcbl,sum(#clyq1.dhsl) as dhsl,sum(#clyq1.fhsl) as fhsl,
            sum(#clyq1.scyjsl)-sum(#clyq1.qcsl)-sum(#clyq1.cgsl)-sum(#clyq1.wrksl)
            -sum(#clyq1.rksl)+sum(#clyq1.cksl)+sum(#clyq1.zdcbl)+sum(#clyq1.dhsl)+sum(#clyq1.fhsl) as cgsl,
            pubclxx.jldw,pubclxx.wlsx,pubclxx.clmc,sum(pubclxx.zdcbl) as zdcbl,pubclxx.zgcgxj as zgcgxj,pubclxx.scdm from
            ( #clyq1 left join pubclxx on #clyq1.cldm=pubclxx.cldm)
            where #clyq1.cldm in ( select zjcpdm from pubcpzpgxb where cpdm=@mbwl or zjcpdm=@mbwl ) and (( @wlsx=pubclxx.wlsx) or (@wlsx='00'))
            group by #clyq1.gydm,#clyq1.bmdm,#clyq1.bmmc,#clyq1.gymc,#clyq1.cldm,pubclxx.jldw,pubclxx.clmc,pubclxx.scdm ,pubclxx.wlsx,pubclxx.zgcgxj order by  #clyq1.cldm
         end
 end
 if @@error<>0
  begin
   set @result='00'
  end
 else
  begin
   set @result='01'
  end
  return




















































































