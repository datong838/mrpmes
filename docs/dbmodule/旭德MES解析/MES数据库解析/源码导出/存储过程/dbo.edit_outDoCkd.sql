-- dbo.edit_outDoCkd  [SQL_STORED_PROCEDURE]  created=2016-04-19 08:30:07  modified=2024-12-09 08:23:05  params=44  encrypted=0
CREATE PROCEDURE [dbo].[edit_outDoCkd]
@djbh varchar (10),
@outDeliveryFlag int,
@ph varchar(30),
@cx int, 
@fsrq varchar(10),
@gysdm varchar(16),
@cataWeight decimal(8,2),
@cataQuantity int,
@bmdm varchar(16),
@deliveryGysdm varchar(16),
@carno varchar(16),
@cataBz varchar(300),
@cldm varchar(30),
@cpdm varchar(16),
@pmno varchar(60),
@isMaterialFlag int,
@jsRate decimal(8,2),
@iLength decimal(7,2),
@iColor varchar(30),
@outDoColor varchar(30),
@iWeight float,
@iQuantity float,
@finishDate varchar(10),
@boxType varchar(30),
@repeatDoFlag int,
@bz varchar(300),
@wfddbh varchar(16),
@ddcx integer,
@gydm varchar(16),
@makeperson varchar(16),
@deliveryPerson varchar(16),
@lastMakePerson varchar(16),
@scrapKhdm varchar(16),
@scrapGydm varchar(16),
@lenMulti int,
@cgdh varchar(16),
@cgdhc int,
@adjustFlag int,
@jsjl int,  
@jsdj float,
@jssl float,
@amount float, 
@jj char(3),
@result char(2) output
AS
 --委外发出只有加工工序，没有委外发出工序，这里从工艺路线中获取 
 declare @preGydm varchar(16)
 declare @passGydm varchar(16)
 declare @oldIsMaterialFlag int
 declare @oldPmno varchar(60)
 declare @oldBmdm varchar(16)
 declare @oldCpdm varchar(30)
 declare @qastate int
 declare @oldRepeatDoFlag integer
 declare @oldWfddbh varchar(16)
 declare @oldDdhc integer
 declare  @oldDate datetime
 declare  @oldgydm varchar(16)
 declare @passOldQuantity int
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
 declare  @oldLenMulti int 
 declare  @oldBaseQuantity decimal(9,2)
 declare  @oldCgdh varchar(16)
 declare  @oldCgdhc int
 --工序本身是锯切，这时1倍长，按照订单长度交货
 declare  @gyCutFlag int 
 set @oldGyCutFlag = 0
 set @gyCutFlag = 0
 set @result  = '01'
 if LEN(RTRIM(@scrapKhdm))=0 
   set @scrapKhdm = null
 if LEN(RTRIM(@scrapGydm))=0 
   set @scrapGydm = null
   
 if LEN(rtrim(@bmdm))=0 
   set @bmdm = null
 if LEN(rtrim(@deliveryGysdm))=0 
   set @deliveryGysdm = null
   
--查询一下工序的是否精锯
 select @gyCutFlag =cutFlag
 from pubgyxx 
 where gydm = @gydm
 if @@error <> 0 
  set @result = '0a'
 
 select @ddLength = iLength 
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
   --更新库存 
   --qaFlag --0 合格，1 返工，2报废
   --合格
   if @repeatDoFlag =0 
     set @qastate=0
   --不良 
   if @repeatDoFlag=1
     set @qastate=1
   --报废  
   if @repeatDoFlag =2
     set @qastate=2
   if @isMaterialFlag=0
   begin 
     --先获取是否组合工序,如果是组合工序，取最终工序
     select @passGydm=case when ISNULL(a.endGydm,'')='' then a.gydm else a.endGydm end
     from pubgyxx a 
     where a.gydm=@gydm
     if @@error <> 0
     begin 
       set @result = 't1'
       return
     end 
     --如果不是返工 由于发出没有发出工序，从工艺路线中获取
     if @repeatDoFlag=0
     begin
       select @preGydm=isnull(b.gydm,a.gydm)
       from produceRoadMap a with(nolock)
         left join produceRoadMap b with(nolock)
           on a.wlxh=b.wlxh
             and a.pmno=b.pmno
             and a.gycx=b.gycx+1
        where a.wlxh=@cpdm
         and case when a.pmno='normalPmno' then '' else a.pmno end=@pmno
         and a.gydm=@passGydm  
     end 
     else
     begin
       set @preGydm=@passGydm
     end 
     
     if @preGydm is null
       set @preGydm=@passGydm
       
     if @@error <> 0
     begin 
       set @result = 't1'
       return
     end 
     EXEC	cacu_flow_wlGyStore
        @wldm=@cpdm,
        @iLength=@iLength,
        @iColor =@iColor,
        @outputBmdm =@bmdm,
        @importBmdm ='1',
        @outputGydm=@preGydm,
        @importGydm=@passGydm,
        @pmno=@pmno,
        @quantity=@iQuantity, 
        @sourcePosition='',
        @qaState=@qaState,
        @result= output
     if (@result<>'01') or (@@ERROR<>0)
     begin
       return
     end 
   end 
 
   --查询一下订单的扎丝痕
   select @cutFlag=cutFlag,@khddColor=iColor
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
   set @baseQuantity = @iQuantity*@lenMulti
  -- if @repeatDoFlag<>1 
  -- begin
     /** del by zxd on 2024-11-09
     select a.wfddbh 
     from khddcpzpgxb a with (UPDLOCK)
     where  rtrim(a.wfddbh) = rtrim(@wfddbh) 
       and a.ddhc = @ddcx 
       and ( rtrim(a.gydm) = rtrim(@gydm) 
            or exists(
              select *
              from gyBase s1
              where s1.fathergydm=@gydm
                and a.gydm=s1.sonGydm
              )  
            ) 
     update a 
           set a.ylsl = isnull(a.ylsl,0) + @baseQuantity
      from khddcpzpgxb a     
      where rtrim(wfddbh) = rtrim(@wfddbh) and ddhc = @ddcx 
        and ( rtrim(a.gydm) = rtrim(@gydm) 
               or exists(
                   select *
                   from gyBase s1
                   where s1.fathergydm=@gydm
                    and a.gydm=s1.sonGydm
                  )  
            )  
      */
      if @@error <> 0 
        set @result = '03'
   --end
   --更新采购计划,出库如果选择的采购单，必减，无论是否正品次品报废品
   if @cgdhc>0 
   begin
     update cljhcgdnr
       set shsl =  isnull(shsl,0) -@baseQuantity / 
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
--update or del withdraw olddata
if (@jj = 'upe'   and    exists(
         select    wfddbh
         from  outDoCkDetails
         where  djbh = @djbh
                   and  cx = @cx
     )
  )  or @jj = 'del'
begin
   --withdraw old data 
   select    @oldWfddbh = isnull(a.wfddbh,'-1') ,  @oldDdhc = a.ddcx,
             --暂时这个oldLenMulti 暂时没有用处，全新的项目才有用处
              @oldLenMulti = case when ISNULL(a.lenMulti,1)=0 then 1 else ISNULL(a.lenMulti,1) end,
              @oldDate = a.finishDate ,   @oldgydm = a.gydm,
              @oldQuantity = isnull(a.iQuantity,0) ,
              @oldWeight = isnull(a.iWeight,0) ,@oldLength = isnull(a.iLength,0),
              @oldDdColor = isnull(a.iColor,''),@oldRepeatDoFlag=isnull(a.repeatDoFlag,0),
              @oldCgdh = isnull(a.cgdh,''),@oldCgdhc = isnull(a.cgdhc,0),@oldCpdm=ISNULL(a.cpdm,''),
              @oldIsMaterialFlag=ISNULL(a.isMaterialFlag,0),@oldBmdm=ISNULL(b.bmdm,''),@oldPmno=ISNULL(a.pmno,'')
    from  outDoCkDetails a,outDoCkdCata b
    where  a.djbh = @djbh
          and  a.cx = @cx
          and a.djbh=b.djbh
    if @@error <> 0 
       set @result = '07'
       
     --qaFlag --0 合格，1 返工，2报废
   --合格
   if @oldRepeatDoFlag =0 
     set @qastate=0
   --不良 
   if @oldRepeatDoFlag=1
     set @qastate=1
   --报废  
   if @oldRepeatDoFlag =2
     set @qastate=2
   
    set @passOldQuantity=@oldQuantity*(-1) 
    if @oldIsMaterialFlag=0
    begin 
      --先获取是否组合工序,如果是组合工序，取最终工序
      select @passGydm=case when ISNULL(a.endGydm,'')='' then a.gydm else a.endGydm end
      from pubgyxx a 
      where a.gydm=@oldgydm
      if @@error <> 0
      begin 
        set @result = 't1'
        return
      end 
      --如果不是返工 ，由于发出没有发出工序，从工艺路线中获取
      if @oldRepeatDoFlag=0
      begin
        select @preGydm=isnull(b.gydm,a.gydm)
        from produceRoadMap a with(nolock)
          left join produceRoadMap b with(nolock)
            on a.wlxh=b.wlxh
              and a.pmno=b.pmno
              and a.gycx=b.gycx+1
        where a.wlxh=@oldCpdm
          and case when a.pmno='normalPmno' then '' else a.pmno end=@oldPmno
          and a.gydm=@passGydm
      end
      else
      begin
        set @preGydm = @passGydm 
      end 
      
      if @preGydm is null
       set @preGydm=@passGydm
      
      if @@error <> 0
      begin 
        set @result = 't1'
        return
      end 
    
    
      EXEC	cacu_flow_wlGyStore
        @wldm=@oldCpdm,
        @iLength=@oldLength,
        @iColor =@oldDdColor,
        @outputBmdm =@oldBmdm,
        @importBmdm ='1',
        @outputGydm=@preGydm,
        @importGydm=@passGydm,
        @pmno=@oldpmno,
        @quantity=@passOldQuantity, 
        @sourcePosition='',
        @qaState=@qaState,
        @result= output
      if (@result<>'01') or (@@ERROR<>0)
      begin
        return
      end 
    end
          
       

   --获得旧生产工序的工序锯切性质是：否精锯
   select @oldGyCutFlag =cutFlag
   from pubgyxx 
   where gydm = @oldgydm
   if @@error <> 0 
     set @result = '0v' 

   -- get old order details add by 2007.06.11
   select @oldddLength = iLength,@cutFlag = cutFlag,@khddColor=iColor 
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
     (rtrim(@gydm) <> rtrim(@oldgydm))) and (@oldRepeatDoFlag<>1)
  begin
    select a.wfddbh 
    from khddcpzpgxb a  with (UPDLOCK)
    where rtrim(a.wfddbh) = rtrim(@oldwfddbh) 
          and rtrim(a.ddhc) = rtrim(@oldddhc) 
          and (  rtrim(gydm) = rtrim(@oldgydm)
                or exists( select * from gyBase s1 where s1.fatherGydm=@oldgydm and s1.sonGydm=a.gydm)
              )             
  end  
  
  set @oldBaseQuantity = 
      case when @oldddLength = 0 or @oldGyCutFlag=1 then @oldquantity --组合件订单长度是0,或者锯切工艺
		   else
			  --非组合件
					--1倍长无扎丝痕
		  case when  round(@oldlength+0.001,2) = round(@oldddlength+0.001,2)  then @oldquantity
				--1倍长有扎丝痕
			   when round(@oldlength+0.001,2) > round(@oldddlength+0.001,2) and round(@oldlength+0.001,2) <= round(@oldddlength+0.001,2)+100 
				  then  @oldquantity
			   --多倍长
			   when  round(@oldlength+0.001,2) > round(@oldddlength+0.001,2)+100  then 
				 case when charindex('坯料',@oldddcolor)>0 then   @oldquantity*floor((@oldlength-40)/(@oldddlength+3))
					  else @oldquantity*floor((@oldlength-40)/(@oldddlength+3))
				 end
			   when  round(@oldlength+0.001,2) < round(@oldddlength+0.001,2)  then   @oldquantity            
		   end
		 end
  set @oldBaseQuantity = isnull(@oldBaseQuantity,0)
  --委外出库如果是返工，需要计入合计发出数量的。
  --if @oldRepeatDoFlag<>1
  --begin
    
			 
    update   a
          set a.ylsl = isnull(a.ylsl,0) -@oldBaseQuantity  
    from  khddcpzpgxb a     
    where rtrim(wfddbh) = rtrim(@oldwfddbh) and rtrim(ddhc) = rtrim(@oldddhc) 
      and  (  rtrim(gydm) = rtrim(@oldgydm)
                or exists( select * from gyBase s1 where s1.fatherGydm=@oldgydm and s1.sonGydm=a.gydm)
              )          
    if @@error <> 0 
      set @result = '08'
  --end
  --更新采购计划
  if @oldCgdhc>0 
  begin
    update cljhcgdnr
      set shsl =  isnull(shsl,0) +@oldBaseQuantity/
           case when ISNULL(lenMulti,1)<>0 then ISNULL(lenMulti,1) else 1 end
    where cgdh = @oldCgdh
          and cx = @oldCgdhc   
    if @@error <> 0 
       set @result = '03'
      
  end    
   

end  

 if @jj =  'add'
 begin
   if @cx = 1 
   begin
     insert into outDoCkdCata (djbh,adjustFlag,outDeliveryFlag,gysdm,fsrq,iWeight,iQuantity,carNo,zdrdm,
     bmdm,deliveryGysdm,bz,deliveryPerson,makeDate,lastMakeDate,
     lastMakePerson,amount) values (
		@djbh,@adjustFlag,@outDeliveryFlag,@gysdm,@fsrq,@cataWeight,@cataQuantity,@carno,
		@makeperson,@bmdm,@deliveryGysdm,@cataBz,@deliveryPerson,
		CONVERT(varchar(30), GETDATE(), 120),CONVERT(varchar(30), GETDATE(), 120),
		@makeperson,@amount
		)
   end
   insert into outDoCkDetails (djbh,cx,cpdm,ph,pmno,cldm,isMaterialFlag, iColor,outDoColor,
                   jsRate,iLength,iQuantity,iWeight,finishDate,boxtype,
                   repeatDoFlag,bz,wfddbh,ddcx,gydm,scrapKhdm,scrapGydm,cgdh,cgdhc,lenMulti,jsjl,jsdj,jssl)
      values (@djbh,@cx,@cpdm,@ph,@pmno,@cldm,@isMaterialFlag, @iColor,@outDoColor,
                   @jsRate,@iLength,@iQuantity,@iWeight,@finishDate,
                   @boxtype,@repeatDoFlag,@bz,@wfddbh,@ddcx,@gydm,@scrapKhdm,@scrapGydm,@cgdh,@cgdhc,@lenMulti,@jsjl,@jsdj,@jssl)
    if @@error <> 0 
       set @result = '11' 
 end 

if @jj = 'upe'
begin
     if @cx = 1 
     begin
       update outDoCkdCata
         set outDeliveryFlag=@outDeliveryFlag,gysdm=@gysdm,fsrq=@fsrq,iWeight=@cataWeight,
             iQuantity=@cataQuantity,carNo=@carno,zdrdm=@makeperson,adjustFlag=@adjustFlag,
             bmdm=@bmdm,deliveryGysdm=@deliveryGysdm,bz=@cataBz,deliveryPerson=@deliveryPerson,
             lastMakeDate =  CONVERT(varchar(30), GETDATE(), 120),
             lastMakePerson =@lastMakePerson,amount=@amount
         where djbh=@djbh          
     
     end

     if  exists(
         select    wfddbh
         from  outDoCkDetails
         where  djbh = @djbh
                   and  cx = @cx
     )
         update outDoCkDetails
             set  cpdm=@cpdm,pmno=@pmno,cldm=@cldm,isMaterialFlag=@isMaterialFlag, iColor=@iColor,outDoColor=@outDoColor,
                   jsRate=@jsRate,iLength=@iLength,iQuantity=@iQuantity,iWeight=@iWeight,
                   finishDate=@finishDate,boxtype=@boxtype,repeatDoFlag=@repeatDoFlag,
                   bz=@bz,wfddbh=@wfddbh,ddcx=@ddcx,gydm=@gydm,
                   scrapKhdm=@scrapKhdm,scrapGydm=@scrapGydm,
                   cgdh=@cgdh,cgdhc=@cgdhc,lenMulti=@lenMulti,
                   jsjl=@jsjl,jsdj=@jsdj,jssl=@jssl,ph=@ph
        where  djbh = @djbh
                and  cx = @cx
    else
       insert into outDoCkDetails (djbh,cx,cpdm,ph,pmno,cldm,isMaterialFlag, iColor,outDoColor,
                   jsRate,iLength,iQuantity,iWeight,finishDate,boxtype,
                   repeatDoFlag,bz,wfddbh,ddcx,gydm,scrapKhdm,scrapGydm,lenMulti,cgdh,cgdhc,jsjl,jsdj,jssl)
      values (@djbh,@cx,@cpdm,@ph,@pmno,@cldm,@isMaterialFlag, @iColor,@outDoColor,
                   @jsRate,@iLength,@iQuantity,@iWeight,@finishDate,@boxtype,
                   @repeatDoFlag,@bz,@wfddbh,@ddcx,@gydm,@scrapKhdm,@scrapGydm,@lenMulti,@cgdh,@cgdhc,@jsjl,@jsdj,@jssl)

    if @@error <> 0 
       set @result = '12' 
end 

if @jj = 'del'
begin
     delete from outDoCkDetails
     where djbh = @djbh
                and  cx = @cx
     if @@error <> 0 
       set @result = '15'            
     if not exists(select * from outDoCkDetails where djbh=@djbh)
     begin
        delete from outDoCkdCata
        where djbh=@djbh
        if @@error <> 0 
        set @result = '16' 
     end
     else
     begin
       select @oldQuantity=SUM(iQuantity),@oldWeight=SUM(iWeight)
       from outDoCkDetails
       where djbh = @djbh
       if @@error <> 0 
         set @result = '13' 
       update outDoCkdCata
         set iQuantity = @oldQuantity,iWeight = @oldWeight
       where djbh=@djbh 
       if @@error <> 0 
         set @result = '14' 
       update outDoCkDetails
         set cx = cx - 1
       where  djbh = @djbh
                and  cx >  @cx
       if @@error <> 0 
         set @result = '17'          
     end
    
 
end 
if @@error <> 0 
  set @result = '00'