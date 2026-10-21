-- dbo.now_clkc  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:47:59  modified=2016-04-06 10:58:22  params=2  encrypted=0


CREATE PROCEDURE [dbo].[now_clkc]
@cldm char(30),
@result char(2) output
AS
declare @ckdm char(16)
select @ckdm=cfck from pubclxx where cldm=@cldm
SELECT  sum(b.qcsl)+sum(b.rksl)-sum(b.fcsl) as kcsl,sum(b.qchssl)+sum(b.rkhssl)-sum(b.fchssl) as kchssl
 FROM 
(
--期初数据
select null as fssj,'期初库存' as bz ,pubclxx1.cldm,pubclxx1.clmc,
    isnull(clpdbml.bykcgrsl,0) as qcsl,isnull(clpdbml.hssl,0) as qchssl,isnull(clpdbml.bykcgrje,0) as qcje,
    0 as fcsl,0 as fchssl,0 as fcje,
    0 as rksl,0 as rkhssl,0 as rkje,newid() as cx
    from ( pubclxx as pubclxx1 left join  clpdbml on pubclxx1.cldm=clpdbml.cldm and clpdbml.bmdm=@ckdm)
      where pubclxx1.cldm=@cldm 
union
--出库数据
select clckdnr.lysj as fssj,'出库单据号:'+rtrim(clckdnr.ckdh)+'经手人:'+rtrim(pubygxx1.ygxm) as bz,pubclxx.cldm,pubclxx.clmc,
    0 as qcsl,0 as qchssl,0 as qcje,
    clckdnr.sl as fcsl,0 as fchssl,clckdnr.csj as fcje,
    0 as rksl,0 as rkhssl,0 as rkje,newid() as cx
    from ((( pubclxx left join  clckdnr on pubclxx.cldm=clckdnr.cldm and clckdnr.ckbmdm=@ckdm)
          left join clckdml on clckdml.ckdh=clckdnr.ckdh )  
          left join pubygxx as pubygxx1 on pubygxx1.ygdm=clckdml.lxrdm)
      where  pubclxx.cldm=@cldm 
union
--出库数据（调出）
select clrkdml.rksj as fssj,'入库单号：'+rtrim(clrkdnr.rkdh)+'经手人:'+rtrim(pubygxx2.ygxm) as bz,pubclxx2.cldm ,pubclxx2.clmc, 
    0 as qcsl,0 as qchssl,0 as qcje,
    clrkdnr.sl as fcsl,clrkdnr.hssl as fchssl,clrkdnr.csj as fcje,
    0 as rksl,0 as rkhssl,0 as rkje,newid() as cx
              from ((( pubclxx as pubclxx2 left join  clrkdnr on pubclxx2.cldm=clrkdnr.cldm )
                      left join clrkdml on clrkdml.rkdh=clrkdnr.rkdh )
                      left join pubygxx as pubygxx2 on pubygxx2.ygdm=clrkdml.jsr)
      where  clrkdml.gysdm=@ckdm and clrkdml.rkly='02' and pubclxx2.cldm=@cldm
union
--入库数据
select clrkdml.rksj as fssj,'入库单号：'+rtrim(clrkdnr.rkdh)+'经手人:'+rtrim(pubygxx2.ygxm) as bz,pubclxx2.cldm ,pubclxx2.clmc, 
    0 as qcsl,0 as qchssl,0 as qcje,
    0 as fcsl,0 as fchssl,0 as fcje,
    clrkdnr.sl as rksl,clrkdnr.hssl as rkhssl,clrkdnr.csj as rkje,newid() as cx
              from ((( pubclxx as pubclxx2 left join  clrkdnr on pubclxx2.cldm=clrkdnr.cldm )
                      left join clrkdml on clrkdml.rkdh=clrkdnr.rkdh and clrkdnr.dfck=@ckdm and clrkdnr.rkly=clrkdml.rkly)
                      left join pubygxx as pubygxx2 on pubygxx2.ygdm=clrkdml.jsr)
      where pubclxx2.cldm=@cldm 
--暂收数据
   union
   select clshdml.rksj as fssj,'暂收单号：'+rtrim(clshdml.shdh)+'经手人:'+rtrim(pubygxx2.ygxm) as bz,pubclxx2.cldm ,pubclxx2.clmc, 
     null as qcsl,null as qchssl, null as qcje,
     null as fcsl, null as fchssl,null as fcje,
     clshdnr.sl-clshdnr.ykpsl as rksl,0 as rkhssl,round(clshdnr.csj,2) as rkje,newid() as cx
              from ((( pubclxx as pubclxx2 left join  clshdnr on pubclxx2.cldm=clshdnr.cldm )
                      left join clshdml on clshdnr.shdh=clshdml.shdh and clshdnr.dfck=@ckdm )
                      left join pubygxx as pubygxx2 on pubygxx2.ygdm=clshdml.jsr)
      where pubclxx2.cldm=@cldm 
union
--入库数据（调进）
select clckdnr.lysj as fssj,'出库(调拨)单据号:'+rtrim(clckdnr.ckdh)+'经手人:'+rtrim(pubygxx1.ygxm) as bz,pubclxx.cldm,pubclxx.clmc,
    0 as qcsl,0 as qchssl,0 as qcje,
    0 as fcsl,0 as fchssl,0 as fcje,
    clckdnr.sl as rksl,0 as rkhssl,clckdnr.csj as rkje,newid() as cx
    from ((( pubclxx left join  clckdnr on pubclxx.cldm=clckdnr.cldm )
            left join clckdml on clckdml.ckdh=clckdnr.ckdh )
            left join pubygxx as pubygxx1 on pubygxx1.ygdm=clckdml.lxrdm)
      where pubygxx1.bmdm=@ckdm and  pubclxx.cldm=@cldm
union
--销售数据
select xsfhdml.fhrq as fssj,'发货(发出)单据号:'+rtrim(xsfhdml.xsfhdh)+'经手人:'+rtrim(pubygxx.ygxm) as bz,pubclxx.cldm,pubclxx.clmc,
     0 as qcsl,0 as qchssl, 0 as qcje,
     xsfhdnr.fhsl as fcsl,xsfhdnr.hssl as fchssl,  0 as fcje,
     0  as rksl, 0 as rkhssl,0 as rkje, newid() as cx
     from (((xsfhdnr left join xsfhdml on xsfhdnr.xsfhdh=xsfhdml.xsfhdh)
                  left join pubygxx on pubygxx.ygdm=xsfhdml.jsrdm)
                  left join pubclxx on pubclxx.cldm=xsfhdnr.wldm)
     where ltrim(xsfhdml.bmdm)=ltrim(@ckdm) and xsfhdnr.wldm=@cldm 
) as b
if @@error<>0  set @result='00' else set @result='01'
return

