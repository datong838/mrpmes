-- dbo.edit_call  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:48:00  modified=2016-04-06 10:58:23  params=7  encrypted=0


CREATE PROCEDURE [dbo].[edit_call]
@lr text,
@fbr char(16),
@ydr char(16),
@fbsj datetime,
@rdbz char(2),
@xxid integer,
@result char(2) output 
as
declare @id integer
if @fbr<>'00000000'
 begin 
  select @id=isnull(max(xid),0)+1 from inforcall
  insert into inforcall (lr,fbr,ydr,fbsj,rdbz,xid ) values (@lr,@fbr,@ydr,@fbsj,@rdbz,@id)
 end
else
  begin
   update inforcall set rdbz=@rdbz where @xxid=xid
  end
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

















