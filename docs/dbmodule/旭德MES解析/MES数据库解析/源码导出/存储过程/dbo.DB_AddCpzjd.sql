-- dbo.DB_AddCpzjd  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:47:58  modified=2016-04-06 10:58:23  params=14  encrypted=0






CREATE PROCEDURE [dbo].[DB_AddCpzjd]
@id integer,
--目录
@zjdh varchar(16),
@zjrq datetime,
@dbdh varchar(16),
@dfck varchar(16),
@zjlb varchar(10),
@zjr varchar(16),
--回写内容
@db varchar(16),
@cpdm varchar(16),
@sl float,
@hgsl float,
@bhgyy varchar(200),
@exists integer output,
@acc integer output
AS
declare @dcbm varchar(16)
declare @zjh varchar(100)
if(@id=1)
 begin
  if exists(select * from cpzj where zjdh=@zjdh)
    set @exists=1
  else
    set @exists=0
  if(@exists=0)
    begin
     insert into cpzj(zjdh,zjrq,dbdh,dfck,zjlb,zjr) values(@zjdh,@zjrq,@dbdh,@dfck,@zjlb,@zjr)
     set @acc=0
   end
  else
    set @acc=1
 end
else
 begin
  if exists(select * from cpdbdnr where dbdh=@db and cpdm=@cpdm and sl=@sl)
    set @exists=0
  else
    set @exists=1
  if(@exists=0)
    begin
      select @dcbm=drbmdm from cpdbdnr where dbdh=@db and cpdm=@cpdm and sl=@sl
      update cpdbdnr set hgsl=@hgsl,bhgyy=@bhgyy,zjdh='['+@zjdh+']' where dbdh=@db and cpdm=@cpdm and sl=@sl
      select @zjh=zjdh from cpdbdml where dbdh=@db and drbmdm=@dcbm
      update cpdbdml set hgsl=hgsl+@hgsl where dbdh=@db and drbmdm=@dcbm
      if patindex('%'+rtrim(@zjdh)+'%',@zjh)=0
      update cpdbdml set zjdh=rtrim(zjdh)+'['+@zjdh+']' where dbdh=@db and drbmdm=@dcbm
      update sczylnr set ywcsl=ywcsl+@hgsl where cpdm=@cpdm and bmdm=@dcbm
      set @acc=0
    end
  else
    set @acc=1
 end





















