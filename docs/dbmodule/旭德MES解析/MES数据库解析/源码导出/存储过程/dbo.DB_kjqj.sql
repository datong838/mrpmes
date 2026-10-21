-- dbo.DB_kjqj  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:48:00  modified=2016-04-06 10:58:23  params=4  encrypted=0





CREATE PROCEDURE [dbo].[DB_kjqj]
@cd integer,
@qj char(6),
@ksrq datetime,
@jsrq datetime
AS
if(@cd=1)
 delete from kjqj where qj=@qj and jz<>'1'
if not exists(select * from kjqj where qj=@qj)
  insert into kjqj(qj,ksrq,jsrq,jz) values(@qj,@ksrq,@jsrq,'0')
   




