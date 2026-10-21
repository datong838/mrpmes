-- dbo.del_fhdml  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:48:00  modified=2016-04-06 10:58:23  params=2  encrypted=0






CREATE PROCEDURE [dbo].[del_fhdml]
@xfhdh char(16),
@result char(2) output
AS
delete fhdml where ltrim(rtrim(fhdh))=ltrim(rtrim(@xfhdh))
delete fhdnr where ltrim(rtrim(fhdh))=ltrim(rtrim(@xfhdh))
if @@error<>0   set @result='00' else   set @result='01'
return









