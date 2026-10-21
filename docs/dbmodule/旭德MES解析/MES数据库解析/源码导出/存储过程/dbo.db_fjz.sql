-- dbo.db_fjz  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:47:59  modified=2016-04-06 10:58:22  params=3  encrypted=0


CREATE PROCEDURE [dbo].[db_fjz]
@kjqj char(6),
@exists integer output,
@acc integer output
AS
declare @ksrq datetime
declare @jsrq datetime
if exists(select * from kjqj where qj=@kjqj and jz>0)
  set @exists=0
else 
  set @exists=1
if(@exists=0) begin
  select @ksrq=ksrq,@jsrq=jsrq from kjqj where qj=@kjqj
  update wlpdjl  set jzbs='01' where @kjqj=tzkjqj
  update clckdml set jzzt='01' where lysj>=@ksrq and lysj<=@jsrq
  update clckdnr set jzzt='01' where lysj>=@ksrq and lysj<=@jsrq
  update clrkdml set jzzt='01' where rksj>=@ksrq and rksj<=@jsrq
  update clrkdnr set jzzt='01' from clrkdnr left join clrkdml on clrkdnr.rkdh=clrkdml.rkdh where clrkdml.rksj>=@ksrq and clrkdml.rksj<=@jsrq
  update xsfhdnr set jzzt='01' from xsfhdnr left join xsfhdml on xsfhdnr.xsfhdh=xsfhdml.xsfhdh
       where xsfhdml.fhrq>=@ksrq and xsfhdml.fhrq<=@jsrq
  update xsfhdml set jzzt='01' where    xsfhdml.fhrq>=@ksrq and xsfhdml.fhrq<=@jsrq
  update kjqj set jz=jz-1 where qj=@kjqj
  delete from myclkcpdbml where kjqj=@kjqj
  set @acc=0
end
else
 set @acc=1

