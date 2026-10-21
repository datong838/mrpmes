-- dbo.edit_sccl  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:48:00  modified=2016-04-06 10:58:23  params=7  encrypted=0


CREATE PROCEDURE [dbo].[edit_sccl]
@cpdm char(30),
@hc integer,
@bzcl float,
@zhcl float,
@bzgs float,
@czgrs integer,
@result char(2) output 
as
update pubcpzpgxb set bzcl=@bzcl,bzgs=@bzgs,czgrs=@czgrs,zhcl=@zhcl where cpdm=@cpdm and hc=@hc
if @@error<>0
  begin
   set @result='00'
  end
 else
  begin
   set @result='01' 
  end
return



