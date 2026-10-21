-- dbo.edit_2026FinishDetails  [SQL_STORED_PROCEDURE]  created=2026-02-04 22:42:05  modified=2026-02-04 23:44:22  params=48  encrypted=0
CREATE PROCEDURE [dbo].[edit_2026FinishDetails]
@cataOutputBmdm varchar(16),
@cataImportBmdm varchar(16),
@flowVouId varchar (10),
@flowVouCx int, 
@ph varchar(30),
@gydm varchar(16),
@importGydm varchar(16),
@finishDate date,
@wldm varchar(30),
@pmno varchar(60),
@iLength float,
@iColor varchar(60),
@scbz  varchar(16),
@scsb  varchar(16),
@tccd  float,
@badReason    varchar(60),
@weight float,
@quantity float, 
@note varchar(30),
@rejectInfo char(2),
@boxNo varchar(16),
@makeperson varchar(16),
@sourceVou varchar(30),
@resDep1 varchar(16),
@resDep2 varchar(16),
@onLineTime varchar(16),
@mjbh varchar(60),
@stoveNO varchar(30),
@qaState int,
@stickLen decimal(6,1),
@stickQuantity int,
@factMz decimal(8,1),
@offLineReason varchar(100),
@modelFunction varchar(10),
@stickDiameter int,
@storePosition varchar(30),
@sourcePosition varchar(30),
@workers varchar(500),
@workTime varchar(60),
@workHour decimal(8,2),
@outDutyFlag int,
@prjNo varchar(16),
@pmRowCx int,
@sourceDjbh varchar(10),
@sourceDjRow int,
@sourceDjType int,
@jj char(3),
@result char(2) output
AS 
 declare @pmTestFlag int
 declare @passQuantity int
 declare @rfreshOldPmFlag int 
 declare @StateWeight float
 declare @stateQuantity int
 declare @oldQaState int
 declare @oldMjbh varchar(30)
 declare @oldModelFunction varchar(16)
 declare @oldStickLen decimal(6,1)
 declare @oldStickQuantity int
 declare @oldStickDiameter int
 declare  @oldDate datetime
 declare @oldWldm varchar(30)
 declare @oldPmno varchar(30)
 declare  @oldgydm varchar(16)
 declare @oldImportGydm varchar(16)
 declare  @oldscsb varchar(16)
 declare  @oldQuantity float
 declare  @oldWeight float
 declare  @oldLength float   
 declare  @ddLength float
 declare  @wlmz float 
 declare  @oldddLength float
 declare  @oldDdColor varchar(60)
 declare  @oldGyCutFlag int
 declare  @cutFlag int
 declare  @cutLen int
 declare  @khddColor varchar(60)
 declare @oldCataOutputBmdm varchar(16)
 declare @oldCataImportBmdm varchar(16)
 declare @oldSourcePosition varchar(30)
 declare @oldStorePosition varchar(30)
 declare @pmOrderCount int
 --删除没有传入 wldm,gydm,pmno ,需要获取
 if @jj='del'
 begin
   select @wldm=ISNULL(wldm,''),@gydm=ISNULL(gydm,''),@pmno=ISNULL(pmno,''),@scsb=ISNULL(scsb,'')
   from produceFinishDetails with(nolock)
   where flowVouId=@flowVouId
    and flowVouCx=@flowVouCx
   if @pmOrderCount>1 
   begin
     set @result ='x1'
     return 
   end
 end;
 
 
 
 
 
 
 --是否要刷新旧的排产完工数据
 set @rfreshOldPmFlag=0
 
 --工序本身是锯切，这时1倍长，按照订单长度交货
 declare  @gyCutFlag int 
 
 --非正品不计库存
 set @stateQuantity = @quantity
 set @StateWeight =@weight
 
  
 set @oldGyCutFlag = 0
 set @gyCutFlag = 0
 set @result  = '01'
--查询一下工序的是否精锯
 select @gyCutFlag =cutFlag
 from pubgyxx 
 where gydm = @gydm
 if @@error <> 0 
  set @result = '0a'
  
 select @ddLength =  fixLength ,@cutFlag=cutFlag,@khddColor=iColor
 from wlPmNo 
 where wlxh = @wldm 
    and pmno = case when @pmno='' then 'normalPmno' else @pmno end
 if @@error <> 0 
    set @result = 'a1'
 
 select @wlmz = mz
 from wlmz
 where wlxh = @wldm 
 if @@error <> 0 
    set @result = 'a2'



--add or update add data
if @jj = 'add'  or @jj = 'upe'
begin
  set @cutLen = 0
  if @cutFlag = 0 
  begin
    set @cutLen =  80
    if charindex('坯料',@khddColor)>0 
        set @cutLen = 40
  end
  --更新总完工产量
  EXEC	edit_wlxhTotalFinished
        @doType =@jj,
        @flowVouId=@flowVouId,
        @flowVouCx=@flowVouCx,
        @sbdm=@scsb,
        @finishDate=@finishDate,
        @wlxh=@wldm,
        @pmno=@pmno,
        @iLength=@iLength,
        @iColor=@iColor,
        @gydm=@gydm,
        @importGydm=@importGydm,
        @cataOutPutBmdm=@cataOutputBmdm,
        @cataImportBmdm=@cataImportBmdm,
        @sourcePosition=@sourcePosition,
        @quantity=@quantity,
        @qaState=@qaState,
        @outDoFlag=0,
        @result= output
  if (@result<>'01') or (@@ERROR<>0)
  begin
    return
  end
  
  
  --暂时改成0
  set @cutLen = 0;  
  set @passQuantity =
    case when @ddLength = 0 or @gyCutFlag = 1 
              then @quantity --组合件订单长度是0,或者锯切工艺
              else
              --非组合件
                      --一倍长没扎丝痕
                case when  round(@iLength+0.001,2) = round(@ddLength+0.001,2)  then @quantity 
                     --1倍长有扎丝痕(l理论是15，放宽到30)
                     when round(@iLength+0.001,2) > round(@ddLength+0.001,2) and round(@iLength+0.001,2) <= round(@ddLength+0.001,2)+100 
                       then  @quantity
                   --多倍长
                     when  round(@iLength+0.001,2) > round(@ddLength+0.001,2)+100  then  
                        case when charindex('坯料',@iColor)>0 then @quantity*floor((@iLength-40)/(@ddLength+5))
                             else @quantity*floor((@iLength-80)/(@ddLength+5))
                        end
                     when  round(@iLength+0.001,2) < round(@ddLength+0.001,2)  then   @quantity             
                 end
         end 
  
  --更新库存 
 
    EXEC	cacu_flow_wlGyStore
        @wldm=@wldm,
        @iLength=@iLength,
        @iColor =@iColor,
        @outputBmdm =@cataOutputBmdm,
        @importBmdm =@cataImportBmdm,
        @outputGydm=@gydm,
        @importGydm=@importGydm,
        @pmno=@pmno,
        @quantity=@stateQuantity, 
        @sourcePosition=@sourcePosition,
        @qaState=@qaState,
        @result= output
    if (@result<>'01') or (@@ERROR<>0)
    begin
      return
    end
end
--update or del withdraw olddata
if (@jj = 'upe'   and    exists(
         select    wfddbh
         from  produceFinishDetails
         where  flowVouId = @flowVouId
                   and  flowVouCx = @flowVouCx
     )
  )  or @jj = 'del'
begin
   --withdraw old data 
  select         @oldPmno=ISNULL(pmno,''),@oldStorePosition=isnull(storePosition,''),
                  @oldDate = finishDate ,   @oldgydm = isnull(gydm,''),@oldImportGydm=ISNULL(importGydm,''),
                  @oldscsb = scsb ,   @oldQuantity = isnull(quantity,0)*(-1) ,
                  @oldWeight = weight ,@oldLength = iLength,
                  @oldDdColor = iColor,
                  @oldModelFunction =isnull(modelFunction,'') ,
                  @oldStickLen =isnull(stickLen,0),
                  @oldStickQuantity = isnull(stickQuantity,0),
                  @oldStickDiameter=isnull(StickDiameter,0),
                  @oldMjbh = ISNULL(mjbh,''),
                  @oldWldm=ISNULL(wldm,''),
                  @oldCataImportBmdm=ISNULL(cataImportBmdm,''),
                  @oldCataOutputBmdm=ISNULL(cataOutputBmdm,''),
                  @oldSourcePosition=isnull(sourcePosition,''),
                  @oldQaState=ISNULL(qaState,0)
  from  produceFinishDetails with(nolock)
  where  flowVouId = @flowVouId
                and  flowVouCx = @flowVouCx
  if @@error <> 0 
  begin
    set @result = '07'
    return
  end
  --获得旧生产工序的工序锯切性质是：否精锯
  select @oldGyCutFlag =cutFlag
  from pubgyxx with(nolock) 
  where gydm = @oldgydm
  if @@error <> 0 
     set @result = '0v' 

  -- get old order details add by 2007.06.11
  select @oldddLength = fixLength,@cutFlag = cutFlag,@khddColor=iColor 
  from wlPmNo with(nolock)
  where wlxh=@oldWldm
    and pmNO=case when @oldPmno='' then 'normalPmno' else @oldPmno end
  if @@error <> 0 
     set @result = '0B' 
  --获得扎丝痕
  set @cutLen = 0
  if @cutFlag = 0 
  begin
     set @cutLen = 80
     if charindex('坯料',@khddColor)>0 
        set @cutLen = 40
  end
  --暂时改为 0 2024-07-17
  set @cutLen=0
  --更新库存
  if @jj='del'
  begin
    --更新总完工产量
    EXEC	edit_wlxhTotalFinished
         @doType =@jj,
         @flowVouId=@flowVouId,
         @flowVouCx=@flowVouCx,
         @sbdm=@scsb,
         @finishDate=@finishDate,
         @wlxh=@wldm,
         @pmno=@pmno,
         @iLength=@iLength,
         @iColor=@iColor,
         @gydm=@gydm,
         @importGydm=@importGydm,
         @cataOutPutBmdm=@cataOutputBmdm,
         @cataImportBmdm=@cataImportBmdm,
         @sourcePosition=@sourcePosition,
         @quantity=@quantity,
         @qaState=@qaState,
         @outDoFlag=0,
         @result= output
    if (@result<>'01') or (@@ERROR<>0)
    begin
      return
    end
   end
    
    --需要刷新旧排产数据   
    set @rfreshOldPmFlag=1 
   
  --更新库存
  
   EXEC	cacu_flow_wlGyStore
         @wldm=@oldWldm,
         @iLength=@oldLength,
         @iColor =@oldDdColor,
         @outputBmdm =@oldCataOutputBmdm,
         @importBmdm =@oldCataImportBmdm,
         @outputGydm=@oldgydm,
         @importGydm=@oldImportGydm,
         @pmno=@oldPmno,
         @quantity=@oldQuantity, 
         @sourcePosition=@oldSourcePosition,
         @qaState=@oldQaState,
         @result= output
   if (@result<>'01') or (@@ERROR<>0)
   begin
     return
   end
  
   --需要刷新旧排产数据   
   set @rfreshOldPmFlag=1
         
   --锁定模具  
   if @oldgydm='00' and @oldgydm=@oldImportGydm and @oldCataImportBmdm=@oldCataOutputBmdm
   begin      
     select * 
     from clshdnr with (UPDLOCK)
     where ph=@oldMjbh  
     if @@error <> 0 
       set @result = '51' 
     --取回模具的产量          
     update clshdnr 
       set totalWeight = ISNULL(totalWeight,0)-
         round( case when @oldModelFunction='生产' then 1.00 else 0 end*
         (@oldStickQuantity*@oldStickLen*@oldStickDiameter/2.00*@oldStickDiameter/2.00*3.1415926)*2.7*0.7/1000/1000/1000,4),
         testCount = isnull(testCount,0)-case when @oldModelFunction ='试模' then 1 else 0 end 
     where ph=@oldMjbh
     if @@error <> 0 
       set @result = '52'
   end       
end  
 if @jj =  'add'
 begin
   if @flowVouCx=1 
   begin
     insert into produceFinishCata(flowVouId) values(@flowVouId)
     if @@error <> 0 
     begin
       set @result = '1R'
       return
     end   
   end
   insert into produceFinishDetails (outDutyFlag,cataOutputBmdm,cataImportBmdm,flowVouId,flowVouCx,ph,gydm,importGydm , finishDate,
                   wldm,pmno,iLength,iColor,scbz,scsb,tccd,syjl,badReason,weight,quantity,iNote,
                   rejectInfo,boxNo,makeperson,sourceVou,resDep1,resDep2,
                   onLineTime,mjbh,stoveNO,qaState,stickLen,stickQuantity,
                   factMz,offLineReason,modelFunction,
                   stickDiameter,createDate,lastUpdateDate,storePosition,
                   sourcePosition,workers,worktime,workHour,prjNo,pmRowCx,pmTestFlag,sourceDjbh,sourceDjRow,sourceDjType)
      values (@outDutyFlag,@cataOutputBmdm,@cataImportBmdm,@flowVouId,@flowVouCx,@ph,@gydm ,@importGydm, @finishDate,
                   @wldm,@pmno,@iLength,@iColor,@scbz,@scsb,@tccd,'',@badReason,@weight,@quantity,@Note
                  ,@rejectInfo,@boxNo,@makeperson,@sourceVou,@resDep1,@resDep2,
                  @onLineTime,@mjbh,@stoveNO,@qaState,@stickLen,@stickQuantity,@factMz,@offLineReason,@modelFunction,@stickDiameter,
                  CONVERT(varchar(30), GETDATE(), 120),CONVERT(varchar(30), GETDATE(), 120),
                  @storePosition,@sourcePosition,@workers,@worktime,@workHour,@prjNo,@pmRowCx,(select pTestFlag from wlmz s1 with(nolock) where s1.wlxh=@wldm),
				  @sourceDjbh,@sourceDjRow,@sourceDjType)
    if @@error <> 0 
    begin
      set @result = '11'
      return 
    end 
    --模具
    --锁定模具
    if @gydm='00' and @gydm=@importGydm and @cataImportBmdm=@cataOutputBmdm
    begin        
      select * 
      from clshdnr with (UPDLOCK)
      where ph=@mjbh  
      if @@error <> 0 
         set @result = '41'
      update clshdnr 
        set totalWeight = ISNULL(totalWeight,0)+
           round( case when @modelFunction='生产' then 1.00 else 0 end*
           (@stickQuantity*@stickLen*@stickDiameter/2.00*@stickDiameter/2.00*3.1415926)*2.7*0.7/1000/1000/1000,4),
           testCount = isnull(testCount,0)+case when @modelFunction ='试模' then 1 else 0 end 
      where ph=@mjbh
      if @@error <> 0 
      begin
        set @result = '42'
        return 
      end    
    end 
 end 

if @jj = 'upe'
begin
     if  exists(
         select    wfddbh
         from  produceFinishDetails
         where  flowVouId = @flowVouId
                   and  flowVouCx = @flowVouCx
     )
     begin
       --如果产品发生了变化，从新取试样状态
       if @oldWldm<>@wldm 
       begin
         select @pmTestFlag=a.pTestFlag
         from wlmz  a with(nolock)
         where a.wlxh=@wldm
         update produceFinishDetails
          set pmTestFlag=@pmTestFlag
         where   flowVouId = @flowVouId
                and  flowVouCx = @flowVouCx
       end
       
       --更新
       update produceFinishDetails
             set   cataOutputBmdm=@cataOutputBmdm,cataImportBmdm=@cataImportBmdm,ph=@ph,outDutyFlag=@outDutyFlag,
                     gydm = @gydm,importGydm=@importGydm , finishDate = @finishDate ,
                      wldm = @wldm ,pmno=@pmno,iLength = @iLength ,
                       iColor = @iColor ,scbz = @scbz 
                      ,scsb = @scsb ,  tccd = @tccd,
                      badReason = @badReason ,weight = @weight ,
                      quantity = @quantity ,
                      iNote = @Note ,rejectInfo = @rejectInfo ,
                      boxNo = @boxNo, 
                      sourceVou = @sourceVou,
                      resDep1 = @resDep1 ,
                      resDep2 = @resDep2,
                      onLineTime=@onLineTime,mjbh=@mjbh,
                      stoveNO=@stoveNO,qaState=@qaState,stickLen=@stickLen,
                      stickQuantity=@stickQuantity,factMz=@factMz,
                      offLineReason=@offLineReason,modelFunction=@modelFunction,
                      stickDiameter=@stickDiameter,
                      lastUpdateDate = CONVERT(varchar(30), GETDATE(), 120),
                      storePosition=@storePosition,sourcePosition=@sourcePosition,
                      workers=@workers,worktime=@workTime,workHour=@workHour,prjNo=@prjNo,pmRowCx=@pmRowCx,
					  sourceDjbh=@sourceDjbh,sourceDjRow=@sourceDjRow,sourceDjType=@sourceDjType
        where  flowVouId = @flowVouId
                and  flowVouCx = @flowVouCx
    end
    else
       insert into produceFinishDetails (outDutyFlag,cataOutputBmdm,cataImportBmdm,flowVouId,flowVouCx,ph,gydm,importGydm , finishDate,
                   wldm,pmno,iLength,iColor,scbz,scsb,tccd,syjl,badReason,weight,quantity,iNote,
                   rejectInfo,boxNo,makeperson,sourceVou,resDep1,resDep2,
                   onLineTime,mjbh,stoveNO,qaState,stickLen,stickQuantity,factMz,offLineReason,modelFunction,
                   stickDiameter,createDate,lastUpdateDate,storePosition,
                   sourcePosition,workers,worktime,workHour,prjNo,pmRowCx,pmTestFlag,sourceDjbh,sourceDjRow,sourceDjType)
          values (@outDutyFlag,@cataOutputBmdm,@cataImportBmdm,@flowVouId,@flowVouCx,@ph,@gydm,@importGydm , @finishDate,
                   @wldm,@pmno,@iLength,@iColor,@scbz,@scsb,@tccd,'',@badReason,@weight,@quantity,@Note
                  ,@rejectInfo,@boxNo,@makeperson,@sourceVou,@resDep1,@resDep2,
                  @onLineTime,@mjbh,@stoveNO,@qaState,@stickLen,@stickQuantity,
                  @factMz,@offLineReason,@modelFunction,@stickDiameter,CONVERT(varchar(30), GETDATE(), 120),
                  CONVERT(varchar(30), GETDATE(), 120),@storePosition,@sourcePosition,
                  @workers,@worktime,@workHour,@prjNo,@pmRowCx,(select pTestFlag from wlmz s1 with(nolock) where s1.wlxh=@wldm),
				  @sourceDjbh,@sourceDjRow,@sourceDjType)

    if @@error <> 0 
    begin
      set @result = '12'
      return
    end   
    --模具
    --锁定模具
    if @gydm='00' and @gydm=@importGydm
    begin        
      select * 
      from clshdnr with (UPDLOCK)
      where ph=@mjbh  
      if @@error <> 0 
         set @result = '31' 
      update clshdnr 
        set totalWeight = ISNULL(totalWeight,0)+
           round( case when @modelFunction='生产' then 1.00 else 0 end*
           (@stickQuantity*@stickLen*@stickDiameter/2.00*@stickDiameter/2.00*3.1415926)*2.7*0.7/1000/1000/1000,4),
           testCount = isnull(testCount,0)+case when @modelFunction ='试模' then 1 else 0 end 
      where ph=@mjbh   
      if @@error <> 0 
         set @result = '32' 
    end
       
    
        
end 

if @jj = 'del'
begin
   --先删除业务操作工
    delete from produceWorkers
    where flowVouId = @flowVouId
         and  flowVouCx = @flowVouCx
    if @@error <> 0 
       set @result = '53'
    update produceWorkers 
      set flowvoucx = flowvouCx-1 
     where  flowVouId = @flowVouId
                and  flowVouCx >  @flowVouCx    
     if @@error <> 0
     begin 
       set @result = '53'
       return   
     end
  --删除责任部门
  delete from produceDutyBm
  where flowVouId = @flowVouId
         and  flowVouCx = @flowVouCx
  if @@error <> 0 
  begin
    set @result = '5T'  
    return 
  end 
  update produceDutyBm 
      set flowvoucx = flowvouCx-1 
  where  flowVouId = @flowVouId
            and  flowVouCx >  @flowVouCx    
  if @@error <> 0
  begin 
    set @result = '53'
    return   
  end
  
    
  --获取gyOrder
  delete from produceFinishDetails
  where flowVouId = @flowVouId
     and  flowVouCx = @flowVouCx
   if @@error <> 0 
     set @result = '63'    
  update produceFinishDetails
    set flowVouCx = flowVouCx - 1
  where  flowVouId = @flowVouId
       and  flowVouCx >  @flowVouCx
  if @@error <> 0 
     set @result = '73'
  if not exists(select * from produceFinishDetails where flowVouId=@flowVouId)
  begin
    delete from produceFinishCata where flowvouId=@flowVouId
    if @@error <> 0
    begin 
      set @result = '2R'
      return
    end 
  end   
  if @@error <> 0 
  begin
     set @result = '13' 
     return
  end 
end 
 --更新排产明细
 if @gydm=@importGydm and @cataImportBmdm=@cataOutputBmdm and @qaState<>2 and (@jj<>'del')
 begin
   EXEC	cacu_khddPmDetails
		@cpdm = @wldm,
		@pmno = @pmno,
		@gydm = @gydm,
		@result = @result OUTPUT
   if (@result<>'01') or (@@ERROR<>0)
   begin
     return
   end
 end
 if @rfreshOldPmFlag=1
 begin
   EXEC	cacu_khddPmDetails
        @cpdm = @oldWldm,
        @pmno = @oldPmno,
        @gydm = @oldgydm,
        @result = @result OUTPUT
   if (@result<>'01') or (@@ERROR<>0)
   begin
     set @result = '1p'
     return
   end
  
 end 

 if @@error <> 0 
  set @result = '00'