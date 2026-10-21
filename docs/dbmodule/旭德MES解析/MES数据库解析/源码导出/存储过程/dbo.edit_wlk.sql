-- dbo.edit_wlk  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:48:00  modified=2024-02-03 18:26:30  params=23  encrypted=0
CREATE PROCEDURE [dbo].[edit_wlk]
@pjid varchar(16),
@inputBankAccNumber varchar(60),
@outputBankAccNumber varchar(60),
@khdm varchar(16),
@pjhm varchar(30),
@je   float,
@bz   char(2),
@hl   float,
@detail varchar(50),
@jsr  varchar(16),
@zdr  varchar(16),
@fsrq datetime,
@pjzl varchar(2),
@wllx varchar(2),
@yeswlkhl varchar(1),
@nonAcc int,
@accType int,
@payDate varchar(10),
@billBankName varchar(100),
@billPjid varchar(200),
@changeSourcePjid varchar(16),
@jj   varchar(3),
@result varchar(2) output
AS
declare @oldChangeSourcePjId varchar(16)
declare @oldAmount float
declare @oldPjids varchar(200)
declare @oldInputBankAccNumber varchar(60)
declare @initNoCancelAmt float
set @initNoCancelAmt=null
set @khdm=LTRIM(RTRIM(@khdm))
if LEN(LTRIM(rtrim(@payDate)))=0 
  set @payDate=null
if LEN(ltrim(rtrim(@khdm)))=0  
  set @khdm  = null
if LEN(ltrim(rtrim(@inputBankAccNumber)))=0  
  set @inputBankAccNumber  = null
if LEN(ltrim(rtrim(@outputBankAccNumber)))=0  
  set @outputBankAccNumber  = null
if exists(select * from pubkhxx a where a.khdm=@khdm and ISNULL(a.initCancelFlag,0)=1)
begin
  set @initNoCancelAmt=@je*case when @inputBankAccNumber is not null then 1 else -1 end
  if @@error<>0 set @result='00' 
end  
--非承兑支付，不需要原始承兑汇票  
if @outputBankAccNumber<>'001' and @outputBankAccNumber<>'002' 
  set @billPjid =''
--非承兑收入，不需要到付日期、承兑行  
if @inputBankAccNumber<>'001' and @inputBankAccNumber<>'002' 
begin
  set @payDate=null
  set @billBankName=null
end   
set @result='01'  
if @jj='add'
  begin
    insert into hkhl (pjid,importBankAccNumber,outputBankAccNumber,khdm,pjhm,
                      je,bz,hl,detail,jsr,zdr,fsrq,pjzl,wllx,yeswlkhl,
                      auditState,lastMakeDate,nonAcc,accType,payDate,storeFlag,billBankName,billPjid,initNoCancelAmt
                      ,changeSourcePjid) values
                     (@pjid,@inputBankAccNumber,@outputBankAccNumber,@khdm,@pjhm,
                     @je,@bz,@hl,@detail,@jsr,@zdr,@fsrq,@pjzl,'01',@yeswlkhl,'00',
                     CONVERT(varchar(30), GETDATE(), 120),@nonAcc,@accType,@payDate,
                     case when @inputBankAccNumber in ('001','002') then 1 else 0 end,@billBankName,@billPjid,
                     @initNoCancelAmt,@changeSourcePjid)
  end
if @jj='upe' or @jj='del' 
begin
  --先取回旧的承兑票据
  select @oldPjids=ISNULL(billPjid,''),@oldInputBankAccNumber=isnull(importBankAccNumber,''),
      @oldAmount=isnull(je,0),@oldChangeSourcePjId = isnull(changeSourcePjid,'')
  from hkhl
  where pjid=@pjid
  if @@error<>0 set @result='00' 
  if LTRIM(RTRIM(isnull(@oldPjids,'')))<>'' 
  begin
    update hkhl
     set storeFlag=1
    where charindex('['+LTRIM(rtrim(pjid))+']',@oldPjids)>0 
    if @@error<>0 set @result='00' 
  end
  --先取回找零的金额
  if LTRIM(RTRIM(@oldChangeSourcePjId))<>''
  begin
    update hkhl
     set changedAmt = ISNULL(changedAmt,0)-@oldAmount
    where pjid=@oldChangeSourcePjId  
    if @@error<>0 set @result='00' 
  end 
end  
if @jj='upe'
  begin
    update  hkhl 
      set importBankAccNumber=@inputBankAccNumber,
          outputBankAccNumber=@outputBankAccNumber,
          khdm=@khdm,pjhm=@pjhm,je=@je,bz=@bz,hl=@hl,yeswlkhl=@yeswlkhl,
          detail=@detail,jsr=@jsr,zdr=@zdr,fsrq=@fsrq,pjzl=@pjzl,
          billBankName=@billBankName,billPjid=@billPjid,
          nonAcc=@nonAcc,accType=@accType,
          payDate=@payDate,
          initNoCancelAmt= case when isnull(hkhl.handCancelFlag,0)=1 then initNoCancelAmt else @initNoCancelAmt end,
          lastMakeDate = CONVERT(varchar(30), GETDATE(), 120),
          changeSourcePjid=@changeSourcePjid
    where pjid=@pjid 
    if @@error<>0 set @result='00' 
    --如果原来不是承兑账户，修改成承兑账号，那么库存标志改成是
    if  (@oldInputBankAccNumber<>'001' and @oldInputBankAccNumber<>'002') and 
        (@InputBankAccNumber='001' or @inputBankAccNumber='002')
    begin
      update hkhl 
         set storeFlag=1
      where pjid=@pjid  
      if @@error<>0 set @result='00'    
    end
    else
    begin
      if (@InputBankAccNumber<>'001' and @inputBankAccNumber<>'002') 
      begin
        update hkhl 
           set storeFlag=0
         where pjid=@pjid  
         if @@error<>0 set @result='00'
      end
    end    
  end
--更改承兑库存  
if @jj='add' or @jj='upe'
begin
  if LTRIM(RTRIM(isnull(@billPjid,'')))<>'' 
  begin
    update hkhl
     set storeFlag=0
    where charindex('['+LTRIM(rtrim(pjid))+']',@billPjid)>0 
    if @@error<>0 set @result='00' 
  end
  --更改找零
  if LTRIM(RTRIM(@changeSourcePjid))<>''
  begin
    update hkhl
     set changedAmt = ISNULL(changedAmt,0)+@je
    where pjid=@changeSourcePjid  
    if @@error<>0 set @result='00' 
  end
end  
if @jj='del'
  begin
   delete hkhl where pjid=@pjid and wllx=@wllx
   --删除用承兑汇票支持的明细
   delete hkhlHonourDet where pjid=@pjid
  end
if @@error<>0 set @result='00' 
return


