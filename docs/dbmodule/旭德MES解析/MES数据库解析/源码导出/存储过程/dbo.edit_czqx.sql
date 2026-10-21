-- dbo.edit_czqx  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:48:01  modified=2026-04-18 08:00:34  params=11  encrypted=0


CREATE PROCEDURE [dbo].[edit_czqx]
@xuserid varchar(16),
@xusename varchar(16),
@xuseqx varchar(300),
@xworkerid char(16),
@computer1 varchar(60),
@computer2 varchar(60),
@computer3 varchar(60),
@samePerson varchar(16),
@barCode varchar(10),
@jj char(3),
@result char(2) output 
as
if @jj='add' 
 begin
  insert into sys_czy(userid,usename,useqx,workerid,computer1,computer2,computer3,samePerson,barCode)
   values (@xuserid,@xusename,@xuseqx,@xworkerid,@computer1,@computer2,@computer3,@samePerson,@barCode)
 end
if @jj='pow'
   begin
      update  sys_czy 
        set userid=@xuserid,usename=@xusename,useqx=@xuseqx,
        computer1=@computer1,computer2=@computer2,computer3=@computer3,samePerson=@samePerson ,barCode=@barCode
        where workerid=@xworkerid
   end
if @jj='upe'
begin
  update  sys_czy set userid=@xuserid,usename=@xusename where workerid=@xworkerid
end   
if @jj='del'
    begin
     delete sys_czy where ltrim(rtrim(workerid))=ltrim(rtrim(@xworkerid))
    end
if @jj='stp'
begin
  update sys_czy  
  set stopflag=1,samePerson=null,
      useqx='0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000'
      +'00000000000000000000000000000000000000000000000' 
  where ltrim(rtrim(workerid))=ltrim(rtrim(@xworkerid))
end  
if @jj='ok'
begin
  update sys_czy
    set stopflag=0
   where ltrim(rtrim(workerid))=ltrim(rtrim(@xworkerid))  
    
end  
if @@error<>0  set @result='00' else  set @result='01'
return

