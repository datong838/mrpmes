-- dbo.DB_DelQCSHD  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:47:56  modified=2016-04-06 10:58:22  params=3  encrypted=0






CREATE PROCEDURE [dbo].[DB_DelQCSHD]
@shdbh varchar(16),
@exists integer output,
@acc integer output
AS
  if exists(select * from clshdml where shdh=@shdbh ) and exists(select * from clshdnr where shdh=@shdbh)
    set @exists=0
  else
    set @exists=1

    if (@exists=0)
      begin
        delete from clshdnr where shdh=@shdbh
        delete from clshdml where shdh=@shdbh
        set @acc=0
      end
    else
      set @acc=1







