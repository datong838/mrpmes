-- dbo.DB_EditCpzjd  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:47:58  modified=2016-04-06 10:58:23  params=10  encrypted=0






CREATE PROCEDURE [dbo].[DB_EditCpzjd]
@id integer,
--目录
@zjdh varchar(16),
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
declare @ysl float
if(@id=1)
 begin
  if exists(select * from cpzj where zjdh=@zjdh)
    set @exists=0
  else
    set @exists=1
  if(@exists=0)
    begin
     update cpzj set zjr=@zjr where zjdh=@zjdh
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
      select @ysl=hgsl from cpdbdnr where dbdh=@db and cpdm=@cpdm and sl=@sl
      select @dcbm=dcbmdm from cpdbdnr where dbdh=@db and cpdm=@cpdm and sl=@sl
      update cpdbdnr set hgsl=@hgsl,bhgyy=@bhgyy where dbdh=@db and cpdm=@cpdm and sl=@sl
      update cpdbdml set hgsl=hgsl+(@hgsl-@ysl),zjdh=rtrim(zjdh)+@zjdh where dbdh=@db
      update sczylnr set ywcsl=ywcsl+(@hgsl-@ysl) where cpdm=@cpdm and bmdm=@dcbm
      set @acc=0
    end
  else
    set @acc=1
 end

















