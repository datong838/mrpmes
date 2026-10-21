-- dbo.DB_AddZJXX  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:47:59  modified=2016-04-06 10:58:22  params=10  encrypted=0






CREATE PROCEDURE [dbo].[DB_AddZJXX]
@zjdh varchar(16),
@shdh varchar(16),
@cldm varchar(16),
@sjsl float,
@hgsl float,
@zjr varchar(16),
@bhgyy varchar(200),
@ph char(16),
@exists integer output,
@acc integer output
AS
declare @cgh varchar(16)
declare @cou integer
declare @sl float
if exists(select * from clshdnr where shdh=@shdh and cldm=@cldm and sl=@sjsl)
 set @exists=0
else
 set @exists=1
begin tran
if (@exists=0)
 begin
  update clshdnr set hgsl=@hgsl,zlzt='02',zldh=@zjdh,zjr=@zjr,bhgyy=@bhgyy,ph=@ph where shdh=@shdh and cldm=@cldm and sl=@sjsl
 if not exists(select * from clshdnr where shdh=@shdh and zlzt='01') 
  update clshdml set zlzt='02',zjr=@zjr  where shdh=@shdh
  select @cou=count(*) from cljhcgdnr where cldm=@cldm and shdh like '%'+rtrim(@shdh)+'%'
  while @cou>0 begin
   select top 1 @cgh=cgdh,@sl=cgsl from cljhcgdnr where cldm=@cldm and shdh like '%'+rtrim(@shdh)+'%' and sjcgsl=0
   if(@hgsl-@sl)>0
    update cljhcgdnr set sjcgsl=@sl where cldm=@cldm and cgdh=@cgh
   else
    update cljhcgdnr set sjcgsl=@hgsl-@sl where cldm=@cldm and cgdh=@cgh
   update cljhcgdml set ycgje=ycgje+@sl*(select dj from clshdnr where shdh=@shdh and cldm=@cldm) where cgdh=@cgh
   set @cou=@cou-1
  end
  set @acc=0
 end

if (@@error<>0 or @acc<>0) goto Err_go
commit tran
return(0)
Err_go:
rollback tran
return(-1)





















