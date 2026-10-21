-- dbo.edit_outDoRkd  [SQL_STORED_PROCEDURE]  created=2016-04-19 08:34:02  modified=2024-11-20 13:02:26  params=39  encrypted=0
CREATE PROCEDURE [dbo].[edit_outDoRkd]
@djbh varchar (10),
@cx int, 
@fsrq varchar(10),
@gysdm varchar(16),
@cataWeight decimal(8,2),
@cataQuantity int,
@bmdm varchar(16),
@carno varchar(16),
@cataBz varchar(300),
@cldm varchar(30),
@cpdm varchar(16),
@ph varchar(30),
@pmno varchar(60),
@isMaterialFlag int,
@sourceClcz varchar(16),
@iLength decimal(7,2),
@iColor varchar(30),
@iWeight float,
@iQuantity float,
@lenMulti int,
@produceType varchar(30),
@bz varchar(300),
@wfddbh varchar(16),
@ddcx integer,
@gyOrder integer,
@gydm varchar(16),
@makeperson varchar(16),
@scrapFlag int,
@scrapCompany varchar(16),
@lastMakePerson varchar(16),
@cgdh varchar(16),
@cgdhc int,
@adjustFlg int,
@jsjl int,
@jsdj float,
@jssl float,
@amount float, 
@jj char(3),
@result char(2) output
AS
 declare @pmQaState int
 declare @sbdm varchar(16)
 declare @oldIsMaterialFlag int
 declare @oldPmno varchar(60)
 declare @oldBmdm varchar(16)
 declare @oldCpdm varchar(30)
 declare @qastate int
 declare @oldScrapFlag integer
 declare @oldWfddbh varchar(16)
 declare @oldDdhc integer
 declare @oldGyOrder integer
 declare  @oldDate datetime
 declare  @oldgydm varchar(16)
 declare  @passOldQuantity int
 declare  @oldQuantity int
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
 declare  @baseQuantity decimal(9,2)
 declare  @oldBaseQuantity decimal(9,2)
 declare  @oldCgdh varchar(16)
 declare  @oldCgdhc int
 --这个参数暂时没有用处，如果是全新的项目才有用
 declare  @oldLenMulti  int
 --工序本身是锯切，这时1倍长，按照订单长度交货
 declare  @gyCutFlag int 
 set @oldGyCutFlag = 0
 set @gyCutFlag = 0
 set @result  = '01'
--查询一下工序的是否精锯
 select @gyCutFlag =cutFlag
 from pubgyxx 
 where gydm = @gydm
 if @@error <> 0 
  set @result = '0a'
 
 select @ddLength = isnull(iLength,0) 
 from khddnr 
 where rtrim(wfddbh) = rtrim(@wfddbh) 
            and cx = @ddcx
   if @@error <> 0 
       set @result = '00'
 select @wlmz = mz
 from wlmz
 where wlxh = @cpdm
   if @@error <> 0 
       set @result = '02'



 --add or update add data
 if @jj = 'add'  or @jj = 'upe'
 begin
   --查询一下外协对应的设备
   set @sbdm=''
   if exists(select top 1 s1.sbdm from pubsbxx s1,pubsbGy s2 where s1.sbdm=s1.sbdm and s2.gydm=@gydm and s1.khdm=@gysdm)
   begin
     set @sbdm=ISNULL((select top 1 s1.sbdm from pubsbxx s1,pubsbGy s2 where s1.sbdm=s1.sbdm and s2.gydm=@gydm and s1.khdm=@gysdm),'')  
   end
 
   --查询一下订单的扎丝痕
   select @cutFlag=isnull(cutFlag,1),@khddColor=isnull(iColor,'')
   from khddnr  
   where wfddbh = @wfddbh 
         and cx = @ddcx
   if @@error <> 0 
       set @result = '12'
   set @cutLen = 0
   if @cutFlag = 0 
   begin
     set @cutLen = 100
     if charindex('坯料',@khddColor)>0 
        set @cutLen = 50
   end
   
  --更新总完工产量
  if @isMaterialFlag=0 
  begin
    set @pmQaState = 
      case when @scrapFlag=0 then 0   --合格
		   when @scrapFlag=1 then 2   --报废
		   when @scrapFlag=2 then 1   --不良
		   when @scrapFlag is null then 0
	  end 
    EXEC	edit_wlxhTotalFinished
        @doType =@jj,
        @flowVouId=@djbh,
        @flowVouCx=@cx,
        @sbdm=@sbdm,
        @finishDate=@fsrq,
        @wlxh=@cpdm,
        @pmno=@pmno,
        @iLength=@iLength,
        @iColor=@iColor,
        @gydm=@gydm,
        @importGydm=@gydm,
        @cataOutPutBmdm=@bmdm,
        @cataImportBmdm=@bmdm,
        @sourcePosition='',
        @quantity=@iQuantity,
        @outdoFlag=1,
        @qaState=@pmQaState,
        @result= output
    if (@result<>'01') or (@@ERROR<>0)
    begin
      return
    end
  end
   
   
   --更新库存 
   --qaFlag --0 合格，1 返工，2报废
   --合格
   if @scrapFlag =0 
     set @qastate=0
   --报废 
   if @scrapFlag=1
     set @qastate=2
   --不良  
   if @scrapFlag =2
     set @qastate=1
   if @isMaterialFlag=0
   begin 
     EXEC	cacu_flow_wlGyStore
        @wldm=@cpdm,
        @iLength=@iLength,
        @iColor =@iColor,
        @outputBmdm ='1',
        @importBmdm =@bmdm,
        @outputGydm=@gydm,
        @importGydm=@gydm,
        @pmno=@pmno,
        @quantity= @iQuantity, 
        @sourcePosition='',
        @qaState=@qaState,
        @result= output
     if (@result<>'01') or (@@ERROR<>0)
     begin
       return
     end 
   end
    
   
    
   if @ddcx<=0  
     set  @baseQuantity = @iQuantity
   else  
     set @baseQuantity = @iQuantity*@lenMulti
      
   if @scrapFlag = 0 
   begin
     /**
     --更新作业令
     select a.wfddbh 
     from khddcpzpgxb a with (UPDLOCK)
     where rtrim(a.wfddbh) = rtrim(@wfddbh) 
       and a.ddhc = @ddcx 
       and ( rtrim(a.gydm) = rtrim(@gydm) 
            or exists(select * from gyBase s1 where s1.fatherGydm=@gydm and s1.sonGydm=a.gydm)          
           ) 
     update a 
           set a.ywgsl = isnull(a.ywgsl,0) +@baseQuantity
      from khddcpzpgxb a     
      where rtrim(wfddbh) = rtrim(@wfddbh)
            and ddhc = @ddcx 
            and ( rtrim(a.gydm) = rtrim(@gydm) 
                  or exists( select *
                             from gyBase s1 
                             where s1.fatherGydm=@gydm 
                               and s1.sonGydm=a.gydm)          
                ) 
     */             
      if @@error <> 0 
        set @result = '03'
      --更新采购计划
      if @cgdhc>0 
      begin
        update cljhcgdnr
          set shsl =  isnull(shsl,0) +@baseQuantity / 
            case when ISNULL(lenMulti,0)<>0 
                 then lenMulti 
                 else 1
            end      
        where cgdh = @cgdh
           and cx = @cgdhc   
        if @@error <> 0 
          set @result = '03'
      
      end  
    end    
end
--update or del withdraw olddata
if (@jj = 'upe'   and    exists(
         select    wfddbh
         from  outDoRkDetails
         where  djbh = @djbh
                   and  cx = @cx
     )
  )  or @jj = 'del'
begin
   --withdraw old data 
   select    @oldWfddbh = isnull(a.wfddbh,'-1') ,  @oldDdhc = isnull(a.ddcx,-1),
                  @oldgydm = isnull(a.gydm,''),@oldCpdm=cpdm,@oldbmdm=b.bmdm,@oldPmno=a.pmno,
                  --暂时这个oldLenMulti 暂时没有用处，全新的项目才有用处
                  @oldLenMulti = case when ISNULL(a.lenMulti,1)=0 then 1 else ISNULL(a.lenMulti,1) end,              
                  @oldQuantity = isnull(a.iQuantity,0) ,
                  @oldWeight = isnull(a.iWeight,0) ,@oldLength = isnull(a.iLength,0),
                  @oldDdColor = isnull(a.iColor,''),@oldScrapFlag=a.scrapFlag,
                  @oldCgdh = isnull(a.cgdh,''),@oldCgdhc = isnull(a.cgdhc,0),
                  @oldGyOrder = ISNULL(a.gyOrder,-1),@oldIsMaterialFlag=ISNULL(a.isMaterialFlag,1)
    from  outDoRkDetails a,outDoRkdCata b
    where a.djbh = @djbh
      and  a.cx = @cx
      and a.djbh=b.djbh
                
    if @@error <> 0 
       set @result = '07'
       
    --qaFlag --0 合格，1 返工，2报废
   --合格
   if @oldScrapFlag =0 
     set @qastate=0
   --报废 
   if @oldScrapFlag=1
     set @qastate=2
   --不良  
   if @oldScrapFlag =2
     set @qastate=1
   
   set @passOldQuantity=@oldQuantity*(-1) 
   --更新完工产量
   
   --更新库存
  if @jj='del'
  begin
    --更新总完工产量
    EXEC	edit_wlxhTotalFinished
         @doType =@jj,
         @flowVouId=@djbh,
         @flowVouCx=@cx,
         @sbdm='',
         @finishDate=@fsrq,
         @wlxh=@cpdm,
         @pmno=@pmno,
         @iLength=@iLength,
         @iColor=@iColor,
         @gydm=@gydm,
         @importGydm=@gydm,
         @cataOutPutBmdm=@bmdm,
         @cataImportBmdm=@bmdm,
         @sourcePosition='',
         @quantity=@iQuantity,
         @qaState=@qaState,
         @outDoFlag=1,
         @result= output
    if (@result<>'01') or (@@ERROR<>0)
    begin
      return
    end
   end
   
   
   
   
   
   
   
   
   --更新库存
    if @oldIsMaterialFlag=0 
    begin 
      EXEC	cacu_flow_wlGyStore
        @wldm=@oldCpdm,
        @iLength=@oldLength,
        @iColor =@oldDdColor,
        @outputBmdm ='1',
        @importBmdm =@oldBmdm,
        @outputGydm=@oldgydm,
        @importGydm=@oldgydm,
        @pmno=@oldpmno,
        @quantity= @passOldQuantity, 
        @sourcePosition='',
        @qaState=@qaState,
        @result= output
      if (@result<>'01') or (@@ERROR<>0)
      begin
        return
      end 
    end
       

   --获得旧生产工序的工序锯切性质是：否精锯
   select @oldGyCutFlag =isnull(cutFlag,1)
   from pubgyxx 
   where gydm = @oldgydm
   if @@error <> 0 
     set @result = '0v' 

   -- get old order details add by 2007.06.11
   set @oldddLength = 0
   set @cutFlag =1
   set @khddColor=''
   select @oldddLength = isnull(iLength,0),@cutFlag = isnull(cutFlag,1),@khddColor=isnull(iColor,'') 
   from khddnr 
   where rtrim(wfddbh) = rtrim(@oldWfddbh) 
            and cx = @oldDdhc
   if @@error <> 0 
     set @result = '0B' 
   --获得扎丝痕
   set @cutLen = 0
   if @cutFlag = 0 
   begin
     set @cutLen = 100
     if charindex('坯料',@khddColor)>0 
        set @cutLen = 50
   end

           
    -- 操作之前锁定该行
  if ((rtrim(@wfddbh) <> rtrim(@oldwfddbh)) or 
     (@ddcx <> @oldddhc) or 
     (rtrim(@gydm) <> rtrim(@oldgydm))) and(@oldScrapFlag<>1)
  begin
    select a.wfddbh 
    from khddcpzpgxb a with (UPDLOCK)
    where rtrim(wfddbh) = rtrim(@oldwfddbh) 
      and rtrim(ddhc) = rtrim(@oldddhc) 
      and ( rtrim(a.gydm) = rtrim(@oldgydm) 
                  or exists( select *
                             from gyBase s1 
                             where s1.fatherGydm=@oldgydm 
                               and s1.sonGydm=a.gydm)          
                )
      
  end  
  if @oldScrapFlag<>1 
  begin
    set @oldBaseQuantity =
      case when @oldddLength = 0 or @oldGyCutFlag=1 then @oldquantity --组合件订单长度是0,或者锯切工艺
                else
                  --非组合件
                        --1倍长无扎丝痕
                  case when  round(@oldLength+0.001,2) = round(@oldddLength+0.001,2)  then @oldquantity
                        --1倍长有扎丝痕
                       when round(@oldLength+0.001,2) > round(@oldddLength+0.001,2) and round(@oldLength+0.001,2) <= round(@oldddLength+0.001,2)+100 
                          then  @oldquantity
                       --多倍长
                       when  round(@oldLength+0.001,2) > round(@oldddLength+0.001,2)+100  then 
                         case when charindex('坯料',@oldDdColor)>0 then   @oldquantity*floor((@oldLength-40)/(@oldddLength+3))
                              else @oldquantity*floor((@oldLength-40)/(@oldddLength+3))
                         end
                       when  round(@oldLength+0.001,2) < round(@oldddLength+0.001,2)  then   @oldquantity            
                   end
                 end
      /**
      update a  
           set a.ywgsl = isnull(a.ywgsl,0) -@oldBaseQuantity 
      from khddcpzpgxb a     
      where rtrim(wfddbh) = rtrim(@oldwfddbh) 
          and rtrim(ddhc) = rtrim(@oldddhc)
          and  ( rtrim(a.gydm) = rtrim(@oldgydm) 
                  or exists( select *
                             from gyBase s1 
                             where s1.fatherGydm=@oldgydm 
                               and s1.sonGydm=a.gydm)          
                )
              
      if @@error <> 0 
        set @result = '08'
      */
      --更新采购计划
      if @oldCgdhc>0 
      begin
        update cljhcgdnr
          set shsl =  isnull(shsl,0) -@oldBaseQuantity/
            case when ISNULL(lenMulti,1)<>0 then ISNULL(lenMulti,1) else 1 end
        where cgdh = @oldCgdh
           and cx = @oldCgdhc   
        if @@error <> 0 
          set @result = '03'
      
      end  
      if @@error <> 0 
        set @result = '09'
    
    
    
    
    end
   
        --更新排产明细
   if ((@wfddbh<>@oldWfddbh) or (@ddcx<>@oldDdhc) or (@gydm<>@oldgydm) or (@gyorder<>@oldGyOrder))
   begin
      EXEC	cacu_khddPmDetails
            @cpdm = @oldCpdm,
            @pmno= @oldPmno,
            @gydm=@oldgydm,
            @result = @result OUTPUT
     if (@result<>'01') or (@@ERROR<>0)
     begin
       set @result = '1p'
       return
     end
   end
   

end  

 if @jj =  'add'
 begin
   if @cx = 1 
   begin
     insert into outDoRkdCata (djbh,adjustFlag,gysdm,fsrq,iWeight,iQuantity,carNo,zdrdm,bmdm,bz,
        makeDate,lastMakeDate,lastMakePerson,amount) values (
		@djbh,@adjustFlg,@gysdm,@fsrq,@cataWeight,@cataQuantity,@carno,@makeperson,@bmdm,@cataBz,
		CONVERT(varchar(30), GETDATE(), 120),
		CONVERT(varchar(30), GETDATE(), 120),
		@makeperson,@amount
		)
   end
   insert into outDoRkDetails (djbh,cx,cpdm,ph,pmno,cldm,isMaterialFlag, iColor,
                   sourceClcz,iLength,iQuantity,iWeight,produceType,bz,wfddbh,
                   ddcx,gydm,scrapFlag,scrapCompany,cgdh,cgdhc,lenMulti,jsjl,jsdj,jssl,gyOrder)
      values (@djbh,@cx,@cpdm,@ph,@pmno,@cldm,@isMaterialFlag, @iColor,
                   @sourceClcz,@iLength,@iQuantity,@iWeight,@produceType,@bz,@wfddbh,@ddcx,
                   @gydm,@scrapFlag,@scrapCompany,@cgdh,@cgdhc,@lenMulti,@jsjl,@jsdj,@jssl,@gyOrder)
    if @@error <> 0 
       set @result = '11' 
 end 

if @jj = 'upe'
begin
     if @cx = 1 
     begin
       update outDoRkdCata
         set gysdm=@gysdm,fsrq=@fsrq,iWeight=@cataWeight,adjustFlag=@adjustFlg,
             iQuantity=@cataQuantity,carNo=@carno,zdrdm=@makeperson,
             bmdm=@bmdm,bz=@cataBz,
             lastMakeDate = CONVERT(varchar(30), GETDATE(), 120),
             lastMakePerson=@lastMakePerson,amount=@amount
         where djbh=@djbh          
     
     end

     if  exists(
         select    wfddbh
         from  outDoRkDetails
         where  djbh = @djbh
                   and  cx = @cx
     )
         update outDoRkDetails
             set  cpdm=@cpdm,ph=@ph,pmno=@pmno,cldm=@cldm,isMaterialFlag=@isMaterialFlag, iColor=@iColor,
                   sourceClcz=@sourceClcz,iLength=@iLength,iQuantity=@iQuantity,iWeight=@iWeight,
                   produceType=@produceType,bz=@bz,wfddbh=@wfddbh,ddcx=@ddcx,gydm=@gydm,
                   scrapFlag=@scrapFlag,scrapCompany=@scrapCompany,
                   cgdh=@cgdh,cgdhc=@cgdhc,lenMulti=@lenMulti,
                   jsjl=@jsjl,jsdj=@jsdj,jssl=@jssl,gyOrder=@gyOrder
        where  djbh = @djbh
                and  cx = @cx
    else
       insert into outDoRkDetails (djbh,cx,cpdm,ph,pmno,cldm,isMaterialFlag, iColor,
                   sourceClcz,iLength,iQuantity,iWeight,produceType,bz,wfddbh,ddcx,
                   gydm,scrapFlag,scrapCompany,cgdh,cgdhc,lenMulti,jsjl,jsdj,jssl,gyOrder)
      values (@djbh,@cx,@cpdm,@ph,@pmno,@cldm,@isMaterialFlag, @iColor,
                   @sourceClcz,@iLength,@iQuantity,@iWeight,@produceType,@bz,@wfddbh,
                   @ddcx,@gydm,@scrapFlag,@scrapCompany,@cgdh,@cgdhc,@lenMulti,@jsjl,@jsdj,@jssl,@gyOrder)

    if @@error <> 0 
       set @result = '12' 
end 

if @jj = 'del'
begin
     delete from outDoRkDetails
     where djbh = @djbh
                and  cx = @cx
     if @@error <> 0 
       set @result = '15'            
     if not exists(select * from outDoRkDetails where djbh=@djbh)
     begin
        delete from outDoRkdCata
        where djbh=@djbh
        if @@error <> 0 
        set @result = '16' 
     end
     else
     begin
       select @oldQuantity=SUM(iQuantity),@oldWeight=SUM(iWeight),
       @amount=SUM(case when isnull(jsjl,0)>0 then ISNULL(jsdj,0)*ISNULL(jssl,0) else 0 end )
       from outDoRkDetails
       where djbh = @djbh
       if @@error <> 0 
         set @result = '13' 
       update outDoRkdCata
         set iQuantity = @oldQuantity,iWeight = @oldWeight,amount=@amount
       where djbh=@djbh 
       if @@error <> 0 
         set @result = '14' 
       update outDoRkDetails
         set cx = cx - 1
       where  djbh = @djbh
                and  cx >  @cx
       if @@error <> 0 
         set @result = '17'          
     end
    
 
end 

 --更新排产明细
 EXEC cacu_khddPmDetails
      @cpdm = @cpdm,
      @pmno= @pmno,
      @gydm=@gydm,
      @result = @result OUTPUT
 if (@result<>'01') or (@@ERROR<>0)
 begin
   set @result = '0p'
   return
 end


if @@error <> 0 
  set @result = '00'


