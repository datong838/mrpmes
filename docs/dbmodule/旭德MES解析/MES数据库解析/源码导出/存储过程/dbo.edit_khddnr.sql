-- dbo.edit_khddnr  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:47:59  modified=2026-01-17 02:45:57  params=50  encrypted=0
CREATE PROCEDURE  [dbo].[edit_khddnr]
@pricePlatform int,
@xkhddbh varchar(60),
@khddnrKhddbh varchar(60),
@xwfddbh varchar(16),
@xkhdm   varchar(16),
@xdhfs   char(2),
@xdhsj   date,
@xjhsj   date,
@xcpdm   varchar(30), 
@pmno  varchar(60),
@lenErrScope varchar(60),
@quantityControl varchar(60),
@xdhsl   float,
@xbz     varchar(200),
@xcx     integer,
@xzt     varchar(2),
@hssl    float,
@alPrice float,
@pmFee float,
@dhjg    decimal(12,5),
@bzfa  varchar(120),
@bzyq  varchar(16),
@ydyq  char(10),
@syjl  char(2),
@zdrdm varchar(16),
@clcz varchar(16),
@czbq varchar(16),
@hjzt char(2),
@mbzs integer,
@iColor varchar(60),
@iLength float,
@khcpdm varchar(60),
@khcpmc varchar(60),
@surThickness  varchar(60),
@surLevel    varchar(60),
@sourceType int,
@cutFlag int,
@priceType int,
@prStartDate datetime,
@prEndDate datetime,
@prStartDateType int,
@prEndDateType int,
@prStartDateAdjust int,
@prEndDateAdjust int,
@groupCx int,
@mz decimal(8,4),
@heatTreat varchar(16),
@taxFlag int,
@jj char(3),
@result char(2) output 
as
declare @errcount int
declare @oderPayDetCx int
if @khddnrKhddbh='' 
  set @khddnrKhddbh= @xkhddbh
  
if @prStartDate = '2000-01-01' 
  set @prStartDate = null
if @prEndDate = '2000-01-01'
  set @prEndDate = null
--强制转换成大写
set @xcpdm=rtrim(UPPER(@xcpdm))
set @errcount=0
if @jj='add' 
 begin
    if @xcx=1    
    begin
       insert into khddml (pricePlatform,khddbh,wfddbh,khdm,dhfs,dhsj,jhsj,dhzjs,zt,zdrdm,gyzt,sourceType,orderTaxFlag) 
         values (@pricePlatform,@xkhddbh,@xwfddbh,@xkhdm,@xdhfs,@xdhsj,@xjhsj,@xdhsl,@xzt,@zdrdm,'01',@sourceType,@taxFlag)
       if @@error<>0
       begin 
         set @errcount=1
         return
       end
    end  
   insert into khddnr(khddbh,wfddbh,dhfs,jhsj,cpdm,pmno,lenErrScope,quantityControl,dhsl,bz,cx,zt,hssl,
      orderAlPrice,pmFee,dhjg,bzfa,bzyq,ydyq,syjl,bjcz,clcz,
      hjzt,mbzs,gyzt,iColor,iLength,khcpdm,khcpmc,surthickness,surLevel,cutFlag,priceType,
		prStartDate,prEndDate,prStartDateType,prEndDateType,prStartDateAdjust,prEndDateAdjust,groupCx,mz,heatTreat,roadMapCheck)
     values (@khddnrKhddbh,@xwfddbh,@xdhfs,@xjhsj,@xcpdm,@pmno,@lenErrScope,@quantityControl,
                  @xdhsl,@xbz,@xcx,'01',@hssl,@alPrice,@pmFee,
                  @dhjg,@bzfa,@bzyq,@ydyq,@syjl,@clcz,@czbq,@hjzt,@mbzs,'01',
                  @iColor,@iLength,@khcpdm,@khcpmc,@surthickness,@surLevel,@cutFlag,@priceType,
				  @prStartDate,@prEndDate,@prStartDateType,@prEndDateType,
				  @prStartDateAdjust,@prEndDateAdjust,@groupCx,@mz,@heatTreat,1)
   if @@error<>0 set @errcount=1
   update  khddml set dhzjs=
   (  select isnull(sum(hssl),0) 
      from khddnr 
      where ltrim(rtrim(wfddbh))=ltrim(rtrim(@xwfddbh))
            and priceType <> 0
   ) ,
  dhzzl=
   (  select isnull(sum(dhsl),0) 
      from khddnr 
      where ltrim(rtrim(wfddbh))=ltrim(rtrim(@xwfddbh))
            and priceType <> 0
   )
   where ltrim(rtrim(wfddbh))=ltrim(rtrim(@xwfddbh)) 
   if @@error<>0 set @errcount=1
   --orderPayDet
   select @oderPayDetCx = isnull(max(row),0)+1 from orderPayDet where wfddbh= @xwfddbh and cx = @xcx
   insert into orderPayDet(wfddbh,cx,row,zdrdm,jhsj) values(@xwfddbh,
    @xcx,@oderPayDetCx,@zdrdm,@xjhsj)
   if @@error<>0 set @errcount=1
 end
if @jj='upe'
   begin
      if exists (select wfddbh from khddnr where wfddbh=@xwfddbh and cx=@xcx ) 
          begin
              update  khddnr
                   set khddbh=@khddnrKhddbh,  syjl=@syjl,ydyq=@ydyq,bzyq=@bzyq,bzfa=@bzfa ,
                          hssl=@hssl,orderAlPrice=@alPrice,pmFee=@pmFee,dhjg=@dhjg,dhfs=@xdhfs,
                          jhsj=@xjhsj,cpdm=@xcpdm,dhsl=@xdhsl,bz=@xbz ,
                          bjcz = @clcz , clcz=@czbq,hjzt = @hjzt ,mbzs = @mbzs ,
					      iColor = @iColor ,iLength = @iLength ,cutFlag = @cutFlag,
						  khcpdm=@khcpdm,khcpmc=@khcpmc,surthickness=@surThickness,
                          surLevel=@surLevel,priceType=@priceType,
						  prStartDate=@prStartDate,prEndDate=@prEndDate,prStartDateType=@prStartDateType,
                          prEndDateType=@prEndDateType,prStartDateAdjust=@prStartDateAdjust,prEndDateAdjust=@prEndDateAdjust,
                          groupCx = @groupCx,mz=@mz,heatTreat=@heatTreat,
                          pmno=@pmno,lenErrScope=@lenErrScope,quantityControl=@quantityControl,roadMapCheck=1
              where ltrim(rtrim(wfddbh))=ltrim(rtrim(@xwfddbh)) and  @xcx=cx
              if @@error<>0 set @errcount=1
          end
         else
          begin
              insert into khddnr(hssl,orderAlPrice,pmfee,dhjg,khddbh,wfddbh,dhfs,jhsj,cpdm,pmno,lenErrScope,quantityControl,
                  dhsl,bz,cx,zt,bzfa,bzyq,ydyq,syjl,
                  bjcz,clcz,hjzt,mbzs,gyzt,iColor,iLength,khcpdm,khcpmc,
                  surthickness,surLevel,cutFlag,priceType,
                  prStartDate,prEndDate,prStartDateType,prEndDateType,prStartDateAdjust,
                  prEndDateAdjust,groupCx,mz,heatTreat,roadMapCheck)
                values (@hssl,@alPrice,@pmfee,@dhjg,@khddnrKhddbh,@xwfddbh,@xdhfs,@xjhsj,@xcpdm,
                   @pmno,@lenErrScope,@quantityControl,@xdhsl,@xbz,
                   @xcx,'01',@bzfa,@bzyq,@ydyq,@syjl,@clcz,@czbq,@hjzt,@mbzs,'01',@iColor,@iLength,@khcpdm,
                   @khcpmc,@surthickness,@surLevel,@cutFlag,@priceType,
                   @prStartDate,@prEndDate,@prStartDateType,@prEndDateType,@prStartDateAdjust,
                   @prEndDateAdjust,@groupCx,@mz,@heatTreat,1)
              if @@error<>0 set @errcount=1
          end
   
      update  khddml set dhzjs=
       (  select isnull(sum(hssl),0) 
          from khddnr 
          where ltrim(rtrim(wfddbh))=ltrim(rtrim(@xwfddbh))
            and priceType <> 0
       ),
       dhzzl=
		(  select isnull(sum(dhsl),0) 
			from khddnr 
			 where ltrim(rtrim(wfddbh))=ltrim(rtrim(@xwfddbh))
            and priceType <> 0
		 )  
      where ltrim(rtrim(wfddbh))=ltrim(rtrim(@xwfddbh))
      if @@error<>0 set @errcount=1
      
      update  khddml 
          set khdm=@xkhdm,khddbh=@xkhddbh,dhfs=@xdhfs,
               dhsj=@xdhsj,jhsj=@xjhsj,zt=@xzt ,sourceType=@sourceType,pricePlatform=@pricePlatform,orderTaxFlag=@taxFlag
       where ltrim(rtrim(wfddbh))=ltrim(rtrim(@xwfddbh)) 
      if @@error<>0 set @errcount=1
	  --orderPayDet
      select @oderPayDetCx = isnull(max(row),0)+1 from orderPayDet where wfddbh= @xwfddbh and cx = @xcx
      insert into orderPayDet(wfddbh,cx,row,zdrdm,jhsj) values(@xwfddbh,@xcx,
      @oderPayDetCx,@zdrdm,@xjhsj)
      if @@error<>0 set @errcount=1
   end
if @jj='del'
begin
      delete from khddnrColor where ltrim(rtrim(wfddbh))=ltrim(rtrim(@xwfddbh)) and  ddCx=@xcx
      if @@error<>0 set @errcount=1
      update khddnrColor 
         set ddCx = ddCx -1
      where ltrim(rtrim(wfddbh))=ltrim(rtrim(@xwfddbh))
            and ddCx > @xcx
      if @@error<>0 set @errcount=1     
      delete khddnr  where ltrim(rtrim(wfddbh))=ltrim(rtrim(@xwfddbh)) and  cx=@xcx
      if @@error<>0 set @errcount=1
      delete orderPayDet where ltrim(rtrim(wfddbh))=ltrim(rtrim(@xwfddbh)) and  cx=@xcx
      if @@error<>0 set @errcount=1
      delete khddcpzpgxb where ltrim(rtrim(wfddbh))=ltrim(rtrim(@xwfddbh)) and  ddhc=@xcx
      if @@error<>0 set @errcount=1
      update khddcpzpgxb set ddhc=ddhc-1 where ddhc>@xcx and ltrim(rtrim(wfddbh))=ltrim(rtrim(@xwfddbh)) 
      if @@error<>0 set @errcount=1
      update  khddml set dhzjs=
       (  select isnull(sum(hssl),0) 
          from khddnr 
          where ltrim(rtrim(wfddbh))=ltrim(rtrim(@xwfddbh))
            and priceType <> 0
       ) ,
  dhzzl=
   (  select isnull(sum(dhsl),0) 
      from khddnr 
      where ltrim(rtrim(wfddbh))=ltrim(rtrim(@xwfddbh))
            and priceType <> 0
   ) 
     where ltrim(rtrim(wfddbh))=ltrim(rtrim(@xwfddbh)) 
      if @@error<>0 set @errcount=1
      update khddnr set cx=cx-1 where cx>@xcx and ltrim(rtrim(wfddbh))=ltrim(rtrim(@xwfddbh)) 
      if @@error<>0 set @errcount=1    
    if not exists(select wfddbh from khddnr where ltrim(rtrim(wfddbh))=ltrim(rtrim(@xwfddbh))  )
        delete khddml where   ltrim(rtrim(wfddbh))=ltrim(rtrim(@xwfddbh))  
    if @@error<>0 set @errcount=1
    --删除批次交货计划
    delete from khddnrPrjDeliveryDets where ltrim(rtrim(wfddbh))=ltrim(rtrim(@xwfddbh)) and  ddhc=@xcx 
    if @@error<>0 set @errcount=1
    --更新后面行的批次计划
    update khddnrPrjDeliveryDets
      set ddhc=ddhc-1
    where ltrim(rtrim(wfddbh))=ltrim(rtrim(@xwfddbh)) and  ddhc>@xcx 
    if @@error<>0 set @errcount=1    
end
if @jj='mxz' 
   begin
     update khddnr set zt=@xzt where wfddbh=@xwfddbh and cx=@xcx
     if @@error<>0 set @errcount=1
     if not exists(select wfddbh from khddnr where  wfddbh=@xwfddbh and zt<>@xzt)
      begin 
        update khddml set zt=@xzt where wfddbh=@xwfddbh
        if @@error<>0 set @errcount=1  
      end
   end
if @jj='dzt' 
   begin
     update khddnr set zt=@xzt where wfddbh=@xwfddbh 
     if @@error<>0 set @errcount=1
     update khddml set zt=@xzt where wfddbh=@xwfddbh
     if @@error<>0 set @errcount=1
     --这里有问题的，先屏蔽掉，订单状态不应该影响计划状态的。
     /**
     --update khddcpzpgxb
     --  set iState = case when @xzt = '05' then '01' else  '02' end 
     --where wfddbh = @xwfddbh
     --if @@error<>0 set @errcount=1
    --update orderSchedulDetails
    --   set  SchedulState  = case when @xzt = '05' then '01' else  '02' end 
    --where  wfddbh = @xwfddbh
    --   if @@error<>0 set @errcount=1
     */ 
   end
if @errcount<>0 set @result='00' else  set @result='01'
return

