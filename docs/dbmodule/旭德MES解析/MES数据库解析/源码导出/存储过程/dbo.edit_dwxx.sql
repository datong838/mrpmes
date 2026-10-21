-- dbo.edit_dwxx  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:48:01  modified=2016-04-06 10:58:23  params=8  encrypted=0


CREATE PROCEDURE [dbo].[edit_dwxx] 
@xdwmc  char(60),
@xdwjc  char(60),
@xdz    char(60),
@xfzr   char(10),
@xdh    char(16),@xcz    char(16),
@kjqj   char(6),
@result char(2) output
AS
declare @jj integer
set @jj=0
set @result='00'
select @jj=count(*) from pubzcdw
if @jj=0 
 begin
  insert into pubzcdw(dwmc,dwjc,dz,dh,fzr,xfax,qysj) values (@xdwmc,@xdwjc,@xdz,@xdh,@xfzr,@xcz,@kjqj)
  if @@error<>0 
   begin
     set @result='00'
     return
   end
  else
   begin
    set @result='01'
    return
   end
 end
else
 begin
  update pubzcdw set dwmc=@xdwmc,dwjc=@xdwjc,dz=@xdz,dh=@xdh,fzr=@xfzr,xfax=@xcz,qysj=@kjqj
  if @@error<>0 
   begin
    set @result='00'
    return
   end
  else
   begin
     set @result='01'
     return
   end
 end





















