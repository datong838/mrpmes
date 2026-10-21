-- dbo.edit_CarManage  [SQL_STORED_PROCEDURE]  created=2023-07-04 08:56:57  modified=2023-07-10 08:38:01  params=22  encrypted=0
CREATE PROCEDURE [dbo].[edit_CarManage]
@djid	varchar(16),
@busiDate	datetime,
@makePerson	varchar(16),
@cataNote	varchar(30),
@cx	int,
@startPosition	varchar(60)	,
@stratCompany	varchar(16)	,
@startPositionPhone varchar(60),
@endPositon	varchar(60)	,
@endCompany	varchar(16)	,
@endPositionPhone	varchar(60)	,
@carDetail	varchar(30)	,
@carNO	varchar(30)	,
@carPhone	varchar(60)	,
@carCompany	varchar(16)	,
@feelAmount	decimal(10, 2)	,
@relationDocId	varchar(60)	,
@salesPerson	varchar(16)	,
@note	varchar(60)	,
@iWeight decimal(8,0),
@jj varchar(3),
@result varchar(2) output 
as
set @result='01'
if @jj='add' 
 begin
   if @cx=1
   begin
     insert into carmanageCata(djid,busiDate,makePerson,createDate,updateDate,cataNote,carDetail,carNO,carPhone,carCompany)
       values(@djid,@busiDate,@makePerson,
       CONVERT(varchar(30), GETDATE(), 120),
       CONVERT(varchar(30), GETDATE(), 120),@cataNote,@carDetail,@carNO,@carPhone,@carCompany)
     if @@error<>0 
     begin
       set @result='00'
       return
     end
   end
  insert into carmanageDet(djid,cx,startPosition,startCompany,startPositionPhone,endPositon,endCompany,
        feelAmount,relationDocId,salesPerson,endPositionPhone,note,iWeight) values (
        @djid,@cx,@startPosition,@stratCompany,@startPositionPhone,@endPositon,@endCompany,
        @feelAmount,@relationDocId,@salesPerson,@endPositionPhone,@note,@iWeight
        )
   if @@error<>0 
   begin
     set @result='00'
     return
   end     
 end
 if @jj='upe' 
 begin
   update carmanageCata
     set busiDate=@busiDate,carCompany=@carCompany,
         updateDate=CONVERT(varchar(30), GETDATE(), 120),cataNote=@cataNote,
         carDetail=@carDetail,carNO=@carNO,carPhone=@carPhone 
   where djid=@djid 
   if @@error<>0 
   begin
     set @result='00'
     return
   end   
   if exists(select * from carmanageDet where djid=@djid and cx=@cx) 
   begin
     update carmanageDet
     set startPosition=@startPosition,startCompany=@stratCompany,startPositionPhone=@startPositionPhone,
         endPositon=@endPositon,endCompany=@endCompany,
        feelAmount=@feelAmount,relationDocId=@relationDocId,
        salesPerson=@salesPerson,endPositionPhone=@endPositionPhone,note=@note,iWeight=@iWeight
     where djid=@djid
           and cx=@cx   
   end 
   else
   begin
     insert into carmanageDet(djid,cx,startPosition,startCompany,startPositionPhone,endPositon,endCompany,
        feelAmount,relationDocId,salesPerson,endPositionPhone,note,iWeight) values (
        @djid,@cx,@startPosition,@stratCompany,@startPositionPhone,@endPositon,@endCompany,
        @feelAmount,@relationDocId,@salesPerson,@endPositionPhone,@note,@iWeight
        )
   end
   if @@error<>0 
   begin
     set @result='00'
     return
   end  
 end
 if @jj= 'del'
 begin
   delete from carmanageDet where  djid=@djid and cx=@cx
   if @@error<>0 
   begin
     set @result='00'
     return
   end  
   update carmanageDet 
     set cx=cx-1
   where djid=@djid and cx>@cx
   if @@error<>0 
   begin
     set @result='00'
     return
   end  
   if not exists(select * from carmanageDet where djid=@djid)
   begin
     delete from carmanageCata where djid=@djid
   end
   if @@error<>0 
   begin
     set @result='00'
     return
   end  
 
 end
 --更新目录
 update a
 set totalAmount=(
   select SUM(s1.feelAmount)
   from carManageDet s1
   where s1.djid=a.djid 
 ),
 totalWeight=(
  select SUM(s1.iWeight)
   from carManageDet s1
   where s1.djid=a.djid 
 )
 from carManageCata a
 where a.djid=@djid
 if @@error<>0 
 begin
   set @result='00'
   return
 end  













