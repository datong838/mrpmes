-- dbo.edit_wlfl  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:47:56  modified=2016-04-06 10:58:23  params=4  encrypted=0


CREATE PROCEDURE [dbo].[edit_wlfl]
@rkdh char(16),
@cx integer,
@jj char(3),
@result char(2) output
AS
 if @jj='add'
     update clrkdnr set sffl='02'  where rkdh=@rkdh and cx=@cx and rkly='02'
 if @jj='del'
         update clrkdnr set sffl='01'  where rkdh=@rkdh and cx=@cx and rkly='02'
 if @@error<>0 
    set @result='00'
  else
   set @result='01'
 return

