-- dbo.DB_CancelZJXX  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:47:59  modified=2016-04-06 10:58:22  params=7  encrypted=0






CREATE PROCEDURE [dbo].[DB_CancelZJXX]
@zjdh varchar(16),
@shdh varchar(16),
@cldm varchar(16),
@sjsl float,
@cx integer,
@exists integer output,
@acc integer output
AS
declare @cgh varchar(16)
if exists(select * from clshdnr where shdh=@shdh and cldm=@cldm and zlzt='02' and cx=@cx)
 set @exists=0 
else
 set @exists=1
begin tran
if (@exists=0)
 begin
  update clshdnr set hgsl=0,zlzt='01',zldh='',zjr='',bhgyy='' where shdh=@shdh and cldm=@cldm and cx=@CX
  if not exists(select * from clshdnr where shdh=@shdh and zlzt='02')
    update clshdml set zlzt='01',zjr=''  where shdh=@shdh
    select @cgh=cgdh from cljhcgdnr where cldm=@cldm and cgdh like rtrim((select cgdh from clshdnr where shdh=@shdh and cldm=@cldm))
    update cljhcgdnr set sjcgsl=sjcgsl-@sjsl where cldm=@cldm and cgdh=@cgh
    update cljhcgdml set ycgje=ycgje-@sjsl*(select dj from clshdnr where shdh=@shdh and cldm=@cldm) where cgdh=@cgh
    set @acc=0
 end

if (@@error<>0 or @acc<>0) goto Err_go
commit tran
return(0)
Err_go:
rollback tran
return(-1)
















