-- dbo.edit_clckdnr  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:47:59  modified=2023-08-14 08:59:20  params=23  encrypted=0
CREATE PROCEDURE  [dbo].[edit_clckdnr]
@xckdh varchar(10),
@billNote varchar(30),
@returnFlag int,
@xcx   integer,
@xcldm  varchar(30),   
@xckbmdm varchar(16),
@xlybmdm varchar(16),
@hygxdm varchar(60),
@sqdh   varchar(16),
@sqdcx  integer,
@xlysj   datetime,
@xsl     float,
@hssl    float,
@xje     float,
@xph     char(16),
@xzdr    char(16),
@xclly   char(2),
@xcklx   char(2),
@xlxrdm  char(16),
@xzje    float,
@jj char(3),
@bz char(30),
@result char(2) output 
as
declare @oldSqdh varchar(16)
declare @oldSqdCx integer  
declare @oldsl float
declare @oldReturnFlag int
declare @qczms float
declare @rks float
declare @lys float
declare @ys float
declare @qczmje float
declare @rkje float
declare @lyje float
declare @yje  float
set @oldsl=0
set @qczms=0
set @rks=0
set @lys=0
set @ys=0
set @rkje=0
set @lyje=0
set @yje=0
set @result = '01'
if @jj='add' 
 begin
    if @xcx=1  
         insert into clckdml(ckdh,returnFlag,ckbmdm,lybmdm,cklx,lxrdm,je,lysj,zdrdm,jzzt,bz,lastUpdateDate) 
           values (@xckdh,@returnFlag,@xckbmdm,@xlybmdm,@xcklx,@xlxrdm,@xzje,@xlysj,@xzdr,'01',@billNote,CONVERT(varchar(30), GETDATE(), 120))   
    
   if @@error<>0   set @result='11'
     insert into clckdnr(lyrdm,ckdh,cx,cldm,ckbmdm,sqdh,sqdcx,lysj,sl,hssl,csj,clph,clly,cklx,bz,jzzt,hygxdm)
      values (@xlxrdm,@xckdh,@xcx,@xcldm,@xckbmdm,@sqdh,@sqdcx,@xlysj,@xsl,@hssl,@xje,@xph,@xclly,@xcklx,@bz,'01',@hygxdm)
     if @@error<>0   set @result='12'
   
   
 end
 if @jj='upe'
 begin
   if exists (select ckdh from clckdnr where ckdh=@xckdh and ckbmdm=@xckbmdm and cx=@xcx) 
   begin
     select @oldReturnFlag=ISNULL(b.returnFlag,0), @oldsl=isnull(a.sl,0),@oldSqdh=isnull(a.sqdh,''),@oldSqdcx=a.sqdcx
     from clckdnr a,clckdml b 
     where a.ckdh=b.ckdh and rtrim(a.ckdh)=rtrim(@xckdh) and rtrim(a.ckbmdm)=rtrim(@xckbmdm) and a.cx=@xcx
     if @@error<>0   
       set @result='1A' 
     --修改申请计划
     update materialNeedDetails
       set getedQuantity = isnull(getedQuantity,0)-@oldsl*case when @oldReturnFlag=1 then -1 else 1 end
     where sqdh=@oldSqdh
       and cx=@oldSqdCx 
     if @@error<>0   
       set @result='1B' 
     --更新数据 
     update clckdnr 
       set cldm=@xcldm, lyrdm=@xlxrdm,sqdh=@sqdh,sqdcx=@sqdcx,bz=@bz,lysj=@xlysj,
           sl=@xsl,hssl=@hssl,csj=@xje,clph=@xph,clly=@xclly,cklx=@xcklx,hygxdm=@hygxdm 
     where ckdh=@xckdh and ckbmdm=@xckbmdm and cx=@xcx 
     if @@error<>0   
       set @result='10'
   end 
   else
   begin
     insert into clckdnr(lyrdm,ckdh,cx,cldm,ckbmdm,sqdh,sqdcx,lysj,sl,hssl,csj,clph,clly,cklx,jzzt,hygxdm) 
     values (@xlxrdm,@xckdh,@xcx,@xcldm,@xckbmdm,@sqdh,@sqdcx,@xlysj,@xsl,@hssl,@xje,@xph,@xclly,@xcklx,'01',@hygxdm)
     if @@error<>0   set @result='09' 
   end
   if @xcx=1 
   begin   
     update clckdml 
       set returnFlag=@returnFlag,lybmdm=@xlybmdm,lysj=@xlysj,
           je=@xzje,cklx=@xcklx,lxrdm=@xlxrdm,bz = @billNote,lastUpdateDate=CONVERT(varchar(30), GETDATE(), 120) 
     where rtrim(ckdh)=rtrim(@xckdh) and rtrim(ckbmdm)=rtrim(@xckbmdm)
     if @@error<>0   set @result='08'
  end
end
if @jj='add' or @jj='upe'
begin
  --修改申请计划
  update materialNeedDetails
    set getedQuantity = isnull(getedQuantity,0)+@xsl*case when @returnFlag=1 then -1 else 1 end
  where sqdh=@sqdh
    and cx=@sqdcx 
  if @@error<>0   
    set @result='1B' 

end
if @jj='del'
begin
  select @oldReturnFlag=ISNULL(b.returnFlag,0), @oldsl=isnull(a.sl,0),@oldSqdh=isnull(a.sqdh,''),@oldSqdcx=a.sqdcx
  from clckdnr a,clckdml b 
  where a.ckdh=b.ckdh and rtrim(a.ckdh)=rtrim(@xckdh) and rtrim(a.ckbmdm)=rtrim(@xckbmdm) and a.cx=@xcx
  if @@error<>0   
    set @result='1C' 
  --修改申请计划
  update materialNeedDetails
    set getedQuantity = getedQuantity-@oldsl*case when @oldReturnFlag=1 then -1 else 1 end 
  where sqdh=@oldSqdh
    and cx=@oldSqdCx 
  if @@error<>0   
       set @result='1C'    
  --删除   
  delete clckdnr  where rtrim(ckdh)=rtrim(@xckdh) and rtrim(ckbmdm)=rtrim(@xckbmdm) and cx=@xcx
  if @@error<>0   set @result='05'    
  update clckdnr set cx=cx-1 where cx>@xcx and rtrim(ckbmdm)=rtrim(@xckbmdm) and rtrim(ckdh)=rtrim(@xckdh) 
  if @@error<>0    set @result='06'
  update clckdml set je=je-@xje where rtrim(ckdh)=rtrim(@xckdh) and rtrim(ckbmdm)=rtrim(@xckbmdm)
  if @@error<>0   set @result='07'
  if not exists( select * from clckdnr where rtrim(ckdh)=rtrim(@xckdh) and rtrim(ckbmdm)=rtrim(@xckbmdm) ) --如果内容为空，删除目录库
  begin         
    delete clckdml where rtrim(ckdh)=rtrim(@xckdh) and rtrim(ckbmdm)=rtrim(@xckbmdm) 
  end
    
end
if @@error<>0 
    set @result='00'

return