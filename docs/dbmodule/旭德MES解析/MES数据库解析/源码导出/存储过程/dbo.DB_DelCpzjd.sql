-- dbo.DB_DelCpzjd  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:47:58  modified=2016-04-06 10:58:23  params=3  encrypted=0






CREATE PROCEDURE [dbo].[DB_DelCpzjd]
@zjdh varchar(16),
@exists integer output,
@acc integer output
AS
declare @cou integer
declare @hgsl integer
declare @dbdh varchar(16)
declare @cpdm varchar(16)
declare @bmdm varchar(16)
declare @zjh varchar(100)
begin tran
  if exists(select * from cpzj where zjdh=@zjdh) and exists(select * from cpdbdnr where zjdh like '%'+rtrim(@zjdh)+'%')
    set @exists=0
  else
    set @exists=1
  if(@exists=0)
    begin
--删除产品质检单目录
      delete from cpzj where zjdh=@zjdh
--删除产品质检单的内容
      select @cou=count(*) from cpdbdnr where zjdh like '%'+rtrim(@zjdh)+'%'
      while @cou>0 
        begin
          select top 1 @dbdh=dbdh,@cpdm=cpdm,@hgsl=hgsl,@bmdm=dcbmdm from cpdbdnr where zjdh like '%'+rtrim(@zjdh)+'%' and hgsl>0
          update cpdbdnr set hgsl=0,zjdh='',bhgyy='' where zjdh like '%'+rtrim(@zjdh)+'%' and cpdm=@cpdm and dbdh=@dbdh
          update cpdbdml set hgsl=hgsl-@hgsl where dbdh=@dbdh
--修正调拨单目录的质检单号
     select @zjh=zjdh from cpdbdml where dbdh=@dbdh and dcbmdm=@bmdm
      if patindex('%'+rtrim(@zjdh)+'%',@zjh)>2
       begin
         set @zjh=substring(@zjh,1,patindex('%'+rtrim(@zjdh)+'%',@zjh)-2)+substring(@zjh,len(rtrim(@zjdh))+patindex('%'+rtrim(@zjdh)+'%',@zjh)+1,len(rtrim(@zjh))-(len(rtrim(@zjdh))+2))
       end
      else
       begin
         set @zjh=substring(@zjh,len(rtrim(@zjdh))+3,len(rtrim(@zjh))-(len(rtrim(@zjdh))+2))
       end
          update cpdbdml set zjdh=@zjh where dbdh=@dbdh and dcbmdm=@bmdm
          update sczylnr set ywcsl=ywcsl-@hgsl where cpdm=@cpdm and bmdm=@bmdm 
          set @cou=@cou-1
        end
      set @acc=0
    end
  else
    set @acc=1

if (@@error<.0 or @acc<.0)  goto Err_go
  commit tran
  return(0)

Err_go:
  rollback tran
  return(1)












