-- dbo.edit_wastOut  [SQL_STORED_PROCEDURE]  created=2016-04-04 16:39:29  modified=2016-04-06 10:58:23  params=16  encrypted=0


CREATE PROCEDURE [dbo].[edit_wastOut]
@djbh varchar(10),
@zdrdm varchar(16),
@gysdm varchar(16),
@fsrq varchar(10),
@carno varchar(16),
@bmdm varchar(16),
@totalWeight decimal(10,2),
@cataBz varchar(60),
@cx int,
@clcz varchar(16),
@iColor varchar(30),
@produceRate  decimal(6,2),
@iWeight decimal(10,2),
@bz   varchar(60),
@jj varchar(3),
@result char(2) output 
as
set @result='01'
if @jj='add' 
begin
    if @cx  =1 
    begin
      insert into wasteOutCata(djbh,gysdm,fsrq,carno,bmdm,zdrdm,bz,totalWeight)
        values (@djbh,@gysdm,@fsrq,@carno,@bmdm,@zdrdm,@cataBz,@totalWeight)
	  if @@error<>0 
        set @result='00'
    end
    insert into wasteOutDetails(djbh,cx,clcz,iColor,produceRate,iWeight,bz) values(
       @djbh,@cx,@clcz,@iColor,@produceRate,@iWeight,@bz)
    if @@error<>0 
        set @result='00'
end
if @jj='upd'
begin
  update wasteOutCata
    set gysdm=@gysdm,fsrq=@fsrq,carno=@carno,bmdm=@bmdm,zdrdm=@zdrdm,bz=@cataBz,totalWeight=@totalWeight
  where djbh = @djbh
  if @@error<>0 
     set @result='00'
  if exists(select * from wasteOutDetails where djbh = @djbh 
        and cx = @cx )
  begin
    update wasteOutDetails set clcz=@clcz,iColor=@iColor,produceRate=@produceRate,iWeight=@iWeight,bz=@bz
    where djbh = @djbh 
        and cx = @cx
  end
  else
  begin
    insert into wasteOutDetails(djbh,cx,clcz,iColor,produceRate,iWeight,bz) values(
       @djbh,@cx,@clcz,@iColor,@produceRate,@iWeight,@bz)
  end;

  if @@error<>0 
        set @result='00'
end 
if @jj='del'
begin
  delete from wasteOutDetails
  where djbh = @djbh 
        and cx = @cx
  if @@error<>0 
     set @result='00'
  update wasteOutDetails
   set cx =cx-1
  where djbh = @djbh 
        and cx > @cx
  if @@error<>0 
    set @result='00'
  if  not exists(select * from wasteOutDetails where djbh = @djbh)
  begin
    delete from wasteOutCata
    where djbh=@djbh
  end
  else
  begin
    update  wasteOutCata set totalWeight=
       (  select isnull(sum(iWeight),0) 
          from wasteOutDetails 
          where djbh=@djbh
            
       ) 
    where djbh=@djbh
  end
  if @@error<>0 
   set @result='00'

end;
