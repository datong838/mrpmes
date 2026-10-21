-- dbo.look_clxhtj  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:47:59  modified=2016-04-06 10:58:22  params=5  encrypted=0



CREATE PROCEDURE [dbo].[look_clxhtj] 
@kjqj char(6),
@lx   char(2),
@sfcx char(2),
@bj  float output,
@result char(2) output
AS
declare @ksrq datetime
declare @jsrq datetime
select @ksrq=ksrq,@jsrq=jsrq from kjqj where qj=@kjqj
set @bj=0
--物料明细类分类
if @lx='mx'
 begin
   if(len(rtrim(@kjqj))<>0)
     begin
      --不修整差异
      if @sfcx='no' 
       begin
         select distinct clckdnr.ckbmdm,clckdnr.ckdh,clckdnr.cx,clckdnr.pldh,clckdnr.sl,clckdnr.csj,pubclxx.cllb,pubcllb.cllbmc
         into #clxhtj 
         from 
         (( clckdnr left join pubclxx on pubclxx.cldm=clckdnr.cldm)
         left join pubcllb on pubclxx.cllb=pubcllb.cllbdm)
         where clckdnr.lysj>=@ksrq and clckdnr.lysj<=@jsrq and len(rtrim(clckdnr.pldh))<>0 
         select pldh,slzj=sum(sl),jezj=sum(csj),cllb,cllbmc 
         from #clxhtj group by cllb,pldh,cllbmc order by pldh
       end
      --修整差异
      if @sfcx='ye' 
       begin
         select distinct clckdnr.ckbmdm,clckdnr.ckdh,
                         clckdnr.cx,clckdnr.pldh,clckdnr.sl,clckdnr.csj,myclkcpdbml.clcy*clckdnr.sl/
                   case when myclkcpdbml.dbsl>=0 then
                        case when  myclkcpdbml.sykcsl+myclkcpdbml.bygrsl-myclkcpdbml.bykcsl=0  then 1
                             when    myclkcpdbml.sykcsl+myclkcpdbml.bygrsl-myclkcpdbml.bykcsl<>0 then  myclkcpdbml.sykcsl+myclkcpdbml.bygrsl-myclkcpdbml.bykcsl
                         end
                   else
                         case when  myclkcpdbml.sykcsl+myclkcpdbml.bygrsl+abs(myclkcpdbml.dbsl)-myclkcpdbml.bykcsl=0  then 1
                              when    myclkcpdbml.sykcsl+myclkcpdbml.bygrsl+abs(myclkcpdbml.dbsl)-myclkcpdbml.bykcsl<>0 then  myclkcpdbml.sykcsl+myclkcpdbml.bygrsl+abs(myclkcpdbml.dbsl)-myclkcpdbml.bykcsl
                          end  
                   end
           as xclcy
         ,pubclxx.cllb,pubcllb.cllbmc
         into #clxhtj01 
         from 
         ((( clckdnr left join pubclxx on pubclxx.cldm=clckdnr.cldm)
         left join pubcllb on pubclxx.cllb=pubcllb.cllbdm)
         left join myclkcpdbml on clckdnr.cldm=myclkcpdbml.cldm and myclkcpdbml.kjqj=@kjqj and clckdnr.ckbmdm=myclkcpdbml.bmdm)
         where clckdnr.lysj>=@ksrq and clckdnr.lysj<=@jsrq and len(ltrim(rtrim(clckdnr.pldh)))>0 
         select @bj=round(sum(csj-xclcy),2) from #clxhtj01
         select pldh,round(sum(sl),2) as slzj,round(sum(csj-xclcy),2) as jezj,cllb,cllbmc 
         from #clxhtj01 group by cllb,pldh,cllbmc  order by pldh
       end     end --指定会计期间
    else
     begin
       select distinct clckdnr.ckbmdm,clckdnr.ckdh,clckdnr.cx,clckdnr.pldh,clckdnr.sl,clckdnr.csj,pubclxx.cllb,pubcllb.cllbmc
       into #clxhtj1
       from 
       (( clckdnr left join pubclxx on pubclxx.cldm=clckdnr.cldm)
       left join pubcllb on pubclxx.cllb=pubcllb.cllbdm)
       where   len(rtrim(clckdnr.pldh))<>0 
       select pldh,sum(sl) as slzj ,round(sum(csj),2) as jezj,cllb,cllbmc 
       from #clxhtj1 group by cllb,pldh,cllbmc order by pldh  
    end
  end
--物料大类分类
if @lx='dl'
 begin
   if(len(rtrim(@kjqj))<>0)
     begin
       if @sfcx='no' --不修整差异
        begin
          select distinct clckdnr.ckbmdm,clckdnr.pldh,clckdnr.ckdh,clckdnr.cx,clckdnr.sl,clckdnr.csj,
          isnull(pubcllb.cllbdm,pubclxx.cllb) as cllb,isnull(pubcllb.cllbmc,h.cllbmc) as cllbmc
          into #clxhtj2
          from 
          ((( clckdnr left join pubclxx on pubclxx.cldm=clckdnr.cldm)
          left join pubcllb on patindex(rtrim(pubcllb.cllbdm)+'%',pubclxx.cllb)=1 and rtrim(pubclxx.cllb)<>rtrim(pubcllb.cllbdm))
          left join pubcllb as h on pubclxx.cllb=h.cllbdm) where clckdnr.lysj>=@ksrq and clckdnr.lysj<=@jsrq and len(rtrim(clckdnr.pldh))<>0 
          select pldh,sum(sl) as slzj,sum(csj) as jezj ,cllb,cllbmc
          from #clxhtj2 group by cllb,pldh,cllbmc order by pldh
        end
      if @sfcx='ye'
        begin
          select distinct clckdnr.ckbmdm,clckdnr.pldh,clckdnr.ckdh,clckdnr.cx,clckdnr.sl,clckdnr.csj,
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
           as xclcy,
          isnull(pubcllb.cllbdm,pubclxx.cllb) as cllb,isnull(pubcllb.cllbmc,h.cllbmc) as cllbmc
          into #clxhtj20
          from 
          ((((clckdnr left join pubclxx on pubclxx.cldm=clckdnr.cldm)
          left join pubcllb on patindex(rtrim(pubcllb.cllbdm)+'%',pubclxx.cllb)=1 and rtrim(pubclxx.cllb)<>rtrim(pubcllb.cllbdm))
          left join myclkcpdbml on clckdnr.cldm=myclkcpdbml.cldm and myclkcpdbml.kjqj=@kjqj and clckdnr.ckbmdm=myclkcpdbml.bmdm ) 
          left join pubcllb as h on pubclxx.cllb=h.cllbdm) where clckdnr.lysj>=@ksrq and clckdnr.lysj<=@jsrq and len(ltrim(rtrim(clckdnr.pldh)))>0 
          select @bj=round(sum(csj-xclcy),2) from #clxhtj20
          select pldh,round(sum(sl),2) as slzj,round(sum(csj-xclcy),2) as jezj,cllb,cllbmc
          from #clxhtj20 group by cllb,pldh,cllbmc order by pldh
        end 
     end --指定会计期间
    else
     begin
       select distinct clckdnr.ckbmdm,clckdnr.pldh,clckdnr.ckdh,clckdnr.cx,clckdnr.sl,clckdnr.csj,
        isnull(pubcllb.cllbdm,pubclxx.cllb) as cllb,isnull(pubcllb.cllbmc,h.cllbmc) as cllbmc
      into #clxhtj3
      from 
      (((clckdnr left join pubclxx on pubclxx.cldm=clckdnr.cldm)
      left join pubcllb on patindex(rtrim(pubcllb.cllbdm)+'%',pubclxx.cllb )=1 and rtrim(pubclxx.cllb)<>rtrim(pubcllb.cllbdm))
      left join pubcllb as h on pubclxx.cllb=h.cllbdm) where   len(rtrim(clckdnr.pldh))<>0 
      select pldh,slzj=sum(sl),jezj=sum(csj),cllb,cllbmc
      from #clxhtj3 group by cllb,pldh,cllbmc order by pldh
    end
  end

if @@error<>0
  set @result='01'
else
  set @result='00'
return

















































