-- dbo.pld_statu  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:47:56  modified=2016-04-06 10:58:22  params=5  encrypted=0


CREATE PROCEDURE [dbo].[pld_statu]
@pldh char(16),
@pldcx integer,
@statu char(1),
@lx char(1),
@result char(2) output
AS
if @lx='1' --整张模式
  begin
       update pldml set finishyesornot=@statu where pldh=@pldh
       update pldnr set finishyesornot=@statu where pldh=@pldh
  end
if @lx='0' --行级模式
  begin
       update pldnr set finishyesornot=@statu where pldh=@pldh and cx=@pldcx
       if @statu='0' 
             update pldml set finishyesornot='0' where pldh=@pldh
       if @statu='1'
          begin
              if not exists( select * from pldnr where pldh=@pldh and finishyesornot='0' )
                   update pldml set finishyesornot='1' where pldh=@pldh

          end 
  end
if @@error<>0 set @result='00' else set @result='01'

