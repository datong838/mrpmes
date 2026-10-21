-- dbo.edit_modelInOut  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:48:00  modified=2016-04-06 10:58:23  params=15  encrypted=0

CREATE PROCEDURE [dbo].[edit_modelInOut]
@djhm varchar(10) ,
@cx int,
@mjbh varchar(60) ,
@mjdm varchar(30) ,
@fsrq datetime,
@inorout int,
@finishDate datetime,
@fxyy varchar(100),
@amount decimal(7,2),
@jsr varchar(16) ,
@khdm varchar(16),
@bz  varchar(50),
@zdr varchar(16),
@type char(3),
@result char(2) output
AS
set @result = '00'
if @finishDate = '2000-01-01' 
  set @finishDate = null
if ltrim(rtrim(@khdm)) = '' 
  set @khdm  =null 
if ltrim(rtrim(@mjdm)) = '' 
  set @mjdm  =null 
if @type = 'add'
begin
  insert into modelInOut(mjbh,mjdm,djhm,cx,fsrq,inorout,finishdate,fxyy,amount,jsr,khdm,bz,zdr)
   values (@mjbh,@mjdm,@djhm,@cx,@fsrq,@inorout,@finishDate,@fxyy,@amount,@jsr,@khdm,@bz,@zdr)
  if @@error <> 0
    set @result = '01'  
end

if @type = 'upe'
begin
  if exists(
    select * 
    from modelInOut
    where djhm = @djhm
          and cx = @cx
  )
    update modelInOut
      set mjbh =  @mjbh ,mjdm = @mjdm ,
          fsrq = @fsrq ,inorout = @inorout,
          fxyy = @fxyy ,amount = @amount,finishDate = @finishDate ,jsr = @jsr,khdm = @khdm,bz = @bz,zdr = @zdr 
    where djhm = @djhm
          and cx = @cx
  else
    insert into modelInOut(mjbh,mjdm,djhm,cx,fsrq,inorout,finishDate,fxyy,amount,jsr,khdm,bz,zdr)
     values (@mjbh,@mjdm,@djhm,@cx,@fsrq,@inorout,@finishDate,@fxyy,@amount,@jsr,@khdm,@bz,@zdr)
  if @@error <> 0
    set @result = '01'  
end  

if @type = 'del'
begin
  delete from modelInOut
  where djhm = @djhm
       and cx = @cx
  if @@error <> 0
    set @result = '01'  
  update modelInOut
    set cx = cx - 1 
  where cx > @cx
        and djhm = @djhm
  if @@error <> 0 
    set @result = '01'

end 
return


