-- dbo.del_cpdbdml  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:47:58  modified=2016-04-06 10:58:23  params=3  encrypted=0






CREATE PROCEDURE [dbo].[del_cpdbdml]
@xdbdh char(16),
@xdrbmdm char(16),
@result char(2) output
AS
begin tran
delete cpdbdml where ltrim(rtrim(dbdh))=ltrim(rtrim(@xdbdh)) and ltrim(rtrim(drbmdm))=ltrim(rtrim(@xdrbmdm))
delete cpdbdnr where ltrim(rtrim(dbdh))=ltrim(rtrim(@xdbdh)) and ltrim(rtrim(drbmdm))=ltrim(rtrim(@xdrbmdm))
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






