-- dbo.edit_sailBill  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:47:59  modified=2026-01-14 12:54:36  params=16  encrypted=0



CREATE PROCEDURE [dbo].[edit_sailBill] 
@billId varchar(12),
@billDate varchar(10),
@cusCode varchar(16),
@billMakePerson varchar(16),
@billAmt float,
@billQuantity float,
@billNo varchar(20),
@billRowOrder int,
@rowWeight float,
@rowAmt float,

@sourceBillType varchar(2),
@sourceBillId varchar(12),
@sourceBillRowOrder int,
@billNote varchar(160),
@doType varchar(3),
@result char(2) output
AS
declare @initNoCancelAmt float
declare @errorCount int
declare @oldSourceRow int
declare @oldSourceBillId varchar(12)
declare @oldType varchar(2)
declare @oldAmt float
set @result='00'
set @initNoCancelAmt =null
if exists(select * from pubkhxx a where a.khdm=@cusCode and ISNULL(a.initCancelFlag,0)=1)
begin
  set @initNoCancelAmt=@billAmt
  if @@error<>0 set @result='00' 
end

if @sourceBillType = 'Y'
begin
  ---update tz 
  if @doType ='add' 
  begin
    update wlztz set ykpje = isnull(ykpje,0)+@rowAmt 
    where djid = @sourceBillId
    if @@error<>0 
      set @result='01'
  end
  if @doType = 'upe'
  begin
    --withdraw old data
    select @oldSourceRow=sourceBillRowOrder ,@oldSourceBillId=sourceBillId,@oldAmt=amount,@oldType = sourceType
    from sailBillDet
    where billId=@billId and rowOrder=@billRowOrder
    if @@error<>0 
      set @result='02'
    if @oldType = 'Y' 
    begin
      update wlztz
       set ykpje = isnull(ykpje,0)-@oldAmt 
      where djid = @oldSourceBillId 
      if @@error<>0 
       set @result='03'
    end
    else
    begin
      update xsjsdml set ykpje = isnull(ykpje,0)-abs(@oldAmt)
      where jsdh = @oldSourceBillId
      if @@error<>0 
        set @result='0301'
      update xsjsdnr
        set ykpje = isnull(ykpje,0)-abs(@oldAmt) 
      where jsdh = @oldSourceBillId
          and cx = @oldSourceRow
      if @@error<>0 
        set @result='0302'
    end

    --add new data
    update wlztz set ykpje = isnull(ykpje,0)+@rowAmt 
    where djid = @sourceBillId
    if @@error<>0 
      set @result='04'

  end 
  if @doType = 'del'
  begin
    --withdraw old data
    select @oldSourceRow=sourceBillRowOrder ,@oldSourceBillId=sourceBillId,@oldAmt=amount
    from sailBillDet
    where billId=@billId and rowOrder=@billRowOrder
    if @@error<>0 
      set @result='05'

    update wlztz
      set ykpje = isnull(ykpje,0)-@oldAmt 
    where djid = @oldSourceBillId 
    if @@error<>0 
      set @result='06'

  end  
  if @doType = 'zf'
  begin
    --withdraw old data
    select @oldSourceRow=sourceBillRowOrder ,@oldSourceBillId=sourceBillId,@oldAmt=amount
    from sailBillDet
    where billId=@billId and rowOrder=@billRowOrder
    if @@error<>0 
      set @result='05'

    update wlztz
      set ykpje = isnull(ykpje,0)-@oldAmt 
    where djid = @oldSourceBillId 
    if @@error<>0 
      set @result='06'

  end  

end
else
begin
  -- updata xjsjd
   if @doType ='add' 
  begin
    update xsjsdnr 
      set ykpje = isnull(ykpje,0)+case when thbs='0' then abs(@rowAmt) else @rowAmt end 
    where jsdh = @sourceBillId
          and cx = @sourceBillRowOrder
    if @@error<>0 
      set @result='07'
    update xsjsdml 
      set  ykpje = isnull(ykpje,0)+ case when thbs=0 then abs(@rowAmt) else @rowAmt end 
    where jsdh = @sourceBillId
    if @@error<>0 
      set @result='0701'



  end
  if @doType = 'upe'
  begin
    --withdraw old data
    select @oldSourceRow=sourceBillRowOrder ,@oldSourceBillId=sourceBillId,@oldAmt=amount,@oldType = sourceType
    from sailBillDet
    where billId=@billId and rowOrder=@billRowOrder
    if @@error<>0 
      set @result='08'

    if @oldType = 'Y' 
    begin
      update wlztz
       set ykpje = isnull(ykpje,0)-@oldAmt 
      where djid = @oldSourceBillId 
      if @@error<>0 
       set @result='0801'
    end
    else
    begin
      update xsjsdml 
        set ykpje = isnull(ykpje,0)- case when thbs=0 then  abs(@oldAmt) else @oldAmt end
      where jsdh = @oldSourceBillId
      if @@error<>0 
        set @result='0802'
      update xsjsdnr
        set ykpje = isnull(ykpje,0)-case when thbs=0 then  abs(@oldAmt) else @oldAmt end 
      where jsdh = @oldSourceBillId
          and cx = @oldSourceRow
      if @@error<>0 
        set @result='0803'
    end


    --add new data
    update xsjsdnr 
      set ykpje = isnull(ykpje,0)+ case when thbs=0 then abs(@rowAmt) else @rowAmt end 
    where jsdh = @sourceBillId
          and cx = @sourceBillRowOrder
    if @@error<>0 
      set @result='10'

    update xsjsdml set ykpje = isnull(ykpje,0)+ case when thbs=0 then abs(@rowAmt) else @rowAmt end
    where jsdh = @sourceBillId
    if @@error<>0 
      set @result='1001'

  end 
  if @doType = 'del'
  begin
    --withdraw old data
    select @oldSourceRow=sourceBillRowOrder ,@oldSourceBillId=sourceBillId,@oldAmt=amount
    from sailBillDet
    where billId=@billId and rowOrder=@billRowOrder
    if @@error<>0 
      set @result='11'

    update xsjsdnr
      set ykpje = isnull(ykpje,0)-case when thbs=0 then abs(@oldAmt) else @oldAmt end  
    where jsdh = @oldSourceBillId
          and cx = @oldSourceRow
    if @@error<>0 
      set @result='12'

    update xsjsdml
      set ykpje = isnull(ykpje,0)-case when thbs=0 then  abs(@oldAmt) else @oldAmt end 
    where jsdh = @oldSourceBillId
    if @@error<>0 
      set @result='1201'


  end  
  
  if @doType = 'zf'
  begin
    --withdraw old data
    select @oldSourceRow=sourceBillRowOrder ,@oldSourceBillId=sourceBillId,@oldAmt=amount
    from sailBillDet
    where billId=@billId and rowOrder=@billRowOrder
    if @@error<>0 
      set @result='11'

    update xsjsdnr
      set ykpje = isnull(ykpje,0)-case when thbs=0 then  abs(@oldAmt) else @oldAmt end 
    where jsdh = @oldSourceBillId
          and cx = @oldSourceRow
    if @@error<>0 
      set @result='12'

    update xsjsdml
      set ykpje = isnull(ykpje,0)-case when thbs=0 then abs(@oldAmt) else @oldAmt end 
    where jsdh = @oldSourceBillId
    if @@error<>0 
      set @result='1201'


  end  
  
  
end

if @doType ='add' 
begin
    if @billRowOrder = 1
    begin
	   insert into sailBillCat(billId,makeDate,cusCode,makePerson,amount,quantity,billNo,initNoCancelAmt) 
		values (@billId,@billDate,@cusCode,@billMakePerson,@billAmt,@billQuantity,@billNo,@initNoCancelAmt)
	   if @@error<>0 
          set @result='13'
 
    end else
    begin
      if not exists(select * from sailBillCat where billId = @billId ) 
      begin
		insert into sailBillCat(billId,makeDate,cusCode,makePerson,amount,quantity,billNo,initNoCancelAmt) 
		values (@billId,@billDate,@cusCode,@billMakePerson,@billAmt,@billQuantity,@billNo,@initNoCancelAmt)
		if @@error<>0 
           set @result='13'
      end 

    end 
    insert into sailBillDet(billId,rowOrder,sourceBillId,sourceBillRowOrder,sourceType,iweight,amount,note)
	    values(@billId,@billRowOrder,@sourceBillId,@sourceBillRowOrder,@sourceBillType,@rowWeight,@rowAmt,@billNote)
    if @@error<>0 
          set @result='14'   
end
if @doType = 'upe'
begin
    if not exists(select * from sailBillCat where billId = @billId ) 
   begin
		insert into sailBillCat(billId,makeDate,cusCode,makePerson,amount,quantity,billNo,initNoCancelAmt) 
		values (@billId,@billDate,@cusCode,@billMakePerson,@billAmt,@billQuantity,@billNo,@initNoCancelAmt)
		if @@error<>0 
         		 set @result='13'
    end else
    begin
  	  update sailBillCat
   	 set makeDate =@billDate ,makePerson=@billMakePerson,
   	 amount=@billAmt,quantity=@billQuantity,cusCode = @cusCode,billNo=@billNo,
   	 initNoCancelAmt=case when isnull(sailBillCat.handCancelFlag,0)=1 then initNoCancelAmt else @initNoCancelAmt end
 	 where billId = @billId
   end   

if @@error<>0 
          set @result='15'
  if exists(select * from sailBillDet where billId = @billId and rowOrder = @billRowOrder)
  begin
    update sailBillDet
      set sourceBillId=@sourceBillId,sourceBillRowOrder=@sourceBillRowOrder,
      sourceType=@sourceBillType,iWeight=@rowWeight,amount=@rowAmt,note=@billNote
    where billId=@billId and rowOrder=@billRowOrder
    if @@error<>0 
          set @result='16'  
  end 
  else
  begin
    insert into sailBillDet(billId,rowOrder,sourceBillId,sourceBillRowOrder,sourceType,iWeight,amount,note)
	    values(@billId,@billRowOrder,@sourceBillId,@sourceBillRowOrder,@sourceBillType,@rowWeight,@rowAmt,@billNote) 
    if @@error<>0 
          set @result='17'
  end 
end
if @doType ='del'
begin
  delete from sailBillDet 
  where billId=@billId and rowOrder=@billRowOrder
  if @@error<>0 
          set @result='18'
  if not exists(select * from sailBillDet where billId = @billId )
  begin
    delete from sailBillCat 
    where billId=@billId 
   if @@error<>0 
      set @result='19'
  end 
  else
  begin
    update sailBillDet set rowOrder = rowOrder -1
    where billId=@billId and rowOrder>@billRowOrder
    update sailBillCat 
      set amount = (select SUM(amount) from sailBillDet where billId=@billId)
    where billId = @billId
    
  end
end
