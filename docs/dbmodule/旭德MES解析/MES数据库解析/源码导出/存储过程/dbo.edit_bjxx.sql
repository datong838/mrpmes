-- dbo.edit_bjxx  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:48:01  modified=2026-01-17 02:01:41  params=34  encrypted=0
CREATE PROCEDURE [dbo].[edit_bjxx]
@bjdh varchar(16),
@prePriceFlag int,
@cx   integer,
@bjsj  datetime,
@wldm  varchar(30),
@pmno varchar(16),
@bjcz varchar(16),
@iColor varchar(60),
@iLength decimal(8,2),
@surThickness varchar(16),
@priceType int,
@prStartDate datetime,
@prEndDate datetime,
@prStartDateType int,
@prEndDateType int,
@prStartDateAdjust int,
@prEndDateAdjust int,
@gyDetails varchar(200),
@bzfs varchar(60),
@jldw varchar(10),
@materialPrice decimal(8,2),
@pressFee decimal(8,2),
@colorFee decimal(8,2),
@machinFee decimal(8,2),
@boxFee decimal(8,2),
@scrapRate decimal(8,2),
@totalFee decimal(12,5),
@khdm varchar(16),
@makePerson varchar(16),
@bz varchar(60),
@mz decimal(8,4),
@taxFlag int,
@jj varchar(3),
@result varchar(2) output 
as
set @result = '01'
if @jj='add'
begin
  insert into sailprice ( bjdh,prePriceFlag,cx,bjsj,wldm,pmno,bjcz,iColor,iLength,surThickness,priceType,
		prStartDate,prEndDate,prStartDateType,prEndDateType,prStartDateAdjust,prEndDateAdjust,gyDetails,
		bzfs,jldw,materialPrice,pressFee,colorFee,machinFee,boxFee,scrapRate,totalFee,khdm,makePerson,lastMakeDate,zt,bz,mz,taxFlag) values 
		 (@bjdh,@prePriceFlag,@cx,@bjsj,@wldm,@pmno,@bjcz,@iColor,@iLength,@surThickness,@priceType,
		@prStartDate,@prEndDate,@prStartDateType,@prEndDateType,@prStartDateAdjust,@prEndDateAdjust,@gyDetails,
		@bzfs,@jldw,@materialPrice,@pressFee,@colorFee,@machinFee,@boxFee,@scrapRate,@totalFee,
		@khdm,@makePerson,CONVERT(varchar(30), GETDATE(), 120),'01',@bz,@mz,@taxFlag)
  if @@error<>0 
  begin
    set @result='00'
  end 		
end
if @jj='upe'
begin
  if exists(select * from sailprice where bjdh=@bjdh and cx=@cx )
  begin
     update sailprice 
       set  prePriceFlag=@prePriceFlag,bjsj=@bjsj,wldm=@wldm,pmno=@pmno,bjcz=@bjcz,iColor=@iColor,iLength=@iLength,surThickness=@surThickness,priceType=@priceType,
		prStartDate=@prStartDate,prEndDate=@prEndDate,prStartDateType=@prStartDateType,prEndDateType=@prEndDateType,
		prStartDateAdjust=@prStartDateAdjust,prEndDateAdjust=@prEndDateAdjust,gyDetails=@gyDetails,
		bzfs=@bzfs,jldw=@jldw,materialPrice=@materialPrice,pressFee=@pressFee,
		colorFee=@colorFee,machinFee=@machinFee,boxFee=@boxFee,scrapRate=@scrapRate,totalFee=@totalFee,khdm=@khdm,
		makePerson=@makePerson,lastMakeDate=CONVERT(varchar(30), GETDATE(), 120),
		bz=@bz,mz=@mz,taxFlag=@taxFlag
	where bjdh=@bjdh and cx=@cx
  end
  else
  begin
    insert into sailprice ( bjdh,prePriceFlag,cx,bjsj,wldm,pmno,bjcz,iColor,iLength,surThickness,priceType,
		prStartDate,prEndDate,prStartDateType,prEndDateType,prStartDateAdjust,prEndDateAdjust,gyDetails,
		bzfs,jldw,materialPrice,pressFee,colorFee,machinFee,boxFee,scrapRate,totalFee,khdm,makePerson,lastMakeDate,zt,bz,mz,taxFlag) values 
		 (@bjdh,@prePriceFlag,@cx,@bjsj,@wldm,@pmno,@bjcz,@iColor,@iLength,@surThickness,@priceType,
		@prStartDate,@prEndDate,@prStartDateType,@prEndDateType,@prStartDateAdjust,@prEndDateAdjust,@gyDetails,
		@bzfs,@jldw,@materialPrice,@pressFee,@colorFee,@machinFee,@boxFee,
		@scrapRate,@totalFee,@khdm,@makePerson,CONVERT(varchar(30), GETDATE(), 120),'01',@bz,@mz,@taxFlag)
   end
   if @@error<>0 
   begin
      set @result='00'
   end
 end
 if @jj='del'
 begin
     delete sailprice 
     where bjdh=@bjdh and cx=@cx
     if @@error<>0 
     begin
       set @result='00'
     end
     update sailprice
       set cx=cx-1
     where bjdh=@bjdh and cx>@cx 
     if @@error<>0 
     begin
       set @result='00'
     end  
 end

 if @@error<>0 
 begin
   set @result='00'
 end
 return

