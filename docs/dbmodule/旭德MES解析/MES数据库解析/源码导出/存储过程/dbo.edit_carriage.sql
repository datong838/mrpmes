-- dbo.edit_carriage  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:47:56  modified=2016-04-06 10:58:22  params=13  encrypted=0


CREATE PROCEDURE [dbo].[edit_carriage]
@destination  char(16) ,              --目的地,
@objectcustomer char(16),         -- 目的客户,
@tonnage   float(8),                    -- 吨位    
@freightage float(8),                   --运费,
@seller        char(16),                 -- 销售员,
@remark     char(30) ,                -- 备注,
@billid         char(16),                 --票据号码,
@carrier      char(16),                 -- 承运人,
@makeoutperson char(16),       --制单人
@iorder   integer ,                   -- 次序
@makeoutdate datetime,
@jj             char(3),
@result     char(2)  output
 AS
if @jj='add' 
   begin
     insert into carriage_details (destination ,objectcustomer ,tonnage ,freightage ,seller,remark,billid,carrier,makeoutperson ,iorder,makeoutdate)
                                    values(@destination ,@objectcustomer ,@tonnage ,@freightage ,@seller,@remark,@billid,@carrier,@makeoutperson ,@iorder,@makeoutdate)
  

  end
if @jj='upe'
   begin
     update carriage_details set  destination=@destination, objectcustomer =@objectcustomer ,tonnage =@tonnage,freightage=@freightage, 
                                                 seller=@seller, remark=@remark,carrier=@carrier,makeoutperson=@makeoutperson,makeoutdate=@makeoutdate  where billid=@billid and iorder=@iorder
    if not exists( select billid from carriage_details where billid=@billid and iorder=@iorder )
          insert into carriage_details (destination ,objectcustomer ,tonnage ,freightage ,seller,remark,billid,carrier,makeoutperson ,iorder,makeoutdate)
                                    values(@destination ,@objectcustomer ,@tonnage ,@freightage ,@seller,@remark,@billid,@carrier,@makeoutperson ,@iorder,@makeoutdate)
  
         

  end
if @jj='del'
   begin
       delete carriage_details  where billid=@billid and iorder=@iorder
       update carriage_details set iorder=iorder-1 where iorder>@iorder  and billid=@billid
   end
if @@error<>0 set @result='00' else set @result='01'
return

