-- dbo.DB_cljz  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:47:58  modified=2016-05-05 12:42:10  params=3  encrypted=0

CREATE PROCEDURE [dbo].[DB_cljz]
@sykjqj varchar(6),
@kjqj varchar(6),
@exists integer output
--@acc integer output
AS
declare @sfcytz char(2)
declare @existskjqj integer
declare @ksrq datetime
declare @jsrq datetime
select @sfcytz=id from pubdmxx where lb='SFCYTZ' --是否进行差异调整
--在每月材料盘点表中是否存在上月的记录
if exists(select * from myclkcpdbml where kjqj=@sykjqj)
  begin
    set @exists=0 
    set @existskjqj=1
  end
else 
  set @existskjqj=0
--在期初材料盘点表中是否存在上月的记录
if(@existskjqj=0)
begin
  if exists(select cldm from clpdbml where kjqj=@sykjqj)
    set @exists=0
  else
    set @exists=1
end    
--取得会计期间中的开始和结束日期
select @ksrq=ksrq,@jsrq=jsrq from kjqj where qj=@kjqj

if(@existskjqj=1)
begin
  --上期库存
  select * into #tmp1
  from
     (
        select rtrim(cldm) as cldm,rtrim(bmdm) as bmdm,
        sum(bykcsl) as sykcsl,sum(bykcje) as sykcje,sum(bykchssl) as sykchssl,
        0 as bygrsl,0 as bygrje,0  as bygrhssl,
        0 as dbsl,0 as dbje,0.00 as dbhssl,
        0 as cksl,0 as ckje,0 as ckhssl, 
        0 as bysclysl,0 as bysclyje,
        0 as byqtlysl,0 as byqtlyje,0 as byqtlyhssl,
        0 as bycssl,0 as bycsje,0 as bycshssl,
        0 as bypdhssl,
        0 as bypdsl,0 as bypdje,
        0 as wkpsl,
        newid() as cx 
         from myclkcpdbml where kjqj=@sykjqj 
         group by cldm,bmdm
         --入库数量
        union
         select  rtrim(clrkdnr.cldm) as cldm ,rtrim(clrkdnr.dfck) as bmdm,
         0 as sykcsl,0 as sykcje ,0 as sykchssl,
         sum(clrkdnr.sl) as bygrsl,sum(clrkdnr.csj) as bygrje,sum(hssl) as bygrhssl,
         0 as dbsl, 0 as dbje,0.00 as dbhssl,
         0 as cksl,0 as ckje,0 as ckhssl,
         0 as bysclysl,0 as bysclyje,
         0 as byqtlysl,0 as byqtlyje,0 as byqtlyhssl,
         0 as bycssl,0 as bycsje,0 as bycshssl,
         0 as bypdhssl,
         0 as bypdsl,0 as bypdje,
         0 as wkpsl,
         newid() as cx 
         from ( clrkdnr left join clrkdml on clrkdnr.rkdh=clrkdml.rkdh and clrkdnr.rkly=clrkdml.rkly)
                  where clrkdml.rksj>=@ksrq and clrkdml.rksj<=@jsrq and isnull(clrkdnr.rkdzt,'')<>'02' and clrkdnr.jzzt='01' 
                  group by clrkdnr.cldm,clrkdnr.dfck
      --出库数量(自制产品入库单，仓库之间的调拨)
      union
      select  rtrim(clrkdnr.cldm) as cldm ,rtrim(clrkdml.gysdm) as bmdm,
      0 as sykcsl,0 as sykcje ,0 as sykchssl,
      0 as bygrsl,0 as bygrje,0  as bygrhssl,
      0 as dbsl, 0 as dbje,0.00 as dbhssl,
      0 as cksl,sum(clrkdnr.csj) as ckje,0 as ckhssl,
      0 as bysclysl,sum(clrkdnr.csj) as bysclyje,
      sum(clrkdnr.sl) as byqtlysl,0 as byqtlyje,sum(clrkdnr.hssl) as byqtlyhssl,
      0 as bycssl,0 as bycsje,0 as bycshssl,
      0 as bypdhssl,    
      0 as bypdsl,0 as bypdje,
      0 as wkpsl,
      newid() as cx 
      from (((clrkdnr left join clrkdml on clrkdnr.rkdh=clrkdml.rkdh and clrkdnr.rkly=clrkdml.rkly)
      left join pubclxx on rtrim(clrkdnr.cldm)=rtrim(pubclxx.cldm))
      left join pubbmxx on rtrim(clrkdml.gysdm)=rtrim(pubbmxx.bmdm))       
      where clrkdml.rksj>=@ksrq and clrkdml.rksj<=@jsrq and clrkdnr.rkdzt<>'02' and clrkdnr.jzzt='01' 
      and pubclxx.wlsx<>'01'-- and pubbmxx.bmxz='03'
      group by clrkdnr.cldm,clrkdml.gysdm
      --出库总数量
      union
      select  rtrim(cldm) as cldm ,rtrim(ckbmdm) as bmdm,
      0 as sykcsl,0 as sykcje ,0 as sykchssl,
      0 as bygrsl,0 as bygrje,0  as bygrhssl,
      0 as dbsl,0 as dbje,0.00 as dbhssl,
      sum(sl) as cksl, sum(csj) as ckje,sum(hssl) as ckhssl,
      0 as bysclysl ,0 as bysclyje,
      0 as byqtlysl,0 as byqtlyje,0 as byqtlyhssl,
      0 as bycssl,0 as bycsje,0 as bycshssl,
      0 as bypdhssl,     
      0 as bypdsl,0 as bypdje,
      0 as wkpsl ,
      newid() as cx
      from clckdnr where lysj>=@ksrq and lysj<=@jsrq and jzzt='01' 
      group by cldm,ckbmdm
      --调拔金额
      union
      select  rtrim(cldm) as cldm,rtrim(ckbmdm) as bmdm,
      0 as sykcsl,0 as sykcje ,0 as sykchssl,
      0 as bygrsl,0 as bygrje,0  as bygrhssl,
      sum(sl)*(-1) as dbsl,sum(csj)*(-1) as dbje,sum(hssl)*(-1) dbhssl,
      0 as cksl, 0 as ckje,0 as ckhssl,
      0 as bysclysl ,0 as bysclyje,
      0 as byqtlysl,0 as byqtlyje,0 as byqtlyhssl,
      0 as bycssl,0 as bycsje,0 as bycshssl,
      0 as bypdhssl,      
      0 as bypdsl,0 as bypdje,
      0 as wkpsl ,
      newid() as cx
      from clckdnr where lysj>=@ksrq and lysj<=@jsrq and jzzt='01' and cklx='06'
      group by cldm,ckbmdm
      ----调拔入库
      union
      select  rtrim(clckdnr.cldm) as cldm,rtrim(clckdml.lybmdm) as bmdm,
      0 as sykcsl,0 as sykcje ,0 as sykchssl,
      0 as bygrsl,0 as bygrje,0  as bygrhssl,
      sum(clckdnr.sl) as dbsl,sum(clckdnr.csj) as dbje,sum(hssl) dbhssl,
      0 as cksl, 0 as ckje,0 as ckhssl,
      0 as bysclysl ,0 as bysclyje,
      0 as byqtlysl,0 as byqtlyje,0 as byqtlyhssl,
      0 as bycssl,0 as bycsje,0 as bycshssl,
      0 as bypdhssl,      
      0 as bypdsl,0 as bypdje,
      0 as wkpsl ,
      newid() as cx
      from clckdnr left join clckdml on clckdnr.ckdh=clckdml.ckdh
      where clckdnr.lysj>=@ksrq and clckdnr.lysj<=@jsrq and clckdnr.jzzt='01' and clckdnr.cklx='06'
      group by clckdnr.cldm,clckdml.lybmdm



      --出库生产领用数量
      union
      select  rtrim(cldm) as cldm ,rtrim(ckbmdm) as bmdm,
      0 as sykcsl,0 as sykcje ,0 as sykchssl,
      0 as bygrsl,0 as bygrje,0  as bygrhssl,
      0 as dbsl,0 as dbje,0.00 dbhssl,
      0 as cksl,0 as ckje,0 as ckhssl,
      sum(sl) as bysclysl ,sum(csj) as bysclyje,
      0 as byqtlysl,0 as byqtlyje,0 as byqtlyhssl,
      0 as bycssl,0 as bycsje,0 as bycshssl,
      0 as bypdhssl,       
      0 as bypdsl,0 as bypdje,
      0 as wkpsl ,
      newid() as cx
      from clckdnr where lysj>=@ksrq and lysj<=@jsrq and 
      case when len(rtrim(ltrim(clckdnr.pldh)))=0  and rtrim(clckdnr.cklx)='01' then '05'
        else clckdnr.cklx
     end 
     ='01' and jzzt='01'
     group by cldm,ckbmdm
      --出库部门领用数量
     union
     select  rtrim(cldm) as cldm ,rtrim(ckbmdm) as bmdm,
      0 as sykcsl,0 as sykcje ,0 as sykchssl,
      0 as bygrsl,0 as bygrje,0  as bygrhssl,
      0 as dbsl,0 as dbje,0.00 dbhssl,
      0 as cksl,0 as ckje,0 as ckhssl,
      0 as bysclysl ,0 as bysclyje,
      sum(sl) as byqtlysl,sum(csj) as byqtlyje,0 as byqtlyhssl,
      0 as bycssl,0 as bycsje,0 as bycshssl,
      0 as bypdhssl,
      0 as bypdsl,0 as bypdje,
      0 as wkpsl ,
      newid() as cx
      from clckdnr where lysj>=@ksrq and lysj<=@jsrq and
      case when len(rtrim(ltrim(clckdnr.pldh)))=0  and rtrim(clckdnr.cklx)='01' then '05'
        else clckdnr.cklx
      end 
     ='05' and jzzt='01'
    group by cldm,ckbmdm
    --出库销售数量
    union 
    select  rtrim(cldm) as cldm ,rtrim(ckbmdm) as bmdm,
     0 as sykcsl,0 as sykcje ,0 as sykchssl,        
     0 as bygrsl,0 as bygrje,0  as bygrhssl,
     0 as dbsl,0 as dbje,0.00 dbhssl,
     0 as cksl,0 as ckje,0 as ckhssl,
     0 as bysclysl ,0 as bysclyje,
     0 as byqtlysl,0 as byqtlyje,0 as byqtlyhssl,
     sum(sl) as bycssl,suM(csj) as bycsje,0 as bycshssl,
     0 as bypdhssl,
     0 as bypdsl,0 as bypdje,
     0 as wkpsl ,
     newid() as cx
     from clckdnr where lysj>=@ksrq and lysj<=@jsrq and cklx='04' and jzzt='01'
     group by cldm,ckbmdm
     --出库盘亏数量
     union
     select  rtrim(cldm) as cldm ,rtrim(cfck) as bmdm,
     0  as sykcsl,0 as sykcje ,0 as sykchssl,
     0  as bygrsl,0 as bygrje,0  as bygrhssl,
     0 as dbsl, 0 as dbje,0.00 dbhssl,
     0 as cksl,0 as ckje,0 as ckhssl,
     0 as bysclysl ,0 as bysclyje,
     0 as byqtlysl,0 as byqtlyje,
     0 as byqtlyhssl,
     0 as bycssl,0 as bycsje,0 as bycshssl,
     case when pkpylb='1' then sum(hssl)*(-1) else sum(hssl) end as bypdhssl,
     case when pkpylb='1' then sum(sl)*(-1) else sum(sl) end as bypdsl,
     case when pkpylb='1' then sum(dj*sl)*(-1) else sum(dj*sl) end as bypdje,
     0 as wkpsl ,
     newid() as cx
     from wlpdjl where @kjqj=tzkjqj 
     group by cldm,cfck,pkpylb
    --产品销售数据
    union
    select  rtrim(xsfhdnr.wldm) as cldm ,rtrim(xsfhdml.bmdm) as bmdm,
    0 as sykcsl,0 as sykcje ,0 as sykchssl,
    0 as bygrsl,0 as bygrje,0  as bygrhssl,
    0 as dbsl,0 as dbje,0.00 dbhssl,
    0 as cksl,0 as ckje,0 as ckhssl,
    0 as bysclysl ,0 as bysclyje,
    0 as byqtlysl,0 as byqtlyje,0 as byqtlyhssl,
    sum( case when xsfhdml.thbs=0 then xsfhdnr.fhsl else (-1)*xsfhdnr.fhsl end) as bycssl,0 as bycsje,
    sum(case when xsfhdml.thbs=0 then xsfhdnr.hssl else (-1)*xsfhdnr.hssl end) as bycshssl,
    0 as bypdhssl,
    0 as bypdsl,0 as bypdje,
    0 as wkpsl ,
    newid() as cx
    from ( xsfhdnr left join xsfhdml on xsfhdnr.xsfhdh=xsfhdml.xsfhdh)
      where xsfhdml.fhrq>=@ksrq and xsfhdml.fhrq<=@jsrq and xsfhdnr.jzzt='01' 
      group by xsfhdnr.wldm,xsfhdml.bmdm
     ) as c
     --调整数据
     select cldm,bmdm,round(sum(byqtlyhssl),2) as byqtlyhssl,round(sum(bycshssl),2) as bycshssl,
      round(sum(sykcsl),2) as sykcsl,round(sum(sykcje),2) as sykcje,round(sum(sykchssl),2) as sykchssl, 
      round(sum(bygrsl),2) as bygrsl,round(sum(bygrje),2) as bygrje,round(sum(bygrhssl),2) as bygrhssl,
      round(sum(dbsl),2) as dbsl ,round(sum(dbje),2) as dbje, round(sum(dbhssl),2) dbhssl,
      round(sum(cksl),2) as cksl, round(sum(ckje),2) as ckje,round(sum(ckhssl),2) as ckhssl, 
      round(sum(bysclysl),2) as bysclysl, round(sum(bysclyje),2) as bysclyje,
      round(sum( byqtlysl),2) as byqtlysl,round(sum( byqtlyje),2) as byqtlyje,
      round(sum(bycssl),2) as bycssl,round(sum( bycsje),2) as bycsje,
      round(sum( bypdhssl),2) as bypdhssl,
      round(sum( bypdsl),2) as bypdsl,round(sum( bypdje),2) as bypdje,round(sum(wkpsl),2) as wkpsl,
      case when sum(dbsl)>=0 then
      round(case when sum(abs(sykcsl))+sum(bygrsl)=0 then 0
      when sum(abs(sykcsl))+sum(bygrsl)<>0 then 
          (sum(abs(sykcje))+sum(bygrje))/( sum(abs(sykcsl))+sum(bygrsl) )*sum(sykcsl+bygrsl-cksl)-sum(sykcje+bygrje-ckje)
          end,2)
      when sum(dbsl)<0 then
          round(case when sum(abs(sykcsl))+sum(bygrsl)+sum(abs(dbsl))=0 then 0
      when sum(abs(sykcsl))+sum(bygrsl)+sum(abs(dbsl))<>0 then 
           (sum(abs(sykcje))+sum(bygrje)+sum(abs(dbje)))/(sum(abs(sykcsl))+sum(bygrsl)+sum(abs(dbsl)))*sum(sykcsl+bygrsl+abs(dbsl)-cksl)-sum(sykcje+bygrje+abs(dbje)-ckje)
           end,2)
     end  
     as clcy
     into #temp1 
     from #tmp1 group by bmdm,cldm 
     insert myclkcpdbml(cldm,bmdm,kjqj,sykcsl,sykcje,bygrsl,bygrje,dbsl,dbje,Bysclysl,bysclyje,byqtlysl,byqtlyje,bycssl,bycsje,bypdhssl,bypdsl,bypdje,clcy,bykcsl,bykchssl,bykcje,wkpsl,sjkcsl)
     select cldm,bmdm,@KJQJ AS kjqj,sykcsl,sykcje,bygrsl,bygrje,dbsl,dbje,Bysclysl,bysclyje,byqtlysl,byqtlyje,bycssl,bycsje,bypdhssl,bypdsl,bypdje,case when @sfcytz<>'NO' then clcy else 0 end,
     case when dbsl>=0 then round(sykcsl+dbsl+bygrsl-bysclysl-byqtlysl-bycssl-bypdsl,2)
               else round(sykcsl+bygrsl-abs(dbsl)-bysclysl-byqtlysl-bycssl-bypdsl,2) end
               AS bykcsl,
          round(sykchssl+bygrhssl-byqtlyhssl-bycshssl-bypdhssl-dbhssl,2) as bykchssl, 
     case when dbsl>=0 then round(sykcje+dbje+bygrje-bysclyje-byqtlyje-bycsje-bypdje+case when @sfcytz<>'NO' then clcy else 0 end,2)
              else round(sykcje+bygrje-abs(dbje)-bysclyje-byqtlyje-bycsje-bypdje+case when @sfcytz<>'NO' then clcy else 0 end,2) end
              as bykcje,
     wkpsl,round(sykcsl+bygrsl-bysclysl-byqtlysl-bycssl-bypdsl+wkpsl+dbsl,2) as sjkcsl from #temp1
end      
else
begin                      
    --从期初材料盘点表中取数
    --上期库存
    select *  into #tmp2
    from
      (
          select cldm as cldm,bmdm as bmdm,
          sum(bykcgrsl) as sykcsl,sum(bykcgrje) as sykcje,sum(hssl) as sykchssl,
          0 as bygrsl,0 as bygrje,0  as bygrhssl,
          0 as dbsl,0 as dbje,0.00 dbhssl,
          0 as cksl,0 as ckje,0 as ckhssl, 
          0 as bysclysl,0 as bysclyje,
          0 as byqtlysl,0 as byqtlyje,0 as byqtlyhssl,
          0 as bycssl,0 as bycsje,0 as bycshssl,0 AS bypdhssl,
          0 as bypdsl,0 as bypdje,
          0 as wkpsl,
          newid() as cx 
          from clpdbml 
          group by cldm,bmdm
         --入库数量
        union
         select  clrkdnr.cldm as cldm ,clrkdnr.dfck as bmdm,
         0 as sykcsl,0 as sykcje ,0 as sykchssl,
         sum(clrkdnr.sl) as bygrsl,sum(clrkdnr.csj) as bygrje,sum(hssl) as bygrhssl,
         0 as dbsl, 0 as dbje,0.00 dbhssl,
         0 as cksl,0 as ckje,0 as ckhssl,
         0 as bysclysl,0 as bysclyje,
         0 as byqtlysl,0 as byqtlyje,0 as byqtlyhssl,
         0 as bycssl,0 as bycsje,0 as bycshssl,
         0 as bypdhssl,
         0 as bypdsl,0 as bypdje,
         0 as wkpsl,
         newid() as cx 
         from ( clrkdnr left join clrkdml on clrkdnr.rkdh=clrkdml.rkdh and clrkdnr.rkly=clrkdml.rkly)
                  where clrkdml.rksj>=@ksrq and clrkdml.rksj<=@jsrq and isnull(clrkdnr.rkdzt,'')<>'02' and clrkdnr.jzzt='01' 
                  group by clrkdnr.cldm,clrkdnr.dfck
      --出库数量(自制产品入库单，仓库之间的调拨)
      union
      select  clrkdnr.cldm as cldm ,clrkdml.gysdm as bmdm,
      0 as sykcsl,0 as sykcje ,0 as sykchssl,
      0 as bygrsl,0 as bygrje,0  as bygrhssl,
      0 as dbsl, 0 as dbje,0.00 dbhssl,
      0 as cksl,sum(clrkdnr.csj) as ckje,0 as ckhssl,
      0 as bysclysl,sum(clrkdnr.csj) as bysclyje,
      sum(clrkdnr.sl) as byqtlysl,0 as byqtlyje,sum(clrkdnr.hssl) as byqtlyhssl,
      0 as bycssl,0 as bycsje,0 as bycshssl,
      0 as bypdhssl,    
      0 as bypdsl,0 as bypdje,
      0 as wkpsl,
      newid() as cx 
      from (((clrkdnr left join clrkdml on clrkdnr.rkdh=clrkdml.rkdh and clrkdnr.rkly=clrkdml.rkly)
      left join pubclxx on clrkdnr.cldm=pubclxx.cldm)
      left join pubbmxx on clrkdml.gysdm=pubbmxx.bmdm)       
      where clrkdml.rksj>=@ksrq and clrkdml.rksj<=@jsrq and clrkdnr.rkdzt<>'02' and clrkdnr.jzzt='01' 
      and pubclxx.wlsx<>'01'-- and pubbmxx.bmxz='03'
      group by clrkdnr.cldm,clrkdml.gysdm
      --出库总数量
      union
      select  cldm as cldm ,ckbmdm as bmdm,
      0 as sykcsl,0 as sykcje ,0 as sykchssl,
      0 as bygrsl,0 as bygrje,0  as bygrhssl,
      0 as dbsl,0 as dbje,0.00 dbhssl,
      sum(sl) as cksl, sum(csj) as ckje,0 as ckhssl,
      0 as bysclysl ,0 as bysclyje,
      0 as byqtlysl,0 as byqtlyje,0 as byqtlyhssl,
      0 as bycssl,0 as bycsje,0 as bycshssl,
      0 as bypdhssl,     
      0 as bypdsl,0 as bypdje,
      0 as wkpsl ,
      newid() as cx
      from clckdnr where lysj>=@ksrq and lysj<=@jsrq and jzzt='01' 
      group by cldm,ckbmdm
      --调拔金额
      union
      select  cldm as cldm,ckbmdm as bmdm,
      0 as sykcsl,0 as sykcje ,0 as sykchssl,
      0 as bygrsl,0 as bygrje,0  as bygrhssl,
      sum(sl)*(-1) as dbsl,sum(csj)*(-1) as dbje,0.00 dbhssl,
      0 as cksl, 0 as ckje,0 as ckhssl,
      0 as bysclysl ,0 as bysclyje,
      0 as byqtlysl,0 as byqtlyje,0 as byqtlyhssl,
      0 as bycssl,0 as bycsje,0 as bycshssl,
      0 as bypdhssl,      
      0 as bypdsl,0 as bypdje,
      0 as wkpsl ,
      newid() as cx
      from clckdnr where lysj>=@ksrq and lysj<=@jsrq and jzzt='01' and cklx='06'
      group by cldm,ckbmdm
     --- 
     --调拔入库
      union
      select  clckdnr.cldm as cldm,clckdml.lybmdm as bmdm,
      0 as sykcsl,0 as sykcje ,0 as sykchssl,
      0 as bygrsl,0 as bygrje,0  as bygrhssl,
      sum(clckdnr.sl) as dbsl,sum(clckdnr.csj) as dbje,0.00 dbhssl,
      0 as cksl, 0 as ckje,0 as ckhssl,
      0 as bysclysl ,0 as bysclyje,
      0 as byqtlysl,0 as byqtlyje,0 as byqtlyhssl,
      0 as bycssl,0 as bycsje,0 as bycshssl,
      0 as bypdhssl,      
      0 as bypdsl,0 as bypdje,
      0 as wkpsl ,
      newid() as cx
      from clckdnr left join clckdml on clckdnr.ckdh=clckdml.ckdh
      where clckdnr.lysj>=@ksrq and clckdnr.lysj<=@jsrq and clckdnr.jzzt='01' and clckdnr.cklx='06'
      group by clckdnr.cldm,clckdml.lybmdm
      --出库生产领用数量
      union
      select  cldm as cldm ,ckbmdm as bmdm,
      0 as sykcsl,0 as sykcje ,0 as sykchssl,
      0 as bygrsl,0 as bygrje,0  as bygrhssl,
      0 as dbsl,0 as dbje,0.00 dbhssl,
      0 as cksl,0 as ckje,0 as ckhssl,
      sum(sl) as bysclysl ,sum(csj) as bysclyje,
      0 as byqtlysl,0 as byqtlyje,0 as byqtlyhssl,
      0 as bycssl,0 as bycsje,0 as bycshssl,
      0 as bypdhssl,       
      0 as bypdsl,0 as bypdje,
      0 as wkpsl ,
      newid() as cx
      from clckdnr where lysj>=@ksrq and lysj<=@jsrq and 
      case when len(rtrim(ltrim(clckdnr.pldh)))=0  and rtrim(clckdnr.cklx)='01' then '05'
        else clckdnr.cklx
     end 
     ='01' and jzzt='01'
     group by cldm,ckbmdm
      --出库部门领用数量
     union
     select  cldm as cldm ,ckbmdm as bmdm,
      0 as sykcsl,0 as sykcje ,0 as sykchssl,
      0 as bygrsl,0 as bygrje,0  as bygrhssl,
      0 as dbsl,0 as dbje,0.00 dbhssl,
      0 as cksl,0 as ckje,0 as ckhssl,
      0 as bysclysl ,0 as bysclyje,
      sum(sl) as byqtlysl,sum(csj) as byqtlyje,0 as byqtlyhssl,
      0 as bycssl,0 as bycsje,0 as bycshssl,
      0 as bypdhssl,
      0 as bypdsl,0 as bypdje,
      0 as wkpsl ,
      newid() as cx
      from clckdnr where lysj>=@ksrq and lysj<=@jsrq and
      case when len(rtrim(ltrim(clckdnr.pldh)))=0  and rtrim(clckdnr.cklx)='01' then '05'
        else clckdnr.cklx
      end 
     ='05' and jzzt='01'
    group by cldm,ckbmdm
    --出库销售数量
    union 
    select  cldm as cldm ,ckbmdm as bmdm,
     0 as sykcsl,0 as sykcje ,0 as sykchssl,        
     0 as bygrsl,0 as bygrje,0  as bygrhssl,
     0 as dbsl,0 as dbje,0.00 dbhssl,
     0 as cksl,0 as ckje,0 as ckhssl,
     0 as bysclysl ,0 as bysclyje,
     0 as byqtlysl,0 as byqtlyje,0 as byqtlyhssl,
     sum(sl) as bycssl,suM(csj) as bycsje,0 as bycshssl,
     0 as bypdhssl,
     0 as bypdsl,0 as bypdje,
     0 as wkpsl ,
     newid() as cx
     from clckdnr where lysj>=@ksrq and lysj<=@jsrq and cklx='04' and jzzt='01'
     group by cldm,ckbmdm
     --出库盘亏数量
     union
     select  cldm as cldm ,cfck as bmdm,
     0  as sykcsl,0 as sykcje ,0 as sykchssl,
     0  as bygrsl,0 as bygrje,0  as bygrhssl,
     0 as dbsl, 0 as dbje,0.00 dbhssl,
     0 as cksl,0 as ckje,0 as ckhssl,
     0 as bysclysl ,0 as bysclyje,
     0 as byqtlysl,0 as byqtlyje,
     0 as byqtlyhssl,
     0 as bycssl,0 as bycsje,0 as bycshssl,
     case when pkpylb='1' then sum(hssl)*(-1) else sum(hssl) end as bypdhssl,
     case when pkpylb='1' then sum(sl)*(-1) else sum(sl) end as bypdsl,
     case when pkpylb='1' then sum(dj*sl)*(-1) else sum(dj*sl) end as bypdje,
     0 as wkpsl ,
     newid() as cx
     from wlpdjl where @kjqj=tzkjqj 
     group by cldm,cfck,pkpylb
    --产品销售数据
    union
    select  xsfhdnr.wldm as cldm ,xsfhdml.bmdm as bmdm,
    0 as sykcsl,0 as sykcje ,0 as sykchssl,
    0 as bygrsl,0 as bygrje,0  as bygrhssl,
    0 as dbsl,0 as dbje,0.00 dbhssl,
    0 as cksl,0 as ckje,0 as ckhssl,
    0 as bysclysl ,0 as bysclyje,
    0 as byqtlysl,0 as byqtlyje,0 as byqtlyhssl,
    sum( case when xsfhdml.thbs=0 then xsfhdnr.fhsl else (-1)*xsfhdnr.fhsl end) as bycssl,0 as bycsje,
    sum(case when xsfhdml.thbs=0 then xsfhdnr.hssl else (-1)*xsfhdnr.hssl end) as bycshssl,
    0 as bypdhssl,
    0 as bypdsl,0 as bypdje,
    0 as wkpsl ,
    newid() as cx
    from ( xsfhdnr left join xsfhdml on xsfhdnr.xsfhdh=xsfhdml.xsfhdh)
      where xsfhdml.fhrq>=@ksrq and xsfhdml.fhrq<=@jsrq and xsfhdnr.jzzt='01' 
      group by xsfhdnr.wldm,xsfhdml.bmdm
     ) as c
     --调整数据
     select cldm,bmdm,round(sum(byqtlyhssl),2) as byqtlyhssl,round(sum(bycshssl),2) as bycshssl,
      round(sum(sykcsl),2) as sykcsl,round(sum(sykcje),2) as sykcje,round(sum(sykchssl),2) as sykchssl, 
      round(sum(bygrsl),2) as bygrsl,round(sum(bygrje),2) as bygrje,round(sum(bygrhssl),2) as bygrhssl,
      round(sum(dbsl),2) as dbsl ,round(sum(dbje),2) as dbje,round(sum(dbhssl),2) as dbhssl, 
      round(sum(cksl),2) as cksl, round(sum(ckje),2) as ckje,round(sum(ckhssl),2) as ckhssl, 
      round(sum(bysclysl),2) as bysclysl, round(sum(bysclyje),2) as bysclyje,
      round(sum( byqtlysl),2) as byqtlysl,round(sum( byqtlyje),2) as byqtlyje,
      round(sum(bycssl),2) as bycssl,round(sum( bycsje),2) as bycsje,
      round(sum( bypdhssl),2) as bypdhssl,
      round(sum( bypdsl),2) as bypdsl,round(sum( bypdje),2) as bypdje,round(sum(wkpsl),2) as wkpsl,
      case when sum(dbsl)>=0 then
      round(case when sum(abs(sykcsl))+sum(bygrsl)=0 then 0
      when sum(abs(sykcsl))+sum(bygrsl)<>0 then 
          (sum(abs(sykcje))+sum(bygrje))/( sum(abs(sykcsl))+sum(bygrsl) )*sum(sykcsl+bygrsl-cksl)-sum(sykcje+bygrje-ckje)
          end,2)
      when sum(dbsl)<0 then
          round(case when sum(abs(sykcsl))+sum(bygrsl)+sum(abs(dbsl))=0 then 0
      when sum(abs(sykcsl))+sum(bygrsl)+sum(abs(dbsl))<>0 then 
           (sum(abs(sykcje))+sum(bygrje)+sum(abs(dbje)))/(sum(abs(sykcsl))+sum(bygrsl)+sum(abs(dbsl)))*sum(sykcsl+bygrsl+abs(dbsl)-cksl)-sum(sykcje+bygrje+abs(dbje)-ckje)
           end,2)
     end  
     as clcy
     into #temp2 
     from #tmp2 group by bmdm,cldm 
     insert myclkcpdbml(cldm,bmdm,kjqj,sykcsl,sykcje,bygrsl,bygrje,dbsl,dbje,Bysclysl,bysclyje,byqtlysl,byqtlyje,bycssl,bycsje,bypdhssl,bypdsl,bypdje,clcy,bykcsl,bykchssl,bykcje,wkpsl,sjkcsl)
     select cldm,bmdm,@KJQJ AS kjqj,sykcsl,sykcje,bygrsl,bygrje,dbsl,dbje,Bysclysl,bysclyje,byqtlysl,byqtlyje,bycssl,bycsje,bypdhssl,bypdsl,bypdje,case when @sfcytz<>'NO' then clcy else 0 end,
     case when dbsl>=0 then round(sykcsl+dbsl+bygrsl-bysclysl-byqtlysl-bycssl-bypdsl,2)
               else round(sykcsl+bygrsl-abs(dbsl)-bysclysl-byqtlysl-bycssl-bypdsl,2) end
               AS bykcsl,
          round(sykchssl+bygrhssl-byqtlyhssl-bycshssl-bypdhssl-dbhssl,2) as bykchssl, 
     case when dbsl>=0 then round(sykcje+dbje+bygrje-bysclyje-byqtlyje-bycsje-bypdje+case when @sfcytz<>'NO' then clcy else 0 end,2)
              else round(sykcje+bygrje-abs(dbje)-bysclyje-byqtlyje-bycsje-bypdje+case when @sfcytz<>'NO' then clcy else 0 end,2) end
              as bykcje,
     wkpsl,round(sykcsl+bygrsl-bysclysl-byqtlysl-bycssl-bypdsl+wkpsl+dbsl,2) as sjkcsl from #temp2
   end
   --删除行中全为零的记录
   /**
   delete myclkcpdbml where dbsl=0 and dbje=0 and sykcsl=0 and sykcje=0 and sykchssl=0 and 	bygrsl=0 and
                bygrje=0 and bygrhssl=0 and bysclysl=0 and bysclyje=0 and byjglysl=0 and byjglyje=0 and
                byqtlysl=0 and 	byqtlyje=0 and 	bycssl=0 and bycsje=0 and bypdhssl=0 and bypdsl=0 and
                bypdje=0 and clcy=0 and bykcsl =0 and bykcje=0 and bykchssl=0 and wkpsl=0 and sjkcsl=0 
   */
   update wlpdjl set jzbs='02' where tzkjqj=@kjqj
   update clckdnr set jzzt='02' where lysj>=@ksrq and lysj<=@jsrq   update clckdml set jzzt='02' where lysj>=@ksrq and lysj<=@JSRQ
   update clrkdnr set jzzt='02' from clrkdnr left join clrkdml on clrkdml.rkdh=clrkdnr.rkdh where clrkdml.rksj>=@ksrq and clrkdml.rksj<=@jsrq
   UPDATE CLRKDML SET JZZT='02' WHERE RKSJ>=@KSRQ AND RKSJ<=@JSRQ
   update xsfhdnr set jzzt='02' from xsfhdnr left join xsfhdml on xsfhdnr.xsfhdh=xsfhdml.xsfhdh
       where xsfhdml.fhrq>=@ksrq and xsfhdml.fhrq<=@jsrq   
   update xsfhdml set jzzt='02' where xsfhdml.fhrq>=@ksrq and xsfhdml.fhrq<=@jsrq   
   update kjqj set jz=jz+1 where qj=@kjqj

