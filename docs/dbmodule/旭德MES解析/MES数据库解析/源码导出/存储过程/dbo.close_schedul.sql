-- dbo.close_schedul  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:48:00  modified=2022-05-26 16:23:36  params=6  encrypted=0
CREATE PROCEDURE [dbo].[close_schedul]
@wfddbh varchar(16),
@ddhc integer,
@gydm varchar(16),
@cpdm varchar(30),
@iState char(2),
@result char(2) output 
AS
  set @result = '01'
  update orderSchedulDetails
     set SchedulState = @iState
  where wfddbh = @wfddbh
             and ddhc = @ddhc
             and gydm=@gydm
             and cpdm=@cpdm
  if @@error<>0 
     set @result = '00'
 update khddcpzpgxb
   set iState = @iState
 where wfddbh = @wfddbh
            and ddhc = @ddhc
            and gydm=@gydm
             and cpdm=@cpdm
 if @@error <> 0
   set @result = '00'
/* 
update khddnr 
   set  zt = case when @istate = '02'  then '04'  else '05'  end
 where rtrim(wfddbh) = @wfddbh
            and cx =@ddhc 
 if @@error <> 0
   set @result = '00'

  if not exists( 
     select wfddbh
     from khddnr
     where   rtrim(wfddbh) = @wfddbh
                  and cx = @ddhc 
                  and zt = case when @istate = '02'  then '05'  else '04'  end
  )
   update khddml
    set zt =  case when @istate = '02'  then '04'  else '05'  end
   where   rtrim(wfddbh) = @wfddbh
*/
