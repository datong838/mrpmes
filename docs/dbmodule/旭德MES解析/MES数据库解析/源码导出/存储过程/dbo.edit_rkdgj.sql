-- dbo.edit_rkdgj  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:47:59  modified=2016-04-06 10:58:22  params=6  encrypted=0


CREATE PROCEDURE [dbo].[edit_rkdgj]
@rkdh char(16),
@gjbs  char(2),
@kpkhdm char(16),
@wllx char(2),
@kpdate datetime,
@resuelt char(2) output
 AS
   update clrkdml set gjbs=@gjbs,kpkhdm=@kpkhdm ,wllx=@wllx ,kpdate=@kpdate where rkdh=@rkdh and rkly='01'


if @@error<>0 set @resuelt='00' else set @resuelt='01'
return

