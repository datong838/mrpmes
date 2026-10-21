-- dbo.edit_wastAlRk  [SQL_STORED_PROCEDURE]  created=2016-04-04 20:03:11  modified=2016-04-06 10:58:23  params=20  encrypted=0


CREATE PROCEDURE [dbo].[edit_wastAlRk]
@djbh varchar(10),
@zdrdm varchar(16),
@gysdm varchar(16),
@fsrq varchar(10),
@carno varchar(16),
@bmdm varchar(16),
@totalWeight decimal(10,2),
@totalAmount decimal(10,2),
@cataBz varchar(60),
@cx int,
@clcz varchar(16),
@iColor varchar(30),
@stickDim decimal(6,1),
@iLength  decimal(6,1),
@iQuantity  int,
@iWeight decimal(10,2),
@price decimal(6,2),
@bz   varchar(60),
@jj varchar(3),
@result char(2) output 
as
set @result='01'
if @jj='add' 
begin
    if @cx  =1 
    begin
      insert into wasteAlRkCata(djbh,gysdm,fsrq,carno,bmdm,zdrdm,bz,totalWeight,totalAmount)
        values (@djbh,@gysdm,@fsrq,@carno,@bmdm,@zdrdm,@cataBz,@totalWeight,@totalAmount)
	  if @@error<>0 
        set @result='00'
    end
    insert into wasteAlRkDetails(djbh,cx,clcz,iColor,stickDim,iLength,iQuantity,iWeight,price,bz) values(
       @djbh,@cx,@clcz,@iColor,@stickDim,@iLength,@iQuantity,@iWeight,@price,@bz)
    if @@error<>0 
        set @result='00'
end
if @jj='upd'
begin
  update wasteAlRkCata
    set gysdm=@gysdm,fsrq=@fsrq,carno=@carno,bmdm=@bmdm,zdrdm=@zdrdm,bz=@cataBz,
        totalWeight=@totalWeight,totalAmount=@totalAmount
  where djbh = @djbh
  if @@error<>0 
     set @result='00'
  if exists(select * from wasteAlRkDetails where djbh = @djbh 
        and cx = @cx )
  begin
    update wasteAlRkDetails set clcz=@clcz,iColor=@iColor,stickDim=@stickDim,iLength=@iLength,
         iWeight=@iWeight,iQuantity=@iQuantity,price=@price,bz=@bz
    where djbh = @djbh 
        and cx = @cx
  end
  else
  begin
    insert into wasteAlRkDetails(djbh,cx,clcz,iColor,stickDim,iLength,iQuantity,iWeight,price,bz) values(
       @djbh,@cx,@clcz,@iColor,@stickDim,@iLength,@iQuantity,@iWeight,@price,@bz)
  end;

  if @@error<>0 
        set @result='00'
end 
if @jj='del'
begin
  delete from wasteAlRkDetails
  where djbh = @djbh 
        and cx = @cx
  if @@error<>0 
     set @result='00'
  update wasteAlRkDetails
   set cx =cx-1
  where djbh = @djbh 
        and cx > @cx
  if @@error<>0 
    set @result='00'
  if  not exists(select * from wasteAlRkDetails where djbh = @djbh)
  begin
    delete from wasteAlRkCata
    where djbh=@djbh
  end
  else
  begin
    update  wasteAlRkCata set totalWeight=
       (  select isnull(sum(iWeight),0) 
          from wasteAlRkDetails 
          where djbh=@djbh
            
       ), totalAmount=(  select round(isnull(sum(iWeight*price),0),2) 
          from wasteAlRkDetails 
          where djbh=@djbh
            
       )

    where djbh=@djbh
  end
  if @@error<>0 
   set @result='00'

end;


