-- dbo.edit_dqxx  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:48:00  modified=2016-04-06 10:58:23  params=4  encrypted=0






CREATE PROCEDURE [dbo].[edit_dqxx]
@xdqdm char(16),
@xdqmc char(30),
@jj char(3),
@result char(2) output 
as
if @jj='add' 
 begin
  insert into pubdqxx(dqdm,dqmc) values (@xdqdm,@xdqmc)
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
    update  pubdqxx set dqdm=@xdqdm,dqmc=@xdqmc where ltrim(rtrim(dqdm))=ltrim(rtrim(@xdqdm))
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
     delete pubdqxx where ltrim(rtrim(dqdm))=ltrim(rtrim(@xdqdm))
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















