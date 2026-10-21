-- dbo.edit_yfwlztz  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:47:57  modified=2019-11-03 10:43:03  params=10  encrypted=0


CREATE PROCEDURE [dbo].[edit_yfwlztz]
@djid varchar(16),
@khdm varchar(16),
@zdrq datetime,
@zdr  varchar(16),
@je   float,
@yy   varchar(2),
@bz   varchar(200),
@wllx varchar(2),
@jj   varchar(3),
@result varchar(2) output 
AS
if @jj='add'
    insert yfwlztz(djid,khdm,zdrq,zdr,je,yy,wllx,bz) values (@djid,@khdm,@zdrq,@zdr,@je,@yy,@wllx,@bz)
if @jj='upe'
    update yfwlztz set khdm=@khdm,zdrq=@zdrq,zdr=@zdr,je=@je,yy=@yy, wllx=@wllx,bz=@bz 
    where djid=@djid 
if @jj='del' 
    delete yfwlztz where djid=@djid 
if @@error<>0  set @result='00' else set @result='01'
return

