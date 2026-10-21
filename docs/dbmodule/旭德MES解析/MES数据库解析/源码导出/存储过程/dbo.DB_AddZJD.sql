-- dbo.DB_AddZJD  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:48:00  modified=2016-04-06 10:58:23  params=8  encrypted=0






CREATE PROCEDURE [dbo].[DB_AddZJD]
@zjdh varchar(16),
@zjrq datetime,
@zjlb varchar(10),
@zjr varchar(16),
@gys varchar(16),
@shdh varchar(16),
@exists integer output,
@acc integer output
AS
if exists(select * from clzj where zjdh=@zjdh)
set @exists=1
else
set @exists=0
begin tran
if (@exists=0)
  insert into clzj(zjdh,zjrq,gys,shdh,zjlb,jsr) values(@zjdh,@zjrq,@gys,@shdh,@zjlb,@zjr)
  set @acc=0

if (@@error<.0 or @acc<>0) goto err_go
commit tran
return(0)
err_go:
rollback tran
return(-1)








