-- dbo.edit_quInfo  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:48:01  modified=2022-10-06 10:04:16  params=20  encrypted=0
CREATE PROCEDURE [dbo].[edit_quInfo]
@wlxh 	varchar(30),
@rowOrder integer,
@iDate char(10),
@mainCus varchar(16),
@keywords varchar(100),
@makePerson varchar(16),
@info varchar(2000),
@initFileName varchar(60),
@ftpFileName varchar(30),
@dealType varchar(20),
@quanType varchar(16),
@gymc varchar(100),
@goodsPh varchar(200),
@dealInfo varchar(2000),
@dealPerson varchar(16),
@badQuan int ,
@totalQuan int,
@riskType varchar(8),
@jj char(3),
@result char(2) output 
as
if @jj='add' 
 begin
  insert into wlQuInfo(wlxh,rowOrder,iDate,mainCus,makePerson,info,dealType,keyWords,initFileName,ftpFileName,createDate,lastUpdateDate,
    quanType,gymc,goodsPh,dealInfo,dealPerson,badQuan,totalQuan,riskType) 
    values (@wlxh,@rowOrder,@iDate,@mainCus,@makePerson,@info,@dealType,@keyWords,@initFileName,@ftpFileName,
    CONVERT(varchar(30), GETDATE(), 120),CONVERT(varchar(30), GETDATE(), 120),@quanType,@gymc,@goodsPh,@dealInfo,@dealPerson,
    @badQuan,@totalQuan,@riskType)
 end
if @jj='upe'
   begin
    update  wlQuInfo 
       set iDate=@iDate,
	   mainCus=@mainCus,
	   makePerson=@makePerson,
	   dealType = @dealType,
       info=@info,
       keyWords=@keywords,
       initFileName=@initFileName,
       ftpFileName=@ftpFileName,
       lastUpdateDate=CONVERT(varchar(30), GETDATE(), 120),
       quanType=@quanType,goodsPh=@goodsPh,dealInfo=@dealInfo,
       dealPerson=@dealPerson,badQuan=@badQuan,totalQuan=@totalQuan,riskType=@riskType
     where wlxh = @wlxh and rowOrder = @rowOrder
     
   end
if @jj='aud' 
begin
  update  wlQuInfo 
       set 
	   dealType = @dealType,
       lastUpdateDate=CONVERT(varchar(30), GETDATE(), 120),
       dealInfo=@dealInfo,
       gymc=@gymc,
       dealPerson=@dealPerson,riskType=@riskType
     where wlxh = @wlxh and rowOrder = @rowOrder
end   
if @jj='del'
  begin
     delete wlQuInfo where wlxh = @wlxh and rowOrder = @rowOrder
  end
 if @@error<>0 
   begin
     set @result='00'
     return
   end
  else
   begin
    set @result='01'
    return
   end
