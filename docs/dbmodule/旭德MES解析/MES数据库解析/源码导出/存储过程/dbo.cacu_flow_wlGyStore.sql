-- dbo.cacu_flow_wlGyStore  [SQL_STORED_PROCEDURE]  created=2024-07-18 08:17:59  modified=2024-12-29 19:12:39  params=12  encrypted=0
CREATE PROCEDURE [dbo].[cacu_flow_wlGyStore]
@wldm varchar(16),
@iLength float,
@iColor varchar(60),
@outputBmdm varchar(16),
@importBmdm varchar(16),
@outputGydm varchar(16),
@importGydm varchar(16),
@pmno varchar(60),
@quantity int,
@sourcePosition varchar(30),
@qaState int,   --0 合格，1 返工，2报废
@result  varchar(2) output
AS
 declare  @ddLength float
 declare  @wlmz float 
 declare  @cutFlag int
 declare  @cutLen int
 declare  @khddColor varchar(60)
 declare  @gyCutFlag int 
 declare  @outPutZylx varchar(2)
 declare  @importZylx varchar(2)
 declare  @xs int
 set @gyCutFlag = 0
 set @result  = '01'
 --如果是杂工杂料，直接退出
 if @wldm='ZGZL'
   return
   
 --将组合工序替换成最终工序
 select @outputGydm=case when ISNULL(a.endGydm,'')='' then @outputGydm else a.endGydm end
 from pubgyxx a
 where a.gydm=@outputGydm 
 if @@error <> 0
 begin 
   set @result = 'g1'
   return 
 end  
 
 select @importGydm=case when ISNULL(a.endGydm,'')='' then @importGydm else a.endGydm end
 from pubgyxx a
 where a.gydm=@importGydm 
 if @@error <> 0
 begin 
   set @result = 'g2'
   return 
 end  
 
 
   
 set @outPutZylx ='99'
 set @importZylx ='99'
 --产量，只有成型工序才增加库存；如果是跨部门调拨，接收工序必须不同。转制车间不计算库存，发向 转制车间的 只计算发出方；转制车间发出到其他的，只计算接收方的。
 --只计算成型工序作为库存，对于车间内其他工序的产量就没有库存了，进度表也看不出了，部门流转时，进度表才看出。这不影响欠料表
 if ( (@outputGydm=@importGydm) and 
      (@outputBmdm=@importBmdm)
    ) or (
       @outputBmdm='1' or 
       @importBmdm='1'
    )     
 begin
   select @outPutZylx=zylx
   from pubgyxx
   where gydm=@outputGydm
   set @outPutZylx=ISNULL(@outPutZylx,'99')
   if @@error <> 0 
    set @result = 'b1'
 end
 if  @outputBmdm='1' or 
     @importBmdm='1'
 begin
   select @importZylx=zylx
   from pubgyxx
   where gydm=@importGydm
   set @importZylx=ISNULL(@importZylx,'99')
   if @@error <> 0 
    set @result = 'D1'
 end
 
 
 
 --共3步 第1步增加产量/减少发出工序的库存，第2步增加接收工序的库存
 
 --第1步增加成型生产部门库存，减少发出工序库存
 
 set @xs=1
 --产量是增加发出部门的，流转是减少发出工序的
 if (@outputGydm=@importGydm) and (@importBmdm=@outputBmdm) 
 begin
   
   if (ISNULL(@outPutZylx,'')='00') 
   begin
     --外协的不计算
     if (@outputBmdm<>'1')
     begin 
       set @xs=1  --成型工序产量
       --成型工序报废，本道发生的不输入产量，后道发生的输入产量，委外的发现输入产量
       -- 例如F2垫片 直接入库到挤压，这个时候报废就需要扣除产量
       if @qaState=2 
         set @xs= -1
     end
     else
      set @xs=0
   end
   else
   begin
     --如果是报废，减少发出部门
     if @qaState=2 
       set @xs= -1
     else 
       set @xs=0
   end  
 end
 else
 begin
   if @qaState<>2
   begin
     set @xs=-1  --流转
   end
   else
   begin
     --内部流转的报废不减少良品的库存，外协的需要 
     if @outputBmdm<>'1'
       set @xs = 0 
     else
       set @xs= -1 
   end
   if @outputBmdm='1' and @outPutZylx='00' 
     set @xs=0
 end   
 --调换库位不算库存,同部门
 if (RTRIM(@sourcePosition)<>'') and (@importBmdm=@outputBmdm) 
 begin
   set @xs=0  
 end;  
 --外协的需要增加的，内部的不需要 
 if @xs=0 and (@outputBmdm<>'1') 
 begin
   return
 end
     
 select @ddLength = fixLength ,@cutFlag=cutFlag,@khddColor=iColor
 from wlPmNo with(nolock)
 where wlxh = @wldm 
    and pmno = case when @pmno='' then 'normalPmno' else @pmno end
 if @@error <> 0 
    set @result = 'a1'
  set @cutLen = 0
  if @cutFlag = 0 
  begin
    set @cutLen =  80
    if charindex('坯料',@khddColor)>0 
       set @cutLen = 40
  end
  --暂时改成0
  set @cutLen = 0;  
  
  if exists(
      select * 
      from wlGyStore 
      where pmno =@pmno
        and gydm=@outputGydm
        and wlxh=@wldm
        and bmdm=@outputBmdm
     )
  begin
    select * 
    from wlGyStore with (UPDLOCK)
    where pmno =@pmno
      and gydm=@outputGydm
      and wlxh=@wldm
      and bmdm=@outputBmdm
    if @@error <> 0 
      set @result = 'a3'
    update wlGyStore
    set quantity=quantity+
         case when @ddLength = 0 or @gyCutFlag = 1 
              then @quantity --组合件订单长度是0,或者锯切工艺
              else
              --非组合件
                      --一倍长没扎丝痕
                case when  round(@iLength+0.001,2) = round(@ddLength+0.001,2)  then @quantity 
                     --1倍长有扎丝痕(l理论是15，放宽到30)
                     when round(@iLength+0.001,2) > round(@ddLength+0.001,2) and round(@iLength+0.001,2) <= round(@ddLength+0.001,2)+80 
                       then  @quantity
                   --多倍长
                     when  round(@iLength+0.001,2) > round(@ddLength+0.001,2)+80  then  
                        case when charindex('坯料',@iColor)>0 then @quantity*floor((@iLength-40)/(@ddLength+5))
                             else @quantity*floor((@iLength-80)/(@ddLength+5))
                        end
                     when  round(@iLength+0.001,2) < round(@ddLength+0.001,2)  then   @quantity             
                 end
         end*@xs
    where wlxh=@wldm
      and gydm=@outputGydm
      and pmno=@pmno
      --调换库位不计入产量
      and (@sourcePosition='' or @importBmdm<>@outputBmdm)
      --转制车间不计算库存
      and @outputBmdm<>'0299'
      and bmdm=@outputBmdm
      and (@outputBmdm<>'1' or @outPutZylx<>'00')
    if @@error <> 0 
      set @result = 'a4'
  end 
  else
  begin
    if (@sourcePosition='') and (@outputBmdm<>'0299') and (@outputBmdm<>'1' or @outPutZylx<>'00') 
    begin
      insert into wlGyStore(wlxh,bmdm,gydm,pmno,quantity) values
        ( @wldm,@outputBmdm,@outputGydm,@pmno,
          case when @ddLength = 0 or @gyCutFlag = 1 
               then @quantity --组合件订单长度是0,或者锯切工艺
               else
                   --一倍长没扎丝痕
                  case when  round(@iLength+0.001,2) = round(@ddLength+0.001,2)  then @quantity 
                      --1倍长有扎丝痕(l理论是15，放宽到30)
                      when round(@iLength+0.001,2) > round(@ddLength+0.001,2) and round(@iLength+0.001,2) <= round(@ddLength+0.001,2)+80 
                      then  @quantity
                      --多倍长
                      when  round(@iLength+0.001,2) > round(@ddLength+0.001,2)+80  
                        then case when charindex('坯料',@iColor)>0 
                                  then @quantity*floor((@iLength-40)/(@ddLength+5))
                                  else @quantity*floor((@iLength-80)/(@ddLength+5))
                             end
                      when  round(@iLength+0.001,2) < round(@ddLength+0.001,2)  then  @quantity             
                  end
          end*@xs
        )
      if @@error <> 0 
        set @result = 'a5'
    end
  end
 
 --如果是产量不再处理发出工序的库存
 if (@importGydm=@outputGydm) and (@importBmdm=@outputBmdm)
   return
   
 
 --报废流转不增加接收工序的库存 
 if @qaState=2 
   return  
 
 
 --如果接收方是成型工序入库，不计算
 if @importBmdm='1' and isnull(@importZylx,'99')='00' 
   return
 
 --如果是销售的客户退出
 if (@importBmdm='customer_999') or (@importGydm='customer_999') 
   return 
   
  
 --第2步增加接收部门的产量
 select @ddLength =case when  a.fixLength=0 then b.produceLength else a.fixLength end ,@cutFlag=cutFlag,@khddColor=a.iColor
 from wlPmNo a with(nolock) ,wlmz b  with(nolock)
 where a.wlxh=b.wlxh 
    and a.wlxh = @wldm 
    and a.pmno = case when @pmno='' then 'normalPmno' else @pmno end
 if @@error <> 0 
    set @result = 'a1'
  set @cutLen = 0
  if @cutFlag = 0 
  begin
    set @cutLen =  80
    if charindex('坯料',@khddColor)>0 
       set @cutLen = 40
  end
  --暂时改成0
  set @cutLen = 0;  
  
  if exists(
      select * 
      from wlGyStore 
      where pmno =@pmno
        and gydm=@importGydm
        and wlxh=@wldm
        and bmdm=@importBmdm
     )
  begin
    select * 
    from wlGyStore with (UPDLOCK)
    where pmno =@pmno
      and gydm=@importGydm
      and wlxh=@wldm
      and bmdm=@importBmdm
    if @@error <> 0 
      set @result = 'b3'
    update wlGyStore
    set quantity=quantity+
         case when @ddLength = 0 or @gyCutFlag = 1 
              then @quantity --组合件订单长度是0,或者锯切工艺
              else
              --非组合件
                      --一倍长没扎丝痕
                case when  round(@iLength+0.001,2) = round(@ddLength+0.001,2)  then @quantity 
                     --1倍长有扎丝痕(l理论是15，放宽到30)
                     when round(@iLength+0.001,2) > round(@ddLength+0.001,2) and round(@iLength+0.001,2) <= round(@ddLength+0.001,2)+80 
                       then  @quantity
                   --多倍长
                     when  round(@iLength+0.001,2) > round(@ddLength+0.001,2)+80  then  
                        case when charindex('坯料',@iColor)>0 then @quantity*floor((@iLength-40)/(@ddLength+5))
                             else @quantity*floor((@iLength-80)/(@ddLength+5))
                        end
                     when  round(@iLength+0.001,2) < round(@ddLength+0.001,2)  then   @quantity            
                 end
         end
    where wlxh=@wldm
      and gydm=@importGydm
      and pmno=@pmno
      --调换库位不计入产量
      and (@sourcePosition='' or @importBmdm<>@outputBmdm)
       --转制库不计算库存
      and @importBmdm<>'0299'
      and bmdm=@importBmdm
    if @@error <> 0 
      set @result = 'b4'
  end 
  else
  begin
    
    if (@sourcePosition='' or @importBmdm<>@outputBmdm ) and (@importBmdm<>'0299') 
    begin     
      insert into wlGyStore(wlxh,bmdm,gydm,pmno,quantity) values
        ( @wldm,@importBmdm,@importGydm,@pmno,
          case when @ddLength = 0 or @gyCutFlag = 1 
               then @quantity --组合件订单长度是0,或者锯切工艺
               else
                   --一倍长没扎丝痕
                  case when  round(@iLength+0.001,2) = round(@ddLength+0.001,2)  then @quantity 
                      --1倍长有扎丝痕(l理论是15，放宽到30)
                      when round(@iLength+0.001,2) > round(@ddLength+0.001,2) and round(@iLength+0.001,2) <= round(@ddLength+0.001,2)+80 
                      then  @quantity
                      --多倍长
                      when  round(@iLength+0.001,2) > round(@ddLength+0.001,2)+80  
                        then case when charindex('坯料',@iColor)>0 
                                  then @quantity*floor((@iLength-40)/(@ddLength+5))
                                  else @quantity*floor((@iLength-80)/(@ddLength+5))
                             end
                      when  round(@iLength+0.001,2) < round(@ddLength+0.001,2)  then   @quantity             
                  end
          end
        )
      if @@error <> 0 
        set @result = 'b5'
    end
  end   
  --删除0库存的
  delete from wlGyStore where quantity=0 
  --处理库存结束
  if @@error <> 0 
     set @result = 'b6'