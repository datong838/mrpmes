-- dbo.edit_zjd  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:48:01  modified=2016-04-06 10:58:23  params=7  encrypted=0






CREATE PROCEDURE [dbo].[edit_zjd]
@xzjddm char(16),
@xzjdmc char(50),
@xzjlx char(16),
@xzjdlr text,
@xzjfs char(4),
@jj char(3),
@result char(2) output 
as
if @jj='add' 
 begin
  insert into pubzjd(zjddm,zjdmc,zjlx,zjdlr,zjfs) values (@xzjddm,@xzjdmc,@xzjlx,@xzjdlr,@xzjfs)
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
  if @jj<>'del'
   begin
    update  pubzjd set zjddm=@xzjddm,zjdmc=@xzjdmc,zjlx=@xzjlx,zjdlr=@xzjdlr,zjfs=@xzjfs where ltrim(rtrim(zjddm))=ltrim(rtrim(@xzjddm))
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
     delete pubzjd where ltrim(rtrim(zjddm))=ltrim(rtrim(@xzjddm))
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
 end












