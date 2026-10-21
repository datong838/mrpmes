-- dbo.look_yjzy  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:47:59  modified=2025-05-07 14:44:53  params=6  encrypted=0


CREATE PROCEDURE [dbo].[look_yjzy]
@mhyes varchar(1),
@cldm  varchar(30),
@ckdm varchar(16),
@startDate datetime,
@endDate datetime,
@result char(2) output 
as
select fssj,bz ,cldm,clmc,
    qcsl,qchssl,qcje,
    fcsl,fchssl,fcje,
    rksl,rkhssl, rkje,
    round(kcsl,2) kcsl,round(kchssl,2) kchssl from (
   SELECT @startDate AS FSSJ,'期初库存' as bz,'' cldm,'' clmc,
                   round(sum(isnull(bb.qcsl,0)-isnull(bb.fcsl,0)+isnull(bb.rksl,0)),2) qcsl,
                   round(sum(isnull(bb.qchssl,0)+isnull(bb.rkhssl,0)-isnull(bb.fchssl,0)),2) qchssl,
                   round(sum(isnull(bb.qcje,0)+isnull(bb.rkje,0)-isnull(bb.fcje,0)),2) qcje,
                   null fcsl,null fchssl,null fcje,
                   null rksl,null rkhssl,null rkje,
                   round(sum(isnull(bb.qcsl,0)-isnull(bb.fcsl,0)+isnull(bb.rksl,0)),2)  kcsl,
                   round(sum(isnull(bb.qchssl,0)+isnull(bb.rkhssl,0)-isnull(bb.fchssl,0)),2) kchssl
 from (
   --期初数据
   select null as fssj,'期初库存' as bz ,pubclxx1.cldm,pubclxx1.clmc,
    isnull(clpdbml.bykcgrsl,0)   as qcsl,
    isnull(clpdbml.hssl,0) qchssl,isnull(clpdbml.bykcgrje,0) as qcje,
    0 as fcsl,0 as fchssl,0 as fcje,
    0 as rksl,0 as rkhssl,0 as rkje
    from ( pubclxx as pubclxx1 
      left join  clpdbml 
       on pubclxx1.cldm=clpdbml.cldm and (clpdbml.bmdm=@ckdm or @ckdm=''))
      where pubclxx1.cldm=@cldm or ( @mhyes<>'0' and pubclxx1.cldm like '%'+ltrim(rtrim(@cldm))+'%')
  union all
  --出库数据
  select clckdnr.lysj as fssj,'出库单据号:'+rtrim(clckdnr.ckdh)+'经手人:'+rtrim(pubygxx1.ygxm) as bz,pubclxx.cldm,pubclxx.clmc,
    0 as qcsl,0 as qchssl,0 as qcje,
    case when isnull(clckdml.returnFlag,0)=0 then 1 else -1 end * clckdnr.sl as fcsl,
    case when isnull(clckdml.returnFlag,0)=0 then 1 else -1 end * clckdnr.hssl as fchssl,
    case when isnull(clckdml.returnFlag,0)=0 then 1 else -1 end * clckdnr.csj as fcje,
    0 as rksl,0 as rkhssl,0 as rkje
    from ((( pubclxx left join  clckdnr on pubclxx.cldm=clckdnr.cldm and (clckdnr.ckbmdm=@ckdm or @ckdm=''))
          left join clckdml on clckdml.ckdh=clckdnr.ckdh and clckdnr.ckbmdm=clckdml.ckbmdm)  
          left join pubygxx as pubygxx1 on pubygxx1.ygdm=clckdml.lxrdm)
      where ( pubclxx.cldm=@cldm or ( @mhyes<>'0' and pubclxx.cldm like '%'+ltrim(rtrim(@cldm))+'%')) 
      and clckdnr.lysj is not null and clckdnr.lysj<@startDate
      and clckdnr.ckbmdm in ('020502','020503','020506')
  union all
  --入库数据
  select clrkdml.rksj as fssj,'入库单号：'+rtrim(clrkdnr.rkdh)+'经手人:'+rtrim(pubygxx2.ygxm) as bz,pubclxx2.cldm ,pubclxx2.clmc, 
    0 as qcsl,0 as qchssl,0 as qcje,
    0 as fcsl,0 as fchssl,0 as fcje,
    case when ISNULL(clrkdml.returnFlag,0) =0 then 1 else -1 end * clrkdnr.sl as rksl,
    case when ISNULL(clrkdml.returnFlag,0) =0 then 1 else -1 end * clrkdnr.hssl as rkhssl,
    case when ISNULL(clrkdml.returnFlag,0) =0 then 1 else -1 end * clrkdnr.csj as rkje
              from ((( pubclxx as pubclxx2 left join  clrkdnr on pubclxx2.cldm=clrkdnr.cldm )
                      left join clrkdml on clrkdml.rkdh=clrkdnr.rkdh and (clrkdnr.dfck=@ckdm or @ckdm='') and clrkdnr.rkly=clrkdml.rkly)
                      left join pubygxx as pubygxx2 on pubygxx2.ygdm=clrkdml.jsr)
      where (pubclxx2.cldm=@cldm or ( @mhyes<>'0' and pubclxx2.cldm like '%'+ltrim(rtrim(@cldm))+'%') )
        and clrkdml.rksj is not null 
        and clrkdml.rksj<@startDate
        and clrkdnr.dfck in ('020502','020503','020506')
  union all
  --入库数据（调进）
  select clckdnr.lysj as fssj,'出库(调拨)单据号:'+rtrim(clckdnr.ckdh)+'经手人:'+rtrim(pubygxx1.ygxm) as bz,pubclxx.cldm,pubclxx.clmc,
    0 as qcsl,0 as qchssl,0 as qcje,
    0 as fcsl,0 as fchssl,0 as fcje,
    case when isnull(clckdml.returnFlag,0)=0 then 1 else -1 end *clckdnr.sl  rksl,
     case when isnull(clckdml.returnFlag,0)=0 then 1 else -1 end *clckdnr.hssl rkhssl, 
     case when isnull(clckdml.returnFlag,0)=0 then 1 else -1 end *clckdnr.csj as rkje
    from ((( pubclxx left join  clckdnr on pubclxx.cldm=clckdnr.cldm)
            left join clckdml on clckdml.ckdh=clckdnr.ckdh and clckdnr.ckbmdm=clckdml.ckbmdm )
            left join pubygxx as pubygxx1 on pubygxx1.ygdm=clckdml.lxrdm)
      where  ( clckdml.lybmdm=@ckdm or @ckdm='') 
      and ( pubclxx.cldm=@cldm or ( @mhyes<>'0' and pubclxx.cldm like '%'+ltrim(rtrim(@cldm))+'%') )
      and clckdnr.lysj is not null
      and clckdnr.lysj<@startDate
      and clckdml.lybmdm in ('020502','020503','020506')
  union all
  --销售数据
  select xsfhdml.fhrq as fssj,'发货(发出)单据号:'+rtrim(xsfhdml.xsfhdh)+'经手人:'+rtrim(pubygxx.ygxm) as bz,pubclxx.cldm,pubclxx.clmc,
     0 as qcsl, 0 as qchssl,0 as qcje,
     case when isnull(pubclxx.dfms,0)=0 then  xsfhdnr.fhsl else xsfhdnr.hssl end  as fcsl,
     case when isnull(pubclxx.dfms,0)=0 then xsfhdnr.hssl else xsfhdnr.fhsl end as fchssl,0 as fcje,
     0 as rksl,0 as rkhssl,0 as rkje
     from (((xsfhdnr left join xsfhdml on xsfhdnr.xsfhdh=xsfhdml.xsfhdh)
                  left join pubygxx on pubygxx.ygdm=xsfhdml.jsrdm)
                  left join pubclxx on pubclxx.cldm=xsfhdnr.wldm)
     where xsfhdml.thbs='0' 
       and (ltrim(xsfhdml.bmdm)=ltrim(@ckdm) or  @ckdm='')
       and xsfhdml.fhrq<@startDate 
       and ( xsfhdnr.wldm=@cldm or ( @mhyes<>'0' 
       and xsfhdnr.wldm like '%'+ltrim(rtrim(@cldm))+'%'))
       and xsfhdml.bmdm  in ('020502','020503','020506')
  union all
  --销售退货入库数据
  select xsfhdml.fhrq as fssj,'发货(退回)单据号:'+rtrim(xsfhdml.xsfhdh)+'经手人:'+rtrim(pubygxx.ygxm) as bz,pubclxx.cldm,pubclxx.clmc,
     null as qcsl, null as qchssl,null as qcje,
     null as fcsl,null as fchssl,null as fcje,
     xsfhdnr.fhsl  as rksl,xsfhdnr.hssl as rkhssl,null as rkje
     from (((xsfhdnr left join xsfhdml on xsfhdnr.xsfhdh=xsfhdml.xsfhdh)
                  left join pubygxx on pubygxx.ygdm=xsfhdml.jsrdm)
                  left join pubclxx on pubclxx.cldm=xsfhdnr.wldm)
     where xsfhdml.thbs='1' and (ltrim(xsfhdml.bmdm)=ltrim(@ckdm) or @ckdm='' ) 
     and xsfhdml.fhrq<@startDate
     and( xsfhdnr.wldm=@cldm or ( @mhyes<>'0' 
     and xsfhdnr.wldm like '%'+ltrim(rtrim(@cldm))+'%'))
     and xsfhdml.bmdm  in ('020502','020503','020506')
  --外协发出
  union all
  select outDoCkdCata.fsrq as fssj,'发:'+pubkhxx.khjc+'，单据号:'+rtrim(outDoCkdCata.djbh)+'经手人:'+rtrim(pubygxx.ygxm) as bz,pubclxx.cldm,pubclxx.clmc,
     null as qcsl, null as qchssl,null as qcje,
     case when ISNULL(pubclxx.dfms,0)=0 then outDoCkDetails.iQuantity else  outDoCkDetails.iWeight end  as fcsl,
     case when ISNULL(pubclxx.dfms,0)=0 then outDoCkDetails.iWeight else outDoCkDetails.iQuantity end  as fchssl,null as fcje,
     null  as rksl, null as rkhssl,null as rkje
     from outDoCkdCata left join outDoCkDetails on outdockdcata.djbh=outDoCkDetails.djbh
                  left join pubygxx on pubygxx.ygdm=outDoCkdCata.zdrdm
                  left join pubclxx on pubclxx.cldm=outDoCkDetails.cldm
                  left join pubkhxx on outDoCkdCata.gysdm = pubkhxx.khdm
     where outDoCkDetails.isMaterialFlag=1
           and (ltrim(outDoCkdCata.bmdm)=ltrim(@ckdm) or @ckdm='')
           and outDoCkdCata.fsrq<@startDate 
           and( outDoCkDetails.cldm=@cldm or ( @mhyes<>'0'
           and outDoCkDetails.cldm like '%'+ltrim(rtrim(@cldm))+'%'))
           and outDoCkdCata.bmdm in ('020502','020503','020506')
  --外协入库
  union all
  select outDoRkdCata.fsrq as fssj,'发:'+pubkhxx.khjc+'，单据号:'+rtrim(outDoRkdCata.djbh)+'经手人:'+rtrim(pubygxx.ygxm) as bz,pubclxx.cldm,pubclxx.clmc,
     null as qcsl, null as qchssl,null as qcje,
     null as fcsl,null as fchssl,null as fcje,
     case when ISNULL(pubclxx.dfms,0)=0 then outDoRkDetails.iQuantity else outDoRkDetails.iWeight end  as rksl,
     case when ISNULL(pubclxx.dfms,0)=0 then outDoRkDetails.iWeight else outDoRkDetails.iQuantity end as rkhssl,
     case when isnull(outDoRkDetails.jsjl,0)=1 
          then outDoRkDetails.iQuantity 
          else outDoRkDetails.iWeight 
     end*ISNULL(outDoRkDetails.jsdj,0)  rkje
     from outDoRkdCata  left join outDoRkDetails on outDoRkdCata.djbh=outDoRkDetails.djbh
                  left join pubygxx on pubygxx.ygdm=outDoRkdCata.zdrdm
                  left join pubclxx on pubclxx.cldm=outDoRkDetails.cldm
                  left join pubkhxx on outDoRkdCata.gysdm = pubkhxx.khdm
     where outDoRkDetails.isMaterialFlag=1
           and ( ltrim(outDoRkdCata.bmdm)=ltrim(@ckdm) or @ckdm='') 
           and outDoRkdCata.fsrq<@startDate
           and( outDoRkDetails.cldm=@cldm or ( @mhyes<>'0' and outDoRkDetails.cldm like '%'+ltrim(rtrim(@cldm))+'%'))
           and outDoRkdCata.bmdm in ('020502','020503','020506')
  ) as bb
--期初结束
union all
--出库数据
select clckdnr.lysj as fssj,
     case when isnull(clckdml.returnFlag,0)=0 then '出库单号:' else '退库,出库单号:' end 
       +rtrim(clckdnr.ckdh)+'经手人:'+rtrim(isnull(pubygxx1.ygxm,'')) as bz,pubclxx.cldm,pubclxx.clmc,
     null as qcsl, null as qchssl,null as qcje,
     case when isnull(clckdml.returnFlag,0)=0 then 1 else -1 end * clckdnr.sl as fcsl,
     case when isnull(clckdml.returnFlag,0)=0 then 1 else -1 end * clckdnr.hssl as fchssl,
     case when isnull(clckdml.returnFlag,0)=0 then 1 else -1 end * clckdnr.csj as fcje,
     null as rksl, null as rkhssl,null as rkje,
     null as kcsl,null as kchssl
    from ((( pubclxx left join  clckdnr on pubclxx.cldm=clckdnr.cldm and( clckdnr.ckbmdm=@ckdm or @ckdm=''))
            left join clckdml on clckdnr.ckdh=clckdml.ckdh and clckdnr.ckbmdm=clckdml.ckbmdm) 
            left join pubygxx as pubygxx1 on pubygxx1.ygdm=clckdml.lxrdm)
      where (pubclxx.cldm=@cldm  or ( @mhyes<>'0'
             and pubclxx.cldm like '%'+ltrim(rtrim(@cldm))+'%') ) 
             and clckdnr.lysj is not null and clckdnr.lysj<=@endDate and clckdnr.lysj>=@startDate
             and  clckdnr.ckbmdm in ('020502','020503','020506')
union all
--入库数据
select clrkdml.rksj as fssj,
     case when isnull(clrkdml.returnFlag,0)=0 then '' else '退货：' end +'入库单号：'+rtrim(clrkdnr.rkdh)+'经手人:'+rtrim(pubygxx2.ygxm) as bz,pubclxx2.cldm ,pubclxx2.clmc, 
     null as qcsl,null as qchssl, null as qcje,
     null as fcsl, null as fchssl,null as fcje,
     case when isnull(clrkdml.returnFlag,0)=0 then 1 else -1 end * clrkdnr.sl as rksl,
     case when isnull(clrkdml.returnFlag,0)=0 then 1 else -1 end * clrkdnr.hssl as rkhssl,
     case when isnull(clrkdml.returnFlag,0)=0 then 1 else -1 end * clrkdnr.csj as rkje, 
     null as kcsl,null as kchssl
              from ((( pubclxx as pubclxx2 left join  clrkdnr on pubclxx2.cldm=clrkdnr.cldm )
                      left join clrkdml on clrkdnr.rkdh=clrkdml.rkdh and ( clrkdnr.dfck=@ckdm or @ckdm='') and clrkdnr.rkly=clrkdml.rkly)
                      left join pubygxx as pubygxx2 on pubygxx2.ygdm=clrkdml.jsr)
      where (pubclxx2.cldm=@cldm or ( @mhyes<>'0' 
            and pubclxx2.cldm like '%'+ltrim(rtrim(@cldm))+'%') )
            and clrkdml.rksj is not null and clrkdml.rksj<=@endDate and clrkdml.rksj>=@startDate
            and  clrkdnr.dfck in ('020502','020503','020506')
union all
--入库数据（产品调拨）
select clckdnr.lysj as fssj,'(调进)来自对方出单据号:'+rtrim(clckdnr.ckdh)+'经手人:'+rtrim(pubygxx1.ygxm) as bz,pubclxx.cldm,pubclxx.clmc,
     null as qcsl, null as qchssl,null as qcje,
     null  as fcsl,null as fchssl,null as fcje,
     case when isnull(clckdml.returnFlag,0)=0 then 1 else -1 end *clckdnr.sl  rksl,
     case when isnull(clckdml.returnFlag,0)=0 then 1 else -1 end *clckdnr.hssl rkhssl, 
     case when isnull(clckdml.returnFlag,0)=0 then 1 else -1 end *clckdnr.csj as rkje,
     null as kcsl,null as kchssl
    from ((( pubclxx left join  clckdnr on pubclxx.cldm=clckdnr.cldm)
             left join clckdml on clckdml.ckdh=clckdnr.ckdh and clckdnr.ckbmdm=clckdml.ckbmdm )
            left join pubygxx as pubygxx1 on pubygxx1.ygdm=clckdml.lxrdm)
      where  (clckdml.lybmdm=@ckdm or @ckdm='' ) and (pubclxx.cldm=@cldm or ( @mhyes<>'0' 
           and pubclxx.cldm like '%'+ltrim(rtrim(@cldm))+'%')) 
           and  clckdnr.lysj is not null  
           and clckdnr.lysj<=@endDate and clckdnr.lysj>=@startDate
           and  clckdml.lybmdm in ('020502','020503','020506')
union all
--销售数据
select xsfhdml.fhrq as fssj,'发货(发出)单据号:'+rtrim(xsfhdml.xsfhdh)+'经手人:'+rtrim(pubygxx.ygxm) as bz,pubclxx.cldm,pubclxx.clmc,
     null as qcsl, null as qchssl,null as qcje,
     case when isnull(pubclxx.dfms,0)=0 then   xsfhdnr.fhsl else xsfhdnr.hssl end as fcsl,
     case when isnull(pubclxx.dfms,0)=0 then   xsfhdnr.hssl else xsfhdnr.fhsl end as fchssl,null as fcje,
     null  as rksl,null as rkhssl,null as rkje,
     null as kcsl,null as kchssl
     from (((xsfhdnr left join xsfhdml on xsfhdnr.xsfhdh=xsfhdml.xsfhdh)
                  left join pubygxx on pubygxx.ygdm=xsfhdml.jsrdm)
                  left join pubclxx on pubclxx.cldm=xsfhdnr.wldm)
     where xsfhdml.thbs='0' 
        and (ltrim(xsfhdml.bmdm)=ltrim(@ckdm) or @ckdm='') 
        and xsfhdml.fhrq<=@endDate and xsfhdml.fhrq>=@startDate
        and( xsfhdnr.wldm=@cldm or ( @mhyes<>'0' 
        and xsfhdnr.wldm like '%'+ltrim(rtrim(@cldm))+'%'))
        and  xsfhdml.bmdm in ('020502','020503','020506')
union all
--销售退货入库数据
select xsfhdml.fhrq as fssj,'销售退回单据号:'+rtrim(xsfhdml.xsfhdh)+'经手人:'+rtrim(pubygxx.ygxm) as bz,pubclxx.cldm,pubclxx.clmc,
     null as qcsl, null as qchssl,null as qcje,
     null as fcsl,null as fchssl,null as fcje,
     xsfhdnr.fhsl  as rksl,xsfhdnr.hssl as rkhssl,null as rkje,
     null as kcsl,null as kchssl
     from (((xsfhdnr left join xsfhdml on xsfhdnr.xsfhdh=xsfhdml.xsfhdh)
                  left join pubygxx on pubygxx.ygdm=xsfhdml.jsrdm)
                  left join pubclxx on pubclxx.cldm=xsfhdnr.wldm)
     where xsfhdml.thbs='1' 
           and (ltrim(xsfhdml.bmdm)=ltrim(@ckdm) or @ckdm='') 
           and xsfhdml.fhrq<=@endDate and xsfhdml.fhrq>=@startDate
           and( xsfhdnr.wldm=@cldm or ( @mhyes<>'0' and xsfhdnr.wldm like '%'+ltrim(rtrim(@cldm))+'%'))
           and  xsfhdml.bmdm in ('020502','020503','020506')
--外协发出
union all
select outDoCkdCata.fsrq as fssj,'发外协:'+pubkhxx.khjc+'，单据号:'+rtrim(outDoCkdCata.djbh)+'经手人:'+rtrim(pubygxx.ygxm) as bz,pubclxx.cldm,pubclxx.clmc,
     null as qcsl, null as qchssl,null as qcje,
     case when isnull(pubclxx.dfms,0) =0 then outDoCkDetails.iQuantity else outDoCkDetails.iWeight end as fcsl,
     case when isnull(pubclxx.dfms,0) =0 then outDoCkDetails.iWeight else outDoCkDetails.iQuantity end as fchssl,null as fcje,
     null as rksl,null as rkhssl,null as rkje,
     null as kcsl,null as kchssl
     from outDoCkdCata left join outDoCkDetails on outdockdcata.djbh=outDoCkDetails.djbh
                  left join pubygxx on pubygxx.ygdm=outDoCkdCata.zdrdm
                  left join pubclxx on pubclxx.cldm=outDoCkDetails.cldm
                  left join pubkhxx on outDoCkdCata.gysdm = pubkhxx.khdm
     where outDoCkDetails.isMaterialFlag=1
           and (ltrim(outDoCkdCata.bmdm)=ltrim(@ckdm) or @ckdm='') 
           and outDoCkdCata.fsrq<=@endDate  and outDoCkdCata.fsrq>=@startDate
           and( outDoCkDetails.cldm=@cldm or ( @mhyes<>'0'
           and outDoCkDetails.cldm like '%'+ltrim(rtrim(@cldm))+'%'))
           and  outDoCkdCata.bmdm in ('020502','020503','020506')
--外协入库
union all
select outDoRkdCata.fsrq as fssj,'外协入:'+pubkhxx.khjc+'，单据号:'+rtrim(outDoRkdCata.djbh)+'经手人:'+rtrim(pubygxx.ygxm) as bz,pubclxx.cldm,pubclxx.clmc,
     null as qcsl, null as qchssl,null as qcje,
     null as fcsl,null as fchssl,null as fcje,
     case when isnull(pubclxx.dfms,0) =0 then outDoRkDetails.iQuantity else outDoRkDetails.iWeight end  as rksl,
     case when isnull(pubclxx.dfms,0) =0 then outDoRkDetails.iWeight else outDoRkDetails.iQuantity end  as rkhssl,
     case when isnull(outDoRkDetails.jsjl,0)=1 
          then outDoRkDetails.iQuantity 
          else outDoRkDetails.iWeight 
     end*ISNULL(outDoRkDetails.jsdj,0) rkje,
     null as kcsl,null as kchssl
     from outDoRkdCata  left join outDoRkDetails on outDoRkdCata.djbh=outDoRkDetails.djbh
                  left join pubygxx on pubygxx.ygdm=outDoRkdCata.zdrdm
                  left join pubclxx on pubclxx.cldm=outDoRkDetails.cldm
                  left join pubkhxx on outDoRkdCata.gysdm = pubkhxx.khdm
     where outDoRkDetails.isMaterialFlag=1
           and (ltrim(outDoRkdCata.bmdm)=ltrim(@ckdm) or @ckdm='') 
           and outDoRkdCata.fsrq<=@endDate  and outDoRkdCata.fsrq>=@startDate
           and( outDoRkDetails.cldm=@cldm or ( @mhyes<>'0' 
           and outDoRkDetails.cldm like '%'+ltrim(rtrim(@cldm))+'%'))
           and  outDoRkdCata.bmdm in ('020502','020503','020506')
union all
SELECT @endDate AS FSSJ,'小计' as bz,'','' ,round(sum(b.qcsl),2),round(sum(b.qchssl),2),round(sum(b.qcje),2),
                   round(sum(b.fcsl),2),round(sum(b.fchssl),2),round(sum(b.fcje),2),
                   round(sum(b.rksl),2),round(sum(b.rkhssl),2),round(sum(b.rkje),2),
                   round(sum(b.qcsl)+sum(b.rksl)-sum(b.fcsl),2) as kcsl,
                   round(sum(b.qchssl)+sum(b.rkhssl)-sum(b.fchssl),2) as kchssl
 FROM 
(

  SELECT @startDate AS FSSJ,'期初库存' as bz,'' cldm,'' clmc,
                   sum(isnull(cc.qcsl,0)-isnull(cc.fcsl,0)+isnull(cc.rksl,0)) qcsl,
                   sum(isnull(cc.qchssl,0)+isnull(cc.rkhssl,0)-isnull(cc.fchssl,0)) qchssl,
                   sum(isnull(cc.qcje,0)+isnull(cc.rkje,0)-isnull(cc.fcje,0)) qcje,
                   0 fcsl,0 fchssl,0 fcje,
                   0 rksl,0 rkhssl,0 rkje
 from (
   --期初数据
   select null as fssj,'期初库存' as bz ,pubclxx1.cldm,pubclxx1.clmc,
    isnull(clpdbml.bykcgrsl,0)  qcsl,
    isnull(clpdbml.hssl,0) qchssl,isnull(clpdbml.bykcgrje,0) as qcje,
    0 as fcsl,0 as fchssl,0 as fcje,
    0 as rksl,0 as rkhssl,0 as rkje
    from ( pubclxx as pubclxx1 left join  clpdbml on pubclxx1.cldm=clpdbml.cldm and (clpdbml.bmdm=@ckdm or  @ckdm=''))
      where pubclxx1.cldm=@cldm or ( @mhyes<>'0' and pubclxx1.cldm like '%'+ltrim(rtrim(@cldm))+'%')
  union all
  --出库数据
  select clckdnr.lysj as fssj,'出库单据号:'+rtrim(clckdnr.ckdh)+'经手人:'+rtrim(pubygxx1.ygxm) as bz,pubclxx.cldm,pubclxx.clmc,
    0 as qcsl,0 as qchssl,0 as qcje,
    case when isnull(clckdml.returnFlag,0)=0 then 1 else -1 end * clckdnr.sl as fcsl,
    case when isnull(clckdml.returnFlag,0)=0 then 1 else -1 end * clckdnr.hssl as fchssl,
    case when isnull(clckdml.returnFlag,0)=0 then 1 else -1 end * clckdnr.csj as fcje,
    0 as rksl,0 as rkhssl,0 as rkje
    from ((( pubclxx left join  clckdnr on pubclxx.cldm=clckdnr.cldm and (clckdnr.ckbmdm=@ckdm or @ckdm=''))
          left join clckdml on clckdml.ckdh=clckdnr.ckdh and clckdnr.ckbmdm=clckdml.ckbmdm)  
          left join pubygxx as pubygxx1 on pubygxx1.ygdm=clckdml.lxrdm)
      where ( pubclxx.cldm=@cldm or ( @mhyes<>'0' and pubclxx.cldm like '%'+ltrim(rtrim(@cldm))+'%')) 
      and clckdnr.lysj is not null and clckdnr.lysj<@startDate
       and  clckdnr.ckbmdm in ('020502','020503','020506')
  union all
  --入库数据
  select clrkdml.rksj as fssj,'入库单号：'+rtrim(clrkdnr.rkdh)+'经手人:'+rtrim(pubygxx2.ygxm) as bz,pubclxx2.cldm ,pubclxx2.clmc, 
    0 as qcsl,0 as qchssl,0 as qcje,
    0 as fcsl,0 as fchssl,0 as fcje,
    case when ISNULL(clrkdml.returnFlag,0) =0 then 1 else -1 end * clrkdnr.sl as rksl,
    case when ISNULL(clrkdml.returnFlag,0) =0 then 1 else -1 end * clrkdnr.hssl as rkhssl,
    case when ISNULL(clrkdml.returnFlag,0) =0 then 1 else -1 end * clrkdnr.csj as rkje
              from ((( pubclxx as pubclxx2 left join  clrkdnr on pubclxx2.cldm=clrkdnr.cldm )
                      left join clrkdml on clrkdml.rkdh=clrkdnr.rkdh and (clrkdnr.dfck=@ckdm or @ckdm='') and clrkdnr.rkly=clrkdml.rkly)
                      left join pubygxx as pubygxx2 on pubygxx2.ygdm=clrkdml.jsr)
      where (pubclxx2.cldm=@cldm or ( @mhyes<>'0' and pubclxx2.cldm like '%'+ltrim(rtrim(@cldm))+'%') )
        and clrkdml.rksj is not null 
        and clrkdml.rksj<@startDate
        and  clrkdnr.dfck in ('020502','020503','020506')
  union all
  --入库数据（调进）
  select clckdnr.lysj as fssj,'出库(调拨)单据号:'+rtrim(clckdnr.ckdh)+'经手人:'+rtrim(pubygxx1.ygxm) as bz,pubclxx.cldm,pubclxx.clmc,
    0 as qcsl,0 as qchssl,0 as qcje,
    0 as fcsl,0 as fchssl,0 as fcje,
    case when isnull(clckdml.returnFlag,0)=0 then 1 else -1 end *clckdnr.sl  rksl,
     case when isnull(clckdml.returnFlag,0)=0 then 1 else -1 end *clckdnr.hssl rkhssl, 
     case when isnull(clckdml.returnFlag,0)=0 then 1 else -1 end *clckdnr.csj as rkje
    from ((( pubclxx left join  clckdnr on pubclxx.cldm=clckdnr.cldm)
            left join clckdml on clckdml.ckdh=clckdnr.ckdh and clckdnr.ckbmdm=clckdml.ckbmdm )
            left join pubygxx as pubygxx1 on pubygxx1.ygdm=clckdml.lxrdm)
      where  (clckdml.lybmdm=@ckdm or @ckdm='') and ( pubclxx.cldm=@cldm or ( @mhyes<>'0' 
             and pubclxx.cldm like '%'+ltrim(rtrim(@cldm))+'%') )and clckdnr.lysj is not null 
             and clckdnr.lysj<@startDate
              and  clckdml.lybmdm in ('020502','020503','020506')
  union all
  --销售数据
  select xsfhdml.fhrq as fssj,'发货(发出)单据号:'+rtrim(xsfhdml.xsfhdh)+'经手人:'+rtrim(pubygxx.ygxm) as bz,pubclxx.cldm,pubclxx.clmc,
     0 as qcsl, 0 as qchssl,0 as qcje,
     case when isnull(pubclxx.dfms,0)=0 then  xsfhdnr.fhsl else xsfhdnr.hssl end  as fcsl,
     case when isnull(pubclxx.dfms,0)=0 then xsfhdnr.hssl else xsfhdnr.fhsl end as fchssl,0 as fcje,
     0 as rksl,0 as rkhssl,0 as rkje
     from (((xsfhdnr left join xsfhdml on xsfhdnr.xsfhdh=xsfhdml.xsfhdh)
                  left join pubygxx on pubygxx.ygdm=xsfhdml.jsrdm)
                  left join pubclxx on pubclxx.cldm=xsfhdnr.wldm)
     where xsfhdml.thbs='0' 
       and (ltrim(xsfhdml.bmdm)=ltrim(@ckdm) or @ckdm='') 
       and xsfhdml.fhrq<@startDate 
       and ( xsfhdnr.wldm=@cldm or ( @mhyes<>'0' 
       and xsfhdnr.wldm like '%'+ltrim(rtrim(@cldm))+'%'))
       and  xsfhdml.bmdm in ('020502','020503','020506')
  union all
  --销售退货入库数据
  select xsfhdml.fhrq as fssj,'发货(退回)单据号:'+rtrim(xsfhdml.xsfhdh)+'经手人:'+rtrim(pubygxx.ygxm) as bz,pubclxx.cldm,pubclxx.clmc,
     null as qcsl, null as qchssl,null as qcje,
     null as fcsl,null as fchssl,null as fcje,
     xsfhdnr.fhsl  as rksl,xsfhdnr.hssl as rkhssl,null as rkje
     from (((xsfhdnr left join xsfhdml on xsfhdnr.xsfhdh=xsfhdml.xsfhdh)
                  left join pubygxx on pubygxx.ygdm=xsfhdml.jsrdm)
                  left join pubclxx on pubclxx.cldm=xsfhdnr.wldm)
     where xsfhdml.thbs='1' and (ltrim(xsfhdml.bmdm)=ltrim(@ckdm) or @ckdm='')
     and xsfhdml.fhrq<@startDate
     and( xsfhdnr.wldm=@cldm or ( @mhyes<>'0' 
     and xsfhdnr.wldm like '%'+ltrim(rtrim(@cldm))+'%'))
     and  xsfhdml.bmdm in ('020502','020503','020506')
  --外协发出
  union all
  select outDoCkdCata.fsrq as fssj,'发:'+pubkhxx.khjc+'，单据号:'+rtrim(outDoCkdCata.djbh)+'经手人:'+rtrim(pubygxx.ygxm) as bz,pubclxx.cldm,pubclxx.clmc,
     null as qcsl, null as qchssl,null as qcje,
     case when ISNULL(pubclxx.dfms,0)=0 then outDoCkDetails.iQuantity else  outDoCkDetails.iWeight end  as fcsl,
     case when ISNULL(pubclxx.dfms,0)=0 then outDoCkDetails.iWeight else outDoCkDetails.iQuantity end  as fchssl,null as fcje,
     null  as rksl, null as rkhssl,null as rkje
     from outDoCkdCata left join outDoCkDetails on outdockdcata.djbh=outDoCkDetails.djbh
                  left join pubygxx on pubygxx.ygdm=outDoCkdCata.zdrdm
                  left join pubclxx on pubclxx.cldm=outDoCkDetails.cldm
                  left join pubkhxx on outDoCkdCata.gysdm = pubkhxx.khdm
     where outDoCkDetails.isMaterialFlag=1
           and (ltrim(outDoCkdCata.bmdm)=ltrim(@ckdm) or @ckdm='')
           and outDoCkdCata.fsrq<@startDate 
           and( outDoCkDetails.cldm=@cldm or ( @mhyes<>'0'
           and outDoCkDetails.cldm like '%'+ltrim(rtrim(@cldm))+'%'))
           and  outDoCkdCata.bmdm in ('020502','020503','020506')
  --外协入库
  union all
  select outDoRkdCata.fsrq as fssj,'发:'+pubkhxx.khjc+'，单据号:'+rtrim(outDoRkdCata.djbh)+'经手人:'+rtrim(pubygxx.ygxm) as bz,pubclxx.cldm,pubclxx.clmc,
     null as qcsl, null as qchssl,null as qcje,
     null as fcsl,null as fchssl,null as fcje,
     case when ISNULL(pubclxx.dfms,0)=0 then outDoRkDetails.iQuantity else outDoRkDetails.iWeight end  as rksl,
     case when ISNULL(pubclxx.dfms,0)=0 then outDoRkDetails.iWeight else outDoRkDetails.iQuantity end as rkhssl,
     case when isnull(outDoRkDetails.jsjl,0)=1 
          then outDoRkDetails.iQuantity 
          else outDoRkDetails.iWeight 
     end*ISNULL(outDoRkDetails.jsdj,0)  rkje
     from outDoRkdCata  left join outDoRkDetails on outDoRkdCata.djbh=outDoRkDetails.djbh
                  left join pubygxx on pubygxx.ygdm=outDoRkdCata.zdrdm
                  left join pubclxx on pubclxx.cldm=outDoRkDetails.cldm
                  left join pubkhxx on outDoRkdCata.gysdm = pubkhxx.khdm
     where outDoRkDetails.isMaterialFlag=1
           and (ltrim(outDoRkdCata.bmdm)=ltrim(@ckdm) or @ckdm='')
           and outDoRkdCata.fsrq<@startDate
           and( outDoRkDetails.cldm=@cldm or ( @mhyes<>'0' and outDoRkDetails.cldm like '%'+ltrim(rtrim(@cldm))+'%'))
           and  outDoRkdCata.bmdm in ('020502','020503','020506')
  ) as cc
----
union all
--出库数据
select clckdnr.lysj as fssj,'出库单据号:'+rtrim(clckdnr.ckdh)+'经手人:'+rtrim(pubygxx1.ygxm) as bz,pubclxx.cldm,pubclxx.clmc,
    0 as qcsl,0 as qchssl,0 as qcje,
    case when isnull(clckdml.returnFlag,0)=0 then 1 else -1 end * clckdnr.sl as fcsl,
    case when isnull(clckdml.returnFlag,0)=0 then 1 else -1 end * clckdnr.hssl as fchssl,
    case when isnull(clckdml.returnFlag,0)=0 then 1 else -1 end * clckdnr.csj as fcje,
    0 as rksl,0 as rkhssl,0 as rkje
    from ((( pubclxx left join  clckdnr on pubclxx.cldm=clckdnr.cldm and (clckdnr.ckbmdm=@ckdm or @ckdm=''))
          left join clckdml on clckdml.ckdh=clckdnr.ckdh and clckdnr.ckbmdm=clckdml.ckbmdm)  
          left join pubygxx as pubygxx1 on pubygxx1.ygdm=clckdml.lxrdm)
      where ( pubclxx.cldm=@cldm or ( @mhyes<>'0' and pubclxx.cldm like '%'+ltrim(rtrim(@cldm))+'%')) and clckdnr.lysj is not null 
      and clckdnr.lysj<=@endDate and clckdnr.lysj>=@startDate
      and  clckdnr.ckbmdm in ('020502','020503','020506')
union all
--入库数据
select clrkdml.rksj as fssj,'入库单号：'+rtrim(clrkdnr.rkdh)+'经手人:'+rtrim(pubygxx2.ygxm) as bz,pubclxx2.cldm ,pubclxx2.clmc, 
    0 as qcsl,0 as qchssl,0 as qcje,
    0 as fcsl,0 as fchssl,0 as fcje,
    case when ISNULL(clrkdml.returnFlag,0) =0 then 1 else -1 end * clrkdnr.sl as rksl,
    case when ISNULL(clrkdml.returnFlag,0) =0 then 1 else -1 end * clrkdnr.hssl as rkhssl,
    case when ISNULL(clrkdml.returnFlag,0) =0 then 1 else -1 end * clrkdnr.csj as rkje
              from  pubclxx as pubclxx2 left join  clrkdnr on pubclxx2.cldm=clrkdnr.cldm 
                      left join clrkdml on clrkdml.rkdh=clrkdnr.rkdh and ( clrkdnr.dfck=@ckdm or @ckdm='') and clrkdnr.rkly=clrkdml.rkly
                      left join pubygxx as pubygxx2 on pubygxx2.ygdm=clrkdml.jsr
      where (pubclxx2.cldm=@cldm or ( @mhyes<>'0' and pubclxx2.cldm like '%'+ltrim(rtrim(@cldm))+'%') )
        and clrkdml.rksj is not null 
        and clrkdml.rksj<=@endDate and clrkdml.rksj>=@startDate
        and  clrkdnr.dfck in ('020502','020503','020506')
union all
--入库数据（调进）
select clckdnr.lysj as fssj,'出库(调拨)单据号:'+rtrim(clckdnr.ckdh)+'经手人:'+rtrim(pubygxx1.ygxm) as bz,pubclxx.cldm,pubclxx.clmc,
    0 as qcsl,0 as qchssl,0 as qcje,
    0 as fcsl,0 as fchssl,0 as fcje,
    case when isnull(clckdml.returnFlag,0)=0 then 1 else -1 end *clckdnr.sl  rksl,
     case when isnull(clckdml.returnFlag,0)=0 then 1 else -1 end *clckdnr.hssl rkhssl, 
     case when isnull(clckdml.returnFlag,0)=0 then 1 else -1 end *clckdnr.csj as rkje
    from ((( pubclxx left join  clckdnr on pubclxx.cldm=clckdnr.cldm)
            left join clckdml on clckdml.ckdh=clckdnr.ckdh and clckdnr.ckbmdm=clckdml.ckbmdm )
            left join pubygxx as pubygxx1 on pubygxx1.ygdm=clckdml.lxrdm)
      where (clckdml.lybmdm=@ckdm or @ckdm='') and ( pubclxx.cldm=@cldm or ( @mhyes<>'0' and pubclxx.cldm like '%'+ltrim(rtrim(@cldm))+'%') )
      and clckdnr.lysj is not null
      and clckdnr.lysj<=@endDate and clckdnr.lysj>=@startDate
      and  clckdml.lybmdm in ('020502','020503','020506')
union all
--销售数据
select xsfhdml.fhrq as fssj,'发货(发出)单据号:'+rtrim(xsfhdml.xsfhdh)+'经手人:'+rtrim(pubygxx.ygxm) as bz,pubclxx.cldm,pubclxx.clmc,
     0 as qcsl, 0 as qchssl,0 as qcje,
     case when isnull(pubclxx.dfms,0)=0 then  xsfhdnr.fhsl else xsfhdnr.hssl end  as fcsl,
     case when isnull(pubclxx.dfms,0)=0 then xsfhdnr.hssl else xsfhdnr.fhsl end as fchssl,0 as fcje,
     0 as rksl,0 as rkhssl,0 as rkje
     from (((xsfhdnr left join xsfhdml on xsfhdnr.xsfhdh=xsfhdml.xsfhdh)
                  left join pubygxx on pubygxx.ygdm=xsfhdml.jsrdm)
                  left join pubclxx on pubclxx.cldm=xsfhdnr.wldm)
     where xsfhdml.thbs='0' and (ltrim(xsfhdml.bmdm)=ltrim(@ckdm)or @ckdm='') 
           and xsfhdml.fhrq<=@endDate and( xsfhdnr.wldm=@cldm or ( @mhyes<>'0' 
           and xsfhdnr.wldm like '%'+ltrim(rtrim(@cldm))+'%'))
           and xsfhdml.fhrq>=@startDate
           and  xsfhdml.bmdm in ('020502','020503','020506')
union all
--销售退货入库数据
select xsfhdml.fhrq as fssj,'发货(退回)单据号:'+rtrim(xsfhdml.xsfhdh)+'经手人:'+rtrim(pubygxx.ygxm) as bz,pubclxx.cldm,pubclxx.clmc,
     null as qcsl, null as qchssl,null as qcje,
     null as fcsl,null as fchssl,null as fcje,
     xsfhdnr.fhsl  as rksl,xsfhdnr.hssl as rkhssl,null as rkje
     from (((xsfhdnr left join xsfhdml on xsfhdnr.xsfhdh=xsfhdml.xsfhdh)
                  left join pubygxx on pubygxx.ygdm=xsfhdml.jsrdm)
                  left join pubclxx on pubclxx.cldm=xsfhdnr.wldm)
     where xsfhdml.thbs='1' and ( ltrim(xsfhdml.bmdm)=ltrim(@ckdm) or @ckdm='') 
           and xsfhdml.fhrq<=@endDate and( xsfhdnr.wldm=@cldm or ( @mhyes<>'0' 
           and xsfhdnr.wldm like '%'+ltrim(rtrim(@cldm))+'%'))
           and xsfhdml.fhrq>=@startDate
           and  xsfhdml.bmdm in ('020502','020503','020506')
--外协发出
union all
select outDoCkdCata.fsrq as fssj,'发:'+pubkhxx.khjc+'，单据号:'+rtrim(outDoCkdCata.djbh)+'经手人:'+rtrim(pubygxx.ygxm) as bz,pubclxx.cldm,pubclxx.clmc,
     null as qcsl, null as qchssl,null as qcje,
     case when ISNULL(pubclxx.dfms,0)=0 then outDoCkDetails.iQuantity else  outDoCkDetails.iWeight end  as fcsl,
     case when ISNULL(pubclxx.dfms,0)=0 then outDoCkDetails.iWeight else outDoCkDetails.iQuantity end  as fchssl,null as fcje,
     null  as rksl, null as rkhssl,null as rkje
     from outDoCkdCata left join outDoCkDetails on outdockdcata.djbh=outDoCkDetails.djbh
                  left join pubygxx on pubygxx.ygdm=outDoCkdCata.zdrdm
                  left join pubclxx on pubclxx.cldm=outDoCkDetails.cldm
                  left join pubkhxx on outDoCkdCata.gysdm = pubkhxx.khdm
     where outDoCkDetails.isMaterialFlag=1
           and (ltrim(outDoCkdCata.bmdm)=ltrim(@ckdm) or @ckdm='')
           and outDoCkdCata.fsrq<=@endDate 
           and( outDoCkDetails.cldm=@cldm or ( @mhyes<>'0' 
           and outDoCkDetails.cldm like '%'+ltrim(rtrim(@cldm))+'%'))
           and outDoCkdCata.fsrq>=@startDate
           and  outDoCkdCata.bmdm in ('020502','020503','020506')
--外协入库
union all
select outDoRkdCata.fsrq as fssj,'发:'+pubkhxx.khjc+'，单据号:'+rtrim(outDoRkdCata.djbh)+'经手人:'+rtrim(pubygxx.ygxm) as bz,pubclxx.cldm,pubclxx.clmc,
     null as qcsl, null as qchssl,null as qcje,
     null as fcsl,null as fchssl,null as fcje,
     case when ISNULL(pubclxx.dfms,0)=0 then outDoRkDetails.iQuantity else outDoRkDetails.iWeight end  as rksl,
     case when ISNULL(pubclxx.dfms,0)=0 then outDoRkDetails.iWeight else outDoRkDetails.iQuantity end as rkhssl,
     case when isnull(outDoRkDetails.jsjl,0)=1 
          then outDoRkDetails.iQuantity 
          else outDoRkDetails.iWeight 
     end*ISNULL(outDoRkDetails.jsdj,0)  rkje 
     from outDoRkdCata  left join outDoRkDetails on outDoRkdCata.djbh=outDoRkDetails.djbh
                  left join pubygxx on pubygxx.ygdm=outDoRkdCata.zdrdm
                  left join pubclxx on pubclxx.cldm=outDoRkDetails.cldm
                  left join pubkhxx on outDoRkdCata.gysdm = pubkhxx.khdm
     where outDoRkDetails.isMaterialFlag=1
           and (ltrim(outDoRkdCata.bmdm)=ltrim(@ckdm) or @ckdm='')
           and outDoRkdCata.fsrq<=@endDate 
           and outDoRkdCata.fsrq>=@startDate
           and( outDoRkDetails.cldm=@cldm or ( @mhyes<>'0' and outDoRkDetails.cldm like '%'+ltrim(rtrim(@cldm))+'%'))
           and  outDoRkdCata.bmdm in ('020502','020503','020506')
) as b

) as c
order by fssj

if @@error<>0  set @result='00' else set @result='01'
return

