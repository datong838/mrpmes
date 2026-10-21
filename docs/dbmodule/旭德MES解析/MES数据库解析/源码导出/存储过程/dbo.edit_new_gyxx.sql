-- dbo.edit_new_gyxx  [SQL_STORED_PROCEDURE]  created=2023-12-19 19:08:01  modified=2024-08-07 13:46:02  params=19  encrypted=0
CREATE PROCEDURE [dbo].[edit_new_gyxx]
@xgydm varchar(16),
@endGydm varchar(16),
@xgymc varchar(30),
@otherName varchar(30),
@bmGroupCode varchar(16),
@xbzsl integer,
@xzylx varchar(2),
@gyOrder integer,
@costDay decimal(3,1),
@cutFlag int,
@surfaceFlag int,
@machineFlag int,
@stopFlag int,
@boxFlag int,
@transTime decimal(8,2),
@noPmDevice int,
@gylbmc varchar(16),
@jj varchar(3),
@result varchar(2) output 
as
set @result = '01'
declare @oldGyOrder int
declare @gylbId int
if @endGydm=''
  set @endGydm=null 
set @gylbId=(select top 1 gylbId from pubgylb where gylbmc=@gylbmc) 
if @jj='add' 
 begin
  update pubgyxx set gyOrder = gyOrder + 1 where gyOrder >= @gyOrder  
  insert into pubgyxx(gydm,endGydm,gymc,otherName,bmGroupCode,bzsl,zylx,gyOrder,costDay,
    cutFlag,surfaceFlag,machineFlag,stopFlag,boxFlag,transTime,noPmDevice,gylbId) values 
    (@xgydm,@endGydm,@xgymc,@otherName,@bmGroupCode,@xbzsl,@xzylx,@gyOrder,@costDay,@cutFlag,
    @surfaceFlag,@machineFlag,@stopFlag,@boxFlag,@transTime,@noPmDevice,@gylbId)
     if @@error<>0 
     set @result='0b'
end
if @jj='upe'
   begin
    select @oldGyOrder = gyOrder 
    from pubgyxx 
    where gydm = @xgydm
    update pubgyxx set gyOrder = gyOrder - 1 where gyOrder > @oldGyOrder 
    update pubgyxx set gyOrder = gyOrder + 1 where gyOrder >= @gyOrder 
    update  pubgyxx 
       set gydm=@xgydm,gymc=@xgymc,otherName=@otherName,endGydm=@endGydm,
             bmGroupCode=@bmGroupCode,bzsl=@xbzsl,cutFlag=@cutFlag,surfaceFlag=@surfaceFlag,
             zylx=@xzylx,gyOrder = @gyOrder,costDay = @costDay,
             noPmDevice=@noPmDevice,gylbId=@gylbId,
             machineFlag=@machineFlag,stopFlag=@stopFlag,boxFlag=@boxFlag,transTime=@transTime
     where ltrim(rtrim(gydm))=ltrim(rtrim(@xgydm))
     if @@error<>0 
       set @result='0c'
   end
if @jj='del'
  begin
     delete pubgyxx where ltrim(rtrim(gydm))=ltrim(rtrim(@xgydm))
     if @@error<>0 
       set @result='0e'
     update pubgyxx set gyOrder = gyOrder - 1 where gyOrder > @gyOrder
     if @@error<>0 
       set @result='0d'
  end
 if @@error<>0 
     set @result='0f'
     
  
