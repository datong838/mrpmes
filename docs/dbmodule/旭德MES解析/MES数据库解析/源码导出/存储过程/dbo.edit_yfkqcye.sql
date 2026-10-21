-- dbo.edit_yfkqcye  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:48:01  modified=2025-09-17 23:34:41  params=13  encrypted=0


CREATE PROCEDURE [dbo].[edit_yfkqcye]
@accsetId varchar(16),
@khdm varchar(16),
@zmye float,
@payAmount float,
@wjsye float,
@bz varchar(2),
@hl float,
@wllx varchar(2),
@initAccDate datetime,
@initBillDate datetime,
@iNote varchar(200),
@jj char(3),
@result char(2) output
AS
set @result='01'
if @jj='add'
 begin
  insert yfkqcye (accsetId,khdm,zmye,payAmount,wjsye,bz,hl,wllx,initAccDate,initBillDate,iNote) 
    values (@accsetId,@khdm,@zmye,@payAmount,@wjsye,@bz,@hl,'02',@initAccDate,@initBillDate,@iNote)
  if @@error<>0 set @result='00'
  update pubkhxx 
    set accYfkStartDate=@initAccDate
  where khdm=@khdm  
  if @@error<>0 set @result='00'  
 end
if @jj='upe'
  begin
   update yfkqcye 
     set zmye=@zmye,
         payAmount=@payAmount,
         wjsye=@wjsye,
         bz=@bz,
         hl=@hl,
         wllx='02',
         initAccDate = @initAccDate ,
         initBillDate = @initBillDate,inote=@iNote
   where khdm=@khdm
         and accsetId = @accsetId
   if @@error<>0 set @result='00'      
   update pubkhxx 
    set accYfkStartDate=@initAccDate
  where khdm=@khdm  
  if @@error<>0 set @result='00'      
  end
if @jj='del'
  begin
   delete yfkqcye where khdm=@khdm and accsetId = @accsetId
   if @@error<>0 set @result='00' 
  end
return

