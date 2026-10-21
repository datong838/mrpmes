-- dbo.edit_fkrjz  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:47:56  modified=2016-04-06 10:58:22  params=15  encrypted=0


CREATE PROCEDURE [dbo].[edit_fkrjz]
@pjid char(16),
@khdm char(16),
@pjhm char(16),
@je   float,
@bz   char(2),
@hl   float,
@detail char(50),
@jsr  char(16),
@zdr  char(16),
@fsrq datetime,
@pjzl char(2),
@wllx char(2),
@yeswlkhl char(1),
@jj   char(3),
@result char(2) output
AS
if @jj='add'
  begin
    insert into fkrjz (pjid,khdm,pjhm,je,bz,hl,detail,jsr,zdr,fsrq,pjzl,wllx,yeswlkhl) values
                     (@pjid,@khdm,@pjhm,@je,@bz,@hl,@detail,@jsr,@zdr,@fsrq,@pjzl,@wllx,@yeswlkhl)
  end
if @jj='upe'
  begin
    update  fkrjz set khdm=@khdm,pjhm=@pjhm,je=@je,bz=@bz,hl=@hl,yeswlkhl=@yeswlkhl,
                        detail=@detail,jsr=@jsr,zdr=@zdr,fsrq=@fsrq,pjzl=@pjzl where pjid=@pjid and wllx=@wllx--wllx:01应收回笼，02应付付款
  end
if @jj='del'
  begin
   delete fkrjz where pjid=@pjid and wllx=@wllx
  end
if @@error<>0 set @result='00' else set @result='01'
return

