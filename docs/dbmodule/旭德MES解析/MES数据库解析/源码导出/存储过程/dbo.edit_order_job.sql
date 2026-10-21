-- dbo.edit_order_job  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:47:58  modified=2016-04-06 10:58:23  params=3  encrypted=0


CREATE PROCEDURE [dbo].[edit_order_job]
@pldh char(16),
@direction char(2), 
@result char(2) output
AS
 declare @oldzyid integer  
 declare @zyid integer
 declare @maxzyid integer
 select @oldzyid=zyid from pldml where pldh=@pldh 
 if @oldzyid=0
  begin
   set  @oldzyid=@zyid
  end      
 select @maxzyid=max(zyid) from pldml where pldh=@pldh 
 if @direction='dn'
   begin 
    set @zyid=@oldzyid+1
   end
 if @direction='up'
  begin
   set @zyid=@oldzyid-1
   if @zyid=0 
    begin  
     set @zyid=1
    end 
 end
 if @direction='ed'
  begin 
   set  @zyid=0
  end
if @direction='ff'
 begin   
  set @zyid=1 
 end
if @zyid>@maxzyid
 begin
  set  @zyid=@maxzyid
 end
 if @zyid<>0 
    begin 
       if @zyid>@oldzyid --调大
           update pldml set zyid=zyid-1 where zyid>@oldzyid and zyid<=@zyid  
        else  --调小
          update pldml set zyid=zyid+1 where zyid>=@zyid and zyid<@oldzyid  
    end
 else
  begin
   update pldml set zyid=zyid-1 where  zyid>1
  end 
  update pldml set zyid=@zyid where pldh=@pldh

 if @@error<>0
  set @result='00'
 else
  set @result='01'

