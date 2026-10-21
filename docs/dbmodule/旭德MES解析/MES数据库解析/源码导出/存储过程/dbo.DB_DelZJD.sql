-- dbo.DB_DelZJD  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:47:59  modified=2016-04-06 10:58:22  params=3  encrypted=0



CREATE PROCEDURE [dbo].[DB_DelZJD]
@zjdh varchar(15),
@exists integer output,
@acc integer output
AS
declare @cou integer
declare @cou1 integer
declare @cgh varchar(16)
declare @shdh varchar(16)
declare @cldm varchar(16)
declare @dj float
declare @sl float

if exists(select * from clzj where zjdh=@zjdh)
  set @exists=0
else
  set @exists=1

begin tran
if (@exists=0)
  begin
    delete from clzj where zjdh=@zjdh
    select @cou=count(*) from clshdnr where zldh=@zjdh
    while(@cou>0)
     begin
       select top 1 @shdh=shdh,@cgh=cgdh,@cldm=cldm,@dj=dj,@sl=hgsl from clshdnr where zldh=@zjdh AND HGSL>0
--删除收货单内容的信息
       update clshdnr set zlzt='01',zldh='',hgsl=0,zjr='',bhgyy='' where shdh=@shdh and cldm=@cldm
--删除采购信息中的数据
--       update cljhcgdnr set sjcgsl=sjcgsl-@sl where cldm=@cldm and cgdh=@cgh
--       update cljhcgdml set ycgje=ycgje-@sl*@dj where cgdh=@cgh
         select @cou1=count(*) from cljhcgdnr where cldm=@cldm and shdh like '%'+rtrim(@shdh)+'%'
	  while @cou1>0 begin
	   select top 1 @cgh=cgdh,@sl=cgsl from cljhcgdnr where cldm=@cldm and shdh like '%'+rtrim(@shdh)+'%' and sjcgsl>0
	   update cljhcgdnr set sjcgsl=0 where cldm=@cldm and cgdh=@cgh
	   update cljhcgdml set ycgje=ycgje-@sl*(select dj from clshdnr where shdh=@shdh and cldm=@cldm) where cgdh=@cgh
 	  set @cou1=@cou1-1
 	 end
--删除收货单目录中的信息
       if not exists(select * from clshdnr where shdh=@shdh and zlzt='02')
         update clshdml set zlzt='01',zjr='' where shdh=@shdh
      set @cou=@cou-1
     end
     
    set @acc=0
  end
 if (@@error<.0 or @acc<>0) goto err_go
   commit tran
   return(0)
 err_go:
   rollback tran
   return(-1)




















