-- dbo.del_cpqcpdbml  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:47:58  modified=2016-04-06 10:58:23  params=2  encrypted=0






CREATE PROCEDURE [dbo].[del_cpqcpdbml] 
@xcpdm char(16),
@result char(2) output
AS
begin tran
delete cppdbnr where ltrim(rtrim(cpdm))=ltrim(rtrim(@xcpdm))
delete cppdbml where ltrim(rtrim(cpdm))=ltrim(rtrim(@xcpdm))
if @@error<>0
 begin 
  set @result='00'
  rollback tran
  return
 end
 else
  begin
   set @result='01'
   commit tran
   return
  end





