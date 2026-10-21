-- dbo.get_serverdate  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:47:56  modified=2015-09-17 09:47:56  params=1  encrypted=0


CREATE PROCEDURE [dbo].[get_serverdate]
@result char(2) output
AS
select getdate() as serverdate
if @@error<>0 set @result='00' else set @result='01'
return

