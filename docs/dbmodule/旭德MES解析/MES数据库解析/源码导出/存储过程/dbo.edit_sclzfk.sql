-- dbo.edit_sclzfk  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:47:56  modified=2016-04-06 10:58:23  params=4  encrypted=0


CREATE PROCEDURE  [dbo].[edit_sclzfk]
@rkdh char(16),
@rkdcx integer,
@newlkbh   char(4),
@result char(2)  output
 AS
update clrkdnr set lkbh=@newlkbh where rkdh=@rkdh and cx=@rkdcx and rkly='02'
if @@error<>0 set @result='00'  else set @result='01'
return

