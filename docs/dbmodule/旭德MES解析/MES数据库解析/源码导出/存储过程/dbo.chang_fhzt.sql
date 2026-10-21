-- dbo.chang_fhzt  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:48:00  modified=2016-04-06 10:58:23  params=4  encrypted=0


CREATE PROCEDURE [dbo].[chang_fhzt]
@fhdh char(16),
@fhdcx integer,
@fhzt char(2),
@result char(2) output
 AS
update fhdnr set fhzt=@fhzt where fhdh=@fhdh and cx=@fhdcx
if @@error<>0  set @result='00' else set @result='01'
return

