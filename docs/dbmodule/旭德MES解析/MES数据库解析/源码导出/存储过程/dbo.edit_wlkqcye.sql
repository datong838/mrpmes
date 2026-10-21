-- dbo.edit_wlkqcye  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:48:01  modified=2016-04-06 10:58:23  params=8  encrypted=0


CREATE PROCEDURE [dbo].[edit_wlkqcye]
@khdm char(16),
@zmye float,
@wjsye float,
@bz char(2),
@hl float,
@wllx char(2),
@jj char(3),
@result char(2) output
AS
if @jj='add'
 begin
  insert wlkqcye (khdm,zmye,wjsye,bz,hl,wllx) values (@khdm,@zmye,@wjsye,@bz,@hl,@wllx)
 end
if @jj='upe'
  begin
   update wlkqcye set zmye=@zmye,wjsye=@wjsye,bz=@bz,hl=@hl,wllx=@wllx where khdm=@khdm
  end
if @jj='del'
  begin
   delete wlkqcye where khdm=@khdm
  end
if @@error<>0 set @result='00' else set @result='01'
return



