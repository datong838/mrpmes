-- dbo.look_cljrkc  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:47:59  modified=2016-04-06 10:58:22  params=3  encrypted=0




CREATE PROCEDURE [dbo].[look_cljrkc] 
@kjqj char(6),
@lb char(2),
@result char(2) output
AS
declare @onlystorekc char(2) --是否仅计算仓库的物料即时库存
select @onlystorekc=ltrim(pubdmxx.id) from pubdmxx where lb='WLTODAYKC'
if @lb='qc'
 begin
      select * into #tmp from (
      select cldm, sum(bykcgrsl) as sl,sum(hssl) as hssl,newid() as cx from clpdbml group by cldm
      union
      select cldm,sum(hgsl-ykpsl),0 as hssl,newid() as cx from clshdnr group by cldm
      union 
      select cldm,sum(sl) as sl,sum(hssl) as hssl,newid() as cx from clrkdnr where rkdzt<>'02' and jzzt='01'group by cldm
      union 
      select cldm,sum(-sl) as sl,0 as hssl,newid() as cx from clckdnr where jzzt='01' and cklx<>'06' group by cldm
      union
      select wldm as cldm,sum( case when xsfhdml.thbs='1' then xsfhdnr.fhsl else (-1)*xsfhdnr.fhsl end) as sl,sum(case when xsfhdml.thbs='1' then xsfhdnr.hssl else (-1)*xsfhdnr.hssl end) as hssl ,newid() as cx from xsfhdnr left join xsfhdml on xsfhdml.xsfhdh=xsfhdnr.xsfhdh where xsfhdnr.jzzt='01' group by xsfhdnr.wldm  
      )as a 
      select #tmp.cldm as cldm,round(sum(#tmp.sl),2) as sl,round(sum(#tmp.hssl),2) as hssl,
             pubclxx.clmc,pubclxx.gg,pubclxx.scdm,pubclxx.jldw
      from ( #tmp left join pubclxx on #tmp.cldm=pubclxx.cldm)
      group by #tmp.cldm,pubclxx.clmc,pubclxx.gg,pubclxx.scdm,pubclxx.jldw 
      order by #tmp.cldm
 end
 else
  begin
      select * into #tmp1 from (
      select cldm as cldm, sum(bykcsl) as sl,sum(bykchssl) as hssl ,newid() as cx from ( myclkcpdbml
            left join pubbmxx on myclkcpdbml.bmdm=pubbmxx.bmdm )
            where kjqj=@kjqj  and ( pubbmxx.bmxz='03'  or @onlystorekc='NO') 
            group by cldm
      union
      select cldm as cldm,sum(hgsl-ykpsl) as sl,0 as hssl,newid() as cx from clshdnr group by cldm
      union 
      select clrkdnr.cldm as cldm,sum(clrkdnr.sl) as sl,sum(clrkdnr.hssl) as hssl,newid() as cx
      from ((( clrkdnr left join clrkdml on clrkdnr.rkdh=clrkdml.rkdh and clrkdnr.rkly=clrkdml.rkly)
                       left join  pubbmxx on clrkdml.dfck=pubbmxx.bmdm )
                       left join  pubbmxx as dcbmxx on clrkdml.gysdm=dcbmxx.bmdm)
                      where clrkdnr.rkdzt<>'02' and clrkdnr.jzzt='01'
                            and ((pubbmxx.bmxz='03' or @onlystorekc='NO') and (pubbmxx.bmxz<>dcbmxx.bmxz))
      group by clrkdnr.cldm
      union      
      select clrkdnr.cldm as cldm,sum(clrkdnr.sl)*(-1) as sl,sum(clrkdnr.hssl)*(-1) as hssl,newid() as cx
      from ((( clrkdnr left join clrkdml on clrkdnr.rkdh=clrkdml.rkdh and clrkdnr.rkly=clrkdml.rkly)
                       left join  pubbmxx on clrkdml.dfck=pubbmxx.bmdm )
                       left join  pubbmxx as dcbmxx on clrkdml.gysdm=dcbmxx.bmdm)
                      where clrkdnr.rkdzt<>'02' and clrkdnr.jzzt='01'
                            and ((dcbmxx.bmxz='03' or @onlystorekc='NO') and (pubbmxx.bmxz<>dcbmxx.bmxz))
      group by clrkdnr.cldm
      union 
      select cldm as cldm,sum(-sl) as sl,0 as hssl,newid() as cx from clckdnr where jzzt='01' and cklx<>'06' group by cldm
      union  
      select wldm as cldm,sum( case when xsfhdml.thbs='1' then xsfhdnr.fhsl else (-1)*xsfhdnr.fhsl end) as sl,sum(case when xsfhdml.thbs='1' then xsfhdnr.hssl else (-1)*xsfhdnr.hssl end) as hssl ,newid() as cx from xsfhdnr left join xsfhdml on xsfhdml.xsfhdh=xsfhdnr.xsfhdh where xsfhdnr.jzzt='01' group by xsfhdnr.wldm   
      union 
      select cldm as cldm,sum(case when pkpylb='0' then sl*(-1) else sl end) as sl,
                          sum(case when pkpylb='0' then hssl*(-1) else hssl end) as hssl,
                          newid() as cx from wlpdjl where tzkjqj>@kjqj group by cldm

  ) as a  --order by a.cldm
      select #tmp1.cldm as cldm,round(sum(#tmp1.sl),2) as sl,round(sum(#tmp1.hssl),2) as hssl,
      pubclxx.clmc,pubclxx.gg,pubclxx.scdm,pubclxx.jldw
      from ( #tmp1 left join pubclxx on #tmp1.cldm=pubclxx.cldm)
      group by #tmp1.cldm,pubclxx.clmc,pubclxx.gg,pubclxx.scdm,pubclxx.jldw 
      order by #tmp1.cldm
 end
  if @@error<>0 
   begin
    set @result='00'
    return
   end
  else
   begin
    set @result='01'
    return
   end

