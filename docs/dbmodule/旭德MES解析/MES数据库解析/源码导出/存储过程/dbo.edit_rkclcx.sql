-- dbo.edit_rkclcx  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:47:59  modified=2016-04-06 10:58:22  params=7  encrypted=0



CREATE PROCEDURE [dbo].[edit_rkclcx]
@rkdh char(16),
@cldm char(30),
@sl float,
@cx integer,
@csj float,
@jj char(3),
@result char(2) output 
as
declare @oldczms float 
declare @oldczmje float
declare @bzcysl  float   --本张差异数量贡献
declare @bzcyje  float   --本张差异金额贡献
declare @oldsl float
declare @oldcsj float
declare @oldcy  float
declare @oldfhsl float
declare @oldrksl float
declare @oldqcsl float
declare @oldqcje float
declare @oldrkje float
declare @oldlyje float
if @jj='add' --      //新增材料入库单时          -----
 begin
  update clckcy set ydjs=
   case   
    when ydjs+@sl>czms then  czms
    when ydjs+@sl<=czms then ydjs+@sl
   end,
   zcyje=
    case
     when ydjs+@sl<=czms   then zcyje+(@csj/@sl-czmje/czms)*@sl 
     when ydjs+@sl>czms    then zcyje+(@csj/@sl- czmje/czms)*(czms-ydjs)
    end
    where  cldm=@cldm and czms-ydjs>0
 end
if @jj='del' --      //删除材料入库单时   -----
 begin
  --找回差异 
   select @oldsl,@oldcsj from clrkdnr where rkdh=@rkdh and cx=@cx
   select @oldqcsl=isnull(sum(bykcgrsl+bykchssl),0),@oldqcje=isnull(sum(bykcgrje+bykchsje),0) from clpdbnr where rtrim(cldm)=rtrim(@cldm) 
   select @oldrksl=isnull(sum(sl),0),@oldrkje=isnull(sum(csj),0) from clrkdnr where rtrim(cldm)=rtrim(@cldm) and  rkdh<>@rkdh and cx<>@cx and rkdzt<>'02'
   select @oldfhsl=isnull(sum(sl),0),@oldlyje=isnull(sum(csj),0) from clckdnr where rtrim(cldm)=rtrim(@cldm)
   set @oldczms=@oldfhsl-@oldqcsl-@oldrksl --除了本张入库单外的超帐面数
   set @oldczmje=@oldlyje-@oldqcje-@oldrkje
   if @oldczms>0
    begin
     set @bzcyje=(@oldcsj/@oldsl-@oldczmje/@oldczms)
     update clckcy set czms=@oldczms,czmje=@oldczmje,ydjs=ydjs-@oldsl,zcyje=zcyje-@bzcyje where cldm=@cldm
     update clckcy set ydjs=0,zcyje=0,ydjs=0 where ydjs<=0 and cldm=@cldm
   end
end
if @jj='upe' --      //修改材料入库单时   -----
 begin
   --先找回差异 
    select @oldsl,@oldcsj from clrkdnr where rkdh=@rkdh and cx=@cx
    select @oldqcsl=isnull(sum(bykcgrsl+bykchssl),0),@oldqcje=isnull(sum(bykcgrje+bykchsje),0) from clpdbnr where rtrim(cldm)=rtrim(@cldm) 
    select @oldrksl=isnull(sum(sl),0),@oldrkje=isnull(sum(csj),0) from clrkdnr where rtrim(cldm)=rtrim(@cldm) and  rkdh<>@rkdh and cx<>@cx and rkdzt<>'02'
    select @oldfhsl=isnull(sum(sl),0),@oldlyje=isnull(sum(csj),0) from clckdnr where rtrim(cldm)=rtrim(@cldm)
    set @oldczms=@oldfhsl-@oldqcsl-@oldrksl --除了本张入库单外的超帐面数
    set @oldczmje=@oldlyje-@oldqcje-@oldrkje
    if @oldczms>0
     begin
      set @bzcyje=(@oldcsj/@oldsl-@oldczmje/@oldczms)
      update clckcy set czms=@oldczms,czmje=@oldczmje,ydjs=ydjs-@oldsl,zcyje=zcyje-@bzcyje where cldm=@cldm
       update clckcy set ydjs=0,zcyje=0,ydjs=0 where ydjs<=0 and cldm=@cldm
     end
   --找回差异结束
   update clckcy set ydjs=
    case   
     when ydjs+@sl>czms then  czms
     when ydjs+@sl<=czms then ydjs+@sl
    end,
    zcyje=
     case
      when ydjs+@sl<=czms then zcyje+(@csj/@sl-czmje/czms)*@sl 
      when ydjs+@sl>czms  then zcyje+(@csj/@sl- czmje/czms)*(czms-ydjs)
     end
     where  cldm=@cldm and czms-ydjs>0
 end
if @@error<>0
 begin
  set @result='00'
 end
 else
 begin
  set @result='01'
 end






