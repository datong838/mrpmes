-- dbo.DB_CPPDSJ  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:47:58  modified=2016-04-06 10:58:23  params=4  encrypted=0




CREATE PROCEDURE [dbo].[DB_CPPDSJ]
@id integer,
@kjqj varchar(6),
@sykjqj varchar(6),
@exists integer output
ASbegin tran
if exists(select * from mykcpdb where kjqj=@kjqj)
  set @exists=1
else
  set @exists=0
if(@exists=0)
begin
 if(@id=2)
  begin
   select bmdm,cpdm,@kjqj as kjqj,bykcsl as sykcsl into #tmp from cppdbml where bykcsl<>0
   insert mykcpdb(cpdm,bmdm,kjqj,sykcsl) select cpdm,bmdm,kjqj,sykcsl from #tmp
  end
 else
  begin
   select bmdm,cpdm,@kjqj as kjqj,bykcsl as sykcsl into #tmp1 from mykcpdb where kjqj=@sykjqj and bykcsl<>0
   insert mykcpdb(cpdm,bmdm,kjqj,sykcsl) select cpdm,bmdm,kjqj,sykcsl from #tmp1
  end 
 end
if(@@error<>0) 
  goto Err_go

commit tran
return(0)

Err_go:
  rollback tran
  return(1)































