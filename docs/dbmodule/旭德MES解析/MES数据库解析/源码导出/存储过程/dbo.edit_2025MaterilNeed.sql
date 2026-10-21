-- dbo.edit_2025MaterilNeed  [SQL_STORED_PROCEDURE]  created=2025-02-11 06:11:25  modified=2025-02-11 06:11:25  params=22  encrypted=0
create PROCEDURE [dbo].[edit_2025MaterilNeed]
@sqdh	varchar(10),
@sqrq	varchar(10),
@sqbm	varchar(10),
@zdrdm	varchar(16),
@cx	int	,
@cldm	varchar(30),
@modalFlag int,
@wlgg varchar(60),
@cllbdm varchar(16),
@ph varchar(60),
@rolCount int,
@needReason	varchar(30),
@needBusiReason varchar(200),
@needQuantity	decimal(10, 3),
@needDate date,
@iNote	varchar(100),
@bindWfddbh varchar(1000),
@bindScsb varchar(2000),
@lyyPerson varchar(16),
@monthFlag int ,
@jj varchar(3),
@result char(2) output 
as
set @result='01'
if @jj='add'
begin
  if @cx=1 
  begin
    insert into materialNeedCata(sqdh,sqrq,sqbm,zdrdm,createDate,lastUpdateDate,monthFlag,modalFlag) values 
      (@sqdh,@sqrq,@sqbm,@zdrdm,CONVERT(varchar(30), GETDATE(), 120),CONVERT(varchar(30), GETDATE(), 120),@monthFlag,@modalFlag)
    if @@error<>0 
     set @result='00'  
  end
  insert into materialNeedDetails(sqdh,cx,cldm,needReason,needBusiReason,needQuantity,
    needDate,iNote,iState,bindWfddbh,bindScsb,lyyPerson,cllbdm,ph,wlgg,rolCount) values
  (@sqdh,@cx,@cldm,@needReason,@needBusiReason,@needQuantity,@needDate,@iNote,'01',@bindWfddbh,@bindScsb,@lyyPerson,
    @cllbdm,@ph,@wlgg,@rolCount)
  if @@error<>0 
   set @result='00'

end
if @jj='upe'
begin
  if @cx=1 
  begin
    update materialNeedCata
      set sqrq=@sqrq,sqbm=@sqbm,lastUpdateDate=CONVERT(varchar(30), GETDATE(), 120),monthFlag=@monthFlag,modalFlag=@modalFlag
    where sqdh=@sqdh  
  end
  if exists( select * from materialNeedDetails where sqdh=@sqdh and cx=@cx)
  begin
    update materialNeedDetails
      set cldm=@cldm,needReason=@needReason,needBusiReason=@needBusiReason,needQuantity=@needQuantity,iNote=@iNote,
      bindWfddbh=@bindWfddbh,bindScsb=@bindScsb,lyyPerson=@lyyPerson,needDate=@needDate,
      iState=case when iState='03' then '01' else iState end,
      cllbdm=@cllbdm,ph=@ph,wlgg=@wlgg,rolCount=@rolCount
    where sqdh=@sqdh
     and cx=@cx
    if @@error<>0 
      set @result='00' 
  end
  else
  begin
   insert into materialNeedDetails(sqdh,cx,cldm,needReason,needBusiReason,needQuantity,needDate,iNote,
     iState,bindWfddbh,bindScsb,lyyPerson,cllbdm,ph,wlgg,rolCount) values
    (@sqdh,@cx,@cldm,@needReason,@needBusiReason,@needQuantity,@needDate,@iNote,'01',@bindWfddbh,@bindScsb,@lyyPerson,
    @cllbdm,@ph,@wlgg,@rolCount)
    if @@error<>0 
     set @result='00'
  end
end
if @jj='del'
begin
  delete from materialNeedDetails 
  where sqdh=@sqdh
   and cx=@cx
  if @@error<>0 
   set @result='00'
  if exists( select * from materialNeedDetails where sqdh=@sqdh)
  begin   
    update materialNeedDetails
      set cx=cx-1
    where sqdh=@sqdh 
      and cx>@cx
    if @@error<>0 
     set @result='00'  
  end
  else
  begin
    delete from materialNeedCata
    where sqdh=@sqdh
    if @@error<>0 
     set @result='00'
  end 
  --删除相关订单
  delete materialNeedBindkhdd where sqdh=@sqdh and sqdcx=@cx
  if @@error<>0 
     set @result='00'
  update materialNeedBindkhdd
    set sqdcx=sqdcx-1
  where sqdh=@sqdh 
      and sqdcx>@cx
  if @@error<>0 
     set @result='00'             
  --删除相关设备
  delete materialNeedBindScsb where sqdh=@sqdh and sqdcx=@cx
  if @@error<>0 
     set @result='00'
  update materialNeedBindScsb
    set sqdcx=sqdcx-1
  where sqdh=@sqdh 
      and sqdcx>@cx
  if @@error<>0 
     set @result='00'
  --如果是模具需要删除公共模具
  delete mjNeedOtherWlxhs where sqdh=@sqdh and cx=@cx
  if @@error<>0 
     set @result='00'
  update mjNeedOtherWlxhs
    set cx=cx-1
  where sqdh=@sqdh 
      and cx>@cx
  if @@error<>0 
     set @result='00'
     
         
end


 if @@error<>0 
   set @result='00'
 return



