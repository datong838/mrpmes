-- dbo.edit_outDoCapactiyPrice  [SQL_STORED_PROCEDURE]  created=2022-04-28 15:37:30  modified=2022-04-28 15:37:30  params=27  encrypted=0
create PROCEDURE [dbo].[edit_outDoCapactiyPrice]
@contractId int,
@costFlag int,
@cusMaterialFlag int,
@khdm varchar(16),
@wllb varchar(16),
@wlxh varchar(30),
@mzDown decimal(8,2),
@mzUp decimal(8,2),
@iColor varchar(60),
@iLengthDown decimal(8,2),
@iLengthUp decimal(8,2),
@surThickness varchar(60),
@gydm varchar(16),
@bzfs varchar(60),
@startDate datetime,
@endDate datetime,
@price decimal(10, 4),
@taxRate decimal(8, 1),
@jldw int,
@normalCapacity decimal(8, 1),
@maxCapacity decimal(8, 1),
@normalDeliverDays int,
@minDeliverDays int,
@note varchar(60),
@makePerson varchar(16),
@jj varchar(3),
@result char(2) output 
as
set @result='01'
if LTRIM(RTRIM(@khdm))=''
  set @khdm=null

if @jj='add' 
 begin
  insert into outDOcapacityPrice(contractId,costFlag,cusMaterialFlag,wllb,wlxh,icolor,surThickness,mzDown,mzUp,iLengthDown,iLengthUp,gydm,
    bzfs,khdm,startDate,endDate,price,taxRate,jldw,
             normalCapacity,maxCapacity,normalDeliverDays,minDeliverDays,note,makePerson,createDate,lastUpdateDate) values (
             @contractId,@costFlag,@cusMaterialFlag,@wllb,@wlxh,@iColor,@surThickness,@mzDown,@mzUp,@iLengthDown,@iLengthUp,@gydm,
             @bzfs,
             @khdm,@startDate,@endDate,@price,@taxRate,@jldw,
             @normalCapacity,@maxCapacity,@normalDeliverDays,@minDeliverDays,@note,@makePerson,
             CONVERT(varchar(30), GETDATE(), 120),CONVERT(varchar(30), GETDATE(), 120))
  if @@error<>0 
     set @result='05'
end
if @jj='upe'
begin
  update outDoCapacityPrice 
     set costFlag=@costFlag,cusMaterialFlag=@cusMaterialFlag,
      wllb=@wllb,wlxh=@wlxh,icolor=@iColor,surThickness=@surThickness,mzDown=@mzDown,mzUp=@mzUp,
      iLengthDown=@iLengthDown,iLengthUp=@iLengthUp,gydm=@gydm,
      bzfs=@bzfs,khdm=@khdm,startDate=@startDate,endDate=@endDate,
      price=@price,taxRate=@taxRate,jldw=@jldw,normalCapacity=@normalCapacity,maxCapacity=@maxCapacity,
      normalDeliverDays=@normalDeliverDays,minDeliverDays=@minDeliverDays,note=@note,makePerson=@makePerson,
      lastUpdateDate=CONVERT(varchar(30), GETDATE(), 120)
  where contractId = @contractId
  if @@error<>0 
    set @result='06'
            
end
if @jj='del'
begin
  delete from outDoCapacityPrice 
  where contractId=@contractId
  and ISNULL(busiCount,0)<=0
  if @@error<>0 
    set @result='07'

end