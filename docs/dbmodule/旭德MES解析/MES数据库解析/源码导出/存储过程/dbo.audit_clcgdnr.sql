-- dbo.audit_clcgdnr  [SQL_STORED_PROCEDURE]  created=2018-05-03 21:57:41  modified=2018-05-03 21:57:41  params=5  encrypted=0


CREATE PROCEDURE [dbo].[audit_clcgdnr]
@xcgdh char(16),
@cx int,
@userCode varchar(16),
@jj char(3),
@result char(2) output 
as
if @jj = 'ok'
begin
  update cljhcgdnr
    set cgzt='01',lastMakeDate=GETDATE(),lastMakePerson=@userCode
  where cgdh=@xcgdh
        and cx =@cx   
end 
if @jj = 'bh'
begin
  update cljhcgdnr
    set cgzt='02',lastMakeDate=GETDATE(),lastMakePerson=@userCode
  where cgdh=@xcgdh
        and cx =@cx   
end 

if @jj='zf' 
 begin
   update cljhcgdnr
    set cgzt='03',lastMakeDate=GETDATE(),lastMakePerson=@userCode
  where cgdh=@xcgdh
        and cx =@cx 
 end
if @jj='gb' 
 begin
   update cljhcgdnr
    set cgzt='04',lastMakeDate=GETDATE(),lastMakePerson=@userCode
  where cgdh=@xcgdh
        and cx =@cx 
 end 
if @@error<>0   set @result='00'  else   set @result='01'


