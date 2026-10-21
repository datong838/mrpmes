-- dbo.DB_CLPDBXX  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:47:59  modified=2016-04-06 10:58:22  params=3  encrypted=0




CREATE PROCEDURE [dbo].[DB_CLPDBXX]
@sykjqj varchar(6),
@kjqj varchar(6),
@exists integer output
--@acc integer output
AS
declare @existskjqj integer
--在每月材料盘点表中是否存在上月的记录
if exists(select * from myclkcpdbml where kjqj=@sykjqj)
  begin
    set @exists=0 
    set @existskjqj=0
  end
else 
  set @existskjqj=1
--在期初材料盘点表中是否存在上月的记录
if(@existskjqj=1)
  if exists(select * from clpdbml where kjqj=@sykjqj)
    set @exists=0
  else
    set @exists=1
--开始事务
begin tran
if(@exists=0)  
  begin
    --从每月材料盘点表中取数
    if(@existskjqj=0)
      begin
        --更新上月目录期初数据
        select cldm,bmdm,@kjqj as kjqj,bykcsl as sykscl,bykcje as sykcje into #tmp 
           from myclkcpdbml where kjqj=@sykjqj and (bykcsl<>0 or bykcje<>0)
        insert myclkcpdbml(cldm,bmdm,kjqj,sykcsl,sykcje) select * from #tmp
        --更新上月内容期初数据
        select cldm,bmdm,@kjqj as kjqj,ph,bykcsl as sykscl into #tmp1 
           from myclkcpdbnr where kjqj=@sykjqj and bykcsl<>0
        insert myclkcpdbnr(cldm,bmdm,kjqj,ph,sykcsl,sykcje) select * from #tmp1
      end
     else
    --从期初材料盘点表中取数
      begin
        --更新上月目录期初数据
        select cldm,bmdm,@kjqj as kjqj,bykcgrsl as sykscl,bykcgrje as sykcje into #temp from clpdbml where bykcgrsl<>0
        insert myclkcpdbml(cldm,bmdm,kjqj,sykcsl,sykcje) select * from #temp
        --更新上月内容期初数据
        select cldm,bmdm,@kjqj as kjqj,ph,bykcgrsl as sykscl into #temp1 from clpdbnr where bykcgrsl<>0 
        insert myclkcpdbnr(cldm,bmdm,kjqj,ph,sykcsl) select * from #temp1
       end
--   set @acc=0
  end
  else
--    set @acc=1
if (@@error<>0) goto Err_go
 commit tran
 return(0)
Err_go:
 rollback tran
 return(-1)












