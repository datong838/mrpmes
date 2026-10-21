-- dbo.clear_czrz  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:48:00  modified=2024-08-01 19:50:44  params=3  encrypted=0


CREATE PROCEDURE [dbo].[clear_czrz]
@startdate datetime,
@enddate   datetime,
@result char(2) output
AS
delete czrz where xdatetime>@startdate and xdatetime<@enddate
if @@error<>0 set @result='00' else set @result='01'
return

