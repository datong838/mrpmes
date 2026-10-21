-- dbo.edit_prate  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:48:00  modified=2016-04-06 10:58:23  params=7  encrypted=0


CREATE PROCEDURE [dbo].[edit_prate]
@goodscode char(30),
@occurdate   char(7),
@rate   float(8),
@makeoutperson char(30),
@remark   varchar(20),
@jj char(3),
@result char(2) output
 AS
if @jj='add'   
  begin
     insert into productionrate (goodscode,occurdate,rate,makeoutperson,remark) values (@goodscode,@occurdate,@rate,@makeoutperson,@remark)
 end
if @jj='upe'
  begin
      update  productionrate set rate=@rate,makeoutperson=@makeoutperson,remark=@remark where goodscode=@goodscode and occurdate=@occurdate
  end
if @jj='del'
  begin
    delete productionrate where goodscode=@goodscode and occurdate=@occurdate

  end
if @@error<>0 set @result='00' else set @result='01'
return

