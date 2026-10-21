-- dbo.look_bmxhtj  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:47:59  modified=2018-09-12 07:24:26  params=5  encrypted=0



CREATE PROCEDURE [dbo].[look_bmxhtj] 
@kjqj char(6),
@lx  char(2), 
@sfcx char(2),
@bj float output,@result char(2) output
AS
declare @ksrq datetime
declare @jsrq datetime
select @ksrq=ksrq,@jsrq=jsrq from kjqj where qj=@kjqj
set @bj=0
if @lx='mx'
 begin
  if(len(rtrim(@kjqj))<>0)
     begin
      if @sfcx='no'  --不修整差异 
        begin
          select distinct clckdnr.ckbmdm,pubbmxx.bmdm,pubbmxx.bmmc,clckdnr.ckdh,clckdnr.cx,clckdnr.sl,clckdnr.csj,pubclxx.cllb,pubcllb.cllbmc
          into #clbmxh 
          from 
         (((( clckdnr left join pubclxx on pubclxx.cldm=clckdnr.cldm)
          left join pubcllb on pubclxx.cllb=pubcllb.cllbdm)
          left join clckdml on clckdnr.ckdh=clckdml.ckdh)
          left join pubbmxx on clckdml.lybmdm=pubbmxx.bmdm)
          where clckdnr.lysj>=@ksrq and clckdnr.lysj<=@jsrq and ( rtrim(clckdnr.cklx)='05'  or rtrim(clckdnr.cklx)='01')
          select bmmc,bmdm,slzj=sum(sl),jezj=sum(csj),cllb,cllbmc
          from #clbmxh group by cllb,bmdm,bmmc,cllbmc order by bmdm
        end
      if @sfcx='ye' --修整差异   
        begin
          select distinct clckdnr.ckbmdm,pubbmxx.bmdm,pubbmxx.bmmc,clckdnr.ckdh,clckdnr.cx,clckdnr.sl,clckdnr.csj,
           myclkcpdbml.clcy*clckdnr.sl/
           case when myclkcpdbml.dbsl>=0 then
                        case when  myclkcpdbml.sykcsl+myclkcpdbml.bygrsl-myclkcpdbml.bykcsl=0  then 1
                             when    myclkcpdbml.sykcsl+myclkcpdbml.bygrsl-myclkcpdbml.bykcsl<>0 then  myclkcpdbml.sykcsl+myclkcpdbml.bygrsl-myclkcpdbml.bykcsl
                         end
                   else
                         case when  myclkcpdbml.sykcsl+myclkcpdbml.bygrsl+abs(myclkcpdbml.dbsl)-myclkcpdbml.bykcsl=0  then 1
                              when    myclkcpdbml.sykcsl+myclkcpdbml.bygrsl+abs(myclkcpdbml.dbsl)-myclkcpdbml.bykcsl<>0 then  myclkcpdbml.sykcsl+myclkcpdbml.bygrsl+abs(myclkcpdbml.dbsl)-myclkcpdbml.bykcsl
                          end  
                   end
          as clcy,
          pubclxx.cllb,pubcllb.cllbmc
          into #clbmxh01 
          from 
         ((((( clckdnr left join pubclxx on pubclxx.cldm=clckdnr.cldm)
          left join pubcllb on pubclxx.cllb=pubcllb.cllbdm)
          left join myclkcpdbml on clckdnr.cldm=myclkcpdbml.cldm and myclkcpdbml.kjqj=@kjqj and clckdnr.ckbmdm=myclkcpdbml.bmdm)
          left join clckdml on clckdnr.ckdh=clckdml.ckdh)
          left join pubbmxx on clckdml.lybmdm=pubbmxx.bmdm)
          where clckdnr.lysj>=@ksrq and clckdnr.lysj<=@jsrq  and ( rtrim(clckdnr.cklx)='05'  or rtrim(clckdnr.cklx)='01')
          select @bj=round(sum(csj-clcy),2) from #clbmxh01
          select bmmc,bmdm,slzj=sum(sl),jezj=round(sum(csj-clcy),2),cllb,cllbmc
          from #clbmxh01 group by cllb,bmdm,bmmc,cllbmc order by bmdm
        end
    end--指定会计期间
   else
    begin
      select distinct clckdnr.ckbmdm,pubbmxx.bmdm,pubbmxx.bmmc,clckdnr.ckdh,clckdnr.cx,clckdnr.sl,clckdnr.csj,pubclxx.cllb,pubcllb.cllbmc
      into #clbmxh1
      from 
      (((( clckdnr left join pubclxx on pubclxx.cldm=clckdnr.cldm)
      left join pubcllb on pubclxx.cllb=pubcllb.cllbdm)
      left join clckdml on clckdnr.ckdh=clckdml.ckdh)
      left join pubbmxx on clckdml.lybmdm=pubbmxx.bmdm) 
      where   len(rtrim(clckdnr.pldh))=0 and ( rtrim(clckdnr.cklx)='05'  or rtrim(clckdnr.cklx)='01')
      select bmmc,bmdm,slzj=sum(sl),jezj=sum(csj),cllb,cllbmc
      from #clbmxh1 group by bmmc,bmdm,cllb,cllbmc order by bmdm
   end
 end
if @lx='dl'
 begin
  if(len(rtrim(@kjqj))<>0)
     begin
       if @sfcx='no'--不修整差异
         begin
           select distinct clckdnr.ckbmdm,pubbmxx.bmdm,pubbmxx.bmmc,clckdnr.ckdh,clckdnr.cx,clckdnr.sl,clckdnr.csj,
           isnull(pubcllb.cllbdm,pubclxx.cllb) as cllb,isnull(pubcllb.cllbmc,h.cllbmc) as cllbmc
           into #clbmxh2
           from 
           ((((( clckdnr left join pubclxx on pubclxx.cldm=clckdnr.cldm)
           left join pubcllb on patindex(rtrim(pubcllb.cllbdm)+'%',pubclxx.cllb)=1 and rtrim(pubclxx.cllb)<>rtrim(pubcllb.cllbdm))
           left join clckdml on clckdnr.ckdh=clckdml.ckdh)
           left join pubbmxx on clckdml.lybmdm=pubbmxx.bmdm)
           left join pubcllb as h on pubclxx.cllb=h.cllbdm)
           where clckdnr.lysj>=@ksrq and clckdnr.lysj<=@jsrq  and ( rtrim(clckdnr.cklx)='05'  or rtrim(clckdnr.cklx)='01')
           select bmmc,bmdm,slzj=sum(sl),jezj=sum(csj),cllb,cllbmc
           from #clbmxh2 group by cllb,bmdm,bmmc,cllbmc order by bmdm
        end
      if @sfcx='ye'--修整差异
         begin

           select distinct clckdnr.ckbmdm,pubbmxx.bmdm,pubbmxx.bmmc,clckdnr.ckdh,clckdnr.cx,clckdnr.sl,clckdnr.csj,
            myclkcpdbml.clcy*clckdnr.sl/
           case when myclkcpdbml.dbsl>=0 then
                        case when  myclkcpdbml.sykcsl+myclkcpdbml.bygrsl-myclkcpdbml.bykcsl=0  then 1
                             when    myclkcpdbml.sykcsl+myclkcpdbml.bygrsl-myclkcpdbml.bykcsl<>0 then  myclkcpdbml.sykcsl+myclkcpdbml.bygrsl-myclkcpdbml.bykcsl
                         end
                   else
                         case when  myclkcpdbml.sykcsl+myclkcpdbml.bygrsl+abs(myclkcpdbml.dbsl)-myclkcpdbml.bykcsl=0  then 1
                              when    myclkcpdbml.sykcsl+myclkcpdbml.bygrsl+abs(myclkcpdbml.dbsl)-myclkcpdbml.bykcsl<>0 then  myclkcpdbml.sykcsl+myclkcpdbml.bygrsl+abs(myclkcpdbml.dbsl)-myclkcpdbml.bykcsl
                          end  
                   end
           as clcy,
           isnull(pubcllb.cllbdm,pubclxx.cllb) as cllb,isnull(pubcllb.cllbmc,h.cllbmc) as cllbmc
           into #clbmxh20
           from 
           (((((( clckdnr left join pubclxx on pubclxx.cldm=clckdnr.cldm)
           left join pubcllb on patindex(rtrim(pubcllb.cllbdm)+'%',pubclxx.cllb)=1 and rtrim(pubclxx.cllb)<>rtrim(pubcllb.cllbdm))
           left join clckdml on clckdnr.ckdh=clckdml.ckdh)
           left join pubbmxx on clckdml.lybmdm=pubbmxx.bmdm)
           left join myclkcpdbml on clckdnr.cldm=myclkcpdbml.cldm and myclkcpdbml.kjqj=@kjqj and clckdnr.ckbmdm=myclkcpdbml.bmdm)
           left join pubcllb as h on pubclxx.cllb=h.cllbdm)
           where clckdnr.lysj>=@ksrq and clckdnr.lysj<=@jsrq  and ( rtrim(clckdnr.cklx)='05'  or rtrim(clckdnr.cklx)='01')
           select @bj=round(sum(csj-clcy),2) from #clbmxh20
           select bmmc,bmdm,slzj=sum(sl),jezj=round(sum(csj-clcy),2),cllb,cllbmc
           from #clbmxh20 group by cllb,bmdm,bmmc,cllbmc order by bmdm
         end
    end --指定会计期间
   else
    begin
      select distinct clckdnr.ckbmdm,pubbmxx.bmdm,pubbmxx.bmmc,clckdnr.ckdh,clckdnr.cx,clckdnr.sl,clckdnr.csj,
      isnull(pubcllb.cllbdm,pubclxx.cllb) as cllb,isnull(pubcllb.cllbmc,h.cllbmc) as cllbmc
      into #clbmxh3
      from 
      ((((( clckdnr  left join pubclxx on pubclxx.cldm=clckdnr.cldm)
      left join pubcllb on patindex(rtrim(pubcllb.cllbdm)+'%',pubclxx.cllb)=1 and rtrim(pubclxx.cllb)<>rtrim(pubcllb.cllbdm))
      left join clckdml on clckdnr.ckdh=clckdml.ckdh)
      left join pubbmxx on clckdml.lybmdm=pubbmxx.bmdm)
      left join pubcllb as h on pubclxx.cllb=h.cllbdm)  where    ( rtrim(clckdnr.cklx)='05'  or rtrim(clckdnr.cklx)='01')
      select bmmc,bmdm,slzj=sum(sl),jezj=round(sum(csj),2),cllb,cllbmc
      from #clbmxh3 group by bmmc,bmdm,cllb,cllbmc order by bmdm
   end
 end
if @@error<>0
  set @result='01'
else
  set @result='00'
return

