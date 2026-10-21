-- dbo.edit_wlztz  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:48:01  modified=2020-01-15 14:40:47  params=12  encrypted=0



CREATE PROCEDURE [dbo].[edit_wlztz]
@djid char(16),
@khdm char(16),
@zdrq datetime,
@zdr  char(16),
@weight float,
@je   float,
@yy   char(2),
@bz   varchar(200),
@wllx char(1),
@payDate datetime,
@jj   char(3),
@result char(2) output 
AS
if @jj='add'
    insert wlztz(djid,khdm,zdrq,zdr,iWeight,je,yy,wllx,bz,payDate) values (@djid,@khdm,@zdrq,@zdr,@weight,@je,@yy,@wllx,@bz,@payDate)
if @jj='upe'
    update wlztz 
    set khdm=@khdm,zdrq=@zdrq,zdr=@zdr,je=@je,yy=@yy, wllx=@wllx,bz=@bz ,payDate = @payDate,
        iWeight=@weight 
    where djid=@djid and wllx=@wllx 
if @jj='del' 
    delete wlztz where djid=@djid  and wllx=@wllx
if @@error<>0  set @result='00' else set @result='01'
return




