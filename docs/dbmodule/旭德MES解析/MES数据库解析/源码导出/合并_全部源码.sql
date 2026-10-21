-- ============================================================
-- MES xd2025  programmable objects - full source
-- exported: 2026-10-09 15:04:23
-- ============================================================

-- ============================================================
-- dbo.fn_diagramobjects  [SQL_SCALAR_FUNCTION]  函数
-- ============================================================

	CREATE FUNCTION dbo.fn_diagramobjects() 
	RETURNS int
	WITH EXECUTE AS N'dbo'
	AS
	BEGIN
		declare @id_upgraddiagrams		int
		declare @id_sysdiagrams			int
		declare @id_helpdiagrams		int
		declare @id_helpdiagramdefinition	int
		declare @id_creatediagram	int
		declare @id_renamediagram	int
		declare @id_alterdiagram 	int 
		declare @id_dropdiagram		int
		declare @InstalledObjects	int

		select @InstalledObjects = 0

		select 	@id_upgraddiagrams = object_id(N'dbo.sp_upgraddiagrams'),
			@id_sysdiagrams = object_id(N'dbo.sysdiagrams'),
			@id_helpdiagrams = object_id(N'dbo.sp_helpdiagrams'),
			@id_helpdiagramdefinition = object_id(N'dbo.sp_helpdiagramdefinition'),
			@id_creatediagram = object_id(N'dbo.sp_creatediagram'),
			@id_renamediagram = object_id(N'dbo.sp_renamediagram'),
			@id_alterdiagram = object_id(N'dbo.sp_alterdiagram'), 
			@id_dropdiagram = object_id(N'dbo.sp_dropdiagram')

		if @id_upgraddiagrams is not null
			select @InstalledObjects = @InstalledObjects + 1
		if @id_sysdiagrams is not null
			select @InstalledObjects = @InstalledObjects + 2
		if @id_helpdiagrams is not null
			select @InstalledObjects = @InstalledObjects + 4
		if @id_helpdiagramdefinition is not null
			select @InstalledObjects = @InstalledObjects + 8
		if @id_creatediagram is not null
			select @InstalledObjects = @InstalledObjects + 16
		if @id_renamediagram is not null
			select @InstalledObjects = @InstalledObjects + 32
		if @id_alterdiagram  is not null
			select @InstalledObjects = @InstalledObjects + 64
		if @id_dropdiagram is not null
			select @InstalledObjects = @InstalledObjects + 128
		
		return @InstalledObjects 
	END
	
GO

-- ============================================================
-- dbo.fun_getPY  [SQL_SCALAR_FUNCTION]  函数
-- ============================================================
CREATE  function [dbo].[fun_getPY] 
 ( 
    @str nvarchar(4000) 
 ) 
returns nvarchar(4000) 
as 
begin 
  declare @word nchar(1),@PY nvarchar(4000)
  set @PY=''
  while len(@str)>0 
  begin 
    set @word=left(@str,1)
    --如果非汉字字符，返回原字符 
    set @PY=@PY+(case when unicode(@word) between 19968 and 19968+20901 
               then (  
                            select top 1 PY  
                            from  
                            (  
                             select 'A' as PY,N'驁' as word 
                             union all select 'B',N'簿' 
                             union all select 'C',N'錯' 
                     union all select 'D',N'鵽' 
                     union all select 'E',N'樲' 
                     union all select 'F',N'鰒' 
                     union all select 'G',N'腂' 
                     union all select 'H',N'夻' 
                     union all select 'J',N'攈' 
                     union all select 'K',N'穒' 
                     union all select 'L',N'鱳' 
                     union all select 'M',N'旀' 
                     union all select 'N',N'桛' 
                     union all select 'O',N'漚' 
                     union all select 'P',N'曝' 
                     union all select 'Q',N'囕' 
                     union all select 'R',N'鶸' 
                     union all select 'S',N'蜶' 
                     union all select 'T',N'籜' 
                     union all select 'W',N'鶩' 
                     union all select 'X',N'鑂' 
                     union all select 'Y',N'韻' 
                     union all select 'Z',N'咗' 
                      ) T  
                   where word>=@word collate Chinese_PRC_CS_AS_KS_WS  
                   order by PY ASC 
                          )  
                      else @word  
                 end) 
    set @str=right(@str,len(@str)-1) 
  end
  return @PY
end

GO

-- ============================================================
-- dbo.audit_clcgdnr  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================


CREATE PROCEDURE [dbo].[audit_clcgdnr]
@xcgdh char(16),
@cx int,
@userCode varchar(16),
@jj char(3),
@result char(2) output 
as
if @jj = 'ok'
begin
  update cljhcgdnr
    set cgzt='01',lastMakeDate=GETDATE(),lastMakePerson=@userCode
  where cgdh=@xcgdh
        and cx =@cx   
end 
if @jj = 'bh'
begin
  update cljhcgdnr
    set cgzt='02',lastMakeDate=GETDATE(),lastMakePerson=@userCode
  where cgdh=@xcgdh
        and cx =@cx   
end 

if @jj='zf' 
 begin
   update cljhcgdnr
    set cgzt='03',lastMakeDate=GETDATE(),lastMakePerson=@userCode
  where cgdh=@xcgdh
        and cx =@cx 
 end
if @jj='gb' 
 begin
   update cljhcgdnr
    set cgzt='04',lastMakeDate=GETDATE(),lastMakePerson=@userCode
  where cgdh=@xcgdh
        and cx =@cx 
 end 
if @@error<>0   set @result='00'  else   set @result='01'



GO

-- ============================================================
-- dbo.cacu_flow_wlGyStore  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================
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
GO

-- ============================================================
-- dbo.cacu_khddPmDetails  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================
CREATE PROCEDURE [dbo].[cacu_khddPmDetails]
@cpdm varchar(30),
@pmno varchar(60),
@gydm varchar(16),
@result varchar(2) output
AS
    
    
    set @result='01'
    -- 为了处理计划保持导致的阻塞，这里用脏读判断一下，有可能判断错了，但要求是现有计划，后有产量
    if not exists(
       select *
       from wlxhPmPrjCata a with(NOLOCK)
         left join wlPmNo h
           on a.wlxh=h.wlxh
             and a.pmno=case when h.pmNO='normalPmno' then '' else h.pmNO end
       where a.wlxh=@cpdm
   		and (a.gydm=@gydm or a.gydm in (select sonGydm from gyBase s1 where s1.fatherGydm=@gydm ) )
   		--传入的1个pmno，由于技术部门产品数据不到位的原因，可能传入的pmno 不是同义的pmno
   		and exists(
   		    select *
   		    from wlPmNo sp
   		    where sp.wlxh=a.wlxh
   		      and case when sp.pmNO='normalPmno' then '' else sp.pmNO end =@pmno
   		      and case when ISNULL(sp.samePmno,'')='' 
   		               then ISNULL(case when sp.pmNO='normalPmno' then '' else sp.pmNO end ,'') 
   		               else sp.samePmno 
   		          end=
   		          case when ISNULL(h.samePmno,'')='' then a.pmno else h.samePmno end
   		     )
   		and a.materialFlag=0)
    begin
      return
    end
    
    --先锁定
    select a.*
    from khddPmDetails a with (UPDLOCK) 
      left join wlPmNo h with(nolock)
           on a.cpdm=h.wlxh
             and a.pmno=case when h.pmNO='normalPmno' then '' else h.pmNO end
    where a.cpdm=@cpdm
   		and (a.gydm=@gydm or a.gydm in (select sonGydm from gyBase s1 where s1.fatherGydm=@gydm ) )
   		and exists(
   		    select *
   		    from wlPmNo sp
   		    where sp.wlxh=a.cpdm
   		      and case when sp.pmNO='normalPmno' then '' else sp.pmNO end =@pmno
   		      and case when ISNULL(sp.samePmno,'')='' 
   		               then ISNULL(case when sp.pmNO='normalPmno' then '' else sp.pmNO end,'') 
   		               else sp.samePmno 
   		          end=
   		          case when ISNULL(h.samePmno,'')='' then a.pmno else h.samePmno end
   		     )
   		and materialFlag=0
    if @@ERROR<>0 
    begin
      set @result='s2'
      select @result
      return
    end
    
    update a
     set a.ywgsl=0
    from  khddPmDetails a
       left join wlPmNo h with(nolock)
           on a.cpdm=h.wlxh
             and a.pmno=case when h.pmNO='normalPmno' then '' else h.pmNO end 
    where  cpdm=@cpdm
   		and (gydm=@gydm or gydm in (select sonGydm from gyBase s1 where s1.fatherGydm=@gydm ) )
   		and exists(
   		     select *
   		     from wlPmNo sp
   		     where sp.wlxh=a.cpdm
   		       and case when sp.pmNO='normalPmno' then '' else sp.pmNO end =@pmno
   		       and case when ISNULL(sp.samePmno,'')='' 
   		                then isnull(case when sp.pmNO='normalPmno' then '' else sp.pmNO end,'') 
   		                else sp.samePmno 
   		           end=
   		           case when ISNULL(h.samePmno,'')='' then ISNULL(a.pmNO,'') else h.samePmno end
   		    )
   		and materialFlag=0
    if @@ERROR<>0 
    begin
      set @result='s3'
      select @result
      return
    end 
    
    
    --更新有设备的产量  
    update b
     set b.ywgsl=
      -- 如果：主计划的完工数-明细计划前面行次的排产合计，小于明细计划的排产数
      --       如果>0 取 此数 如果小于0 取 0
      -- 大于 如果不是最后一行，取明细计划的排产数
      --      如果是最后一行，多出的全部给最后一行
         case when isnull(b.ypcsl,0)>=isnull(a.quantity,0)-ISNULL(b.befMinusYpcslOneSb,0) 
              then case when isnull(a.quantity,0)-ISNULL(b.befMinusYpcslOneSb,0) >0 
                        then  isnull(a.quantity,0)-ISNULL(b.befMinusYpcslOneSb,0)  
                        else 0
                   end   
                     
              else case when b.lastRowFlag=0 
                        then b.ypcsl
                        else isnull(a.quantity,0)-ISNULL(b.befMinusYpcslOneSb,0)
                   end
         end          
    from wlxhFinishedQuan a,khddPmDetails b
    where a.wlxh=b.cpdm
        and a.gydm=b.gydm
        and b.sbdm=a.sbdm
        and a.pmno=@pmno 
        and b.materialFlag=0
        and (b.gydm=@gydm or b.gydm in (select sonGydm from gyBase s1 where s1.fatherGydm=@gydm ) )
   		and b.cpdm=@cpdm
   		and b.pmno=@pmno
   		
    if @@ERROR<>0 
    begin
      set @result='s4'
      select @result
      return
    end  
    
    
    
    --更行无生产设备的产量
   update b
      set b.ywgsl= isnull(b.ywgsl,0)+   
         case when (b.ypcsl-isnull(b.ywgsl,0))>=ISNULL(c.quantity,0)-ISNULL(b.beforeMinusYpcsl,0)+ISNULL(f.fQauntity,0) 
              then case when ISNULL(c.quantity,0)-ISNULL(b.beforeMinusYpcsl,0)+ISNULL(f.fQauntity,0)  >0 
                        then  ISNULL(c.quantity,0)-ISNULL(b.beforeMinusYpcsl,0)+ISNULL(f.fQauntity,0)   
                        else 0
                   end     
              else case when ISNULL(b.lastRowFlag,0)=0 
                        then (isnull(b.ypcsl,0)-isnull(b.ywgsl,0))
                        else ISNULL(c.quantity,0)-ISNULL(b.beforeMinusYpcsl,0)+ISNULL(f.fQauntity,0)     
                   end
         end        
    from khddPmDetails b
         left join wlPmNo bb 
           on b.cpdm=bb.wlxh 
              and case when bb.pmNO='normalPmno' then '' else bb.pmNO end=bb.pmNO,view_sccl_dd_Sb c,
         (  select  s1.cpdm,case when ISNULL(s5.samePmno,'')='' then s1.pmno else s5.samePmno end pmno,
                 s1.gydm,s1.startPmDate,s1.prjNo,s1.rowCx,s1.ywgsl,s1.sbdm,
                ( select SUM(ywgsl)
                  from khddPmDetails s2
                    left join wlPmNo swl 
                      on s2.cpdm=swl.wlxh
                        and s2.pmno=case when swl.pmNO='normalPmno' then '' else swl.pmNO end 
                  where  s1.cpdm=s2.cpdm
                     and case when ISNULL(swl.samePmno,'')='' then s2.pmno else swl.samePmno end =
                         case when ISNULL(s5.samePmno,'')='' then s1.pmno else s5.samePmno end
                     and s1.gydm=s2.gydm
                     and ( s1.startPmDate>s2.startPmDate
                        or (s1.startPmDate=s2.startPmDate and s1.prjNo>s2.prjNo)
                        or (s1.startPmDate=s2.startPmDate and s1.prjNo=s2.prjNo and s1.rowCx>s2.rowCx)
                     )
                 ) fQauntity
         from khddPmDetails s1
             left join wlPmNo s5 
               on s1.cpdm=s5.wlxh
                  and s1.pmno=case when s5.pmNO='normalPmno' then '' else s5.pmNO end 
         where s1.cpdm=@cpdm
            and exists(
   		         select *
   		         from wlPmNo sp
   		         where sp.wlxh=s1.cpdm
   		           and case when sp.pmNO='normalPmno' then '' else sp.pmNO end =@pmno
   		           and case when ISNULL(sp.samePmno,'')='' 
   		                    then ISNULL(case when sp.pmNO='normalPmno' then '' else sp.pmNO end,'') 
   		               else sp.samePmno end=
   		               case when ISNULL(s5.samePmno,'')='' then ISNULL(s1.pmNO,'') else s5.samePmno end
   		     )
            and ( s1.gydm=@gydm or s1.gydm in (select sonGydm from gyBase s1 where s1.fatherGydm=@gydm))  
      ) f
    where b.cpdm =@cpdm
     and exists(
   		         select *
   		         from wlPmNo sp
   		         where sp.wlxh=b.cpdm
   		           and case when sp.pmNO='normalPmno' then '' else sp.pmNO end =@pmno
   		           and case when ISNULL(sp.samePmno,'')='' 
   		                    then ISNULL(case when sp.pmNO='normalPmno' then '' else sp.pmNO end ,'') 
   		                    else sp.samePmno 
   		               end=
   		               case when ISNULL(bb.samePmno,'')='' then ISNULL(b.pmNO,'') else bb.samePmno end
   		     )
     and b.gydm=@gydm 
     and b.cpdm =c.wlxh
     and case when ISNULL(bb.samePmno,'')='' then b.pmno else bb.samePmno end=c.pmno
     and ( b.gydm=c.gydm  or exists(select * from gyBase s1 where s1.fatherGydm=c.gydm and b.gydm=s1.sonGydm  ))
     and  c.sbdm='all'
     and b.cpdm =f.cpdm
     and case when ISNULL(bb.samePmno,'')='' then b.pmno else bb.samePmno end=f.pmno
     and b.gydm =f.gydm
    -- and f.sbdm=b.sbdm
     and b.prjNo=f.prjNo
     and b.rowCx=f.rowCx
    if @@ERROR<>0 
    begin
      set @result='s5'
      select @result
      return
    end    
   --更新多余的产量
   update b
      set  b.ywgsl=isnull(b.ywgsl,0)+   
        case when isnull(b.ypcsl,0)-ISNULL(b.ywgsl,0)>=isnull(a.quantity,0)-ISNULL(b.beforeMinusYpcsl,0)+isnull(f.fQauntity,0) 
             then case when isnull(a.quantity,0)-ISNULL(b.beforeMinusYpcsl,0)+isnull(f.fQauntity,0) >0 
                       then isnull(a.quantity,0)-ISNULL(b.beforeMinusYpcsl,0)+isnull(f.fQauntity,0)  
                       else 0
                  end     
             else case when ISNULL(b.lastRowFlag,0)=0 
                    then isnull(b.ypcsl,0)-ISNULL(b.ywgsl,0)
                    else  case when isnull(a.quantity,0)-ISNULL(b.beforeMinusYpcsl,0)+isnull(f.fQauntity,0)>0 
                               then isnull(a.quantity,0)-ISNULL(b.beforeMinusYpcsl,0)+isnull(f.fQauntity,0)
                               else 0
                          end     
                               
               end
       end           
   from view_sccl_oversl a,khddPmDetails b
       left join wlPmNo bb 
         on b.cpdm=bb.wlxh
          and b.pmno=case when bb.pmNO='normalPmno' then '' else bb.pmNO end 
       ,( select s1.cpdm,case when ISNULL(s11.samePmno,'')='' then s1.pmno else s11.samePmno end pmno,
                 s1.gydm,s1.startPmDate,s1.prjNo,s1.rowCx,s1.ywgsl,s1.sbdm,
                 ( select SUM(ywgsl)
                   from khddPmDetails s2
                     left join wlPmNo s22 
                      on s2.cpdm=s22.wlxh
                         and s2.pmno=case when s22.pmNO='normalPmno' then '' else s22.pmNO end 
                   where  s1.cpdm=s2.cpdm
                     and case when ISNULL(s11.samePmno,'')='' then s1.pmno else s11.samePmno end=
                         case when ISNULL(s22.samePmno,'')='' then s2.pmno else s22.samePmno end 
                     and s1.gydm=s2.gydm
                     and ( s1.startPmDate>s2.startPmDate
                        or (s1.startPmDate=s2.startPmDate and s1.prjNo>s2.prjNo)
                        or (s1.startPmDate=s2.startPmDate and s1.prjNo=s2.prjNo and s1.rowCx>s2.rowCx)
                     )
                  ) fQauntity
          from khddPmDetails s1
             left join wlPmNo s11 
                      on s1.cpdm=s11.wlxh
                         and s1.pmno=case when s11.pmNO='normalPmno' then '' else s11.pmNO end 
          where s1.cpdm =@cpdm
             and exists(
   		         select *
   		         from wlPmNo sp
   		         where sp.wlxh=s1.cpdm
   		           and case when sp.pmNO='normalPmno' then '' else sp.pmNO end =@pmno
   		           and case when ISNULL(sp.samePmno,'')='' 
   		                    then ISNULL(case when sp.pmNO='normalPmno' then '' else sp.pmNO end ,'') 
   		                    else sp.samePmno 
   		               end=
   		               case when ISNULL(s11.samePmno,'')='' then ISNULL(s1.pmNO,'') else s11.samePmno end
   		     )
            and ( s1.gydm=@gydm or s1.gydm in (select sonGydm from gyBase s1 where s1.fatherGydm=@gydm))
            ) f
   where a.cpdm=b.cpdm
      and a.pmno= case when ISNULL(bb.samePmno,'')='' then   b.pmno else bb.samePmno end 
      and ( a.gydm=@gydm or a.gydm in (select sonGydm from gyBase s1 where s1.fatherGydm=@gydm)) 
      and f.cpdm=a.cpdm
      and f.pmno =a.pmno
      and f.gydm=a.gydm
      and f.prjNo=b.prjNo
      and f.rowCx=b.rowCx
      and a.cpdm =@cpdm
      and a.gydm=@gydm
      and exists(
   		         select *
   		         from wlPmNo sp
   		         where sp.wlxh=b.cpdm
   		           and case when sp.pmNO='normalPmno' then '' else sp.pmNO end =@pmno
   		           and case when ISNULL(sp.samePmno,'')='' 
   		                    then ISNULL(case when sp.pmNO='normalPmno' then '' else sp.pmNO end,'') 
   		                    else sp.samePmno 
   		               end=
   		               case when ISNULL(bb.samePmno,'')='' then isnull(b.pmno,'') else bb.samePmno end
   		  )
      and (b.ypcsl>ISNULL(b.ywgsl,0) or b.lastRowFlag=1)
   if @@ERROR<>0 
   begin
     set @result='s6'
     select @result
     return
   end  
  
   --汇总目录
   update a
    set a.ywgsl=
     isnull(( select SUM(s1.ywgsl)
         from khddPmDetails s1
         where s1.cpdm=a.wlxh
           and s1.pmno=a.pmno
           and s1.gydm=a.gydm
           and s1.prjNo=a.prjNo
    
      ),0) 
   from wlxhPmPrjCata a
     left join wlPmNo aa
       on a.wlxh=aa.wlxh
          and a.pmno=case when aa.pmNO='normalPmno' then '' else aa.pmNO end 
   where a.wlxh=@cpdm
     and exists(
   		         select *
   		         from wlPmNo sp
   		         where sp.wlxh=aa.wlxh
   		           and case when sp.pmNO='normalPmno' then '' else sp.pmNO end =@pmno
   		           and case when ISNULL(sp.samePmno,'')='' 
   		                    then ISNULL(case when sp.pmNO='normalPmno' then '' else sp.pmNO end,'') 
   		                    else sp.samePmno 
   		               end=
   		               case when ISNULL(aa.samePmno,'')='' then ISNULL(a.pmNO,'') else aa.samePmno end
   		  )
    and a.gydm=@gydm
   if @@ERROR<>0 
   begin
     set @result='s6'
     select @result
     return
   end  
  
    
   return  
   


GO

-- ============================================================
-- dbo.chang_fhzt  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================


CREATE PROCEDURE [dbo].[chang_fhzt]
@fhdh char(16),
@fhdcx integer,
@fhzt char(2),
@result char(2) output
 AS
update fhdnr set fhzt=@fhzt where fhdh=@fhdh and cx=@fhdcx
if @@error<>0  set @result='00' else set @result='01'
return


GO

-- ============================================================
-- dbo.change_cpzpgx  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================


CREATE PROCEDURE [dbo].[change_cpzpgx]
@cpdm char(30),
@ubrother integer,
@dbrother integer,
@starthc integer,
@endhc   integer,
@jj char(4),
@result char(2) output 
as
if rtrim(@jj)='up' --向上移
 begin
  --处理sjcphc
  update pubcpzpgxb set sjcphc=@ubrother+sjcphc-@starthc+50000 where sjcphc>=@starthc and sjcphc<=@endhc and rtrim(cpdm)=rtrim(@cpdm)--指向本分支的sjcphc
  update pubcpzpgxb set sjcphc=@ubrother+(@endhc-@starthc+1)+sjcphc-@ubrother where  sjcphc>=@ubrother and sjcphc<=@dbrother and  rtrim(cpdm)=rtrim(@cpdm) ----先处上一分支sjcphc
  update pubcpzpgxb set sjcphc=sjcphc-50000 where sjcphc>40000
  --处理hc   
  update pubcpzpgxb set hc=@ubrother+(@endhc-@starthc+1)+hc-@ubrother+50000 where hc>=@ubrother and hc<=@dbrother and rtrim(cpdm)=rtrim(@cpdm) --先处上一分支
  update pubcpzpgxb set hc=@ubrother+hc-@starthc where hc>=@starthc and hc<=@endhc and rtrim(cpdm)=rtrim(@cpdm)  --指向本分支的hc 
  update pubcpzpgxb set hc=hc-50000 where hc>40000
end
if @jj='down' --向下移
 begin
    --处理sjcphc
  update pubcpzpgxb set sjcphc=@starthc+(@dbrother-@ubrother+1)+sjcphc-@starthc+50000 where sjcphc>=@starthc and sjcphc<=@endhc and rtrim(cpdm)=rtrim(@cpdm)--指向本分支的sjcphc
  update pubcpzpgxb set sjcphc=@starthc+sjcphc-@ubrother where  sjcphc>=@ubrother and sjcphc<=@dbrother and  rtrim(cpdm)=rtrim(@cpdm) ----先处下一分支sjcphc
  update pubcpzpgxb set sjcphc=sjcphc-50000 where sjcphc>40000
  --处理hc   
  update pubcpzpgxb set hc=@starthc+hc-@ubrother+50000 where hc>=@ubrother and hc<=@dbrother and rtrim(cpdm)=rtrim(@cpdm) --先处下一分支
  update pubcpzpgxb set hc=@starthc+(@dbrother-@ubrother+1)+hc-@starthc where hc>=@starthc and hc<=@endhc and rtrim(cpdm)=rtrim(@cpdm)  --指向本分支的hc 
  update pubcpzpgxb set hc=hc-50000 where hc>40000
end
if @@error<>0
 begin
  set @result='00'
 end
 else
 begin
   set @result='01'
 end
 return

























GO

-- ============================================================
-- dbo.clear_czrz  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================


CREATE PROCEDURE [dbo].[clear_czrz]
@startdate datetime,
@enddate   datetime,
@result char(2) output
AS
delete czrz where xdatetime>@startdate and xdatetime<@enddate
if @@error<>0 set @result='00' else set @result='01'
return


GO

-- ============================================================
-- dbo.close_schedul  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================
CREATE PROCEDURE [dbo].[close_schedul]
@wfddbh varchar(16),
@ddhc integer,
@gydm varchar(16),
@cpdm varchar(30),
@iState char(2),
@result char(2) output 
AS
  set @result = '01'
  update orderSchedulDetails
     set SchedulState = @iState
  where wfddbh = @wfddbh
             and ddhc = @ddhc
             and gydm=@gydm
             and cpdm=@cpdm
  if @@error<>0 
     set @result = '00'
 update khddcpzpgxb
   set iState = @iState
 where wfddbh = @wfddbh
            and ddhc = @ddhc
            and gydm=@gydm
             and cpdm=@cpdm
 if @@error <> 0
   set @result = '00'
/* 
update khddnr 
   set  zt = case when @istate = '02'  then '04'  else '05'  end
 where rtrim(wfddbh) = @wfddbh
            and cx =@ddhc 
 if @@error <> 0
   set @result = '00'

  if not exists( 
     select wfddbh
     from khddnr
     where   rtrim(wfddbh) = @wfddbh
                  and cx = @ddhc 
                  and zt = case when @istate = '02'  then '05'  else '04'  end
  )
   update khddml
    set zt =  case when @istate = '02'  then '04'  else '05'  end
   where   rtrim(wfddbh) = @wfddbh
*/

GO

-- ============================================================
-- dbo.DB_AddCpzjd  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================






CREATE PROCEDURE [dbo].[DB_AddCpzjd]
@id integer,
--目录
@zjdh varchar(16),
@zjrq datetime,
@dbdh varchar(16),
@dfck varchar(16),
@zjlb varchar(10),
@zjr varchar(16),
--回写内容
@db varchar(16),
@cpdm varchar(16),
@sl float,
@hgsl float,
@bhgyy varchar(200),
@exists integer output,
@acc integer output
AS
declare @dcbm varchar(16)
declare @zjh varchar(100)
if(@id=1)
 begin
  if exists(select * from cpzj where zjdh=@zjdh)
    set @exists=1
  else
    set @exists=0
  if(@exists=0)
    begin
     insert into cpzj(zjdh,zjrq,dbdh,dfck,zjlb,zjr) values(@zjdh,@zjrq,@dbdh,@dfck,@zjlb,@zjr)
     set @acc=0
   end
  else
    set @acc=1
 end
else
 begin
  if exists(select * from cpdbdnr where dbdh=@db and cpdm=@cpdm and sl=@sl)
    set @exists=0
  else
    set @exists=1
  if(@exists=0)
    begin
      select @dcbm=drbmdm from cpdbdnr where dbdh=@db and cpdm=@cpdm and sl=@sl
      update cpdbdnr set hgsl=@hgsl,bhgyy=@bhgyy,zjdh='['+@zjdh+']' where dbdh=@db and cpdm=@cpdm and sl=@sl
      select @zjh=zjdh from cpdbdml where dbdh=@db and drbmdm=@dcbm
      update cpdbdml set hgsl=hgsl+@hgsl where dbdh=@db and drbmdm=@dcbm
      if patindex('%'+rtrim(@zjdh)+'%',@zjh)=0
      update cpdbdml set zjdh=rtrim(zjdh)+'['+@zjdh+']' where dbdh=@db and drbmdm=@dcbm
      update sczylnr set ywcsl=ywcsl+@hgsl where cpdm=@cpdm and bmdm=@dcbm
      set @acc=0
    end
  else
    set @acc=1
 end






















GO

-- ============================================================
-- dbo.DB_AddZJD  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================






CREATE PROCEDURE [dbo].[DB_AddZJD]
@zjdh varchar(16),
@zjrq datetime,
@zjlb varchar(10),
@zjr varchar(16),
@gys varchar(16),
@shdh varchar(16),
@exists integer output,
@acc integer output
AS
if exists(select * from clzj where zjdh=@zjdh)
set @exists=1
else
set @exists=0
begin tran
if (@exists=0)
  insert into clzj(zjdh,zjrq,gys,shdh,zjlb,jsr) values(@zjdh,@zjrq,@gys,@shdh,@zjlb,@zjr)
  set @acc=0

if (@@error<.0 or @acc<>0) goto err_go
commit tran
return(0)
err_go:
rollback tran
return(-1)









GO

-- ============================================================
-- dbo.DB_AddZJXX  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================






CREATE PROCEDURE [dbo].[DB_AddZJXX]
@zjdh varchar(16),
@shdh varchar(16),
@cldm varchar(16),
@sjsl float,
@hgsl float,
@zjr varchar(16),
@bhgyy varchar(200),
@ph char(16),
@exists integer output,
@acc integer output
AS
declare @cgh varchar(16)
declare @cou integer
declare @sl float
if exists(select * from clshdnr where shdh=@shdh and cldm=@cldm and sl=@sjsl)
 set @exists=0
else
 set @exists=1
begin tran
if (@exists=0)
 begin
  update clshdnr set hgsl=@hgsl,zlzt='02',zldh=@zjdh,zjr=@zjr,bhgyy=@bhgyy,ph=@ph where shdh=@shdh and cldm=@cldm and sl=@sjsl
 if not exists(select * from clshdnr where shdh=@shdh and zlzt='01') 
  update clshdml set zlzt='02',zjr=@zjr  where shdh=@shdh
  select @cou=count(*) from cljhcgdnr where cldm=@cldm and shdh like '%'+rtrim(@shdh)+'%'
  while @cou>0 begin
   select top 1 @cgh=cgdh,@sl=cgsl from cljhcgdnr where cldm=@cldm and shdh like '%'+rtrim(@shdh)+'%' and sjcgsl=0
   if(@hgsl-@sl)>0
    update cljhcgdnr set sjcgsl=@sl where cldm=@cldm and cgdh=@cgh
   else
    update cljhcgdnr set sjcgsl=@hgsl-@sl where cldm=@cldm and cgdh=@cgh
   update cljhcgdml set ycgje=ycgje+@sl*(select dj from clshdnr where shdh=@shdh and cldm=@cldm) where cgdh=@cgh
   set @cou=@cou-1
  end
  set @acc=0
 end

if (@@error<>0 or @acc<>0) goto Err_go
commit tran
return(0)
Err_go:
rollback tran
return(-1)






















GO

-- ============================================================
-- dbo.DB_CancelZJXX  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================






CREATE PROCEDURE [dbo].[DB_CancelZJXX]
@zjdh varchar(16),
@shdh varchar(16),
@cldm varchar(16),
@sjsl float,
@cx integer,
@exists integer output,
@acc integer output
AS
declare @cgh varchar(16)
if exists(select * from clshdnr where shdh=@shdh and cldm=@cldm and zlzt='02' and cx=@cx)
 set @exists=0 
else
 set @exists=1
begin tran
if (@exists=0)
 begin
  update clshdnr set hgsl=0,zlzt='01',zldh='',zjr='',bhgyy='' where shdh=@shdh and cldm=@cldm and cx=@CX
  if not exists(select * from clshdnr where shdh=@shdh and zlzt='02')
    update clshdml set zlzt='01',zjr=''  where shdh=@shdh
    select @cgh=cgdh from cljhcgdnr where cldm=@cldm and cgdh like rtrim((select cgdh from clshdnr where shdh=@shdh and cldm=@cldm))
    update cljhcgdnr set sjcgsl=sjcgsl-@sjsl where cldm=@cldm and cgdh=@cgh
    update cljhcgdml set ycgje=ycgje-@sjsl*(select dj from clshdnr where shdh=@shdh and cldm=@cldm) where cgdh=@cgh
    set @acc=0
 end

if (@@error<>0 or @acc<>0) goto Err_go
commit tran
return(0)
Err_go:
rollback tran
return(-1)

















GO

-- ============================================================
-- dbo.DB_cljz  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================

CREATE PROCEDURE [dbo].[DB_cljz]
@sykjqj varchar(6),
@kjqj varchar(6),
@exists integer output
--@acc integer output
AS
declare @sfcytz char(2)
declare @existskjqj integer
declare @ksrq datetime
declare @jsrq datetime
select @sfcytz=id from pubdmxx where lb='SFCYTZ' --是否进行差异调整
--在每月材料盘点表中是否存在上月的记录
if exists(select * from myclkcpdbml where kjqj=@sykjqj)
  begin
    set @exists=0 
    set @existskjqj=1
  end
else 
  set @existskjqj=0
--在期初材料盘点表中是否存在上月的记录
if(@existskjqj=0)
begin
  if exists(select cldm from clpdbml where kjqj=@sykjqj)
    set @exists=0
  else
    set @exists=1
end    
--取得会计期间中的开始和结束日期
select @ksrq=ksrq,@jsrq=jsrq from kjqj where qj=@kjqj

if(@existskjqj=1)
begin
  --上期库存
  select * into #tmp1
  from
     (
        select rtrim(cldm) as cldm,rtrim(bmdm) as bmdm,
        sum(bykcsl) as sykcsl,sum(bykcje) as sykcje,sum(bykchssl) as sykchssl,
        0 as bygrsl,0 as bygrje,0  as bygrhssl,
        0 as dbsl,0 as dbje,0.00 as dbhssl,
        0 as cksl,0 as ckje,0 as ckhssl, 
        0 as bysclysl,0 as bysclyje,
        0 as byqtlysl,0 as byqtlyje,0 as byqtlyhssl,
        0 as bycssl,0 as bycsje,0 as bycshssl,
        0 as bypdhssl,
        0 as bypdsl,0 as bypdje,
        0 as wkpsl,
        newid() as cx 
         from myclkcpdbml where kjqj=@sykjqj 
         group by cldm,bmdm
         --入库数量
        union
         select  rtrim(clrkdnr.cldm) as cldm ,rtrim(clrkdnr.dfck) as bmdm,
         0 as sykcsl,0 as sykcje ,0 as sykchssl,
         sum(clrkdnr.sl) as bygrsl,sum(clrkdnr.csj) as bygrje,sum(hssl) as bygrhssl,
         0 as dbsl, 0 as dbje,0.00 as dbhssl,
         0 as cksl,0 as ckje,0 as ckhssl,
         0 as bysclysl,0 as bysclyje,
         0 as byqtlysl,0 as byqtlyje,0 as byqtlyhssl,
         0 as bycssl,0 as bycsje,0 as bycshssl,
         0 as bypdhssl,
         0 as bypdsl,0 as bypdje,
         0 as wkpsl,
         newid() as cx 
         from ( clrkdnr left join clrkdml on clrkdnr.rkdh=clrkdml.rkdh and clrkdnr.rkly=clrkdml.rkly)
                  where clrkdml.rksj>=@ksrq and clrkdml.rksj<=@jsrq and isnull(clrkdnr.rkdzt,'')<>'02' and clrkdnr.jzzt='01' 
                  group by clrkdnr.cldm,clrkdnr.dfck
      --出库数量(自制产品入库单，仓库之间的调拨)
      union
      select  rtrim(clrkdnr.cldm) as cldm ,rtrim(clrkdml.gysdm) as bmdm,
      0 as sykcsl,0 as sykcje ,0 as sykchssl,
      0 as bygrsl,0 as bygrje,0  as bygrhssl,
      0 as dbsl, 0 as dbje,0.00 as dbhssl,
      0 as cksl,sum(clrkdnr.csj) as ckje,0 as ckhssl,
      0 as bysclysl,sum(clrkdnr.csj) as bysclyje,
      sum(clrkdnr.sl) as byqtlysl,0 as byqtlyje,sum(clrkdnr.hssl) as byqtlyhssl,
      0 as bycssl,0 as bycsje,0 as bycshssl,
      0 as bypdhssl,    
      0 as bypdsl,0 as bypdje,
      0 as wkpsl,
      newid() as cx 
      from (((clrkdnr left join clrkdml on clrkdnr.rkdh=clrkdml.rkdh and clrkdnr.rkly=clrkdml.rkly)
      left join pubclxx on rtrim(clrkdnr.cldm)=rtrim(pubclxx.cldm))
      left join pubbmxx on rtrim(clrkdml.gysdm)=rtrim(pubbmxx.bmdm))       
      where clrkdml.rksj>=@ksrq and clrkdml.rksj<=@jsrq and clrkdnr.rkdzt<>'02' and clrkdnr.jzzt='01' 
      and pubclxx.wlsx<>'01'-- and pubbmxx.bmxz='03'
      group by clrkdnr.cldm,clrkdml.gysdm
      --出库总数量
      union
      select  rtrim(cldm) as cldm ,rtrim(ckbmdm) as bmdm,
      0 as sykcsl,0 as sykcje ,0 as sykchssl,
      0 as bygrsl,0 as bygrje,0  as bygrhssl,
      0 as dbsl,0 as dbje,0.00 as dbhssl,
      sum(sl) as cksl, sum(csj) as ckje,sum(hssl) as ckhssl,
      0 as bysclysl ,0 as bysclyje,
      0 as byqtlysl,0 as byqtlyje,0 as byqtlyhssl,
      0 as bycssl,0 as bycsje,0 as bycshssl,
      0 as bypdhssl,     
      0 as bypdsl,0 as bypdje,
      0 as wkpsl ,
      newid() as cx
      from clckdnr where lysj>=@ksrq and lysj<=@jsrq and jzzt='01' 
      group by cldm,ckbmdm
      --调拔金额
      union
      select  rtrim(cldm) as cldm,rtrim(ckbmdm) as bmdm,
      0 as sykcsl,0 as sykcje ,0 as sykchssl,
      0 as bygrsl,0 as bygrje,0  as bygrhssl,
      sum(sl)*(-1) as dbsl,sum(csj)*(-1) as dbje,sum(hssl)*(-1) dbhssl,
      0 as cksl, 0 as ckje,0 as ckhssl,
      0 as bysclysl ,0 as bysclyje,
      0 as byqtlysl,0 as byqtlyje,0 as byqtlyhssl,
      0 as bycssl,0 as bycsje,0 as bycshssl,
      0 as bypdhssl,      
      0 as bypdsl,0 as bypdje,
      0 as wkpsl ,
      newid() as cx
      from clckdnr where lysj>=@ksrq and lysj<=@jsrq and jzzt='01' and cklx='06'
      group by cldm,ckbmdm
      ----调拔入库
      union
      select  rtrim(clckdnr.cldm) as cldm,rtrim(clckdml.lybmdm) as bmdm,
      0 as sykcsl,0 as sykcje ,0 as sykchssl,
      0 as bygrsl,0 as bygrje,0  as bygrhssl,
      sum(clckdnr.sl) as dbsl,sum(clckdnr.csj) as dbje,sum(hssl) dbhssl,
      0 as cksl, 0 as ckje,0 as ckhssl,
      0 as bysclysl ,0 as bysclyje,
      0 as byqtlysl,0 as byqtlyje,0 as byqtlyhssl,
      0 as bycssl,0 as bycsje,0 as bycshssl,
      0 as bypdhssl,      
      0 as bypdsl,0 as bypdje,
      0 as wkpsl ,
      newid() as cx
      from clckdnr left join clckdml on clckdnr.ckdh=clckdml.ckdh
      where clckdnr.lysj>=@ksrq and clckdnr.lysj<=@jsrq and clckdnr.jzzt='01' and clckdnr.cklx='06'
      group by clckdnr.cldm,clckdml.lybmdm



      --出库生产领用数量
      union
      select  rtrim(cldm) as cldm ,rtrim(ckbmdm) as bmdm,
      0 as sykcsl,0 as sykcje ,0 as sykchssl,
      0 as bygrsl,0 as bygrje,0  as bygrhssl,
      0 as dbsl,0 as dbje,0.00 dbhssl,
      0 as cksl,0 as ckje,0 as ckhssl,
      sum(sl) as bysclysl ,sum(csj) as bysclyje,
      0 as byqtlysl,0 as byqtlyje,0 as byqtlyhssl,
      0 as bycssl,0 as bycsje,0 as bycshssl,
      0 as bypdhssl,       
      0 as bypdsl,0 as bypdje,
      0 as wkpsl ,
      newid() as cx
      from clckdnr where lysj>=@ksrq and lysj<=@jsrq and 
      case when len(rtrim(ltrim(clckdnr.pldh)))=0  and rtrim(clckdnr.cklx)='01' then '05'
        else clckdnr.cklx
     end 
     ='01' and jzzt='01'
     group by cldm,ckbmdm
      --出库部门领用数量
     union
     select  rtrim(cldm) as cldm ,rtrim(ckbmdm) as bmdm,
      0 as sykcsl,0 as sykcje ,0 as sykchssl,
      0 as bygrsl,0 as bygrje,0  as bygrhssl,
      0 as dbsl,0 as dbje,0.00 dbhssl,
      0 as cksl,0 as ckje,0 as ckhssl,
      0 as bysclysl ,0 as bysclyje,
      sum(sl) as byqtlysl,sum(csj) as byqtlyje,0 as byqtlyhssl,
      0 as bycssl,0 as bycsje,0 as bycshssl,
      0 as bypdhssl,
      0 as bypdsl,0 as bypdje,
      0 as wkpsl ,
      newid() as cx
      from clckdnr where lysj>=@ksrq and lysj<=@jsrq and
      case when len(rtrim(ltrim(clckdnr.pldh)))=0  and rtrim(clckdnr.cklx)='01' then '05'
        else clckdnr.cklx
      end 
     ='05' and jzzt='01'
    group by cldm,ckbmdm
    --出库销售数量
    union 
    select  rtrim(cldm) as cldm ,rtrim(ckbmdm) as bmdm,
     0 as sykcsl,0 as sykcje ,0 as sykchssl,        
     0 as bygrsl,0 as bygrje,0  as bygrhssl,
     0 as dbsl,0 as dbje,0.00 dbhssl,
     0 as cksl,0 as ckje,0 as ckhssl,
     0 as bysclysl ,0 as bysclyje,
     0 as byqtlysl,0 as byqtlyje,0 as byqtlyhssl,
     sum(sl) as bycssl,suM(csj) as bycsje,0 as bycshssl,
     0 as bypdhssl,
     0 as bypdsl,0 as bypdje,
     0 as wkpsl ,
     newid() as cx
     from clckdnr where lysj>=@ksrq and lysj<=@jsrq and cklx='04' and jzzt='01'
     group by cldm,ckbmdm
     --出库盘亏数量
     union
     select  rtrim(cldm) as cldm ,rtrim(cfck) as bmdm,
     0  as sykcsl,0 as sykcje ,0 as sykchssl,
     0  as bygrsl,0 as bygrje,0  as bygrhssl,
     0 as dbsl, 0 as dbje,0.00 dbhssl,
     0 as cksl,0 as ckje,0 as ckhssl,
     0 as bysclysl ,0 as bysclyje,
     0 as byqtlysl,0 as byqtlyje,
     0 as byqtlyhssl,
     0 as bycssl,0 as bycsje,0 as bycshssl,
     case when pkpylb='1' then sum(hssl)*(-1) else sum(hssl) end as bypdhssl,
     case when pkpylb='1' then sum(sl)*(-1) else sum(sl) end as bypdsl,
     case when pkpylb='1' then sum(dj*sl)*(-1) else sum(dj*sl) end as bypdje,
     0 as wkpsl ,
     newid() as cx
     from wlpdjl where @kjqj=tzkjqj 
     group by cldm,cfck,pkpylb
    --产品销售数据
    union
    select  rtrim(xsfhdnr.wldm) as cldm ,rtrim(xsfhdml.bmdm) as bmdm,
    0 as sykcsl,0 as sykcje ,0 as sykchssl,
    0 as bygrsl,0 as bygrje,0  as bygrhssl,
    0 as dbsl,0 as dbje,0.00 dbhssl,
    0 as cksl,0 as ckje,0 as ckhssl,
    0 as bysclysl ,0 as bysclyje,
    0 as byqtlysl,0 as byqtlyje,0 as byqtlyhssl,
    sum( case when xsfhdml.thbs=0 then xsfhdnr.fhsl else (-1)*xsfhdnr.fhsl end) as bycssl,0 as bycsje,
    sum(case when xsfhdml.thbs=0 then xsfhdnr.hssl else (-1)*xsfhdnr.hssl end) as bycshssl,
    0 as bypdhssl,
    0 as bypdsl,0 as bypdje,
    0 as wkpsl ,
    newid() as cx
    from ( xsfhdnr left join xsfhdml on xsfhdnr.xsfhdh=xsfhdml.xsfhdh)
      where xsfhdml.fhrq>=@ksrq and xsfhdml.fhrq<=@jsrq and xsfhdnr.jzzt='01' 
      group by xsfhdnr.wldm,xsfhdml.bmdm
     ) as c
     --调整数据
     select cldm,bmdm,round(sum(byqtlyhssl),2) as byqtlyhssl,round(sum(bycshssl),2) as bycshssl,
      round(sum(sykcsl),2) as sykcsl,round(sum(sykcje),2) as sykcje,round(sum(sykchssl),2) as sykchssl, 
      round(sum(bygrsl),2) as bygrsl,round(sum(bygrje),2) as bygrje,round(sum(bygrhssl),2) as bygrhssl,
      round(sum(dbsl),2) as dbsl ,round(sum(dbje),2) as dbje, round(sum(dbhssl),2) dbhssl,
      round(sum(cksl),2) as cksl, round(sum(ckje),2) as ckje,round(sum(ckhssl),2) as ckhssl, 
      round(sum(bysclysl),2) as bysclysl, round(sum(bysclyje),2) as bysclyje,
      round(sum( byqtlysl),2) as byqtlysl,round(sum( byqtlyje),2) as byqtlyje,
      round(sum(bycssl),2) as bycssl,round(sum( bycsje),2) as bycsje,
      round(sum( bypdhssl),2) as bypdhssl,
      round(sum( bypdsl),2) as bypdsl,round(sum( bypdje),2) as bypdje,round(sum(wkpsl),2) as wkpsl,
      case when sum(dbsl)>=0 then
      round(case when sum(abs(sykcsl))+sum(bygrsl)=0 then 0
      when sum(abs(sykcsl))+sum(bygrsl)<>0 then 
          (sum(abs(sykcje))+sum(bygrje))/( sum(abs(sykcsl))+sum(bygrsl) )*sum(sykcsl+bygrsl-cksl)-sum(sykcje+bygrje-ckje)
          end,2)
      when sum(dbsl)<0 then
          round(case when sum(abs(sykcsl))+sum(bygrsl)+sum(abs(dbsl))=0 then 0
      when sum(abs(sykcsl))+sum(bygrsl)+sum(abs(dbsl))<>0 then 
           (sum(abs(sykcje))+sum(bygrje)+sum(abs(dbje)))/(sum(abs(sykcsl))+sum(bygrsl)+sum(abs(dbsl)))*sum(sykcsl+bygrsl+abs(dbsl)-cksl)-sum(sykcje+bygrje+abs(dbje)-ckje)
           end,2)
     end  
     as clcy
     into #temp1 
     from #tmp1 group by bmdm,cldm 
     insert myclkcpdbml(cldm,bmdm,kjqj,sykcsl,sykcje,bygrsl,bygrje,dbsl,dbje,Bysclysl,bysclyje,byqtlysl,byqtlyje,bycssl,bycsje,bypdhssl,bypdsl,bypdje,clcy,bykcsl,bykchssl,bykcje,wkpsl,sjkcsl)
     select cldm,bmdm,@KJQJ AS kjqj,sykcsl,sykcje,bygrsl,bygrje,dbsl,dbje,Bysclysl,bysclyje,byqtlysl,byqtlyje,bycssl,bycsje,bypdhssl,bypdsl,bypdje,case when @sfcytz<>'NO' then clcy else 0 end,
     case when dbsl>=0 then round(sykcsl+dbsl+bygrsl-bysclysl-byqtlysl-bycssl-bypdsl,2)
               else round(sykcsl+bygrsl-abs(dbsl)-bysclysl-byqtlysl-bycssl-bypdsl,2) end
               AS bykcsl,
          round(sykchssl+bygrhssl-byqtlyhssl-bycshssl-bypdhssl-dbhssl,2) as bykchssl, 
     case when dbsl>=0 then round(sykcje+dbje+bygrje-bysclyje-byqtlyje-bycsje-bypdje+case when @sfcytz<>'NO' then clcy else 0 end,2)
              else round(sykcje+bygrje-abs(dbje)-bysclyje-byqtlyje-bycsje-bypdje+case when @sfcytz<>'NO' then clcy else 0 end,2) end
              as bykcje,
     wkpsl,round(sykcsl+bygrsl-bysclysl-byqtlysl-bycssl-bypdsl+wkpsl+dbsl,2) as sjkcsl from #temp1
end      
else
begin                      
    --从期初材料盘点表中取数
    --上期库存
    select *  into #tmp2
    from
      (
          select cldm as cldm,bmdm as bmdm,
          sum(bykcgrsl) as sykcsl,sum(bykcgrje) as sykcje,sum(hssl) as sykchssl,
          0 as bygrsl,0 as bygrje,0  as bygrhssl,
          0 as dbsl,0 as dbje,0.00 dbhssl,
          0 as cksl,0 as ckje,0 as ckhssl, 
          0 as bysclysl,0 as bysclyje,
          0 as byqtlysl,0 as byqtlyje,0 as byqtlyhssl,
          0 as bycssl,0 as bycsje,0 as bycshssl,0 AS bypdhssl,
          0 as bypdsl,0 as bypdje,
          0 as wkpsl,
          newid() as cx 
          from clpdbml 
          group by cldm,bmdm
         --入库数量
        union
         select  clrkdnr.cldm as cldm ,clrkdnr.dfck as bmdm,
         0 as sykcsl,0 as sykcje ,0 as sykchssl,
         sum(clrkdnr.sl) as bygrsl,sum(clrkdnr.csj) as bygrje,sum(hssl) as bygrhssl,
         0 as dbsl, 0 as dbje,0.00 dbhssl,
         0 as cksl,0 as ckje,0 as ckhssl,
         0 as bysclysl,0 as bysclyje,
         0 as byqtlysl,0 as byqtlyje,0 as byqtlyhssl,
         0 as bycssl,0 as bycsje,0 as bycshssl,
         0 as bypdhssl,
         0 as bypdsl,0 as bypdje,
         0 as wkpsl,
         newid() as cx 
         from ( clrkdnr left join clrkdml on clrkdnr.rkdh=clrkdml.rkdh and clrkdnr.rkly=clrkdml.rkly)
                  where clrkdml.rksj>=@ksrq and clrkdml.rksj<=@jsrq and isnull(clrkdnr.rkdzt,'')<>'02' and clrkdnr.jzzt='01' 
                  group by clrkdnr.cldm,clrkdnr.dfck
      --出库数量(自制产品入库单，仓库之间的调拨)
      union
      select  clrkdnr.cldm as cldm ,clrkdml.gysdm as bmdm,
      0 as sykcsl,0 as sykcje ,0 as sykchssl,
      0 as bygrsl,0 as bygrje,0  as bygrhssl,
      0 as dbsl, 0 as dbje,0.00 dbhssl,
      0 as cksl,sum(clrkdnr.csj) as ckje,0 as ckhssl,
      0 as bysclysl,sum(clrkdnr.csj) as bysclyje,
      sum(clrkdnr.sl) as byqtlysl,0 as byqtlyje,sum(clrkdnr.hssl) as byqtlyhssl,
      0 as bycssl,0 as bycsje,0 as bycshssl,
      0 as bypdhssl,    
      0 as bypdsl,0 as bypdje,
      0 as wkpsl,
      newid() as cx 
      from (((clrkdnr left join clrkdml on clrkdnr.rkdh=clrkdml.rkdh and clrkdnr.rkly=clrkdml.rkly)
      left join pubclxx on clrkdnr.cldm=pubclxx.cldm)
      left join pubbmxx on clrkdml.gysdm=pubbmxx.bmdm)       
      where clrkdml.rksj>=@ksrq and clrkdml.rksj<=@jsrq and clrkdnr.rkdzt<>'02' and clrkdnr.jzzt='01' 
      and pubclxx.wlsx<>'01'-- and pubbmxx.bmxz='03'
      group by clrkdnr.cldm,clrkdml.gysdm
      --出库总数量
      union
      select  cldm as cldm ,ckbmdm as bmdm,
      0 as sykcsl,0 as sykcje ,0 as sykchssl,
      0 as bygrsl,0 as bygrje,0  as bygrhssl,
      0 as dbsl,0 as dbje,0.00 dbhssl,
      sum(sl) as cksl, sum(csj) as ckje,0 as ckhssl,
      0 as bysclysl ,0 as bysclyje,
      0 as byqtlysl,0 as byqtlyje,0 as byqtlyhssl,
      0 as bycssl,0 as bycsje,0 as bycshssl,
      0 as bypdhssl,     
      0 as bypdsl,0 as bypdje,
      0 as wkpsl ,
      newid() as cx
      from clckdnr where lysj>=@ksrq and lysj<=@jsrq and jzzt='01' 
      group by cldm,ckbmdm
      --调拔金额
      union
      select  cldm as cldm,ckbmdm as bmdm,
      0 as sykcsl,0 as sykcje ,0 as sykchssl,
      0 as bygrsl,0 as bygrje,0  as bygrhssl,
      sum(sl)*(-1) as dbsl,sum(csj)*(-1) as dbje,0.00 dbhssl,
      0 as cksl, 0 as ckje,0 as ckhssl,
      0 as bysclysl ,0 as bysclyje,
      0 as byqtlysl,0 as byqtlyje,0 as byqtlyhssl,
      0 as bycssl,0 as bycsje,0 as bycshssl,
      0 as bypdhssl,      
      0 as bypdsl,0 as bypdje,
      0 as wkpsl ,
      newid() as cx
      from clckdnr where lysj>=@ksrq and lysj<=@jsrq and jzzt='01' and cklx='06'
      group by cldm,ckbmdm
     --- 
     --调拔入库
      union
      select  clckdnr.cldm as cldm,clckdml.lybmdm as bmdm,
      0 as sykcsl,0 as sykcje ,0 as sykchssl,
      0 as bygrsl,0 as bygrje,0  as bygrhssl,
      sum(clckdnr.sl) as dbsl,sum(clckdnr.csj) as dbje,0.00 dbhssl,
      0 as cksl, 0 as ckje,0 as ckhssl,
      0 as bysclysl ,0 as bysclyje,
      0 as byqtlysl,0 as byqtlyje,0 as byqtlyhssl,
      0 as bycssl,0 as bycsje,0 as bycshssl,
      0 as bypdhssl,      
      0 as bypdsl,0 as bypdje,
      0 as wkpsl ,
      newid() as cx
      from clckdnr left join clckdml on clckdnr.ckdh=clckdml.ckdh
      where clckdnr.lysj>=@ksrq and clckdnr.lysj<=@jsrq and clckdnr.jzzt='01' and clckdnr.cklx='06'
      group by clckdnr.cldm,clckdml.lybmdm
      --出库生产领用数量
      union
      select  cldm as cldm ,ckbmdm as bmdm,
      0 as sykcsl,0 as sykcje ,0 as sykchssl,
      0 as bygrsl,0 as bygrje,0  as bygrhssl,
      0 as dbsl,0 as dbje,0.00 dbhssl,
      0 as cksl,0 as ckje,0 as ckhssl,
      sum(sl) as bysclysl ,sum(csj) as bysclyje,
      0 as byqtlysl,0 as byqtlyje,0 as byqtlyhssl,
      0 as bycssl,0 as bycsje,0 as bycshssl,
      0 as bypdhssl,       
      0 as bypdsl,0 as bypdje,
      0 as wkpsl ,
      newid() as cx
      from clckdnr where lysj>=@ksrq and lysj<=@jsrq and 
      case when len(rtrim(ltrim(clckdnr.pldh)))=0  and rtrim(clckdnr.cklx)='01' then '05'
        else clckdnr.cklx
     end 
     ='01' and jzzt='01'
     group by cldm,ckbmdm
      --出库部门领用数量
     union
     select  cldm as cldm ,ckbmdm as bmdm,
      0 as sykcsl,0 as sykcje ,0 as sykchssl,
      0 as bygrsl,0 as bygrje,0  as bygrhssl,
      0 as dbsl,0 as dbje,0.00 dbhssl,
      0 as cksl,0 as ckje,0 as ckhssl,
      0 as bysclysl ,0 as bysclyje,
      sum(sl) as byqtlysl,sum(csj) as byqtlyje,0 as byqtlyhssl,
      0 as bycssl,0 as bycsje,0 as bycshssl,
      0 as bypdhssl,
      0 as bypdsl,0 as bypdje,
      0 as wkpsl ,
      newid() as cx
      from clckdnr where lysj>=@ksrq and lysj<=@jsrq and
      case when len(rtrim(ltrim(clckdnr.pldh)))=0  and rtrim(clckdnr.cklx)='01' then '05'
        else clckdnr.cklx
      end 
     ='05' and jzzt='01'
    group by cldm,ckbmdm
    --出库销售数量
    union 
    select  cldm as cldm ,ckbmdm as bmdm,
     0 as sykcsl,0 as sykcje ,0 as sykchssl,        
     0 as bygrsl,0 as bygrje,0  as bygrhssl,
     0 as dbsl,0 as dbje,0.00 dbhssl,
     0 as cksl,0 as ckje,0 as ckhssl,
     0 as bysclysl ,0 as bysclyje,
     0 as byqtlysl,0 as byqtlyje,0 as byqtlyhssl,
     sum(sl) as bycssl,suM(csj) as bycsje,0 as bycshssl,
     0 as bypdhssl,
     0 as bypdsl,0 as bypdje,
     0 as wkpsl ,
     newid() as cx
     from clckdnr where lysj>=@ksrq and lysj<=@jsrq and cklx='04' and jzzt='01'
     group by cldm,ckbmdm
     --出库盘亏数量
     union
     select  cldm as cldm ,cfck as bmdm,
     0  as sykcsl,0 as sykcje ,0 as sykchssl,
     0  as bygrsl,0 as bygrje,0  as bygrhssl,
     0 as dbsl, 0 as dbje,0.00 dbhssl,
     0 as cksl,0 as ckje,0 as ckhssl,
     0 as bysclysl ,0 as bysclyje,
     0 as byqtlysl,0 as byqtlyje,
     0 as byqtlyhssl,
     0 as bycssl,0 as bycsje,0 as bycshssl,
     case when pkpylb='1' then sum(hssl)*(-1) else sum(hssl) end as bypdhssl,
     case when pkpylb='1' then sum(sl)*(-1) else sum(sl) end as bypdsl,
     case when pkpylb='1' then sum(dj*sl)*(-1) else sum(dj*sl) end as bypdje,
     0 as wkpsl ,
     newid() as cx
     from wlpdjl where @kjqj=tzkjqj 
     group by cldm,cfck,pkpylb
    --产品销售数据
    union
    select  xsfhdnr.wldm as cldm ,xsfhdml.bmdm as bmdm,
    0 as sykcsl,0 as sykcje ,0 as sykchssl,
    0 as bygrsl,0 as bygrje,0  as bygrhssl,
    0 as dbsl,0 as dbje,0.00 dbhssl,
    0 as cksl,0 as ckje,0 as ckhssl,
    0 as bysclysl ,0 as bysclyje,
    0 as byqtlysl,0 as byqtlyje,0 as byqtlyhssl,
    sum( case when xsfhdml.thbs=0 then xsfhdnr.fhsl else (-1)*xsfhdnr.fhsl end) as bycssl,0 as bycsje,
    sum(case when xsfhdml.thbs=0 then xsfhdnr.hssl else (-1)*xsfhdnr.hssl end) as bycshssl,
    0 as bypdhssl,
    0 as bypdsl,0 as bypdje,
    0 as wkpsl ,
    newid() as cx
    from ( xsfhdnr left join xsfhdml on xsfhdnr.xsfhdh=xsfhdml.xsfhdh)
      where xsfhdml.fhrq>=@ksrq and xsfhdml.fhrq<=@jsrq and xsfhdnr.jzzt='01' 
      group by xsfhdnr.wldm,xsfhdml.bmdm
     ) as c
     --调整数据
     select cldm,bmdm,round(sum(byqtlyhssl),2) as byqtlyhssl,round(sum(bycshssl),2) as bycshssl,
      round(sum(sykcsl),2) as sykcsl,round(sum(sykcje),2) as sykcje,round(sum(sykchssl),2) as sykchssl, 
      round(sum(bygrsl),2) as bygrsl,round(sum(bygrje),2) as bygrje,round(sum(bygrhssl),2) as bygrhssl,
      round(sum(dbsl),2) as dbsl ,round(sum(dbje),2) as dbje,round(sum(dbhssl),2) as dbhssl, 
      round(sum(cksl),2) as cksl, round(sum(ckje),2) as ckje,round(sum(ckhssl),2) as ckhssl, 
      round(sum(bysclysl),2) as bysclysl, round(sum(bysclyje),2) as bysclyje,
      round(sum( byqtlysl),2) as byqtlysl,round(sum( byqtlyje),2) as byqtlyje,
      round(sum(bycssl),2) as bycssl,round(sum( bycsje),2) as bycsje,
      round(sum( bypdhssl),2) as bypdhssl,
      round(sum( bypdsl),2) as bypdsl,round(sum( bypdje),2) as bypdje,round(sum(wkpsl),2) as wkpsl,
      case when sum(dbsl)>=0 then
      round(case when sum(abs(sykcsl))+sum(bygrsl)=0 then 0
      when sum(abs(sykcsl))+sum(bygrsl)<>0 then 
          (sum(abs(sykcje))+sum(bygrje))/( sum(abs(sykcsl))+sum(bygrsl) )*sum(sykcsl+bygrsl-cksl)-sum(sykcje+bygrje-ckje)
          end,2)
      when sum(dbsl)<0 then
          round(case when sum(abs(sykcsl))+sum(bygrsl)+sum(abs(dbsl))=0 then 0
      when sum(abs(sykcsl))+sum(bygrsl)+sum(abs(dbsl))<>0 then 
           (sum(abs(sykcje))+sum(bygrje)+sum(abs(dbje)))/(sum(abs(sykcsl))+sum(bygrsl)+sum(abs(dbsl)))*sum(sykcsl+bygrsl+abs(dbsl)-cksl)-sum(sykcje+bygrje+abs(dbje)-ckje)
           end,2)
     end  
     as clcy
     into #temp2 
     from #tmp2 group by bmdm,cldm 
     insert myclkcpdbml(cldm,bmdm,kjqj,sykcsl,sykcje,bygrsl,bygrje,dbsl,dbje,Bysclysl,bysclyje,byqtlysl,byqtlyje,bycssl,bycsje,bypdhssl,bypdsl,bypdje,clcy,bykcsl,bykchssl,bykcje,wkpsl,sjkcsl)
     select cldm,bmdm,@KJQJ AS kjqj,sykcsl,sykcje,bygrsl,bygrje,dbsl,dbje,Bysclysl,bysclyje,byqtlysl,byqtlyje,bycssl,bycsje,bypdhssl,bypdsl,bypdje,case when @sfcytz<>'NO' then clcy else 0 end,
     case when dbsl>=0 then round(sykcsl+dbsl+bygrsl-bysclysl-byqtlysl-bycssl-bypdsl,2)
               else round(sykcsl+bygrsl-abs(dbsl)-bysclysl-byqtlysl-bycssl-bypdsl,2) end
               AS bykcsl,
          round(sykchssl+bygrhssl-byqtlyhssl-bycshssl-bypdhssl-dbhssl,2) as bykchssl, 
     case when dbsl>=0 then round(sykcje+dbje+bygrje-bysclyje-byqtlyje-bycsje-bypdje+case when @sfcytz<>'NO' then clcy else 0 end,2)
              else round(sykcje+bygrje-abs(dbje)-bysclyje-byqtlyje-bycsje-bypdje+case when @sfcytz<>'NO' then clcy else 0 end,2) end
              as bykcje,
     wkpsl,round(sykcsl+bygrsl-bysclysl-byqtlysl-bycssl-bypdsl+wkpsl+dbsl,2) as sjkcsl from #temp2
   end
   --删除行中全为零的记录
   /**
   delete myclkcpdbml where dbsl=0 and dbje=0 and sykcsl=0 and sykcje=0 and sykchssl=0 and 	bygrsl=0 and
                bygrje=0 and bygrhssl=0 and bysclysl=0 and bysclyje=0 and byjglysl=0 and byjglyje=0 and
                byqtlysl=0 and 	byqtlyje=0 and 	bycssl=0 and bycsje=0 and bypdhssl=0 and bypdsl=0 and
                bypdje=0 and clcy=0 and bykcsl =0 and bykcje=0 and bykchssl=0 and wkpsl=0 and sjkcsl=0 
   */
   update wlpdjl set jzbs='02' where tzkjqj=@kjqj
   update clckdnr set jzzt='02' where lysj>=@ksrq and lysj<=@jsrq   update clckdml set jzzt='02' where lysj>=@ksrq and lysj<=@JSRQ
   update clrkdnr set jzzt='02' from clrkdnr left join clrkdml on clrkdml.rkdh=clrkdnr.rkdh where clrkdml.rksj>=@ksrq and clrkdml.rksj<=@jsrq
   UPDATE CLRKDML SET JZZT='02' WHERE RKSJ>=@KSRQ AND RKSJ<=@JSRQ
   update xsfhdnr set jzzt='02' from xsfhdnr left join xsfhdml on xsfhdnr.xsfhdh=xsfhdml.xsfhdh
       where xsfhdml.fhrq>=@ksrq and xsfhdml.fhrq<=@jsrq   
   update xsfhdml set jzzt='02' where xsfhdml.fhrq>=@ksrq and xsfhdml.fhrq<=@jsrq   
   update kjqj set jz=jz+1 where qj=@kjqj


GO

-- ============================================================
-- dbo.DB_CLPDBXX  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================




CREATE PROCEDURE [dbo].[DB_CLPDBXX]
@sykjqj varchar(6),
@kjqj varchar(6),
@exists integer output
--@acc integer output
AS
declare @existskjqj integer
--在每月材料盘点表中是否存在上月的记录
if exists(select * from myclkcpdbml where kjqj=@sykjqj)
  begin
    set @exists=0 
    set @existskjqj=0
  end
else 
  set @existskjqj=1
--在期初材料盘点表中是否存在上月的记录
if(@existskjqj=1)
  if exists(select * from clpdbml where kjqj=@sykjqj)
    set @exists=0
  else
    set @exists=1
--开始事务
begin tran
if(@exists=0)  
  begin
    --从每月材料盘点表中取数
    if(@existskjqj=0)
      begin
        --更新上月目录期初数据
        select cldm,bmdm,@kjqj as kjqj,bykcsl as sykscl,bykcje as sykcje into #tmp 
           from myclkcpdbml where kjqj=@sykjqj and (bykcsl<>0 or bykcje<>0)
        insert myclkcpdbml(cldm,bmdm,kjqj,sykcsl,sykcje) select * from #tmp
        --更新上月内容期初数据
        select cldm,bmdm,@kjqj as kjqj,ph,bykcsl as sykscl into #tmp1 
           from myclkcpdbnr where kjqj=@sykjqj and bykcsl<>0
        insert myclkcpdbnr(cldm,bmdm,kjqj,ph,sykcsl,sykcje) select * from #tmp1
      end
     else
    --从期初材料盘点表中取数
      begin
        --更新上月目录期初数据
        select cldm,bmdm,@kjqj as kjqj,bykcgrsl as sykscl,bykcgrje as sykcje into #temp from clpdbml where bykcgrsl<>0
        insert myclkcpdbml(cldm,bmdm,kjqj,sykcsl,sykcje) select * from #temp
        --更新上月内容期初数据
        select cldm,bmdm,@kjqj as kjqj,ph,bykcgrsl as sykscl into #temp1 from clpdbnr where bykcgrsl<>0 
        insert myclkcpdbnr(cldm,bmdm,kjqj,ph,sykcsl) select * from #temp1
       end
--   set @acc=0
  end
  else
--    set @acc=1
if (@@error<>0) goto Err_go
 commit tran
 return(0)
Err_go:
 rollback tran
 return(-1)













GO

-- ============================================================
-- dbo.DB_CPPDSJ  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================




CREATE PROCEDURE [dbo].[DB_CPPDSJ]
@id integer,
@kjqj varchar(6),
@sykjqj varchar(6),
@exists integer output
ASbegin tran
if exists(select * from mykcpdb where kjqj=@kjqj)
  set @exists=1
else
  set @exists=0
if(@exists=0)
begin
 if(@id=2)
  begin
   select bmdm,cpdm,@kjqj as kjqj,bykcsl as sykcsl into #tmp from cppdbml where bykcsl<>0
   insert mykcpdb(cpdm,bmdm,kjqj,sykcsl) select cpdm,bmdm,kjqj,sykcsl from #tmp
  end
 else
  begin
   select bmdm,cpdm,@kjqj as kjqj,bykcsl as sykcsl into #tmp1 from mykcpdb where kjqj=@sykjqj and bykcsl<>0
   insert mykcpdb(cpdm,bmdm,kjqj,sykcsl) select cpdm,bmdm,kjqj,sykcsl from #tmp1
  end 
 end
if(@@error<>0) 
  goto Err_go

commit tran
return(0)

Err_go:
  rollback tran
  return(1)
































GO

-- ============================================================
-- dbo.DB_DelCpzjd  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================






CREATE PROCEDURE [dbo].[DB_DelCpzjd]
@zjdh varchar(16),
@exists integer output,
@acc integer output
AS
declare @cou integer
declare @hgsl integer
declare @dbdh varchar(16)
declare @cpdm varchar(16)
declare @bmdm varchar(16)
declare @zjh varchar(100)
begin tran
  if exists(select * from cpzj where zjdh=@zjdh) and exists(select * from cpdbdnr where zjdh like '%'+rtrim(@zjdh)+'%')
    set @exists=0
  else
    set @exists=1
  if(@exists=0)
    begin
--删除产品质检单目录
      delete from cpzj where zjdh=@zjdh
--删除产品质检单的内容
      select @cou=count(*) from cpdbdnr where zjdh like '%'+rtrim(@zjdh)+'%'
      while @cou>0 
        begin
          select top 1 @dbdh=dbdh,@cpdm=cpdm,@hgsl=hgsl,@bmdm=dcbmdm from cpdbdnr where zjdh like '%'+rtrim(@zjdh)+'%' and hgsl>0
          update cpdbdnr set hgsl=0,zjdh='',bhgyy='' where zjdh like '%'+rtrim(@zjdh)+'%' and cpdm=@cpdm and dbdh=@dbdh
          update cpdbdml set hgsl=hgsl-@hgsl where dbdh=@dbdh
--修正调拨单目录的质检单号
     select @zjh=zjdh from cpdbdml where dbdh=@dbdh and dcbmdm=@bmdm
      if patindex('%'+rtrim(@zjdh)+'%',@zjh)>2
       begin
         set @zjh=substring(@zjh,1,patindex('%'+rtrim(@zjdh)+'%',@zjh)-2)+substring(@zjh,len(rtrim(@zjdh))+patindex('%'+rtrim(@zjdh)+'%',@zjh)+1,len(rtrim(@zjh))-(len(rtrim(@zjdh))+2))
       end
      else
       begin
         set @zjh=substring(@zjh,len(rtrim(@zjdh))+3,len(rtrim(@zjh))-(len(rtrim(@zjdh))+2))
       end
          update cpdbdml set zjdh=@zjh where dbdh=@dbdh and dcbmdm=@bmdm
          update sczylnr set ywcsl=ywcsl-@hgsl where cpdm=@cpdm and bmdm=@bmdm 
          set @cou=@cou-1
        end
      set @acc=0
    end
  else
    set @acc=1

if (@@error<.0 or @acc<.0)  goto Err_go
  commit tran
  return(0)

Err_go:
  rollback tran
  return(1)













GO

-- ============================================================
-- dbo.DB_DelQCSHD  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================






CREATE PROCEDURE [dbo].[DB_DelQCSHD]
@shdbh varchar(16),
@exists integer output,
@acc integer output
AS
  if exists(select * from clshdml where shdh=@shdbh ) and exists(select * from clshdnr where shdh=@shdbh)
    set @exists=0
  else
    set @exists=1

    if (@exists=0)
      begin
        delete from clshdnr where shdh=@shdbh
        delete from clshdml where shdh=@shdbh
        set @acc=0
      end
    else
      set @acc=1








GO

-- ============================================================
-- dbo.DB_DelZJD  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================



CREATE PROCEDURE [dbo].[DB_DelZJD]
@zjdh varchar(15),
@exists integer output,
@acc integer output
AS
declare @cou integer
declare @cou1 integer
declare @cgh varchar(16)
declare @shdh varchar(16)
declare @cldm varchar(16)
declare @dj float
declare @sl float

if exists(select * from clzj where zjdh=@zjdh)
  set @exists=0
else
  set @exists=1

begin tran
if (@exists=0)
  begin
    delete from clzj where zjdh=@zjdh
    select @cou=count(*) from clshdnr where zldh=@zjdh
    while(@cou>0)
     begin
       select top 1 @shdh=shdh,@cgh=cgdh,@cldm=cldm,@dj=dj,@sl=hgsl from clshdnr where zldh=@zjdh AND HGSL>0
--删除收货单内容的信息
       update clshdnr set zlzt='01',zldh='',hgsl=0,zjr='',bhgyy='' where shdh=@shdh and cldm=@cldm
--删除采购信息中的数据
--       update cljhcgdnr set sjcgsl=sjcgsl-@sl where cldm=@cldm and cgdh=@cgh
--       update cljhcgdml set ycgje=ycgje-@sl*@dj where cgdh=@cgh
         select @cou1=count(*) from cljhcgdnr where cldm=@cldm and shdh like '%'+rtrim(@shdh)+'%'
	  while @cou1>0 begin
	   select top 1 @cgh=cgdh,@sl=cgsl from cljhcgdnr where cldm=@cldm and shdh like '%'+rtrim(@shdh)+'%' and sjcgsl>0
	   update cljhcgdnr set sjcgsl=0 where cldm=@cldm and cgdh=@cgh
	   update cljhcgdml set ycgje=ycgje-@sl*(select dj from clshdnr where shdh=@shdh and cldm=@cldm) where cgdh=@cgh
 	  set @cou1=@cou1-1
 	 end
--删除收货单目录中的信息
       if not exists(select * from clshdnr where shdh=@shdh and zlzt='02')
         update clshdml set zlzt='01',zjr='' where shdh=@shdh
      set @cou=@cou-1
     end
     
    set @acc=0
  end
 if (@@error<.0 or @acc<>0) goto err_go
   commit tran
   return(0)
 err_go:
   rollback tran
   return(-1)





















GO

-- ============================================================
-- dbo.DB_EditCpzjd  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================






CREATE PROCEDURE [dbo].[DB_EditCpzjd]
@id integer,
--目录
@zjdh varchar(16),
@zjr varchar(16),
--回写内容
@db varchar(16),
@cpdm varchar(16),
@sl float,
@hgsl float,
@bhgyy varchar(200),
@exists integer output,
@acc integer output
AS
declare @dcbm varchar(16)
declare @ysl float
if(@id=1)
 begin
  if exists(select * from cpzj where zjdh=@zjdh)
    set @exists=0
  else
    set @exists=1
  if(@exists=0)
    begin
     update cpzj set zjr=@zjr where zjdh=@zjdh
     set @acc=0
   end
  else
    set @acc=1
 end
else
 begin
  if exists(select * from cpdbdnr where dbdh=@db and cpdm=@cpdm and sl=@sl)
    set @exists=0
  else
    set @exists=1
  if(@exists=0)
    begin
      select @ysl=hgsl from cpdbdnr where dbdh=@db and cpdm=@cpdm and sl=@sl
      select @dcbm=dcbmdm from cpdbdnr where dbdh=@db and cpdm=@cpdm and sl=@sl
      update cpdbdnr set hgsl=@hgsl,bhgyy=@bhgyy where dbdh=@db and cpdm=@cpdm and sl=@sl
      update cpdbdml set hgsl=hgsl+(@hgsl-@ysl),zjdh=rtrim(zjdh)+@zjdh where dbdh=@db
      update sczylnr set ywcsl=ywcsl+(@hgsl-@ysl) where cpdm=@cpdm and bmdm=@dcbm
      set @acc=0
    end
  else
    set @acc=1
 end


















GO

-- ============================================================
-- dbo.db_fjz  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================


CREATE PROCEDURE [dbo].[db_fjz]
@kjqj char(6),
@exists integer output,
@acc integer output
AS
declare @ksrq datetime
declare @jsrq datetime
if exists(select * from kjqj where qj=@kjqj and jz>0)
  set @exists=0
else 
  set @exists=1
if(@exists=0) begin
  select @ksrq=ksrq,@jsrq=jsrq from kjqj where qj=@kjqj
  update wlpdjl  set jzbs='01' where @kjqj=tzkjqj
  update clckdml set jzzt='01' where lysj>=@ksrq and lysj<=@jsrq
  update clckdnr set jzzt='01' where lysj>=@ksrq and lysj<=@jsrq
  update clrkdml set jzzt='01' where rksj>=@ksrq and rksj<=@jsrq
  update clrkdnr set jzzt='01' from clrkdnr left join clrkdml on clrkdnr.rkdh=clrkdml.rkdh where clrkdml.rksj>=@ksrq and clrkdml.rksj<=@jsrq
  update xsfhdnr set jzzt='01' from xsfhdnr left join xsfhdml on xsfhdnr.xsfhdh=xsfhdml.xsfhdh
       where xsfhdml.fhrq>=@ksrq and xsfhdml.fhrq<=@jsrq
  update xsfhdml set jzzt='01' where    xsfhdml.fhrq>=@ksrq and xsfhdml.fhrq<=@jsrq
  update kjqj set jz=jz-1 where qj=@kjqj
  delete from myclkcpdbml where kjqj=@kjqj
  set @acc=0
end
else
 set @acc=1


GO

-- ============================================================
-- dbo.DB_kjqj  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================





CREATE PROCEDURE [dbo].[DB_kjqj]
@cd integer,
@qj char(6),
@ksrq datetime,
@jsrq datetime
AS
if(@cd=1)
 delete from kjqj where qj=@qj and jz<>'1'
if not exists(select * from kjqj where qj=@qj)
  insert into kjqj(qj,ksrq,jsrq,jz) values(@qj,@ksrq,@jsrq,'0')
   





GO

-- ============================================================
-- dbo.del_cpdbdml  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================






CREATE PROCEDURE [dbo].[del_cpdbdml]
@xdbdh char(16),
@xdrbmdm char(16),
@result char(2) output
AS
begin tran
delete cpdbdml where ltrim(rtrim(dbdh))=ltrim(rtrim(@xdbdh)) and ltrim(rtrim(drbmdm))=ltrim(rtrim(@xdrbmdm))
delete cpdbdnr where ltrim(rtrim(dbdh))=ltrim(rtrim(@xdbdh)) and ltrim(rtrim(drbmdm))=ltrim(rtrim(@xdrbmdm))
if @@error<>0
 begin 
  set @result='00'
  rollback tran
  return
 end
 else
  begin
   set @result='01'
   commit tran
   return
  end







GO

-- ============================================================
-- dbo.del_cpqcpdbml  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================






CREATE PROCEDURE [dbo].[del_cpqcpdbml] 
@xcpdm char(16),
@result char(2) output
AS
begin tran
delete cppdbnr where ltrim(rtrim(cpdm))=ltrim(rtrim(@xcpdm))
delete cppdbml where ltrim(rtrim(cpdm))=ltrim(rtrim(@xcpdm))
if @@error<>0
 begin 
  set @result='00'
  rollback tran
  return
 end
 else
  begin
   set @result='01'
   commit tran
   return
  end






GO

-- ============================================================
-- dbo.del_fhdml  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================






CREATE PROCEDURE [dbo].[del_fhdml]
@xfhdh char(16),
@result char(2) output
AS
delete fhdml where ltrim(rtrim(fhdh))=ltrim(rtrim(@xfhdh))
delete fhdnr where ltrim(rtrim(fhdh))=ltrim(rtrim(@xfhdh))
if @@error<>0   set @result='00' else   set @result='01'
return










GO

-- ============================================================
-- dbo.del_modal  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================

CREATE PROCEDURE [dbo].[del_modal]
@cldm varchar(30),
@mjbh varchar(50),
@result char(2) output
AS
set @result = '00'
--删除收货记录
delete from clshdnr  where ltrim(rtrim(cldm)) = ltrim(rtrim(@cldm)) and ltrim(rtrim(ph)) = ltrim(rtrim(@mjbh))
if @@error <> 0 
set @result = '01'
--删除期初数据
delete from mjqcxx where ltrim(rtrim(cldm)) = ltrim(rtrim(@cldm)) and ltrim(rtrim(ph)) = ltrim(rtrim(@mjbh))
if @@error <> 0 
 set @result = '01'
--删除使用记录
delete from mjsyjl where  ltrim(rtrim(cldm)) = ltrim(rtrim(@cldm)) and ltrim(rtrim(mjbh)) = ltrim(rtrim(@mjbh))
if @@error <> 0 
 set @result = '01'

return

GO

-- ============================================================
-- dbo.edit_2024FinishDetails  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================
CREATE PROCEDURE [dbo].[edit_2024FinishDetails]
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
@sourceVou varchar(8),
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
                   sourcePosition,workers,worktime,workHour,prjNo,pmRowCx,pmTestFlag)
      values (@outDutyFlag,@cataOutputBmdm,@cataImportBmdm,@flowVouId,@flowVouCx,@ph,@gydm ,@importGydm, @finishDate,
                   @wldm,@pmno,@iLength,@iColor,@scbz,@scsb,@tccd,'',@badReason,@weight,@quantity,@Note
                  ,@rejectInfo,@boxNo,@makeperson,@sourceVou,@resDep1,@resDep2,
                  @onLineTime,@mjbh,@stoveNO,@qaState,@stickLen,@stickQuantity,@factMz,@offLineReason,@modelFunction,@stickDiameter,
                  CONVERT(varchar(30), GETDATE(), 120),CONVERT(varchar(30), GETDATE(), 120),
                  @storePosition,@sourcePosition,@workers,@worktime,@workHour,@prjNo,@pmRowCx,(select pTestFlag from wlmz s1 with(nolock) where s1.wlxh=@wldm))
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
                      workers=@workers,worktime=@workTime,workHour=@workHour,prjNo=@prjNo,pmRowCx=@pmRowCx
        where  flowVouId = @flowVouId
                and  flowVouCx = @flowVouCx
    end
    else
       insert into produceFinishDetails (outDutyFlag,cataOutputBmdm,cataImportBmdm,flowVouId,flowVouCx,ph,gydm,importGydm , finishDate,
                   wldm,pmno,iLength,iColor,scbz,scsb,tccd,syjl,badReason,weight,quantity,iNote,
                   rejectInfo,boxNo,makeperson,sourceVou,resDep1,resDep2,
                   onLineTime,mjbh,stoveNO,qaState,stickLen,stickQuantity,factMz,offLineReason,modelFunction,
                   stickDiameter,createDate,lastUpdateDate,storePosition,
                   sourcePosition,workers,worktime,workHour,prjNo,pmRowCx,pmTestFlag)
          values (@outDutyFlag,@cataOutputBmdm,@cataImportBmdm,@flowVouId,@flowVouCx,@ph,@gydm,@importGydm , @finishDate,
                   @wldm,@pmno,@iLength,@iColor,@scbz,@scsb,@tccd,'',@badReason,@weight,@quantity,@Note
                  ,@rejectInfo,@boxNo,@makeperson,@sourceVou,@resDep1,@resDep2,
                  @onLineTime,@mjbh,@stoveNO,@qaState,@stickLen,@stickQuantity,
                  @factMz,@offLineReason,@modelFunction,@stickDiameter,CONVERT(varchar(30), GETDATE(), 120),
                  CONVERT(varchar(30), GETDATE(), 120),@storePosition,@sourcePosition,
                  @workers,@worktime,@workHour,@prjNo,@pmRowCx,(select pTestFlag from wlmz s1 with(nolock) where s1.wlxh=@wldm))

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
GO

-- ============================================================
-- dbo.edit_2025MaterilNeed  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================
create PROCEDURE [dbo].[edit_2025MaterilNeed]
@sqdh	varchar(10),
@sqrq	varchar(10),
@sqbm	varchar(10),
@zdrdm	varchar(16),
@cx	int	,
@cldm	varchar(30),
@modalFlag int,
@wlgg varchar(60),
@cllbdm varchar(16),
@ph varchar(60),
@rolCount int,
@needReason	varchar(30),
@needBusiReason varchar(200),
@needQuantity	decimal(10, 3),
@needDate date,
@iNote	varchar(100),
@bindWfddbh varchar(1000),
@bindScsb varchar(2000),
@lyyPerson varchar(16),
@monthFlag int ,
@jj varchar(3),
@result char(2) output 
as
set @result='01'
if @jj='add'
begin
  if @cx=1 
  begin
    insert into materialNeedCata(sqdh,sqrq,sqbm,zdrdm,createDate,lastUpdateDate,monthFlag,modalFlag) values 
      (@sqdh,@sqrq,@sqbm,@zdrdm,CONVERT(varchar(30), GETDATE(), 120),CONVERT(varchar(30), GETDATE(), 120),@monthFlag,@modalFlag)
    if @@error<>0 
     set @result='00'  
  end
  insert into materialNeedDetails(sqdh,cx,cldm,needReason,needBusiReason,needQuantity,
    needDate,iNote,iState,bindWfddbh,bindScsb,lyyPerson,cllbdm,ph,wlgg,rolCount) values
  (@sqdh,@cx,@cldm,@needReason,@needBusiReason,@needQuantity,@needDate,@iNote,'01',@bindWfddbh,@bindScsb,@lyyPerson,
    @cllbdm,@ph,@wlgg,@rolCount)
  if @@error<>0 
   set @result='00'

end
if @jj='upe'
begin
  if @cx=1 
  begin
    update materialNeedCata
      set sqrq=@sqrq,sqbm=@sqbm,lastUpdateDate=CONVERT(varchar(30), GETDATE(), 120),monthFlag=@monthFlag,modalFlag=@modalFlag
    where sqdh=@sqdh  
  end
  if exists( select * from materialNeedDetails where sqdh=@sqdh and cx=@cx)
  begin
    update materialNeedDetails
      set cldm=@cldm,needReason=@needReason,needBusiReason=@needBusiReason,needQuantity=@needQuantity,iNote=@iNote,
      bindWfddbh=@bindWfddbh,bindScsb=@bindScsb,lyyPerson=@lyyPerson,needDate=@needDate,
      iState=case when iState='03' then '01' else iState end,
      cllbdm=@cllbdm,ph=@ph,wlgg=@wlgg,rolCount=@rolCount
    where sqdh=@sqdh
     and cx=@cx
    if @@error<>0 
      set @result='00' 
  end
  else
  begin
   insert into materialNeedDetails(sqdh,cx,cldm,needReason,needBusiReason,needQuantity,needDate,iNote,
     iState,bindWfddbh,bindScsb,lyyPerson,cllbdm,ph,wlgg,rolCount) values
    (@sqdh,@cx,@cldm,@needReason,@needBusiReason,@needQuantity,@needDate,@iNote,'01',@bindWfddbh,@bindScsb,@lyyPerson,
    @cllbdm,@ph,@wlgg,@rolCount)
    if @@error<>0 
     set @result='00'
  end
end
if @jj='del'
begin
  delete from materialNeedDetails 
  where sqdh=@sqdh
   and cx=@cx
  if @@error<>0 
   set @result='00'
  if exists( select * from materialNeedDetails where sqdh=@sqdh)
  begin   
    update materialNeedDetails
      set cx=cx-1
    where sqdh=@sqdh 
      and cx>@cx
    if @@error<>0 
     set @result='00'  
  end
  else
  begin
    delete from materialNeedCata
    where sqdh=@sqdh
    if @@error<>0 
     set @result='00'
  end 
  --删除相关订单
  delete materialNeedBindkhdd where sqdh=@sqdh and sqdcx=@cx
  if @@error<>0 
     set @result='00'
  update materialNeedBindkhdd
    set sqdcx=sqdcx-1
  where sqdh=@sqdh 
      and sqdcx>@cx
  if @@error<>0 
     set @result='00'             
  --删除相关设备
  delete materialNeedBindScsb where sqdh=@sqdh and sqdcx=@cx
  if @@error<>0 
     set @result='00'
  update materialNeedBindScsb
    set sqdcx=sqdcx-1
  where sqdh=@sqdh 
      and sqdcx>@cx
  if @@error<>0 
     set @result='00'
  --如果是模具需要删除公共模具
  delete mjNeedOtherWlxhs where sqdh=@sqdh and cx=@cx
  if @@error<>0 
     set @result='00'
  update mjNeedOtherWlxhs
    set cx=cx-1
  where sqdh=@sqdh 
      and cx>@cx
  if @@error<>0 
     set @result='00'
     
         
end


 if @@error<>0 
   set @result='00'
 return




GO

-- ============================================================
-- dbo.edit_2025wlmz  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================

CREATE PROCEDURE  [dbo].[edit_2025wlmz]
@wlxh varchar(30), 
@wlmc varchar(60),
@wllb varchar(16),
@mz decimal(8,4),
@productWeight decimal(8,4),
@produceLength decimal(8,2),
@produceLengthError varchar(30),
@bestTccd decimal(8,2),
@comBestTccd decimal(8,2),
@bestTccdError varchar(30),
@fixLength decimal(8,2),
@fixLengthError varchar(30),
@mjsize varchar(60),
@bz varchar(100),
@zdr varchar(16), 
@endupdate datetime,
@zlong float,
@produceHeight decimal(9,2),
@produceWidth decimal(9,2),
@mjdm varchar(30),
@objectwldm varchar(30),
@khdm  varchar(16),
@khcpmc  varchar(60),
@khmjbh  varchar(60),
@hdcpl decimal(8,2),
@qcRate decimal(8,2),
@hdmjfy integer,
@hjzt char(2),
@iState char(1),
@bzcl float,
@yd varchar(20),
@ageing varchar(20),
@productFun varchar(60),
@iColor varchar(60),
@sourceType int,
@bjcz varchar(2),
@cutBegin decimal(8,1),
@cutEnd decimal(8,1),
@firstSbdm  varchar(16),
@secondSbdm  varchar(16),
@thirdSbdm  varchar(16),
@bzfs varchar(30),
@perBoxCount int,
@czbq varchar(2),
@modelRolCount int,
@fixtureLength decimal(8,2),
@qcTools varchar(60),
@gtCount integer,
@sameWlhx varchar(30),
@tracMjbh varchar(100),
@blankTieGrap int,
@unBlankTieGrap int,
@cutGrap int,
@jj char(3),
@result  char(2) output
AS
set @result='01'
if len(ltrim(rtrim(@khdm)))=0 or ltrim(rtrim(@khdm)) = 'null'
begin
   set @khdm = null;
end;
if len(ltrim(rtrim(@firstSbdm)))=0 or ltrim(rtrim(@firstSbdm)) = 'null'
begin
   set @firstSbdm = null;
end;
if len(ltrim(rtrim(@secondSbdm)))=0 or ltrim(rtrim(@secondSbdm)) = 'null'
begin
   set @secondSbdm = null;
end;
if len(ltrim(rtrim(@thirdSbdm)))=0 or ltrim(rtrim(@thirdSbdm)) = 'null'
begin
   set @thirdSbdm = null;
end;
set @wlxh=UPPER(@wlxh)
if @jj='add'
  begin
    insert into czrz(xname,partname,xdatetime,czlx,cs1,cs2,cs3,cs4,cs5)
     values (@zdr,'产品工程',getdate(),'增加',@wlxh,@wlmc,@produceLength,@bestTccd,@fixLength)
     if @@error<>0 
       set @result='0B' 
   insert into wlmz(wlxh,wlmc,wllb,mz,productWeight,fixLength,fixLengthError,mjsize,bz,zdr,endupdate,zlong,mjdm,objectwldm 
    ,khdm, khcpmc, khmjbh,hdcpl,qcRate, hdmjfy,hjzt,iState,bzcl,
     yd,ageing,bestTccd,comBestTccd,bestTccdError,
     productFun,iColor,sourceType,bjcz,cutBegin,cutEnd,firstSbdm,secondSbdm,
     thirdSbdm,bzfs,perBoxCount,czbq,produceWidth,produceHeight,modelRolCount,
     fixtureLength,produceLength,produceLengthError,qcTools,gtCount,sameWlxh,tracmjbh,blankTieGrap,unBlankTieGrap,cutGrap) values
  (@wlxh ,@wlmc,@wllb  ,@mz,@productWeight,@fixLength,@fixLengthError ,@mjsize,@bz ,@zdr ,@endupdate,@zlong,@mjdm,@objectwldm,
   @khdm, @khcpmc, @khmjbh,@hdcpl,@qcRate, @hdmjfy ,@hjzt,@istate,
   @bzcl,@yd,@ageing,@bestTccd,@comBestTccd,@bestTccdError,@productFun,
   @iColor,@sourceType,@bjcz,@cutBegin,@cutEnd,@firstSbdm,
   @secondSbdm,@thirdSbdm,@bzfs,@perBoxCount,@czbq,@produceWidth,@produceHeight,@modelRolCount,
   @fixtureLength,@produceLength,@produceLengthError,@qcTools,@gtCount,@sameWlhx,@tracMjbh,@blankTieGrap,@unBlankTieGrap,@cutGrap)
   if @@error<>0 set @result='0C' 
  end
if @jj='upe'
  begin
    insert into czrz(xname,partname,xdatetime,czlx,cs1,cs2,cs3,cs4,cs5)
     values (@zdr,'产品工程',getdate(),'编辑',@wlxh,
       (select wlmc from wlmz where wlxh=@wlxh),
       (select produceLength from wlmz where wlxh=@wlxh),
       (select bestTccd from wlmz where wlxh=@wlxh),
       (select fixLength from wlmz where wlxh=@wlxh))
  if @@error<>0
     set @result='0D' 
     
   update wlmz
   set wlmc=@wlmc, wllb=@wllb,mz=@mz ,
    productWeight=@productWeight,produceLength=@produceLength,produceLengthError=@produceLengthError,
    bestTccd = @bestTccd,comBestTccd=@comBestTccd,bestTccdError=@bestTccdError,
    fixLength=@fixLength,fixLengthError=@fixLengthError,
    mjsize=@mjsize,bz=@bz,tracMjbh=@tracMjbh,
    zdr=@zdr ,endupdate=@endupdate,zlong=@zlong ,mjdm=@mjdm,
    objectwldm=@objectwldm, khdm=@khdm, khcpmc=@khcpmc, khmjbh=@khmjbh, 
    --hdcpl=@hdcpl,qcRate=@qcRate,取消这里更新，又欠料表端更新
     hdmjfy=@hdmjfy,hjzt = @hjzt ,
    iState = @istate , bzcl = @bzcl ,yd = @yd ,modelRolCount=@modelRolCount,
    fixtureLength=@fixtureLength,
    produceWidth=@produceWidth,produceHeight=@produceHeight,
	ageing = @ageing,
	productFun=@productFun,
    iColor = @iColor,sourceType=@sourceType,bjcz = @bjcz ,cutBegin = @cutBegin,cutEnd=@cutEnd,
    firstSbdm=@firstSbdm,secondSbdm=@secondSbdm,thirdSbdm=@thirdSbdm,bzfs=@bzfs,
    perBoxCount=@perBoxCount,czbq=@czbq,qcTools=@qcTools,gtCount=@gtCount,sameWlxh=@sameWlhx,
    blankTieGrap=@blankTieGrap,unBlankTieGrap=@unBlankTieGrap,cutGrap=@cutGrap
   where wlxh=@wlxh 
   if @@error<>0 set @result='00' else set @result='01'
  end
if @jj='del'
  begin
    insert into czrz(xname,partname,xdatetime,czlx,cs1,cs2,cs3,cs4,cs5)
     values (@zdr,'产品工程',getdate(),'删除',@wlxh,
       (select wlmc from wlmz where wlxh=@wlxh),
       (select produceLength from wlmz where wlxh=@wlxh),
       (select bestTccd from wlmz where wlxh=@wlxh),
       (select fixLength from wlmz where wlxh=@wlxh))
  if @@error<>0
     set @result='0D' 
   delete wlPmNo where wlxh=rtrim(@wlxh) and rtrim(pmno)='normalPmno'
   if @@error<>0
     set @result='0e'
   delete wlmz where wlxh=@wlxh 
   if @@error<>0
     set @result='0g'
 end
 
return









GO

-- ============================================================
-- dbo.edit_2025xsfhdnr  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================

CREATE PROCEDURE [dbo].[edit_2025xsfhdnr]
@xsfhdh varchar(16),
@cx integer,
@fhrq date,
@khdm varchar(16),
@bmdm varchar(16),
@jsrdm varchar(16),
@zbz  varchar(30),
@zdrdm varchar(16),
@bz    varchar(30),
@materialFlag int,
@wldm varchar(30),
@pmno varchar(60),
@iColor varchar(60),
@iLength decimal(8,2),
@fhsl decimal(8,2),
@hssl decimal(8,2),
@js   integer,
@yjssl float,
@xsydm varchar(16),
@ddbh  varchar(16),
@ddhc integer,
@jhfhdh varchar(16),
@jhfhdhc integer,
@fhjg  float,
@carno varchar(16),
@shfs varchar(2),
@syjl  varchar(2),
@thbs  varchar(1),
@sourceType int,
@deliveryType int,
@jj    char(3),
@result char(2) output
AS
declare @hasLock int
declare @oldbmdm varchar(16)
declare @oldwldm varchar(60)
declare @oldpmno varchar(60)
declare @xxsl float
declare @oldddbh varchar(16)
declare @oldddhc integer
declare @oldfhsl float
declare @oldhssl float
declare @oldthbs char(1)
declare @passsl float
declare @oldMaterialFlag int
set @xxsl=0
set @result = '01'
set @hasLock = 0
--减少库存
if (@jj='add' or @jj='upe') and (@materialFlag=0)
begin
  --是否有库存,如果有更新,如果没有新增
  if exists(
    select * 
    from wlGyStore
    where gydm='36'
      and wlxh=@wldm
      and pmno=@pmno
      and bmdm=@bmdm)
  begin
    --先锁住
    select *
    from wlGyStore with (UPDLOCK)
    where gydm='36'
      and wlxh=@wldm
      and pmno=@pmno
      and bmdm=@bmdm
    if @@error<>0  
       set @result ='4w'
    set @hasLock=1 
    --减少
    update wlGyStore
      set quantity=quantity-@hssl*case when @thbs='0' then 1 else -1 end
    where gydm='36'
      and wlxh=@wldm
      and pmno=@pmno
      and bmdm=@bmdm
    if @@error<>0  
      set @result ='5w'
  end 
  else
  begin
    --插入
    insert into wlGyStore(bmdm,wlxh,pmno,gydm,quantity) values
    (@bmdm,@wldm,@pmno,'36',@hssl*(-1)*case when @thbs=0 then 1 else -1 end)
    if @@error<>0  
      set @result ='1d'
  end
end
--归还旧的发货的库存
if @jj='del' or @jj='upe'
begin
  --如果有就操作，因为此2个状态下可能没有值
  if exists(
     select *
     from xsfhdnr a
     where a.xsfhdh=@xsfhdh
       and a.cx=@cx
    )
  begin
    select @oldbmdm=b.bmdm, @oldwldm=a.wldm,@oldpmno=a.pmno,@oldhssl=a.hssl,@oldthbs=b.thbs,@oldMaterialFlag=materialFlag
    from xsfhdnr a,xsfhdml b
    where a.xsfhdh=b.xsfhdh
       and  a.xsfhdh=@xsfhdh
       and a.cx=@cx
    if ISNULL(@oldMaterialFlag,-1)=0 
    begin
      if exists(
         select * 
         from wlGyStore
         where gydm='36'
           and wlxh=@oldwldm
           and pmno=@oldpmno
           and bmdm=@oldbmdm)
      begin
        --防止重复锁
        if (@oldpmno<>@pmno) 
           or (@oldwldm<>@wldm) 
           or (@hasLock=0)
           or (@oldbmdm<>@bmdm) 
        begin
          select *
          from wlGyStore with (UPDLOCK)
          where gydm='36'
            and wlxh=@oldwldm
            and pmno=@oldpmno
            and bmdm=@oldbmdm
        end
        if @@error<>0  
          set @result ='1c' 
        --归还库存
        update wlGyStore
          set quantity=quantity+@oldhssl*case when @oldthbs='0' then 1 else -1 end
        where gydm='36'
          and wlxh=@oldwldm
          and pmno=@oldpmno
          and bmdm=@oldbmdm
        if @@error<>0  
          set @result ='2c' 
      end
      else
      begin
        --插入
        insert into wlGyStore(bmdm,wlxh,pmno,gydm,quantity) values 
         (@oldbmdm,@oldwldm,@oldpmno,'36',@oldhssl*case when @oldthbs=0 then 1 else -1 end)
        if @@error<>0  
          set @result ='3d' 
    
      end 
    end   
  end
end
if @jj='add' 
begin
  if @cx=1 
  begin
    insert xsfhdml (deliveryType,xsfhdh,fhrq,khdm,bmdm,jsrdm,bz,zdrdm,carno,shfs,thbs,sourceType)
          values  (@deliveryType,@xsfhdh,@fhrq,@khdm,@bmdm,@jsrdm,@zbz,@zdrdm,@carno,@shfs,@thbs,@sourceType)
    if @@error<>0  
      set @result ='1w'
  end
  if len(ltrim(rtrim(@ddbh)))>0  --处理相关订单内容                    --2
  begin
    update khddnr 
      set sjfhsl = isnull(sjfhsl,0)+@fhsl*case when @thbs='1' then -1 else 1 end,
        sjfhhssl=isnull(sjfhhssl,0)+@hssl*case when @thbs='1' then -1 else 1 end 
    where ltrim(rtrim(wfddbh))=@ddbh and cx=@ddhc
    if @@error<>0  
      set @result ='2w'                     
  end   --2更新结束
  insert xsfhdnr (xsfhdh,cx,bz,materialFlag,wldm,pmno,icolor,iLength,fhsl,hssl,js,yjssl,xsydm,ddbh,
 	 ddhc,fhjg,syjl,jhfhdh,jhfhdhc)
     values  (@xsfhdh,@cx,@bz,@materialFlag,@wldm,@pmno,@icolor,@iLength,@fhsl,@hssl,@js,0,
              @xsydm,@ddbh,@ddhc,@fhjg,@syjl,@jhfhdh,@jhfhdhc)           
  if @@error<>0  
      set @result ='3w' 
  
end
if @jj='upe'
begin
  --先取回发货计划单数据中实际发货数量
  select @oldddbh=ltrim(rtrim(a.ddbh)), @oldddhc = a.ddhc ,@oldfhsl =a.fhsl ,@oldhssl =a.hssl,
       @oldthbs=b.thbs
  from xsfhdnr a,xsfhdml b  
  where a.xsfhdh=b.xsfhdh and a.cx=@cx and a.xsfhdh=@xsfhdh
  if @@error<>0  
    set @result ='6w' 
  
  if not exists (select xsfhdh from xsfhdnr where xsfhdh=@xsfhdh and cx=@cx)
  begin
    insert xsfhdnr (xsfhdh,cx,bz,materialFlag,wldm,pmno,icolor,iLength,fhsl,hssl,js,yjssl,xsydm,
		ddbh,ddhc,fhjg,syjl,jhfhdh,jhfhdhc)
        values  (@xsfhdh,@cx,@bz,@materialFlag,@wldm,@pmno,@icolor,@iLength,@fhsl,@hssl,@js,0,@xsydm,
        @ddbh,@ddhc,@fhjg,@syjl,@jhfhdh,@jhfhdhc)           
    if @@error<>0  
      set @result ='8w'      
    if len(rtrim(@ddbh))>0  --处理相关订单内容                   --2
    begin
      update khddnr 
        set sjfhsl=isnull(sjfhsl,0)+@fhsl *case when @thbs='1' then -1 else 1 end,
            sjfhhssl=isnull(sjfhhssl,0)+@hssl *case when @thbs='1' then -1 else 1 end  
      where ltrim(rtrim(wfddbh))=@ddbh and cx=@ddhc
      if @@error<>0  
         set @result ='9w' 
    end   --2更新结束 
  end        
  else 
  begin
    if len(ltrim(rtrim(@oldddbh)))>0  --2取回订单内容
    begin
      update khddnr 
        set sjfhsl=isnull(sjfhsl,0)-isnull(@oldfhsl,0)*case when @oldthbs='1' then -1 else 1 end ,
          sjfhhssl=isnull(sjfhhssl,0)-isnull(@oldhssl,0)*case when @oldthbs='1' then -1 else 1 end
      where ltrim(rtrim(wfddbh))=@oldddbh and cx=@oldddhc
      if @@error<>0  
         set @result ='1a' 
    end
    --再更新
    update xsfhdnr
       set xsfhdh=@xsfhdh,cx=@cx,bz=@bz,materialFlag=@materialFlag,wldm=@wldm,pmno=@pmno,
              iColor = @iColor ,iLength = @iLength ,fhsl=@fhsl,hssl=@hssl,
             js=@js,xsydm=@xsydm,ddbh=@ddbh,ddhc = @ddhc ,fhjg=@fhjg,syjl=@syjl,
             jhfhdh=@jhfhdh,jhfhdhc=@jhfhdhc
    where xsfhdh=@xsfhdh and cx=@cx
    if @@error<>0  
       set @result ='2a' 
    if len(ltrim(rtrim(@ddbh)))>0  --处理相关订单内容                   --2
    begin
      update khddnr 
        set sjfhsl=isnull(sjfhsl,0)+@fhsl*case when @thbs='1' then -1 else 1 end,
        sjfhhssl=isnull(sjfhhssl,0)+@hssl*case when @thbs='1' then -1 else 1 end
      where ltrim(rtrim(wfddbh))=@ddbh and cx=@ddhc
      if @@error<>0  
        set @result ='3a' 
    end   
  end
end
if @jj='del'
begin
  --先取回发货计划单数据中实际发货数量
  select @oldddbh=ltrim(rtrim(ddbh)), @oldddhc = ddhc ,@oldfhsl =fhsl ,@oldhssl =hssl,@oldthbs=b.thbs
  from xsfhdnr a,xsfhdml b
  where a.xsfhdh = b.xsfhdh and a.cx=@cx and a.xsfhdh=@xsfhdh
  if @@error<>0  
     set @result ='4a' 
 
   update khddnr
     set sjfhsl=isnull(sjfhsl,0)-isnull(@oldfhsl,0)*case when @oldthbs='1' then -1 else 1 end ,
       sjfhhssl=isnull(sjfhhssl,0)-isnull(@oldhssl,0)*case when @oldthbs='1' then -1 else 1 end   
   where ltrim(rtrim(wfddbh))=@oldddbh and cx=@oldddhc
   if @@error<>0  
      set @result ='5a' 

  delete xsfhdnr where xsfhdh=@xsfhdh and cx=@cx
  if not exists( select xsfhdh from xsfhdnr where xsfhdh=@xsfhdh  )
  begin
      delete xsfhdml where xsfhdh=@xsfhdh
      if @@error<>0  
         set @result ='6a' 
  end
  else
  begin
       update xsfhdnr set cx=cx-1 where cx>@cx and xsfhdh=@xsfhdh
       if @@error<>0  
               set @result ='7a' 
  end       
end
  
GO

-- ============================================================
-- dbo.edit_2025xsjsdnr  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================


CREATE PROCEDURE [dbo].[edit_2025xsjsdnr]
@khdm varchar(16),
@jsCurrencyType varchar(16),
@jsrq datetime,
@zdrdm varchar(16),
@bz varchar(40),
@zsl float,
@zje float,
@jsdh varchar(16),
@cx   integer,
@cldm varchar(30),
@iColor varchar(60),
@iLength real,
@sl float,
@hssl float,
@dj decimal(12,5),
@jsjl char(2),
@xsfhdh varchar(16),
@fhdhc integer,
@yesint char(1),
@alreadyf float,
@fkfs char(16),
@jsxs float,
@thbs char(1),
@payDate datetime,
@sourceType int,
@amount decimal(10,2),
@handAmount decimal(10,2),
@jsPriceTexFlag int,
@jj char(3),
@result char(2) output
AS
declare @oldfhdhc int
declare @oldfhd  integer
declare @oldQuantity real
declare @oldWeight real
declare @errcount integer
set @errcount=0
if @jj='add' 
begin
      --目录
      if  @cx=1
        begin
          insert xsjsdml (jsdh,khdm,jsrq,zdrdm,bz,zsl,zje,yesint,alreadyf,fkfs,thbs,payDate,sourceType,jsCurrencyType,jsPriceTexFlag) 
             values (@jsdh,@khdm,@jsrq,@zdrdm,@bz,round(@zsl,2),round(@zje,2),@yesint,@alreadyf,@fkfs,@thbs,@payDate,@sourceType,@jsCurrencyType,@jsPriceTexFlag)
          if @@error<>0 set @errcount=1
        end
      insert xsjsdnr (jsdh,cx,cldm, iColor, iLength , sl,hssl,dj,jsjl,xsfhdh , fhdhc , jsxs,thbs,amount,handAmount) 
         values (@jsdh,@cx,@cldm, @iColor, @iLength , @sl,@hssl,@dj,@jsjl,@xsfhdh, @fhdhc , @jsxs,@thbs,@amount,@handAmount)
      if @@error<>0 set @errcount=2
      update xsfhdnr 
         set yjssl=isnull(yjssl,0)+@sl ,  yjshssl=isnull(yjshssl,0)+@hssl 
      where ltrim(rtrim(xsfhdh))=@xsfhdh
                  and cx=@fhdhc
      if @@error<>0 set @errcount=3
end
if @jj='upe' 
  begin
      --目录
      if  @cx=1 
      begin
           if not exists(select khdm from  xsjsdml where  jsdh=@jsdh )
             insert xsjsdml (jsdh,khdm,jsrq,zdrdm,bz,zsl,zje,yesint,alreadyf,fkfs,thbs,sourceType,jsPriceTexFlag) 
                values (@jsdh,@khdm,@jsrq,@zdrdm,@bz,round(@zsl,2),round(@zje,2),@yesint,@alreadyf,@fkfs,@thbs,@sourceType,@jsPriceTexFlag)
          else
            update xsjsdml 
               set khdm=@khdm,jsrq=@jsrq,zdrdm=@zdrdm,sourceType=@sourceType,
                     bz=@bz,zsl=round(@zsl,2),zje=round(@zje,2),jsPriceTexFlag=@jsPriceTexFlag,
                     yesint=@yesint,alreadyf=@alreadyf,fkfs=@fkfs,thbs=@thbs,payDate = @payDate,jsCurrencyType=@jsCurrencyType
            where jsdh=@jsdh
           if @@error<>0 set @errcount=4
      end
      if exists( select jsdh from xsjsdnr where jsdh=@jsdh and cx=@cx)
      begin ---ccc    
               select @oldfhd =xsfhdh,@oldfhdhc = fhdhc , @oldWeight = sl , @oldQuantity = hssl
               from xsjsdnr where jsdh=@jsdh and cx=@cx
              
                update xsfhdnr
                    set yjssl=isnull(yjssl,0)-@oldWeight ,yjshssl=isnull(yjshssl,0) - @oldQuantity
               where ltrim(rtrim(xsfhdh))=@oldfhd  and cx=@oldfhdhc
                if @@error<>0 set @errcount=5
              
                 update xsjsdnr
                   set cldm=@cldm, iColor = @iColor , iLength = @iLength ,
                         sl=@sl,hssl=@hssl,dj=@dj,jsjl=@jsjl,
                         xsfhdh=@xsfhdh, fhdhc = @fhdhc ,jsxs=@jsxs,thbs=@thbs ,
						 amount=@amount,handAmount=@handAmount
               where jsdh=@jsdh and cx=@cx
               if @@error<>0 set @errcount=6
     end   ----ccc
     else
     begin
         insert xsjsdnr (jsdh,cx,cldm, iColor , iLength , sl,hssl,dj,jsjl,xsfhdh, fhdhc , jsxs,thbs,amount,handAmount) 
           values (@jsdh,@cx,@cldm, @iColor , @iLength ,@sl,@hssl,@dj,@jsjl,@xsfhdh,@fhdhc , @jsxs,@thbs,@amount,@handAmount)
          if @@error<>0 set @errcount=7
     end
     if len(@xsfhdh)>0  --处理相关发货单内容
     begin
          update xsfhdnr 
              set yjssl=isnull(yjssl,0)+@sl  ,yjshssl=isnull(yjshssl,0)+@hssl 
          where ltrim(rtrim(xsfhdh))=@xsfhdh 
                     and cx=@fhdhc
         if @@error<>0 set @errcount=8
     end
  end
if @jj='del'
begin
     select @oldfhd =xsfhdh,@oldfhdhc = fhdhc , @oldWeight = sl , @oldQuantity = hssl
     from xsjsdnr where jsdh=@jsdh and cx=@cx
     update xsfhdnr 
         set yjssl=isnull(yjssl,0)-@oldWeight , yjshssl=isnull(yjshssl,0)-@oldQuantity
     where ltrim(rtrim(xsfhdh))=@oldfhd and cx=@oldfhdhc
      if @@error<>0 set @errcount=9
     --再删除
     delete xsjsdnr  where  jsdh=@jsdh and cx=@cx
     if @@error<>0 set @errcount=10
     update xsjsdnr set cx=cx-1 where jsdh=@jsdh and cx>@cx
     if @@error<>0 set @errcount=11
     if not exists(select jsdh from xsjsdnr where jsdh=@jsdh) 
     begin        
          delete xsjsdml where jsdh=@jsdh
           if @@error<>0 set @errcount=12
     end
end
if @errcount<>0 set @result= cast(@errcount as varchar) else set @result='01'
return
GO

-- ============================================================
-- dbo.edit_2026FinishDetails  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================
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
GO

-- ============================================================
-- dbo.edit_bjxx  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================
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


GO

-- ============================================================
-- dbo.edit_bmxx  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================
CREATE PROCEDURE [dbo].[edit_bmxx]
@xbmdm varchar(16),
@xbmmc varchar(30),
@xbmfzr varchar(16),
@xbmrs  integer,
@xbmxz  varchar(2),
@xyxrj  varchar(16),
@morningHour int,
@morningMin int,
@nightHour int,
@nightMin int,
@perWorkLen decimal(8,2),
@fatherBmdm varchar(16),
@bmGroupCode varchar(16),
@jj char(3),
@result char(2) output 
as
if @fatherBmdm=''
  set @fatherBmdm = null
  
if @jj='add' 
 begin
  insert into pubbmxx(bmdm,bmmc,bmfzr,bmrs,bmxz,yxrj,morningHour,morningMin,nightHour,nightMin,perWorkLen,fatherBmdm,bmgroupCode) 
  values (@xbmdm,@xbmmc,@xbmfzr,@xbmrs,@xbmxz,@xyxrj,@morningHour,@morningMin,@nightHour,@nightMin,@perWorkLen,@fatherBmdm,@bmGroupCode)
  if @@error<>0 
   begin
     set @result='00'
     return
   end
  else
   begin
    set @result='01'
    return
   end
 end
else
 begin
  if @jj<>'del'
   begin
    update  pubbmxx 
      set bmmc=@xbmmc,bmfzr=@xbmfzr,bmrs=@xbmrs,bmxz=@xbmxz,yxrj=@xyxrj,fatherBmdm=@fatherBmdm,bmGroupCode=@bmGroupCode,
      morningHour=@morningHour,morningMin=@morningMin,nightHour=@nightHour,nightMin=@nightMin,perWorkLen=@perWorkLen  
    where ltrim(rtrim(bmdm))=ltrim(rtrim(@xbmdm))
    if @@error<>0
      begin
       set @result='00'
       return
      end
    else
     begin
       set @result='01'
       return
     end
   end
   else 
    begin
     delete pubbmxx where ltrim(rtrim(bmdm))=ltrim(rtrim(@xbmdm))
     if @@error<>0
      begin
       set @result='00'
       return
      end
     else
      begin
        set @result='01'
        return
     end
    end
 end

























GO

-- ============================================================
-- dbo.edit_call  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================


CREATE PROCEDURE [dbo].[edit_call]
@lr text,
@fbr char(16),
@ydr char(16),
@fbsj datetime,
@rdbz char(2),
@xxid integer,
@result char(2) output 
as
declare @id integer
if @fbr<>'00000000'
 begin 
  select @id=isnull(max(xid),0)+1 from inforcall
  insert into inforcall (lr,fbr,ydr,fbsj,rdbz,xid ) values (@lr,@fbr,@ydr,@fbsj,@rdbz,@id)
 end
else
  begin
   update inforcall set rdbz=@rdbz where @xxid=xid
  end
if @@error<>0
      begin
       set @result='00'
       return
      end
     else
      begin
        set @result='01'
        return
     end


















GO

-- ============================================================
-- dbo.edit_CarManage  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================
CREATE PROCEDURE [dbo].[edit_CarManage]
@djid	varchar(16),
@busiDate	datetime,
@makePerson	varchar(16),
@cataNote	varchar(30),
@cx	int,
@startPosition	varchar(60)	,
@stratCompany	varchar(16)	,
@startPositionPhone varchar(60),
@endPositon	varchar(60)	,
@endCompany	varchar(16)	,
@endPositionPhone	varchar(60)	,
@carDetail	varchar(30)	,
@carNO	varchar(30)	,
@carPhone	varchar(60)	,
@carCompany	varchar(16)	,
@feelAmount	decimal(10, 2)	,
@relationDocId	varchar(60)	,
@salesPerson	varchar(16)	,
@note	varchar(60)	,
@iWeight decimal(8,0),
@jj varchar(3),
@result varchar(2) output 
as
set @result='01'
if @jj='add' 
 begin
   if @cx=1
   begin
     insert into carmanageCata(djid,busiDate,makePerson,createDate,updateDate,cataNote,carDetail,carNO,carPhone,carCompany)
       values(@djid,@busiDate,@makePerson,
       CONVERT(varchar(30), GETDATE(), 120),
       CONVERT(varchar(30), GETDATE(), 120),@cataNote,@carDetail,@carNO,@carPhone,@carCompany)
     if @@error<>0 
     begin
       set @result='00'
       return
     end
   end
  insert into carmanageDet(djid,cx,startPosition,startCompany,startPositionPhone,endPositon,endCompany,
        feelAmount,relationDocId,salesPerson,endPositionPhone,note,iWeight) values (
        @djid,@cx,@startPosition,@stratCompany,@startPositionPhone,@endPositon,@endCompany,
        @feelAmount,@relationDocId,@salesPerson,@endPositionPhone,@note,@iWeight
        )
   if @@error<>0 
   begin
     set @result='00'
     return
   end     
 end
 if @jj='upe' 
 begin
   update carmanageCata
     set busiDate=@busiDate,carCompany=@carCompany,
         updateDate=CONVERT(varchar(30), GETDATE(), 120),cataNote=@cataNote,
         carDetail=@carDetail,carNO=@carNO,carPhone=@carPhone 
   where djid=@djid 
   if @@error<>0 
   begin
     set @result='00'
     return
   end   
   if exists(select * from carmanageDet where djid=@djid and cx=@cx) 
   begin
     update carmanageDet
     set startPosition=@startPosition,startCompany=@stratCompany,startPositionPhone=@startPositionPhone,
         endPositon=@endPositon,endCompany=@endCompany,
        feelAmount=@feelAmount,relationDocId=@relationDocId,
        salesPerson=@salesPerson,endPositionPhone=@endPositionPhone,note=@note,iWeight=@iWeight
     where djid=@djid
           and cx=@cx   
   end 
   else
   begin
     insert into carmanageDet(djid,cx,startPosition,startCompany,startPositionPhone,endPositon,endCompany,
        feelAmount,relationDocId,salesPerson,endPositionPhone,note,iWeight) values (
        @djid,@cx,@startPosition,@stratCompany,@startPositionPhone,@endPositon,@endCompany,
        @feelAmount,@relationDocId,@salesPerson,@endPositionPhone,@note,@iWeight
        )
   end
   if @@error<>0 
   begin
     set @result='00'
     return
   end  
 end
 if @jj= 'del'
 begin
   delete from carmanageDet where  djid=@djid and cx=@cx
   if @@error<>0 
   begin
     set @result='00'
     return
   end  
   update carmanageDet 
     set cx=cx-1
   where djid=@djid and cx>@cx
   if @@error<>0 
   begin
     set @result='00'
     return
   end  
   if not exists(select * from carmanageDet where djid=@djid)
   begin
     delete from carmanageCata where djid=@djid
   end
   if @@error<>0 
   begin
     set @result='00'
     return
   end  
 
 end
 --更新目录
 update a
 set totalAmount=(
   select SUM(s1.feelAmount)
   from carManageDet s1
   where s1.djid=a.djid 
 ),
 totalWeight=(
  select SUM(s1.iWeight)
   from carManageDet s1
   where s1.djid=a.djid 
 )
 from carManageCata a
 where a.djid=@djid
 if @@error<>0 
 begin
   set @result='00'
   return
 end  














GO

-- ============================================================
-- dbo.edit_carriage  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================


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


GO

-- ============================================================
-- dbo.edit_cgsqdnr  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================


CREATE PROCEDURE [dbo].[edit_cgsqdnr]
@xsqdh char(16),
@xzdrq datetime,
@bmdm char(16),
@xzdr char(16),
@xcldm char(30),
@xcgsl  float,
@xcgxj  float,
@xcgqx  datetime,
@xkhdm  char(16),
@xbz   char(100),
@xcx   integer,
@xzcgqx  datetime,
@xcgzje float,
@spzje float,
@mbkh  char(16),
@yesornotsf char(1),
@jj char(3),
@result char(2) output 
as
if @jj='add' 
 begin
    insert into clcgsqdnr(sqdh,cldm,cgsl,cgxj,cgqx,khdm,bz,cx,mbkh) values (@xsqdh,@xcldm,@xcgsl,@xcgxj,@xcgqx,@xkhdm,@xbz,@xcx,@mbkh)
     if @xcx=1
      begin  
       insert into clcgsqdml (sqdh,zdrq,cgqx,cgzje,yspje,sqbm,zdr) values (@xsqdh,@xzdrq,@xzcgqx,@xcgzje,0,@bmdm,@xzdr)
      end 
 end
if @jj='upe'
  begin
        if exists (select cx from clcgsqdnr where sqdh=@xsqdh and cx=@xcx )
          begin
           update  clcgsqdnr set mbkh=@mbkh,cldm=@xcldm,cgsl=@xcgsl,cgxj=@xcgxj,cgqx=@xcgqx,khdm=@xkhdm,bz=@xbz where cx=@xcx and sqdh=@xsqdh
          end
        else
          begin
            insert into clcgsqdnr(sqdh,cldm,cgsl,cgxj,cgqx,khdm,bz,cx,mbkh) values (@xsqdh,@xcldm,@xcgsl,@xcgxj,@xcgqx,@xkhdm,@xbz,@xcx,@mbkh)
          end
        if @xcx=1
         begin
          update  clcgsqdml set zdrq=@xzdrq,sqbm=@bmdm,cgqx=@xzcgqx,cgzje=@xcgzje  where ltrim(rtrim(sqdh))=ltrim(rtrim(@xsqdh)) 
         end
 end
if @jj='del' 
  begin
     delete clcgsqdnr  where ltrim(rtrim(sqdh))=ltrim(rtrim(@xsqdh)) and  cx=@xcx
     update clcgsqdnr  set cx=cx-1 where  sqdh= @xsqdh and  cx>@xcx     
     update clcgsqdml  set cgzje=cgzje-@xcgsl*@xcgxj where sqdh=@xsqdh 
 end
if @jj='pf' 
 begin
    update  clcgsqdnr set pfsl=@xcgsl,pfdj=@xcgxj,pfqx=@xcgqx,pfkh=@xkhdm,pfbz=@xbz,yesornotsf=@yesornotsf where cx=@xcx and sqdh=@xsqdh
    if @xcx=1 
     begin
         update  clcgsqdml set sfpf='02',yspje=@spzje where sqdh=@xsqdh
     end
 end
if @@error<>0 
   set @result='00'
else
  set @result='01'
 return


GO

-- ============================================================
-- dbo.edit_clcgdml  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================

CREATE PROCEDURE [dbo].[edit_clcgdml]
@xcgdh char(16),
@jj char(3),
@result char(2) output 
as
if @jj = 'del'
begin
    delete from clcgsqdnr where rtrim(sqdh) = rtrim(@xcgdh)
    delete from clcgsqdml where rtrim(sqdh) = rtrim(@xcgdh) 

end 

if @jj='zf' 
 begin
   update cljhcgdnr set cgzt='03' where ltrim(rtrim(cgdh))=ltrim(rtrim(@xcgdh)) and isnull(shsl,0)=0
 end
if @@error<>0   set @result='00'  else   set @result='01'


GO

-- ============================================================
-- dbo.edit_clcgdnr  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================
CREATE PROCEDURE [dbo].[edit_clcgdnr]
@modalFlag int,
@xcgdh varchar(16),
@xzdrq datetime,
@xzdr varchar(16),
@xcldm varchar(30),
@wlgg varchar(100),
@pmno varchar(60),
@gydm varchar(16),
@rolCount int,
@xcgsl  float,
@xcgxj  float,
@alPrice decimal(8,4),
@xcgqx  datetime,
@xkhdm  varchar(16),
@xbz   varchar(100),
@xcx   integer,
@xcgzje float,
@cgsqdh varchar(10),
@sqdcx int,
@baseQuantity decimal(9,2),
@LenMulti int,
@mjbh varchar(30),
@cldw float,
@smcs integer,
@bz varchar(120),
@cllbdm varchar(16),
@materialFlag int,
@reciveStore varchar(16),
@pmRowCx int,
@jldw varchar(16),
@pmColor varchar(60),
@priceType int,
@prStartDate datetime,
@prEndDate datetime,
@prStartDateType int,
@prEndDateType int,
@prStartDateAdjust int,
@prEndDateAdjust int,
@sbType varchar(60),
@useDetails varchar(60),
@jj varchar(3),
@result char(2) output 
as
declare @oldWfddbh varchar(16)
declare @oldDdhc int
declare @oldGyOrder int
declare @oldBaseQuantity int
declare @oldPmRowCx int
declare @nowsqdh  varchar(150)
declare @startp integer
declare @endp integer
declare @passsqdh varchar(16)
declare @passsl float
declare @passcx integer
declare @oldsqdh varchar(150)
declare @i integer
if LEN(RTRIM(ltrim(@reciveStore)))=0 
  set @reciveStore = null
if len(rtrim(ltrim(@xkhdm))) = 0
  set @xkhdm = null 
if len(rtrim(ltrim(@cllbdm))) = 0
   set @cllbdm = null
set @result='01'
if @jj='add' 
begin
  if len(ltrim(@mjbh))>0  --搜索批号的唯一性
  begin
    if exists (
      select * 
      from cljhcgdnr 
      where cldm=@xcldm 
            and mjbh=@mjbh 
         --   and  (cgzt<>'03' or cgzt<>'04')
            and (isnull(sjcgsl,0)>0 or (cgzt<>'03' and cgzt<>'04'))
      )
      and   (not exists(select * from  mjsyjl where cldm=@xcldm and mjbh=@mjbh and mjzt='03'))
    begin
      set @result='03' 
      return
    end
  end                
  if @xcx=1
  begin  
    insert into cljhcgdml (cgdh,zdrq,cgzje,ycgje,zdr,bz,cgzt,modalFlag,createDate,lastUpdateDate) values
     (@xcgdh,@xzdrq,@xcgzje,0,@xzdr,@bz,'01',@modalFlag,CONVERT(varchar(30), GETDATE(), 120),CONVERT(varchar(30), GETDATE(), 120))
    if @@error<>0 
       set @result='00'
  end 
  insert into cljhcgdnr(cgdh,zdrq,cldm,pmno,gydm,cgsl,cgxj,cgqx,khdm,bz,cx,sqdh,sqdcx,mjbh,cldw,smcs,
                    cllbdm,cgzt,wlgg,rolCount,materialFlag,reciveStore,
                    baseQuantity,lenMulti,pmColor,jldw,
                    priceType,prStartDate,prEndDate,prStartDateType,prEndDateType,prStartDateAdjust,
                    prEndDateAdjust,alPrice,sbType,useDetails) values 
                     (@xcgdh,@xzdrq,@xcldm,@pmno,@gydm,@xcgsl,@xcgxj,@xcgqx,@xkhdm,@xbz,@xcx,@cgsqdh,@sqdcx,@mjbh,@cldw,
                     @smcs,@cllbdm,'02',@wlgg,@rolCount,@materialFlag,@reciveStore,
                     @baseQuantity,@LenMulti,@pmColor,@jldw,
                     @priceType,@prStartDate,@prEndDate,@prStartDateType,
                     @prEndDateType,@prStartDateAdjust,@prEndDateAdjust,@alPrice,@sbType,@useDetails)
  if @@error<>0 
    set @result='00'                    
  
  
      
end

--更新和删除之前先要找回计划采购数量
if @jj='upe' or @jj='del' 
begin
  
   select @oldBaseQuantity=baseQuantity,
          @oldWfddbh = wfddbh,
          @oldDdhc = ddhc,
          @oldGyOrder = gyOrder,@oldPmRowCx=isnull(pmRowcx,-1)  
    from cljhcgdnr
    where cgdh=@xcgdh
          and cx=@xcx 
   if @@error<>0 
   begin
      set @result='25'
      return
   end       
   

end


 if @jj='upe'
 begin
   if len(ltrim(@mjbh))>0  --搜索批号的唯一性
   begin
     if exists (select * from cljhcgdnr where cldm=@xcldm and mjbh=@mjbh  and  (cgdh<>@xcgdh or  cx<>@xcx) )  and (not exists(select * from  mjsyjl where cldm=@xcldm and mjbh=@mjbh and mjzt='03'))
     begin
       set @result='03' 
       return
     end
   end                
   if @xcx=1
   begin
     update  cljhcgdml 
       set modalFlag = @modalFlag,bz=@bz,zdrq=@xzdrq,cgzje=@xcgzje,lastUpdateDate=CONVERT(varchar(30), GETDATE(), 120)  
     where ltrim(rtrim(cgdh))=ltrim(rtrim(@xcgdh)) 
     if @@error<>0 
      set @result='00'

   end
   
   
   if exists (select cx from cljhcgdnr where cgdh=@xcgdh and cx=@xcx )
   begin
     select @oldsqdh=ltrim(rtrim(sqdh)) from cljhcgdnr where cgdh=@xcgdh and cx=@xcx   --取采购已安排数量
     if @@error<>0 
       set @result='00'
     update  cljhcgdnr set zdrq=@xzdrq,cldm=@xcldm,cgsl=@xcgsl,cgxj=@xcgxj,cgqx=@xcgqx,
                          khdm=@xkhdm,bz=@xbz,sqdh=@cgsqdh,sqdcx=@sqdcx,reciveStore=@reciveStore,
                          mjbh=@mjbh,cldw=@cldw,smcs=@smcs,cllbdm=@cllbdm,wlgg=@wlgg,rolCount=@rolCount,
                          materialFlag=@materialFlag,baseQuantity=@baseQuantity,lenMulti=@LenMulti,
                          pmColor=@pmColor,jldw=@jldw,priceType=@priceType,prStartDate=@prStartDate,prEndDate=@prEndDate,
		prStartDateType=@prStartDateType,prEndDateType=@prEndDateType,
		prStartDateAdjust=@prStartDateAdjust,prEndDateAdjust=@prEndDateAdjust,alPrice=@alPrice,sbType=@sbType,pmno=@pmno,gydm=gydm,
		useDetails=@useDetails
     where cx=@xcx and cgdh=@xcgdh
     if @@error<>0 
      set @result='00'

   end
   else
   begin
     insert into cljhcgdnr(cgdh,zdrq,cldm,pmno,gydm,cgsl,cgxj,cgqx,khdm,bz,cx,sqdh,sqdcx,mjbh,cldw,smcs,
                cllbdm,cgzt,wlgg,rolCount,materialFlag,reciveStore,
                baseQuantity,lenMulti,pmColor,jldw,
                priceType,prStartDate,prEndDate,prStartDateType,prEndDateType,prStartDateAdjust,
                prEndDateAdjust,alPrice,sbType,useDetails) values
                           (@xcgdh,@xzdrq,@xcldm,@pmno,@gydm,@xcgsl,@xcgxj,@xcgqx,@xkhdm,@xbz,@xcx,@cgsqdh,@sqdcx,@mjbh,
                           @cldw,@smcs,@cllbdm,'02',@wlgg,@rolCount,@materialFlag,@reciveStore,
                           @baseQuantity,@lenMulti,@pmColor,@jldw,
                           @priceType,@prStartDate,@prEndDate,@prStartDateType,
                           @prEndDateType,@prStartDateAdjust,@prEndDateAdjust,@alPrice,@sbType,@useDetails)
     if @@error<>0 
       set @result='00'
   end
   
   
   
 end
 if @jj='del' 
 begin
   --select @oldsqdh=ltrim(rtrim(sqdh)) from cljhcgdnr where cgdh=@xcgdh and cx=@xcx   --取采购已安排数量
             
   delete cljhcgdnr  where ltrim(rtrim(cgdh))=ltrim(rtrim(@xcgdh)) and  cx=@xcx
   if @@error<>0 
     set @result='00'
   update cljhcgdnr  set cx=cx-1 where  cx>@xcx  and cgdh = @xcgdh
   if @@error<>0 
     set @result='00'
   update cljhcgdml  set cgzje=cgzje-@xcgsl*@xcgxj where cgdh=@xcgdh 
   if @@error<>0 
     set @result='00'

   if not exists( select * from cljhcgdnr where ltrim(rtrim(cgdh))=ltrim(rtrim(@xcgdh)) )
   begin
     delete cljhcgdml where ltrim(rtrim(cgdh))=ltrim(rtrim(@xcgdh))
     if @@error<>0 
      set @result='00'
   end
 end
 if @@error<>0 
   set @result='00'
 return




GO

-- ============================================================
-- dbo.edit_clckdnr  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================
CREATE PROCEDURE  [dbo].[edit_clckdnr]
@xckdh varchar(10),
@billNote varchar(30),
@returnFlag int,
@xcx   integer,
@xcldm  varchar(30),   
@xckbmdm varchar(16),
@xlybmdm varchar(16),
@hygxdm varchar(60),
@sqdh   varchar(16),
@sqdcx  integer,
@xlysj   datetime,
@xsl     float,
@hssl    float,
@xje     float,
@xph     char(16),
@xzdr    char(16),
@xclly   char(2),
@xcklx   char(2),
@xlxrdm  char(16),
@xzje    float,
@jj char(3),
@bz char(30),
@result char(2) output 
as
declare @oldSqdh varchar(16)
declare @oldSqdCx integer  
declare @oldsl float
declare @oldReturnFlag int
declare @qczms float
declare @rks float
declare @lys float
declare @ys float
declare @qczmje float
declare @rkje float
declare @lyje float
declare @yje  float
set @oldsl=0
set @qczms=0
set @rks=0
set @lys=0
set @ys=0
set @rkje=0
set @lyje=0
set @yje=0
set @result = '01'
if @jj='add' 
 begin
    if @xcx=1  
         insert into clckdml(ckdh,returnFlag,ckbmdm,lybmdm,cklx,lxrdm,je,lysj,zdrdm,jzzt,bz,lastUpdateDate) 
           values (@xckdh,@returnFlag,@xckbmdm,@xlybmdm,@xcklx,@xlxrdm,@xzje,@xlysj,@xzdr,'01',@billNote,CONVERT(varchar(30), GETDATE(), 120))   
    
   if @@error<>0   set @result='11'
     insert into clckdnr(lyrdm,ckdh,cx,cldm,ckbmdm,sqdh,sqdcx,lysj,sl,hssl,csj,clph,clly,cklx,bz,jzzt,hygxdm)
      values (@xlxrdm,@xckdh,@xcx,@xcldm,@xckbmdm,@sqdh,@sqdcx,@xlysj,@xsl,@hssl,@xje,@xph,@xclly,@xcklx,@bz,'01',@hygxdm)
     if @@error<>0   set @result='12'
   
   
 end
 if @jj='upe'
 begin
   if exists (select ckdh from clckdnr where ckdh=@xckdh and ckbmdm=@xckbmdm and cx=@xcx) 
   begin
     select @oldReturnFlag=ISNULL(b.returnFlag,0), @oldsl=isnull(a.sl,0),@oldSqdh=isnull(a.sqdh,''),@oldSqdcx=a.sqdcx
     from clckdnr a,clckdml b 
     where a.ckdh=b.ckdh and rtrim(a.ckdh)=rtrim(@xckdh) and rtrim(a.ckbmdm)=rtrim(@xckbmdm) and a.cx=@xcx
     if @@error<>0   
       set @result='1A' 
     --修改申请计划
     update materialNeedDetails
       set getedQuantity = isnull(getedQuantity,0)-@oldsl*case when @oldReturnFlag=1 then -1 else 1 end
     where sqdh=@oldSqdh
       and cx=@oldSqdCx 
     if @@error<>0   
       set @result='1B' 
     --更新数据 
     update clckdnr 
       set cldm=@xcldm, lyrdm=@xlxrdm,sqdh=@sqdh,sqdcx=@sqdcx,bz=@bz,lysj=@xlysj,
           sl=@xsl,hssl=@hssl,csj=@xje,clph=@xph,clly=@xclly,cklx=@xcklx,hygxdm=@hygxdm 
     where ckdh=@xckdh and ckbmdm=@xckbmdm and cx=@xcx 
     if @@error<>0   
       set @result='10'
   end 
   else
   begin
     insert into clckdnr(lyrdm,ckdh,cx,cldm,ckbmdm,sqdh,sqdcx,lysj,sl,hssl,csj,clph,clly,cklx,jzzt,hygxdm) 
     values (@xlxrdm,@xckdh,@xcx,@xcldm,@xckbmdm,@sqdh,@sqdcx,@xlysj,@xsl,@hssl,@xje,@xph,@xclly,@xcklx,'01',@hygxdm)
     if @@error<>0   set @result='09' 
   end
   if @xcx=1 
   begin   
     update clckdml 
       set returnFlag=@returnFlag,lybmdm=@xlybmdm,lysj=@xlysj,
           je=@xzje,cklx=@xcklx,lxrdm=@xlxrdm,bz = @billNote,lastUpdateDate=CONVERT(varchar(30), GETDATE(), 120) 
     where rtrim(ckdh)=rtrim(@xckdh) and rtrim(ckbmdm)=rtrim(@xckbmdm)
     if @@error<>0   set @result='08'
  end
end
if @jj='add' or @jj='upe'
begin
  --修改申请计划
  update materialNeedDetails
    set getedQuantity = isnull(getedQuantity,0)+@xsl*case when @returnFlag=1 then -1 else 1 end
  where sqdh=@sqdh
    and cx=@sqdcx 
  if @@error<>0   
    set @result='1B' 

end
if @jj='del'
begin
  select @oldReturnFlag=ISNULL(b.returnFlag,0), @oldsl=isnull(a.sl,0),@oldSqdh=isnull(a.sqdh,''),@oldSqdcx=a.sqdcx
  from clckdnr a,clckdml b 
  where a.ckdh=b.ckdh and rtrim(a.ckdh)=rtrim(@xckdh) and rtrim(a.ckbmdm)=rtrim(@xckbmdm) and a.cx=@xcx
  if @@error<>0   
    set @result='1C' 
  --修改申请计划
  update materialNeedDetails
    set getedQuantity = getedQuantity-@oldsl*case when @oldReturnFlag=1 then -1 else 1 end 
  where sqdh=@oldSqdh
    and cx=@oldSqdCx 
  if @@error<>0   
       set @result='1C'    
  --删除   
  delete clckdnr  where rtrim(ckdh)=rtrim(@xckdh) and rtrim(ckbmdm)=rtrim(@xckbmdm) and cx=@xcx
  if @@error<>0   set @result='05'    
  update clckdnr set cx=cx-1 where cx>@xcx and rtrim(ckbmdm)=rtrim(@xckbmdm) and rtrim(ckdh)=rtrim(@xckdh) 
  if @@error<>0    set @result='06'
  update clckdml set je=je-@xje where rtrim(ckdh)=rtrim(@xckdh) and rtrim(ckbmdm)=rtrim(@xckbmdm)
  if @@error<>0   set @result='07'
  if not exists( select * from clckdnr where rtrim(ckdh)=rtrim(@xckdh) and rtrim(ckbmdm)=rtrim(@xckbmdm) ) --如果内容为空，删除目录库
  begin         
    delete clckdml where rtrim(ckdh)=rtrim(@xckdh) and rtrim(ckbmdm)=rtrim(@xckbmdm) 
  end
    
end
if @@error<>0 
    set @result='00'

return
GO

-- ============================================================
-- dbo.edit_cllb  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================


CREATE PROCEDURE [dbo].[edit_cllb]
@xcllbdm varchar(16),
@xcllbmc varchar(30),
@fatherGoddsTypeCode varchar(16),
@goodsTypeLevel int,
@lbType  varchar(2),
@auditPerson varchar(16),
@lbModalFlag int,
@jj char(3),
@result char(2) output 
as
if @jj='add' 
 begin
  insert into pubcllb(cllbdm,cllbmc,cllbsx,fatherCllb,levelFlag,auditPerson,lbModalFlag) values (@xcllbdm,@xcllbmc,
     @lbType,@fatherGoddsTypeCode,@goodsTypeLevel,@auditPerson,@lbModalFlag)
  if @@error<>0 
   begin
     set @result='00'
     return
   end
  else
   begin
    set @result='01'
    return
   end
 end
else
 begin
  if @jj<>'del'
   begin
    update  pubcllb set cllbdm=@xcllbdm,
		cllbmc=@xcllbmc,cllbsx=@lbType,fatherCllb = @fatherGoddsTypeCode,
        levelFlag = @goodsTypeLevel,auditPerson=@auditPerson,lbModalFlag=@lbModalFlag
    where ltrim(rtrim(cllbdm))=ltrim(rtrim(@xcllbdm))
    if @@error<>0
      begin
       set @result='00'
       return
      end
    else
     begin
       set @result='01'
       return
     end
   end
   else 
    begin
     delete pubcllb where ltrim(rtrim(cllbdm))=ltrim(rtrim(@xcllbdm))
     if @@error<>0
      begin
       set @result='00'
       return
      end
     else
      begin
        set @result='01'
        return
     end
    end
 end


GO

-- ============================================================
-- dbo.edit_clqcpdb  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================
CREATE PROCEDURE [dbo].[edit_clqcpdb]
@xcldm char(30),
@xbykcgrsl float,
@xbykcgrje float,
@xbykchssl float,
@xbykchsje float,
@xwkpsl    float,
@xsjkcsl   float,
@xbmdm  char(16),
@jj char(3),
@result char(2) output 
as
if @jj='add' 
 begin
  insert into clpdbml(cldm,bykcgrsl,bykcgrje,bykchssl,bykchsje,wkpsl,sjkcsl,bmdm) values (@xcldm,@xbykcgrsl,@xbykcgrje,@xbykchssl,@xbykchsje,@xwkpsl,@xsjkcsl,@xbmdm)
  if @@error<>0 
   begin
     set @result='00'
     return
   end
  else
   begin
    set @result='01'
    return
   end
 end
else
 begin
  if @jj<>'del'
   begin
    update  clpdb set bykcgrsl=@xbykcgrsl,bykcgrje=@xbykcgrje,bykchssl=@xbykchssl,bykchsje=@xbykchsje,wkpsl=@xwkpsl,sjkcsl=@xsjkcsl,bmdm=@xbmdm   where ltrim(rtrim(cldm))=ltrim(rtrim(@xcldm)) and ltrim(rtrim(@xbmdm))=ltrim(rtrim(bmdm)) 
    if @@error<>0
      begin
       set @result='00'
       return
      end
    else
     begin
       set @result='01'
       return
     end
   end
   else 
    begin
      delete clpdbml where  ltrim(rtrim(cldm))=ltrim(rtrim(@xcldm)) and ltrim(rtrim(@xbmdm))=ltrim(rtrim(bmdm))
      delete clpdbnr where   ltrim(rtrim(cldm))=ltrim(rtrim(@xcldm)) and ltrim(rtrim(@xbmdm))=ltrim(rtrim(bmdm))
      if @@error<>0
      begin
       set @result='00'
       return
      end
     else
      begin
        set @result='01'
        return
     end
    end
 end


GO

-- ============================================================
-- dbo.edit_clqcpdbnr  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================
CREATE PROCEDURE [dbo].[edit_clqcpdbnr]
@cx int,
@rkrq date,
@gydm varchar(16),
@xcldm varchar(30),
@pmno varchar(60),
@produceFlag int,
@xkjqj varchar(6),
@bjcz varchar(30),
@iColor varchar(30),
@iLength decimal(8,2),
@tractNO varchar(30),
@xbykcgrsl float,
@hssl float,
@price decimal(12,4),
@amount decimal(12,2),
@xbykchssl float,
@xbykchsje float,
@xsjkcsl   float,
@xbmdm  varchar(16),
@xph    varchar(30),
@storePos varchar(60),
@khdm varchar(30),
@bz varchar(60),
@qaState int,
@jj varchar(3),
@result char(2) output 
as
declare @oldQuantity int
declare @oldProductFlag int
declare @oldWlxh varchar(30)
declare @oldPmno varchar(60)
declare @oldGydm varchar(16)
declare @oldStorePos varchar(60)
declare @oldQaState int
set @result='01'
--先收回库存
if @jj='upe' or @jj='del' 
begin
  
  select @oldStorePos=storePos,@oldWlxh=cldm,@oldPmno=pmno,
     @oldGydm=gydm, @oldProductFlag=produceFlag,@oldQuantity=hssl,
     @oldQaState=qaState
  from clpdbnr a
  where  cldm=@xcldm
     and @xbmdm=bmdm 
     and produceFlag=@produceFlag  
     and pmno=@pmno 
     and cx=@cx
  if @@error<>0  set @result='03' 
  if exists(
     select * 
     from wlGyStore 
     where  wlxh=@xcldm
       and  bmdm=@xbmdm 
       and pmno=@pmno 
       )
  begin 
    --如果是产品,不是报废的
    if (ISNULL(@oldProductFlag,0)=1 ) and (ISNULL(@oldQaState,0)<>2)  
    begin
      update wlGyStore
          set quantity=quantity-ISNULL(@oldQuantity,0)
      where wlxh=ISNULL(@oldWlxh,'')
          and pmno=isnull(@oldPmno,'')
          and gydm=ISNULL(@oldGydm,'')
          and bmdm=@xbmdm
      if @@error<>0  set @result='04'  
    end
  end
  else
  begin
    --如果是产品,不是报废的
    if (ISNULL(@oldProductFlag,0)=1 ) and (ISNULL(@oldQaState,0)<>2)  
    begin
      insert into wlGyStore(bmdm,wlxh,gydm,pmno,quantity) values(
         @xbmdm,@xcldm,@gydm,@pmno,ISNULL(@oldQuantity,0)*(-1)
        )
      if @@error<>0  set @result='a3'
    end 
  end
end
if @jj='add' 
 begin
       insert into clpdbnr(cx,rkrq,gydm,pmno,produceFlag,cldm,bykcgrsl,hssl,price,bykcgrje,bykchssl,bykchsje,sjkcsl,
         bmdm,ph,kjqj,bjcz,iColor,iLength,storePos,khdm,tractNO,bz,wkpsl,qaState) 
       values (@cx,@rkrq,@gydm,@pmno,@produceFlag,@xcldm,@xbykcgrsl,@hssl,@price,@amount,@xbykchssl,@xbykchsje,
       @xsjkcsl,@xbmdm,@xph,@xkjqj,@bjcz,@iColor,@iLength,@storePos,@khdm,@tractNO,@bz,0,@qaState)
       if @@error<>0  set @result='05'  
       if exists (
         select cldm 
         from clpdbml 
         where cldm=@xcldm 
               and bmdm=@xbmdm
                and produceFlag=@produceFlag 
                and pmno=@pmno)
        begin
          update  clpdbml 
            set hssl=hssl+@hssl,bykcgrsl=bykcgrsl+@xbykcgrsl,
                bykchssl=bykchssl+@xbykchssl,bykchsje=bykchsje+@xbykchsje,
                wkpsl=wkpsl,sjkcsl=sjkcsl+@xsjkcsl,
                bykcgrje=ISNULL(bykcgrje,0)+@amount 
          where cldm=@xcldm 
               and bmdm=@xbmdm
                and produceFlag=@produceFlag 
                and pmno=@pmno
        end
        else
        begin
          insert into clpdbml(pmno,bjcz,produceFlag,cldm,bykcgrsl,hssl,bykchssl,bykchsje,sjkcsl,
            bmdm,kjqj,iColor,iLength,wkpsl,bykcgrje) 
            values (@pmno,@bjcz,@produceFlag,@xcldm,@xbykcgrsl,@hssl,@xbykchssl,
            @xbykchsje,@xsjkcsl,@xbmdm,@xkjqj,@iColor,@iLength,0,@amount)
        end
    if @@error<>0  set @result='09'       
 end
if  @jj='upe'
  begin
      if exists (
        select cldm 
        from clpdbnr 
        where cldm=@xcldm 
          and bmdm=@xbmdm 
          and produceFlag=@produceFlag  
          and pmno=@pmno
          and cx=@cx)
      begin
        update  clpdbnr 
          set rkrq=@rkrq,hssl=@hssl,bykcgrsl=@xbykcgrsl,bykchssl=@xbykchssl,bykchsje=@xbykchsje,
              sjkcsl=@xsjkcsl,bmdm=@xbmdm,khdm=@khdm,storePos=@storePos ,tractNO=@tractNO,
              bz=@bz,price=@price,bykcgrje=@amount,qaState=@qaState,ph=@xph,bjcz=@bjcz,iColor=@iColor,
              iLength=@iLength,gydm=@gydm
              
         where cldm=@xcldm 
               and @xbmdm=bmdm 
               and produceFlag=@produceFlag  
               and pmno=@pmno 
               and cx=@cx
        if @@error<>0  set @result='06'  
      end
      else
        insert into clpdbnr(cx,rkrq,gydm,pmno,produceFlag,cldm,bykcgrsl,hssl,price,bykcgrje,bykchssl,bykchsje,
          sjkcsl,bmdm,ph,kjqj,iColor,iLength,bjcz,storePos,khdm,tractNO,bz,wkpsl,qaState) 
          values (@cx,@rkrq,@gydm,@pmno,@produceFlag,@xcldm,@xbykcgrsl,@hssl,@price,@amount,@xbykchssl,@xbykchsje,
          @xsjkcsl,@xbmdm,@xph,@xkjqj,@iColor,@iLength,@bjcz,@storePos,@khdm,@tractNO,@bz,0,@qaState)
      
     if @@error<>0  set @result='07'    
  end
if @jj='del'
   begin
         delete clpdbnr  
         where cldm=@xcldm
         and @xbmdm=bmdm 
         and produceFlag=@produceFlag
         and pmno=@pmno
         and cx=@cx
         if @@error<>0  set @result='0K'
         update clpdbnr
          set cx=cx-1
         where cldm=@xcldm
         and @xbmdm=bmdm 
         and produceFlag=@produceFlag
         and pmno=@pmno
         and cx>@cx
         if @@error<>0  set @result='0H'
           
         if not exists( 
              select * 
              from clpdbnr 
              where cldm=@xcldm
                and @xbmdm=bmdm 
                and produceFlag=@produceFlag
                and pmno=@pmno
            )     
         begin
           delete clpdbml 
           where cldm=@xcldm
              and @xbmdm=bmdm
              and produceFlag=@produceFlag
              and pmno=@pmno
         end
       if @@error<>0  set @result='00'      
    end
 if (@jj = 'upe') or (@jj='del')
 begin
   update  clpdbml 
        set bjcz=@bjcz,
          bykcgrsl=
             (select sum(bykcgrsl) 
              from clpdbnr 
              where cldm=@xcldm
                and @xbmdm=bmdm
                and produceFlag=@produceFlag
                and pmno=@pmno
             ),
          bykcgrje=
            (select isnull(sum(bykcgrje),0) 
             from clpdbnr
             where cldm=@xcldm
                and @xbmdm=bmdm
                and produceFlag=@produceFlag
                and pmno=@pmno
            ),
          bykchssl=
            (select sum(bykchssl) 
             from clpdbnr 
             where cldm=@xcldm
                and @xbmdm=bmdm
                and produceFlag=@produceFlag
                and pmno=@pmno
             ),
          bykchsje=
            ( select isnull(sum(bykchsje),0) 
              from clpdbnr 
              where cldm=@xcldm
                and @xbmdm=bmdm
                and produceFlag=@produceFlag
                and pmno=@pmno
            ),
          wkpsl=
           ( select isnull(sum(wkpsl),0) 
             from clpdbnr 
             where cldm=@xcldm
                and @xbmdm=bmdm
                and produceFlag=@produceFlag
                and pmno=@pmno
               ),
          sjkcsl=
           ( select sum(sjkcsl) 
             from clpdbnr 
             where cldm=@xcldm
                and @xbmdm=bmdm
                and produceFlag=@produceFlag
                and pmno=@pmno
           ),
          hssl=
           ( select sum(hssl) 
             from clpdbnr 
             where cldm=@xcldm
                and @xbmdm=bmdm
                and produceFlag=@produceFlag
                and pmno=@pmno
           )
      where cldm=@xcldm
         and @xbmdm=bmdm
         and produceFlag=@produceFlag
         and pmno=@pmno
   if @@error<>0  set @result='08'  
 end   
 --更新库存
 if (@jj='add' or @jj='upe') 
    and (@produceFlag=1) and (@qaState<>2)
 begin
   --如果存在就跟新，如果不存在就新建
   if exists(
         select * 
         from wlGyStore s1 
         where s1.wlxh=@xcldm 
            and s1.pmno=@pmno 
            and bmdm=@xbmdm
            and gydm=@gydm)
   begin
     update wlGyStore
     set quantity=quantity+@hssl
     where wlxh=@xcldm
     and pmno=@pmno
     and gydm=@gydm
     and bmdm=@xbmdm
     if @@error<>0  set @result='04'  
   end
   else
   begin
     insert into wlGyStore(bmdm,wlxh,pmno,quantity,gydm) 
       values(@xbmdm,@xcldm,@pmno,@hssl,@gydm)
     if @@error<>0  set @result='11'    
   end;
 
 end
 
 if @@error<>0  set @result='00'  
    return

GO

-- ============================================================
-- dbo.edit_clrkd  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================


CREATE PROCEDURE [dbo].[edit_clrkd]
@rkdh varchar(16),
@returnFlag int,
@cx integer,
@gys varchar(16),
@rksj datetime,
@zje float,
@ck varchar(16),
@rkms char(2),
@zdr varchar(16),
@jsr varchar(16),
@fphm varchar(30),
@djlx char(1),
@shdh varchar(30),
@cldm varchar(30),
@sl float,
@hssl float,
@dj float,
@csj float,
@je float,
@se float,
@tax float,
@ph varchar(16),
@cgdh varchar(30),
@bz varchar(40),
@rkly varchar(2),
@wllx varchar(2),
@jj char(3),
@result char(2) output
AS
declare @i integer
declare @upsl float
declare @gydm char(16)
declare @pldh char(16)
declare @oldgydm char(16)
declare @oldpldh char(16)
declare @oldcldm char(30)
declare @oldcgdh varchar(30)
declare @oldReturn int
declare @oldsl char(16)
declare @nowshdh  varchar(30)
declare @startp integer
declare @endp integer
declare @passshdh varchar(30)
declare @passsl float
declare @passcx integer
declare @oldshdh varchar(30)
set @result='01' 
if @jj='add'
begin
  if @cx=1 
  begin
    insert into clrkdml(rkdh,returnFlag,gysdm,rksj,je,dfck,rkms,jsr,fphm,zdr,
          djlx,rkly,wllx,kpkhdm,gjbs,jzzt,rkdzt,lastUpdateDate) 
    values(@rkdh,@returnFlag,@gys,@rksj,@zje,@ck,@rkms,@jsr,@fphm,@zdr,@djlx,@rkly,@wllx,@gys,'01','01','01',CONVERT(varchar(30), GETDATE(), 120))
    if @@error<>0  set @result='01'
  end
  insert into clrkdnr(rkdh,cldm,sl,hssl,dj,csj,je,se,dfck,cgdh,shdh,fphm,ph,cx,bz,tax,rkly,sffl,jzzt) 
      values(@rkdh,@cldm,@sl,@hssl,@dj,@csj,@je,@se,@ck,@cgdh,@shdh,@fphm,@ph,@cx,@bz,@tax,@rkly,'01','01')
  if @@error<>0  set @result='02' 
  if len(@cgdh)>0  --处理末开标转为已开票 
  begin
    --格式为'<0001#90=1><0002#80_2><0003#3=3><0004#64=2>]' #前面表示收货单号，后面表示数量,_表示次序
    set @endp=0
    set @i=1
    while @i<=len(rtrim(ltrim(@cgdh)))
    begin
      set @i=@i+1
      if SUBSTRING(@cgdh,@i,1)='>' --发现END
      begin
        set @startp=@endp+1         --获取点信息:收货单号，数量，行次序
        set @endp=@i
        set @nowshdh=SUBSTRING(@cgdh,@startp+1,@endp-@startp-1)
        set @passshdh=substring(@nowshdh,1,CHARINDEX('#',@nowshdh)-1)
        set @passsl=substring(@nowshdh,CHARINDEX('#',@nowshdh)+1,CHARINDEX('=',@nowshdh)-CHARINDEX('#',@nowshdh)-1)  
        set @passcx=substring(@nowshdh,CHARINDEX('=',@nowshdh)+1,len(@nowshdh)-CHARINDEX('=',@nowshdh))  
        --锁定
        select cgdh 
        from cljhcgdnr with (UPDLOCK)
		where ltrim(rtrim(cgdh))=@passshdh and cx=@passcx
        --开始动作
        update cljhcgdnr 
          set shsl=isnull(shsl,0)+@passsl*case when @returnFlag=1 then -1 else 1 end 
        where ltrim(rtrim(cgdh))=@passshdh and cx=@passcx
        if @@error<>0  set @result='0A' 
      end
    end
  end
end
if @jj='upe'
begin
  
  if exists(select * from clrkdnr where rkdh=@rkdh and cx=@cx)
  begin
    select @oldcgdh=ltrim(rtrim(a.cgdh)),@oldReturn=b.returnFlag
    from clrkdnr a,clrkdml b
    where a.rkdh=b.rkdh and a.rkdh=@rkdh and cx=@cx   --取回已开票数量
    if len(@oldcgdh)>0   
    begin
      --格式为'[0001#90_1][0002#80_2][0003#3_3][0004#64_2][0005#550_3]' #前面表示收货单号，后面表示数量,_表示次序
      set @endp=0
      set @i=1
      while @i<=len(rtrim(ltrim(@oldcgdh)))
      begin
        set @i=@i+1
        if SUBSTRING(@oldcgdh,@i,1)='>' --发现END
        begin
          set @startp=@endp+1         --获取点信息:收货单号，数量，行次序
          set @endp=@i
          set @nowshdh=SUBSTRING(@oldcgdh,@startp+1,@endp-@startp-1)
          set @passshdh=substring(@nowshdh,1,CHARINDEX('#',@nowshdh)-1)
          set @passsl=substring(@nowshdh,CHARINDEX('#',@nowshdh)+1,CHARINDEX('=',@nowshdh)-CHARINDEX('#',@nowshdh)-1)  
          set @passcx=substring(@nowshdh,CHARINDEX('=',@nowshdh)+1,len(@nowshdh)-CHARINDEX('=',@nowshdh))   
          --锁定
          select cgdh 
          from cljhcgdnr with (UPDLOCK)
          where ltrim(rtrim(cgdh))=@passshdh and cx=@passcx
          --开始动作
          update cljhcgdnr set shsl=isnull(shsl,0)-@passsl*case when @oldReturn=1 then -1 else 1 end  
          where ltrim(rtrim(cgdh))=@passshdh and cx=@passcx
          if @@error<>0  set @result='0B' 
        end
      end
    end 
    if @cx=1 
    begin
      update clrkdml 
      set returnFlag=@returnFlag,kpkhdm=@gys,wllx=@wllx,rkdh=@rkdh,
          gysdm=@gys,rksj=@rksj,je=@zje,dfck=@ck,rkms=@rkms,jsr= @jsr,fphm= @fphm,
          rkly=@rkly,
          zdr=@zdr,djlx=@djlx,lastUpdateDate=CONVERT(varchar(30), GETDATE(), 120) 
      where rkdh=@rkdh 
      if @@error<>0  set @result='03'
    end
    update  clrkdnr 
      set cldm=@cldm,sl=@sl,hssl=@hssl,dj=@dj,csj=@csj,je=@je,
          se=@se,dfck=@ck,cgdh=@cgdh,shdh=@shdh,fphm=@fphm,ph=@ph,cx=@cx,bz=@bz,tax=@tax,rkly=@rkly  
    where rkdh=@rkdh and cx=@cx        --再更新入库单的基本信息
  end
  else
  begin
    insert into clrkdnr(rkdh,cldm,sl,hssl,dj,csj,je,se,dfck,cgdh,shdh,fphm,ph,cx,bz,tax,rkly,sffl,jzzt) 
              values(@rkdh,@cldm,@sl,@hssl,@dj,@csj,@je,@se,@ck,@cgdh,@shdh,@fphm,@ph,@cx,@bz,@tax,'01','01','01')
    if @@error<>0  set @result='04' 
  end       
  if len(@cgdh)>0  --处理末开标转为已开票 
  begin
    --格式为'[0001#90_1][0002#80_2][0003#3_3][0004#64_2][0005#550_3]' #前面表示收货单号，后面表示数量,_表示次序
    set @endp=0
    set @i=1
    while @i<=len(rtrim(ltrim(@cgdh)))
    begin
      set @i=@i+1
      if SUBSTRING(@cgdh,@i,1)='>' --发现END
      begin
        set @startp=@endp+1         --获取点信息:收货单号，数量，行次序
        set @endp=@i
        set @nowshdh=SUBSTRING(@cgdh,@startp+1,@endp-@startp-1)
        set @passshdh=substring(@nowshdh,1,CHARINDEX('#',@nowshdh)-1)
        set @passsl=substring(@nowshdh,CHARINDEX('#',@nowshdh)+1,CHARINDEX('=',@nowshdh)-CHARINDEX('#',@nowshdh)-1)  
        set @passcx=substring(@nowshdh,CHARINDEX('=',@nowshdh)+1,len(@nowshdh)-CHARINDEX('=',@nowshdh))  
        --锁定
        select cgdh 
	    from cljhcgdnr with (UPDLOCK)
        where ltrim(rtrim(cgdh))=@passshdh and cx=@passcx
        --开始动作
        update cljhcgdnr 
          set shsl=isnull(shsl,0)+@passsl*case when @returnFlag=1 then -1 else 1 end 
        where ltrim(rtrim(cgdh))=@passshdh and cx=@passcx
        if @@error<>0  set @result='0C' 
      end
    end
  end  
end
if @jj='del'
begin
  if exists(select * from clrkdnr where rkdh=@rkdh and cx=@cx)
  begin
    select @oldcgdh=ltrim(rtrim(a.cgdh)),@oldReturn=b.returnFlag 
    from clrkdnr a,clrkdml b 
    where a.rkdh=b.rkdh 
          and   a.rkdh=@rkdh and cx=@cx   --取回已开票数量
    if len(@oldcgdh)>0   
    begin
      --格式为'[0001#90_1][0002#80_2][0003#3_3][0004#64_2][0005#550_3]' #前面表示收货单号，后面表示数量,_表示次序
      set @endp=0
      set @i=1
      while @i<=len(rtrim(ltrim(@oldcgdh)))
      begin
        set @i=@i+1
        if SUBSTRING(@oldcgdh,@i,1)='>' --发现END
        begin
          set @startp=@endp+1         --获取点信息:收货单号，数量，行次序
          set @endp=@i
          set @nowshdh=SUBSTRING(@oldcgdh,@startp+1,@endp-@startp-1)
          set @passshdh=substring(@nowshdh,1,CHARINDEX('#',@nowshdh)-1)
          set @passsl=substring(@nowshdh,CHARINDEX('#',@nowshdh)+1,CHARINDEX('=',@nowshdh)-CHARINDEX('#',@nowshdh)-1)  
          set @passcx=substring(@nowshdh,CHARINDEX('=',@nowshdh)+1,len(@nowshdh)-CHARINDEX('=',@nowshdh))   
          --锁定
          select cgdh 
          from cljhcgdnr with (UPDLOCK)
          where ltrim(rtrim(cgdh))=@passshdh and cx=@passcx
          --开始动作
          update cljhcgdnr set shsl=isnull(shsl,0)-@passsl*case when @oldReturn=1 then -1 else 1 end 
          where ltrim(rtrim(cgdh))=@passshdh and cx=@passcx
          if @@error<>0  set @result='0B' 
        end
      end
    end 
    update  clrkdnr 
      set cldm=@cldm,sl=@sl,hssl=@hssl,dj=@dj,csj=@csj,je=@je,
           se=@se,dfck=@ck,cgdh=@cgdh,shdh=@shdh,fphm=@fphm,ph=@ph,
           cx=@cx,bz=@bz,tax=@tax,rkly=@rkly  
    where rkdh=@rkdh and cx=@cx        --再更新入库单的基本信息
  end
  --再删除  
  delete from clrkdnr 
  where rkdh=@rkdh
    and cx = @cx
  if @@error<>0  set @result='06' 
  update clrkdnr 
     set cx = cx -1
  where rkdh=@rkdh
    and cx > @cx   
  if @@error<>0  set @result='07' 
  if not exists(select * from clrkdnr where rkdh=@rkdh)
  begin
    delete from clrkdml
    where rkdh = @rkdh
    if @@error<>0  set @result='08' 
  end 
  else
  begin
    update clrkdml
      set je = (select SUM(je) from clrkdnr where rkdh=@rkdh)
    where rkdh = @rkdh  
    if @@error<>0  set @result='09' 
  end 
end
 
if @@error<>0  set @result='05' 
return

GO

-- ============================================================
-- dbo.edit_clxx  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================


CREATE PROCEDURE [dbo].[edit_clxx]
@xcldm varchar(30),
@xclmc varchar(60),
@xcllb  varchar(16),
@xjldw varchar(6),
@xgg   varchar(100),
@xhsdw varchar(6),
@xhsxs float,
@xzgcgxj float,
@xzdcbl  float,
@xzczlsj integer,
@xcljb   varchar(10),
@xscdm varchar(10),
@xzlbz varchar(30),
@xdfms integer,
@xclqdl float,
@xzygys varchar(180),
@xcfck  varchar(16),
@wlsx varchar(2),
@sfzlkz varchar(2),
@gxkz varchar(2),
@czy varchar(16),
@costCacuType int,
@jj char(3),
@result char(2) output 
as
declare @xxclmc char(30)
if @jj='add' 
 begin
    insert into pubclxx(cldm,clmc,cllb,jldw,gg,hsdw,hsxs,zgcgxj,zdcbl,zczlsj,cljb,scdm,zlbz,dfms,clqdl,zygys,cfck,wlsx,sfzlkz,gxkz,
    costCacuType)
     values (@xcldm,@xclmc,@xcllb,@xjldw,@xgg,@xhsdw,@xhsxs,@xzgcgxj,@xzdcbl,@xzczlsj,@xcljb,@xscdm,@xzlbz,@xdfms,@xclqdl,
     @xzygys,@xcfck,@wlsx,@sfzlkz,@gxkz,@costCacuType)
     if @@error<>0 
     begin
       set @result='00'
       return
     end
    insert into czrz(xname,partname,xdatetime,czlx,cs1,cs2,cs3,cs4,cs5)
     values (@czy,'材料基础资料',getdate(),'增加',@xcldm,@xclmc,@xcfck,'','')
    
 end
if @jj='upe'
 begin
   update  pubclxx set cldm=@xcldm,clmc=@xclmc,cllb=@xcllb,jldw=@xjldw,
           gg=@xgg,hsdw=@xhsdw,hsxs=@xhsxs,zgcgxj=@xzgcgxj,zdcbl=@xzdcbl,zczlsj=@xzczlsj,
           cljb=@xcljb,scdm=@xscdm,zlbz=@xzlbz,dfms=@xdfms,clqdl=@xclqdl,zygys=@xzygys,
           cfck=@xcfck,wlsx=@wlsx,sfzlkz=@sfzlkz,gxkz=@gxkz,costCacuType=@costCacuType  
           where ltrim(rtrim(cldm))=ltrim(rtrim(@xcldm))
   if @@error<>0 
   begin
     set @result='00'
     return
   end
    insert into czrz(xname,partname,xdatetime,czlx,cs1,cs2,cs3,cs4,cs5)
    values (@czy,'材料基础资料',getdate(),'修改',@xcldm,@xclmc,@xcfck,'','')


 end
if @jj='del'
 begin
     select @xxclmc=clmc from pubclxx where ltrim(rtrim(cldm))=ltrim(rtrim(@xcldm))
     delete pubclxx where ltrim(rtrim(cldm))=ltrim(rtrim(@xcldm))
     if @@error<>0 
     begin
      set @result='00'
      return
     end
   
     insert into czrz(xname,partname,xdatetime,czlx,cs1,cs2,cs3,cs4,cs5)
     values (@czy,'材料基础资料',getdate(),'删除',@xcldm,@xxclmc,'','','')

end
if @@error<>0 
 begin
   set @result='00'
   return
  end
 else
 begin
   set @result='01'
   return
 end

GO

-- ============================================================
-- dbo.edit_cpzpgx  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================



CREATE PROCEDURE [dbo].[edit_cpzpgx]
@xcpdm char(30),
@xzjcpsl float,
@xzjcpdm char(30),
@xjs integer,
@xhc  integer,
@gydm char(16),
@bz char(30),
@sjcphc integer,
@sfcljd char(2),
@scms char(2),
@jj char(3),
@result char(2) output 
as
if @jj='add' 
 begin
  update pubcpzpgxb set hc=hc+1 where cpdm=@xcpdm and hc>=@xhc
  update pubcpzpgxb set sjcphc=sjcphc+1 where cpdm=@xcpdm and sjcphc>=@xhc
  insert into pubcpzpgxb(cpdm,zjcpsl,zjcpdm,js,hc,gydm,bz,sjcphc,sfcljd) values (@xcpdm,@xzjcpsl,@xzjcpdm,@xjs,@xhc,@gydm,@bz,@sjcphc,@sfcljd)
 end
if @jj='zj'
  begin
   update  pubcpzpgxb set zjcpsl=@xzjcpsl,sjcphc=@sjcphc ,js=@xjs,gydm=@gydm,bz=@bz,sfcljd=@sfcljd where ltrim(rtrim(cpdm))=ltrim(rtrim(@xcpdm))  and hc=@xhc
  end
if @jj='del' --删除当前行
   begin
     delete pubcpzpgxb where ltrim(rtrim(cpdm))=ltrim(rtrim(@xcpdm)) and  hc=@xhc
     update pubcpzpgxb set hc=hc-1 where ltrim(rtrim(cpdm))=ltrim(rtrim(@xcpdm)) and hc>@xhc    
     update pubcpzpgxb set sjcphc=sjcphc-1 where cpdm=@xcpdm and sjcphc>=@xhc  
   end  
if @jj='dea'
 begin
   delete pubcpzpgxb where ltrim(rtrim(cpdm))=ltrim(rtrim(@xcpdm)) 
 end
if @jj='scm'
  begin
   update pubcpzpgxb set scms=@scms where  ltrim(rtrim(cpdm))=ltrim(rtrim(@xcpdm)) and  hc=@xhc
  end  
if @@error<>0 
   begin
     set @result='00'
    end
  else
   begin
    set @result='01'
   end
 return











































GO

-- ============================================================
-- dbo.edit_czqx  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================


CREATE PROCEDURE [dbo].[edit_czqx]
@xuserid varchar(16),
@xusename varchar(16),
@xuseqx varchar(300),
@xworkerid char(16),
@computer1 varchar(60),
@computer2 varchar(60),
@computer3 varchar(60),
@samePerson varchar(16),
@barCode varchar(10),
@jj char(3),
@result char(2) output 
as
if @jj='add' 
 begin
  insert into sys_czy(userid,usename,useqx,workerid,computer1,computer2,computer3,samePerson,barCode)
   values (@xuserid,@xusename,@xuseqx,@xworkerid,@computer1,@computer2,@computer3,@samePerson,@barCode)
 end
if @jj='pow'
   begin
      update  sys_czy 
        set userid=@xuserid,usename=@xusename,useqx=@xuseqx,
        computer1=@computer1,computer2=@computer2,computer3=@computer3,samePerson=@samePerson ,barCode=@barCode
        where workerid=@xworkerid
   end
if @jj='upe'
begin
  update  sys_czy set userid=@xuserid,usename=@xusename where workerid=@xworkerid
end   
if @jj='del'
    begin
     delete sys_czy where ltrim(rtrim(workerid))=ltrim(rtrim(@xworkerid))
    end
if @jj='stp'
begin
  update sys_czy  
  set stopflag=1,samePerson=null,
      useqx='0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000'
      +'00000000000000000000000000000000000000000000000' 
  where ltrim(rtrim(workerid))=ltrim(rtrim(@xworkerid))
end  
if @jj='ok'
begin
  update sys_czy
    set stopflag=0
   where ltrim(rtrim(workerid))=ltrim(rtrim(@xworkerid))  
    
end  
if @@error<>0  set @result='00' else  set @result='01'
return


GO

-- ============================================================
-- dbo.edit_czsm  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================


CREATE PROCEDURE [dbo].[edit_czsm]
@mrptitle char(50),
@mrpczsm text,
@mrpid integer,
@jj char(3),
@result char(2) output
AS
if @jj='add'
   begin
       insert into pubczsm (mrptitle,mrpczsm,mrpid) values (@mrptitle,@mrpczsm,@mrpid)
   end
if @jj='upe'
   begin
       update pubczsm set mrptitle=@mrptitle,mrpczsm=@mrpczsm where mrpid=@mrpid 
   end
if @@error<>0 set @result='00' else set @result='01'


GO

-- ============================================================
-- dbo.edit_dqxx  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================






CREATE PROCEDURE [dbo].[edit_dqxx]
@xdqdm char(16),
@xdqmc char(30),
@jj char(3),
@result char(2) output 
as
if @jj='add' 
 begin
  insert into pubdqxx(dqdm,dqmc) values (@xdqdm,@xdqmc)
  if @@error<>0 
   begin
     set @result='00'
     return
   end
  else
   begin
    set @result='01'
    return
   end
 end
else
 begin
  if @jj<>'del'
   begin
    update  pubdqxx set dqdm=@xdqdm,dqmc=@xdqmc where ltrim(rtrim(dqdm))=ltrim(rtrim(@xdqdm))
    if @@error<>0
      begin
       set @result='00'
       return
      end
    else
     begin
       set @result='01'
       return
     end
   end
   else 
    begin
     delete pubdqxx where ltrim(rtrim(dqdm))=ltrim(rtrim(@xdqdm))
     if @@error<>0
      begin
       set @result='00'
       return
      end
     else
      begin
        set @result='01'
        return
     end
    end
 end
















GO

-- ============================================================
-- dbo.edit_dwxx  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================


CREATE PROCEDURE [dbo].[edit_dwxx] 
@xdwmc  char(60),
@xdwjc  char(60),
@xdz    char(60),
@xfzr   char(10),
@xdh    char(16),@xcz    char(16),
@kjqj   char(6),
@result char(2) output
AS
declare @jj integer
set @jj=0
set @result='00'
select @jj=count(*) from pubzcdw
if @jj=0 
 begin
  insert into pubzcdw(dwmc,dwjc,dz,dh,fzr,xfax,qysj) values (@xdwmc,@xdwjc,@xdz,@xdh,@xfzr,@xcz,@kjqj)
  if @@error<>0 
   begin
     set @result='00'
     return
   end
  else
   begin
    set @result='01'
    return
   end
 end
else
 begin
  update pubzcdw set dwmc=@xdwmc,dwjc=@xdwjc,dz=@xdz,dh=@xdh,fzr=@xfzr,xfax=@xcz,qysj=@kjqj
  if @@error<>0 
   begin
    set @result='00'
    return
   end
  else
   begin
     set @result='01'
     return
   end
 end






















GO

-- ============================================================
-- dbo.edit_FinishDetails  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================
CREATE PROCEDURE [dbo].[edit_FinishDetails]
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
@sourceVou varchar(8),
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
@jj char(3),
@result char(2) output
AS 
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
   if @oldgydm='00' and @oldgydm=@oldImportGydm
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
                   sourcePosition,workers,worktime,workHour)
      values (@outDutyFlag,@cataOutputBmdm,@cataImportBmdm,@flowVouId,@flowVouCx,@ph,@gydm ,@importGydm, @finishDate,
                   @wldm,@pmno,@iLength,@iColor,@scbz,@scsb,@tccd,'',@badReason,@weight,@quantity,@Note
                  ,@rejectInfo,@boxNo,@makeperson,@sourceVou,@resDep1,@resDep2,
                  @onLineTime,@mjbh,@stoveNO,@qaState,@stickLen,@stickQuantity,@factMz,@offLineReason,@modelFunction,@stickDiameter,
                  CONVERT(varchar(30), GETDATE(), 120),CONVERT(varchar(30), GETDATE(), 120),
                  @storePosition,@sourcePosition,@workers,@worktime,@workHour)
    if @@error <> 0 
    begin
      set @result = '11'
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
                      workers=@workers,worktime=@workTime,workHour=@workHour
        where  flowVouId = @flowVouId
                and  flowVouCx = @flowVouCx
    else
       insert into produceFinishDetails (outDutyFlag,cataOutputBmdm,cataImportBmdm,flowVouId,flowVouCx,ph,gydm,importGydm , finishDate,
                   wldm,pmno,iLength,iColor,scbz,scsb,tccd,syjl,badReason,weight,quantity,iNote,
                   rejectInfo,boxNo,makeperson,sourceVou,resDep1,resDep2,
                   onLineTime,mjbh,stoveNO,qaState,stickLen,stickQuantity,factMz,offLineReason,modelFunction,
                   stickDiameter,createDate,lastUpdateDate,storePosition,
                   sourcePosition,workers,worktime,workHour)
          values (@outDutyFlag,@cataOutputBmdm,@cataImportBmdm,@flowVouId,@flowVouCx,@ph,@gydm,@importGydm , @finishDate,
                   @wldm,@pmno,@iLength,@iColor,@scbz,@scsb,@tccd,'',@badReason,@weight,@quantity,@Note
                  ,@rejectInfo,@boxNo,@makeperson,@sourceVou,@resDep1,@resDep2,
                  @onLineTime,@mjbh,@stoveNO,@qaState,@stickLen,@stickQuantity,
                  @factMz,@offLineReason,@modelFunction,@stickDiameter,CONVERT(varchar(30), GETDATE(), 120),
                  CONVERT(varchar(30), GETDATE(), 120),@storePosition,@sourcePosition,
                  @workers,@worktime,@workHour)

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
GO

-- ============================================================
-- dbo.edit_fjhjh_xsfhdnr  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================


CREATE PROCEDURE [dbo].[edit_fjhjh_xsfhdnr]
@xsfhdh varchar(16),
@cx integer,
@fhrq datetime,
@khdm varchar(16),
@bmdm varchar(16),
@jsrdm varchar(16),
@zbz  varchar(30),
@zdrdm varchar(16),
@bz    varchar(30),
@wldm varchar(16),
@iColor varchar(60),
@iLength float,
@fhsl float,
@hssl float,
@js   integer,
@yjssl float,
@xsydm varchar(16),
@jhfhdh  varchar(16),
@jhfhdhc integer,
@fhjg  float,
@carno varchar(16),
@shfs char(2),
@syjl  char(2),
@thbs  char(1),
@sourceType int,
@jj    char(3),
@result char(2) output
AS
declare @xxsl float
declare @oldjhfhdh varchar(16)
declare @oldjhfhdhc integer
declare @oldfhsl float
declare @oldhssl float
declare @oldthbs char(1)
declare @errcount integer
declare @passsl float
set @errcount=0
set @xxsl=0
if @jj='add' 
 begin
      if len(ltrim(rtrim(@jhfhdh)))>0  --处理相关发货计划                    --2
      begin
           update fhdnr 
              set sjfhsl = isnull(sjfhsl,0)+@fhsl*case when @thbs='1' then -1 else 1 end,
                 sjfhhssl=ISNULL(sjfhhssl,0)+@hssl*case when @thbs='1' then -1 else 1 end 
           where ltrim(rtrim(fhdh))=@jhfhdh and cx=@jhfhdhc
           if @@error<>0  set @errcount=2                      
      end   --2更新结束
end
if @jj='upe'
 begin
       if not exists (select xsfhdh from xsfhdnr where xsfhdh=@xsfhdh and cx=@cx)
       begin
            if len(rtrim(@jhfhdh))>0  --处理相关订单内容                   --2
            begin
                 update fhdnr 
                   set sjfhsl=isnull(sjfhsl,0)+@fhsl*case when @thbs='1' then -1 else 1 end,
                       sjfhhssl=ISNULL(sjfhhssl,0)+ @hssl*case when @thbs='1' then -1 else 1 end
                 where ltrim(rtrim(fhdh))=@jhfhdh  and cx=@jhfhdhc
                 if @@error<>0  set @errcount=6
            end   --2更新结束 
       end        
       else -----ccc
       begin
            --先取回发货计划单数据中实际发货数量
            select @oldjhfhdh=ltrim(rtrim(a.jhfhdh)), @oldjhfhdhc =a.jhfhdhc,@oldfhsl =a.fhsl ,@oldhssl =a.hssl,@oldthbs=b.thbs
            from xsfhdnr a,xsfhdml b 
            where a.xsfhdh=b.xsfhdh and a.cx=@cx and a.xsfhdh=@xsfhdh
            if len(ltrim(rtrim(@oldjhfhdh)))>0  --2取回订单内容
            begin
                 update fhdnr 
                   set sjfhsl=isnull(sjfhsl,0)-isnull(@oldfhsl,0)*case when @oldthbs='1' then -1 else 1 end ,
                   sjfhhssl=ISNULL(sjfhhssl,0) -isnull(@oldhssl,0)*case when @oldthbs='1' then -1 else 1 end 
                 where ltrim(rtrim(fhdh))=@oldjhfhdh and cx=@oldjhfhdhc
                 if @@error<>0  set @errcount=7
            end   --2　　
            --再更新
            if len(ltrim(rtrim(@jhfhdh)))>0  --处理相关订单内容                   --2
            begin
                 update fhdnr 
                   set sjfhsl=isnull(sjfhsl,0)+@fhsl*case when @thbs='1' then -1 else 1 end ,
                       sjfhhssl=ISNULL(sjfhhssl,0)+@hssl*case when @thbs='1' then -1 else 1 end 
                 where ltrim(rtrim(fhdh))=@jhfhdh and cx=@jhfhdhc
                  if @@error<>0  set @errcount=9
            end   --2更新结束
       end --ccc
    end
if @jj='del'
 begin
      --先取回发货计划单数据中实际发货数量
      select @oldjhfhdh =ltrim(rtrim(a.jhfhdh)), @oldjhfhdhc = a.jhfhdhc ,@oldfhsl =a.fhsl ,@oldhssl =a.hssl,@oldthbs=b.thbs
      from xsfhdnr a ,xsfhdml b 
      where a.xsfhdh=b.xsfhdh and a.cx=@cx and a.xsfhdh=@xsfhdh
      if len(ltrim(rtrim(@oldjhfhdh)))>0  --2取回订单内容
      begin
           update fhdnr
             set sjfhsl=isnull(sjfhsl,0)-isnull(@oldfhsl,0)*case when @oldthbs='1' then -1 else 1 end,
                sjfhhssl=ISNULL(sjfhhssl,0)-isnull(@oldhssl,0)*case when @oldthbs='1' then -1 else 1 end
           where ltrim(rtrim(fhdh))=@oldjhfhdh and cx=@oldjhfhdhc
           if @@error<>0  set @errcount=1
      end   --2　
    end
  if @errcount<>0 set @result= cast(@errcount as varchar)  else set @result='01'
GO

-- ============================================================
-- dbo.edit_fkrjz  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================


CREATE PROCEDURE [dbo].[edit_fkrjz]
@pjid char(16),
@khdm char(16),
@pjhm char(16),
@je   float,
@bz   char(2),
@hl   float,
@detail char(50),
@jsr  char(16),
@zdr  char(16),
@fsrq datetime,
@pjzl char(2),
@wllx char(2),
@yeswlkhl char(1),
@jj   char(3),
@result char(2) output
AS
if @jj='add'
  begin
    insert into fkrjz (pjid,khdm,pjhm,je,bz,hl,detail,jsr,zdr,fsrq,pjzl,wllx,yeswlkhl) values
                     (@pjid,@khdm,@pjhm,@je,@bz,@hl,@detail,@jsr,@zdr,@fsrq,@pjzl,@wllx,@yeswlkhl)
  end
if @jj='upe'
  begin
    update  fkrjz set khdm=@khdm,pjhm=@pjhm,je=@je,bz=@bz,hl=@hl,yeswlkhl=@yeswlkhl,
                        detail=@detail,jsr=@jsr,zdr=@zdr,fsrq=@fsrq,pjzl=@pjzl where pjid=@pjid and wllx=@wllx--wllx:01应收回笼，02应付付款
  end
if @jj='del'
  begin
   delete fkrjz where pjid=@pjid and wllx=@wllx
  end
if @@error<>0 set @result='00' else set @result='01'
return


GO

-- ============================================================
-- dbo.edit_hysj  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================


CREATE PROCEDURE [dbo].[edit_hysj]
@lh varchar(30), 
@bj varchar(16),
@innerClcz varchar(16),
@banj char(16), 
@klrq datetime,
@klsj int,
@zdr char(16),
@al  float,
@firstfl float,
@secondfl float,
@thirdfl float,
@si float,
@mg float,
@ltp float,
@xt float,
@hlsi float,
@hlmg float,
@hlcu float,
@hlfe float,
@hlmn float,
@hlzn float,
@hlgr float,
@hlti float,
@bz char(50),
@khdm varchar(16),
@khpch varchar(30),
@iQuantity integer,
@iWeight decimal(8,1),
@homogeneity integer,
@testFlag integer,
@jj char(3),
@result char(2) output 
AS
if @jj='add'
  begin
   insert into rllhysj(lh,bj,innerClcz,banj,klrq,klsj,zdr,al,firstfl,secondfl,thirdfl ,
        si,mg,ltp,xt,hlsi,hlmg,hlcu,hlfe,hlmn,hlzn,hlgr,hlti,bz,khdm,khpch,iQuantity,iWeight,homogeneity,testFlag ) values
        (@lh,@bj,@innerClcz,@banj,@klrq,@klsj,@zdr,@al,@firstfl,@secondfl,@thirdfl ,
          @si,@mg,@ltp,@xt,@hlsi,@hlmg,@hlcu,@hlfe,@hlmn,@hlzn,@hlgr,@hlti,@bz,@khdm,@khpch,@iQuantity,@iWeight,@homogeneity,@testFlag )

  end
if @jj='upe'
  begin
     update rllhysj set bj=@bj,innerClcz=@innerClcz,banj=@banj,klrq=@klrq,klsj=@klsj,zdr=@zdr,al=@al,firstfl=@firstfl,
     secondfl=@secondfl,thirdfl=@thirdfl ,si=@si,mg=@mg,ltp=@ltp,xt=@xt,hlsi=@hlsi,
     hlmg=@hlmg,hlcu=@hlcu,hlfe=@hlfe,hlmn=@hlmn,hlzn=@hlzn,hlgr=@hlgr,hlti=@hlti,bz=@bz,
     khdm = @khdm,khpch=@khpch,iQuantity=@iQuantity,iWeight=@iWeight,
     homogeneity=@homogeneity,testFlag=@testFlag
     where lh=@lh
  end
if @jj='del'
  begin
    delete rllhysj where lh=@lh
  end
if @@error<>0 set @result='00' else set @result='01'
return


GO

-- ============================================================
-- dbo.edit_jhfhdnr  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================


CREATE PROCEDURE [dbo].[edit_jhfhdnr]
@fhdh varchar(16),
@cx integer,
@fhrq datetime,
@khdm varchar(16),
@bmdm varchar(16),
@zbz  varchar(30),
@zdrdm varchar(16),
@bz    varchar(30),
@wldm varchar(30),
@iColor varchar(60),
@iLength float,
@fhsl float,
@hssl float,
@fhjg float,
@quantityControl   varchar(30),
@ddbh  varchar(16),
@ddhc integer,
@carno varchar(16),
@shfs char(2),
@syjl varchar(2),
@jj    char(3),
@result char(2) output
AS
declare @xxsl float
declare @oldddbh varchar(16)
declare @oldddhc integer
declare @oldfhsl float
declare @oldhssl float
declare @errcount integer
declare @passsl float
set @errcount=0
set @xxsl=0
if @jj='add' 
 begin
      if @cx=1 
      begin
           insert fhdml (fhdh,fhrq,khdm,bmdm,bz,zdrdm,carno,shfs)
                     values  (@fhdh,@fhrq,@khdm,@bmdm,@zbz,@zdrdm,@carno,@shfs)
           if @@error<>0  set @errcount=1
      end
      if len(ltrim(rtrim(@ddbh)))>0  --处理相关订单内容                    --2
      begin
           update khddnr 
              set jhfhsl = isnull(jhfhsl,0)+@fhsl,jhfhhssl=ISNULL(jhfhhssl,0)+@hssl 
           where ltrim(rtrim(wfddbh))=@ddbh and cx=@ddhc
           if @@error<>0  set @errcount=2                      
      end   --2更新结束
          insert fhdnr (fhdh,cx,bz,wldm,icolor,iLength,fhsl,hssl,quantityControl,ddbh,ddhc,syjl,fhjg)
             values  (@fhdh,@cx,@bz,@wldm,@icolor,@iLength,@fhsl,@hssl,@quantityControl,@ddbh,@ddhc,@syjl,@fhjg)           
          if @@error<>0  set @errcount=3
end
if @jj='upe'
 begin
      if @cx=1
       begin
            update fhdml set fhrq=@fhrq,khdm=@khdm,
                         bmdm=@bmdm,bz=@zbz,zdrdm=@zdrdm,shfs=@shfs,
					carno=@carno
			where fhdh=@fhdh 
            if @@error<>0  set @errcount=4       
       end
       if not exists (select fhdh from fhdnr where fhdh=@fhdh and cx=@cx)
       begin
            insert fhdnr (fhdh,cx,bz,wldm,icolor,iLength,fhsl,hssl,quantityControl,ddbh,ddhc,syjl,fhjg)
                values  (@fhdh,@cx,@bz,@wldm,@icolor,@iLength,@fhsl,@hssl,@quantityControl,@ddbh,@ddhc,@syjl,@fhjg)           
            if @@error<>0  set @errcount=5     
            if len(rtrim(@ddbh))>0  --处理相关订单内容                   --2
            begin
                 update khddnr 
                   set jhfhsl=isnull(jhfhsl,0)+@fhsl,jhfhhssl=ISNULL(jhfhhssl,0)+@hssl  
                 where ltrim(rtrim(wfddbh))=@ddbh and cx=@ddhc
                 if @@error<>0  set @errcount=6
            end   --2更新结束 
       end        
       else -----ccc
       begin
            --先取回发货计划单数据中实际发货数量
            select @oldddbh=ltrim(rtrim(ddbh)), @oldddhc = ddhc ,@oldfhsl =fhsl ,@oldhssl =hssl
            from fhdnr
            where cx=@cx and fhdh=@fhdh
            if len(ltrim(rtrim(@oldddbh)))>0  --2取回订单内容
            begin
                 update khddnr 
                   set jhfhsl=isnull(jhfhsl,0)-isnull(@oldfhsl,0),jhfhhssl=ISNULL(jhfhhssl,0)-isnull(@oldhssl,0)  
                 where ltrim(rtrim(wfddbh))=@oldddbh and cx=@oldddhc
                 if @@error<>0  set @errcount=7
            end   --2　　
            --再更新
            update fhdnr
               set bz=@bz,wldm=@wldm,
                      iColor = @iColor ,iLength = @iLength ,fhsl=@fhsl,hssl=@hssl,
                     quantityControl=@quantityControl,ddbh=@ddbh,ddhc = @ddhc,syjl=@syjl,fhjg=@fhjg
             where fhdh=@fhdh and cx=@cx
            if @@error<>0  set @errcount=8
            if len(ltrim(rtrim(@ddbh)))>0  --处理相关订单内容                   --2
            begin
                 update khddnr 
                   set jhfhsl=isnull(jhfhsl,0)+@fhsl,jhfhhssl=ISNULL(jhfhhssl,0)+@hssl 
                 where ltrim(rtrim(wfddbh))=@ddbh and cx=@ddhc
                  if @@error<>0  set @errcount=9
            end   --2更新结束
       end --ccc
    end
if @jj='del'
 begin
      --先取回发货计划单数据中实际发货数量
      select @oldddbh=ltrim(rtrim(ddbh)), @oldddhc = ddhc ,@oldfhsl =fhsl ,@oldhssl =hssl
      from fhdnr
      where cx=@cx and fhdh=@fhdh
      if len(ltrim(rtrim(@oldddbh)))>0  --2取回订单内容
      begin
           update khddnr
             set jhfhsl=isnull(jhfhsl,0)-isnull(@oldfhsl,0),jhfhhssl=ISNULL(jhfhhssl,0)-isnull(@oldhssl,0) 
           where ltrim(rtrim(wfddbh))=@oldddbh and cx=@oldddhc
           if @@error<>0  set @errcount=1
      end   --2　
      delete fhdnr where fhdh=@fhdh and cx=@cx
      if not exists( select fhdh from fhdnr where fhdh=@fhdh  )
      begin
          delete fhdml where fhdh=@fhdh
           if @@error<>0  set @errcount=1
      end
      else
      begin
           update fhdnr set cx=cx-1 where cx>@cx and fhdh=@fhdh
           if @@error<>0  set @errcount=1
      end
             
    end
  if @errcount<>0 set @result= cast(@errcount as varchar)  else set @result='01'




GO

-- ============================================================
-- dbo.edit_khddColor  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================



CREATE PROCEDURE [dbo].[edit_khddColor]
@wfddbh varchar(16),
@ddCx integer,
@valueCx integer,
@colorValue varchar(30),
@colorAttr varchar(30),
@result char(2) output 
as
  set @result = '01'
  if @valueCx = 1
  begin
    delete from khddnrColor
    where wfddbh = @wfddbh 
          and ddCx = @ddCx
    if @@error<>0 
      set @result = '00'
  end
  insert into khddnrColor(wfddbh,ddCx,valueCx,colorValue,colorAttr)
    values(@wfddbh,@ddCx,@valueCx,@colorValue,@colorAttr)
  if @@error<>0 
      set @result = '00'
  return

GO

-- ============================================================
-- dbo.edit_khddcpzpgx  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================

CREATE PROCEDURE [dbo].[edit_khddcpzpgx]
@wfddbh varchar(16),
@ddhc integer,
@gyOrder integer,
@outDoFlag integer,
@khdm varchar(16),
@gydm varchar(16),
@ypcsl integer,
@ypczl integer,
@iNote varchar(200),
--@goodsType varchar(2),
--@metalStatu  varchar(2),
--@scheduleProdLen integer,
--@scheduleMaterial integer,
@jj char(3),
@result char(2) output 
as
declare @sbdm varchar(16)
declare @iCount int
if len(rtrim(@khdm)) = 0 
   set @khdm  = null
if len(rtrim(@gydm)) = 0 
   set @gydm  = null
set @result='01'
  if (@gyOrder = 1) and (@jj <> 'del') 
  begin
      /**
      update khddnr 
          set clcz = @goodsType,hjzt = @metalStatu,
			scheduleProdLen = @scheduleProdLen	,
			scheduleMaterial = @scheduleMaterial
      where wfddbh = @wfddbh
                  and cx = @ddhc  
      **/
	  update  khddnr set gyzt='02' where wfddbh=@wfddbh and cx=@ddhc --01:末定义，02：已定义  
  end
  if @jj = 'del' 
  begin
      delete  khddcpzpgxb 
      where wfddbh=@wfddbh 
                 and ddhc=@ddhc 
                 and gyOrder = @gyOrder
      if @@error<>0 
         set @result='00'
      update khddcpzpgxb 
          set gyOrder = gyOrder -1
      where wfddbh=@wfddbh 
                 and ddhc=@ddhc 
                 and gyOrder > @gyOrder
      if @@error<>0 
         set @result='00'
      
      if not exists(
          select * from khddcpzpgxb 
           where  wfddbh=@wfddbh 
                 and ddhc=@ddhc 
       )
         update  khddnr set gyzt='01' where wfddbh=@wfddbh and cx=@ddhc 
      if @@error<>0 
         set @result='00'
  end 

  if @jj <> 'del' 
  begin
      if not exists( select wfddbh
                     from khddcpzpgxb 
                     where wfddbh=@wfddbh 
                                and ddhc=@ddhc 
                                and gyOrder = @gyOrder
                   )
      begin
        select @iCount = count(*)
        from pubsbxx
        where gydm = @gydm
        if @iCount = 1 
            select @sbdm = sbdm 
            from pubsbxx
            where gydm = @gydm
        else
          set @sbdm = null
        insert into khddcpzpgxb(wfddbh,ddhc,gyOrder,outDoFlag,gydm,khdm,sbdm,ypcsl,ypczl,iNote)
            values 
            (@wfddbh,@ddhc,@gyOrder,@outDoFlag,@gydm,@khdm,@sbdm,@ypcsl,@ypczl,@iNote)
        if @@error<>0 
           set @result='00'

      end
      else
      begin
        update khddcpzpgxb 
           set gydm = @gydm,khdm=@khdm,outDoFlag = @outDoFlag,sbdm = @sbdm,ypcsl=@ypcsl,ypczl=@ypczl,iNote = @iNote
        where wfddbh = @wfddbh 
              and ddhc = @ddhc
              and gyOrder = @gyOrder
        if @@error<>0 
           set @result='00'

      end
  end
   if not exists (select * from khddnr where wfddbh=@wfddbh  and gyzt='01' )
       update khddml set gyzt='02' where wfddbh=@wfddbh
   else
      update khddml set gyzt='01' where wfddbh=@wfddbh   
  if @@error<>0 
     set @result='00'
  --更新初始投产日
  update khddnr
   set initPmDate=(select SUM(costDay) from khddcpzpgxb a where a.wfddbh=khddnr.wfddbh and a.ddhc=khddnr.cx)
  where wfddbh=@wfddbh
        and cx=@ddhc    
  if @@error<>0 
     set @result='00'
return





GO

-- ============================================================
-- dbo.edit_khddml  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================
CREATE PROCEDURE [dbo].[edit_khddml]  
@xwfddbh varchar(20),
@jj char(3),
@result char(2) output 
as
if @jj='del' 
 begin
  delete khddnr  where ltrim(rtrim(wfddbh))=ltrim(rtrim(@xwfddbh)) 
  delete khddml  where  ltrim(rtrim(wfddbh))=ltrim(rtrim(@xwfddbh))
  delete khddcpzpgxb where ltrim(rtrim(wfddbh))=ltrim(rtrim(@xwfddbh))
  if @@error<>0
    begin
     set @result='00'
     return
    end
  else
   begin
     set @result='01'
      return
   end
 end
if @jj='zf' 
 begin
 update khddnr set zt='02'  where ltrim(rtrim(wfddbh))=ltrim(rtrim(@xwfddbh)) 
  update khddml set zt='02'  where  ltrim(rtrim(wfddbh))=ltrim(rtrim(@xwfddbh))
  if @@error<>0
    begin
     set @result='00'
   
    return
    end
  else
   begin
     set @result='01'
      return
   end
 end
if @jj='tc' 
 begin
  update khddnr set zt='03'  where ltrim(rtrim(wfddbh))=ltrim(rtrim(@xwfddbh)) 
  update khddml set zt='03'  where  ltrim(rtrim(wfddbh))=ltrim(rtrim(@xwfddbh))
  if @@error<>0
    begin
     set @result='00'
     return
    end
  else
   begin
     set @result='01'
    return
   end
 end
if @jj='jf' 
 begin
  update khddnr set zt='04'  where ltrim(rtrim(wfddbh))=ltrim(rtrim(@xwfddbh)) 
  update khddml set zt='04'  where  ltrim(rtrim(wfddbh))=ltrim(rtrim(@xwfddbh))
  if @@error<>0
    begin
     set @result='00'
     return
    end
  else
   begin
     set @result='01'
      return
   end
 end
if @jj='qr' 
 begin
  update khddnr set zt='05'  where ltrim(rtrim(wfddbh))=ltrim(rtrim(@xwfddbh)) and isnull(zt,'01')='01' 
  update khddml set zt='05'  where  ltrim(rtrim(wfddbh))=ltrim(rtrim(@xwfddbh))
  if @@error<>0
    begin
     set @result='00'
     return
    end
  else
   begin
     set @result='01'
      return
   end
 end


GO

-- ============================================================
-- dbo.edit_khddnr  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================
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


GO

-- ============================================================
-- dbo.edit_khxx  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================
CREATE PROCEDURE [dbo].[edit_khxx]
@xkhjc varchar(60),
@xkhdm varchar(16),
@currencyType varchar(30),
@taxRate decimal(8,2),
@xzjm varchar(16),
@xkhqc  varchar(60),
@xdz  varchar(200),
@xdh  varchar(30),
@xcz  varchar(30),
@xlxr varchar(30),
@xyb  varchar(6),
@xzh  varchar(100),
@xsh  varchar(100),
@xwz  varchar(60),
@xdzxx varchar(30),
@xdqjyht varchar(30),
@xzkgysj integer, --xyed
@xdqdm    varchar(16),
@xkhlb varchar(2),
@xglqy varchar(16),
@xmjzt varchar(2),
@xzlpg varchar(2),
@frxm varchar(12),
@frdh varchar(30),
@yyzzhm varchar(30),
@xsy varchar(16),
@czy varchar(16),
@jsfs varchar(2),
@jstcts integer,
@monthBookDay integer,
@maxstopday integer,
@ywlb char(2),
@bzfylb char(2),
@ywfzk integer,
@nonAccFlag integer,
@accType integer,
@nonGoodsFlag integer,
@deliveryHours integer,
@dPerson1 varchar(30),
@dPerson1Tel1 varchar(30),
@dPerson1Tel2 varchar(30),
@dPerson2 varchar(30),
@dPerson2Tel1 varchar(30),
@dPerson2Tel2 varchar(30),
@buyLeader varchar(16),
@buyDoc varchar(16),
@qysx varchar(16),
@payType varchar(16),
@bookDate varchar(10),
@lastUpdatePerson varchar(16),
@bankNo varchar(30),
@accPriceTaxFlag int,
@jj char(3),
@result char(2) output 
as
declare @tbl as varchar(255)
declare @oldkhqc varchar(50)
declare @oldxsy varchar(16)
declare @oldkhjc varchar(50)
declare @olddqdm varchar(16)
--检测关联企业之销售员与当前企业之售销员是否一致
if len(rtrim(@xsy))=0 
begin
    set @xsy = null
end

if len(ltrim(rtrim(@xglqy)))>0 
begin
  if exists( select * from pubkhxx where khdm=@xglqy and xsy<>@xsy)
  begin
    set @result='03' 
    return
  end
end 
if len(rtrim(@xglqy))=0 
begin
    set @xglqy = ''
end 
if @jj='add' 
    begin
       insert into pubkhxx(bankNo,qysx,bookDate,payType,currencyType,taxRate,frxm,frdh,yyzzhm,khjc,khdm,zjm,khqc,dz,dh,cz,lxr,yb,zh,sh,wz,dzxx,dqjyht,xyed,
          dqdm,khlb,glqy,mjzt,zlpg,xsy,jsfs,jstcts,monthBookDay,maxstopday,ywlb,bzfylb,ywfzk,
          accType,nonAccFlag,nonGoodsFlag,initCancelFlag,deliveryHours,dPerson1,dPerson1Tel1,dPerson1Tel2,
          dPerson2,dPerson2Tel1,dPerson2Tel2,buyLeader,buyDoc,lastupdatePerson,lastUpdate,accPriceTaxFlag)
                  values (@bankNo,@qysx,@bookDate,@payType,@currencyType,@taxRate,@frxm,@frdh,@yyzzhm,@xkhjc,@xkhdm,@xzjm,@xkhqc,@xdz,@xdh,@xcz,@xlxr,@xyb,@xzh,@xsh,@xwz,@xdzxx,
                              @xdqjyht,@xzkgysj,@xdqdm,@xkhlb,@xglqy,@xmjzt,@xzlpg,@xsy,@jsfs,
                              @jstcts,@monthBookDay,@maxstopday,@ywlb,@bzfylb,@ywfzk,
                              @accType,@nonAccFlag,@nonGoodsFlag,1,@deliveryHours,@dPerson1,@dPerson1Tel1,
                              @dPerson1Tel2,@dPerson2,@dPerson2Tel1,@dPerson2Tel2,@buyLeader,@buyDoc,@lastUpdatePerson,CONVERT(varchar(30), GETDATE(), 120),@accPriceTaxFlag)

        insert into czrz(xname,partname,xdatetime,czlx,cs1,cs2,cs3,cs4,cs5)
         values (@czy,'客户基础资料',getdate(),'增加',@xkhdm,@xkhjc,@xkhqc,@xdqdm,'销售员:'+@xsy)
    end
if @jj='upe'
   begin
      select @oldkhqc=khqc,@oldkhjc=khjc,@oldxsy=xsy,@olddqdm=dqdm from pubkhxx where khdm=@xkhdm     
      update  pubkhxx
        set qysx=@qysx,bookDate=@bookDate,payType=@payType,lastupdatePerson=@lastUpdatePerson,bankNo=@bankNo,
        lastUpdate=CONVERT(varchar(30), GETDATE(), 120),
          khjc=@xkhjc,khdm=@xkhdm,zjm=@xzjm,khqc=@xkhqc,dz=@xdz,dh=@xdh,
          currencyType=@currencyType,taxRate=@taxRate,
          cz=@xcz,lxr=@xlxr,yb=@xyb,zh=@xzh,sh=@xsh,wz=@xwz,dzxx=@xdzxx,
          dqjyht=@xdqjyht,xyed=@xzkgysj,dqdm=@xdqdm,khlb=@xkhlb,glqy=@xglqy,
          mjzt=@xmjzt,zlpg=@xzlpg,frxm=@frxm,frdh=@frdh,yyzzhm=@yyzzhm,xsy=@xsy,
          jsfs=@jsfs,jstcts=@jstcts,maxstopday=@maxstopday,
          ywlb=@ywlb,bzfylb=@bzfylb,ywfzk=@ywfzk,monthBookDay = @monthBookDay,
          accType=@accType,nonAccFlag=@nonAccFlag,nonGoodsFlag=@nonGoodsFlag,
          dPerson1=@dPerson1,dPerson1Tel1=@dPerson1Tel1,dPerson1Tel2=@dPerson1Tel2,
          dPerson2=@dPerson2,dPerson2Tel1=@dPerson2Tel1,dPerson2Tel2=@dPerson2Tel2,deliveryHours=@deliveryHours,
           buyLeader=@buyLeader,buyDoc=@buyDoc,accPriceTaxFlag=@accPriceTaxFlag
     where ltrim(rtrim(khdm))=ltrim(rtrim(@xkhdm))
     insert into czrz(xname,partname,xdatetime,czlx,cs1,cs2,cs3,cs4,cs5)
     values (@czy,'客户基础资料',getdate(),'更新',@xkhdm,@oldkhjc,@oldkhqc,'地区'+ltrim(@olddqdm),'销售员:'+@oldxsy)

 
   end
if @jj='del'
    begin
     select @oldkhqc=khqc,@oldkhjc=khjc,@oldxsy=case when xsy is null then '' else xsy end,@olddqdm=dqdm from pubkhxx where khdm=@xkhdm     
     delete pubkhxx where ltrim(rtrim(khdm))=ltrim(rtrim(@xkhdm))
     --操作日志
     insert into czrz(xname,partname,xdatetime,czlx,cs1,cs2,cs3,cs4,cs5)
     values (@czy,'客户基础资料',getdate(),'删除',@xkhdm,@oldkhjc,@oldkhqc,'地区'+ltrim(@olddqdm),'销售员:'+@oldxsy)

    end
if @@error<>0  set @result='00' else set @result='01'
return




GO

-- ============================================================
-- dbo.edit_MaterilNeed  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================


CREATE PROCEDURE [dbo].[edit_MaterilNeed]
@sqdh	varchar(10),
@sqrq	varchar(10),
@sqbm	varchar(10),
@zdrdm	varchar(16),
@cx	int	,
@cldm	varchar(16),
@needReason	varchar(30),
@needBusiReason varchar(200),
@needQuantity	decimal(10, 3),
@needDate date,
@iNote	varchar(100),
@bindWfddbh varchar(1000),
@bindScsb varchar(2000),
@lyyPerson varchar(16),
@monthFlag int ,
@jj varchar(3),
@result char(2) output 
as
set @result='01'
if @jj='add'
begin
  if @cx=1 
  begin
    insert into materialNeedCata(sqdh,sqrq,sqbm,zdrdm,createDate,lastUpdateDate,monthFlag) values 
      (@sqdh,@sqrq,@sqbm,@zdrdm,CONVERT(varchar(30), GETDATE(), 120),CONVERT(varchar(30), GETDATE(), 120),@monthFlag)
    if @@error<>0 
     set @result='00'  
  end
  insert into materialNeedDetails(sqdh,cx,cldm,needReason,needBusiReason,needQuantity,needDate,iNote,iState,bindWfddbh,bindScsb,lyyPerson) values
  (@sqdh,@cx,@cldm,@needReason,@needBusiReason,@needQuantity,@needDate,@iNote,'01',@bindWfddbh,@bindScsb,@lyyPerson)
  if @@error<>0 
   set @result='00'

end
if @jj='upe'
begin
  if @cx=1 
  begin
    update materialNeedCata
      set sqrq=@sqrq,sqbm=@sqbm,lastUpdateDate=CONVERT(varchar(30), GETDATE(), 120),monthFlag=@monthFlag
    where sqdh=@sqdh  
  end
  if exists( select * from materialNeedDetails where sqdh=@sqdh and cx=@cx)
  begin
    update materialNeedDetails
      set cldm=@cldm,needReason=@needReason,needBusiReason=@needBusiReason,needQuantity=@needQuantity,iNote=@iNote,
      bindWfddbh=@bindWfddbh,bindScsb=@bindScsb,lyyPerson=@lyyPerson,needDate=@needDate,
      iState=case when iState='03' then '01' else iState end
    where sqdh=@sqdh
     and cx=@cx
    if @@error<>0 
      set @result='00' 
  end
  else
  begin
   insert into materialNeedDetails(sqdh,cx,cldm,needReason,needBusiReason,needQuantity,needDate,iNote,iState,bindWfddbh,bindScsb,lyyPerson) values
    (@sqdh,@cx,@cldm,@needReason,@needBusiReason,@needQuantity,@needDate,@iNote,'01',@bindWfddbh,@bindScsb,@lyyPerson)
    if @@error<>0 
     set @result='00'
  end
end
if @jj='del'
begin
  delete from materialNeedDetails 
  where sqdh=@sqdh
   and cx=@cx
  if @@error<>0 
   set @result='00'
  if exists( select * from materialNeedDetails where sqdh=@sqdh)
  begin   
    update materialNeedDetails
      set cx=cx-1
    where sqdh=@sqdh 
      and cx>@cx
    if @@error<>0 
     set @result='00'  
  end
  else
  begin
    delete from materialNeedCata
    where sqdh=@sqdh
    if @@error<>0 
     set @result='00'
  end 
  --删除相关订单
  delete materialNeedBindkhdd where sqdh=@sqdh and sqdcx=@cx
  if @@error<>0 
     set @result='00'
  update materialNeedBindkhdd
    set sqdcx=sqdcx-1
  where sqdh=@sqdh 
      and sqdcx>@cx
  if @@error<>0 
     set @result='00'             
  --删除相关设备
  delete materialNeedBindScsb where sqdh=@sqdh and sqdcx=@cx
  if @@error<>0 
     set @result='00'
  update materialNeedBindScsb
    set sqdcx=sqdcx-1
  where sqdh=@sqdh 
      and sqdcx>@cx
  if @@error<>0 
     set @result='00'    
end


 if @@error<>0 
   set @result='00'
 return




GO

-- ============================================================
-- dbo.edit_mjshd  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================
CREATE PROCEDURE [dbo].[edit_mjshd]
@shdh varchar(16),
@cx integer,
@gys varchar(16),
@rksj datetime,
@zje float,
@ck varchar(16),
@ms varchar(10),
@zdr varchar(16),
@jsr varchar(16),
@djlx varchar(6),
@cldm varchar(30),
@wlgg varchar(60),
@rolCount int,
@sl float,
@dj float,
@csj float,
@je float,
@se float,
@tax float,
@ph varchar(60),
@cgdh varchar(360),
@bz varchar(100),
@fjhm varchar(30),
@ysqx datetime,
@storePosition varchar(50),
@cllbdm varchar(16),
@ydcl integer,
@materialFlag int,
@sbType varchar(60),
@useDetails varchar(100),
@jj char(3),
@result char(2) output
AS
declare @i integer
declare @upsl float
declare @oldsl char(16)
declare @nowcgdh  varchar(360)
declare @startp integer
declare @endp integer
declare @passcgdh char(16)
declare @passsl float
declare @passcx integer
declare @oldcgdh varchar(360)
set @result = '01'
if @jj='add' 
begin  
  if len(ltrim(@ph))>0 --搜索批号的唯一性
  begin
    if exists (select * from clshdnr where  ykpsl <> 1005.05 and  cldm=@cldm and ph=@ph and len(rtrim(ltrim(@ph)))>4)         
    begin
      set @result='03' 
      return
    end
  end                
  if @cx=1  
  begin
    insert into clshdml(shdh,gysdm,rksj,je,dfck,rkms,jsr,djlx,zdr,fjhm) values(@shdh,@gys,@rksj,@zje,@ck,@ms,@jsr,@djlx,@zdr,@fjhm)
    if @@error <> 0 
		set @result ='10'
  end
  insert into clshdnr(shdh,gysdm,cldm,wlgg,sl,dj,csj,je,tax,se,dfck,cx,ph,cgdh,bz,ysqx,ykpsl,
		modalFlag,storePosition,modalState,cllbdm,ydcl,verifyFlag,rolCount,materialFlag,mjzt,sbType,useDetails) 
              values(@shdh,@gys,@cldm,@wlgg,@sl,@dj,@csj,@je,@tax,@se,@ck,
				@cx,@ph,@cgdh,@bz,@ysqx,0,1,@storePosition,1,@cllbdm,@ydcl,0,@rolCount,@materialFlag,'02',@sbType,@useDetails)
  if @@error <> 0
     set @result ='11'
  
	insert into czrz(xname,partname,xdatetime,czlx,cs1,cs2,cs3,cs4,cs5)
    values (@zdr,'模具入库登记',getdate(),'新增',@cldm,@gys,@shdh,@ph,@cllbdm)
  if @@error <> 0
     set @result ='11'
  if len(@cgdh)>0  --处理采购单号
  begin
    --格式为'<0001#90=1><0002#80=2><0003#3=3><0004#64=2><0005#550=3>' #前面表示采购单号，后面表示数量,=表示次序
    set @endp=0
    set @i=1
    while @i<=len(rtrim(ltrim(@cgdh)))
    begin
      set @i=@i+1
      if SUBSTRING(@cgdh,@i,1)='>' --发现END
      begin
        set @startp=@endp+1         --获取点信息:收货单号，数量，行次序
        set @endp=@i
        set @nowcgdh=SUBSTRING(@cgdh,@startp+1,@endp-@startp-1)
        set @passcgdh=substring(@nowcgdh,1,CHARINDEX('#',@nowcgdh)-1)
        set @passsl=substring(@nowcgdh,CHARINDEX('#',@nowcgdh)+1,CHARINDEX('=',@nowcgdh)-CHARINDEX('#',@nowcgdh)-1)  
        set @passcx=substring(@nowcgdh,CHARINDEX('=',@nowcgdh)+1,len(@nowcgdh)-CHARINDEX('=',@nowcgdh))  
        --开始动作
        update cljhcgdnr set shsl=isnull(shsl,0)+@passsl where ltrim(rtrim(cgdh))=@passcgdh and cx=@passcx
        if @@error <> 0 set @result ='04'
      end
    end
  end
end
if @jj='upe'
begin    
  if len(ltrim(@ph))>0 --搜索批号的唯一性
  begin
    if exists (select * from clshdnr where  cldm=@cldm and ph=@ph and (shdh<>@shdh or cx<@cx) and ykpsl <> 1005.05)
    begin
      set @result='03' 
      return
    end
  end                           
  if @cx=1  
  begin
    update  clshdml set shdh=@shdh,gysdm=@gys,rksj=@rksj,je=@zje,dfck=@ck,rkms=@ms
                           ,jsr=@jsr,djlx=@djlx,zdr=@zdr,fjhm=@fjhm where shdh=@shdh
    if @@error <> 0 set @result ='05'
  end
  --取回采购计划
           
  if exists( select * from clshdnr where shdh=@shdh and cx=@cx )
  begin
    select @oldcgdh=cgdh from clshdnr where shdh=@shdh and cx=@cx 
    if len(@oldcgdh)>0 --处理采购单号
    begin
      --格式为'[0001#90_1][0002#80_2][0003#3_3][0004#64_2][0005#550_3]' #前面表示采购单号，后面表示数量,_表示次序
      set @endp=0
      set @i=1
      while @i<=len(rtrim(ltrim(@oldcgdh)))
      begin
        set @i=@i+1
        if SUBSTRING(@oldcgdh,@i,1)='>' --发现END
        begin
          set @startp=@endp+1         --获取点信息:收货单号，数量，行次序
          set @endp=@i
          set @nowcgdh=SUBSTRING(@oldcgdh,@startp+1,@endp-@startp-1)
          set @passcgdh=substring(@nowcgdh,1,CHARINDEX('#',@nowcgdh)-1)
          set @passsl=substring(@nowcgdh,CHARINDEX('#',@nowcgdh)+1,CHARINDEX('=',@nowcgdh)-CHARINDEX('#',@nowcgdh)-1)  
          set @passcx=substring(@nowcgdh,CHARINDEX('=',@nowcgdh)+1,len(@nowcgdh)-CHARINDEX('=',@nowcgdh))  
          --开始动作
          update cljhcgdnr set shsl=isnull(shsl,0)-@passsl where ltrim(rtrim(cgdh))=@passcgdh and cx=@passcx
          if @@error <> 0 set @result ='06'
        end
      end
    end  --取回结束
    update clshdnr
		 set shdh=@shdh,gysdm=@gys,cldm=@cldm,wlgg = @wlgg,
             sl=@sl,dj=@dj,csj=@csj,je=@je,tax=@tax,se=@se,dfck=@ck,cx=@cx,ph=@ph,
			cgdh=@cgdh,bz=@bz,ysqx=@ysqx,storePosition = @storePosition,cllbdm=@cllbdm,
			ydcl =@ydcl,rolCount=@rolCount,materialFlag=@materialFlag,sbType=@sbType,useDetails=@useDetails
    where shdh=@shdh and cx=@cx
    if @@error <> 0 set @result ='07'
  end
  else  
    insert into clshdnr(shdh,gysdm,cldm,wlgg,sl,dj,csj,je,tax,se,dfck,cx,ph,cgdh,bz,ysqx,ykpsl,
		modalFlag,storePosition,modalState,cllbdm,ydcl,verifyFlag,rolCount,materialFlag,mjzt,sbType,useDetails)
              values(@shdh,@gys,@cldm,@wlgg,@sl,@dj,@csj,@je,@tax,@se,@ck,@cx,@ph,@cgdh,@bz,
		@ysqx,0,1,@storePosition,1,@cllbdm,@ydcl,0,@rolCount,@materialFlag,'02',@sbType,@useDetails) 
  if @@error <> 0
     set @result ='21'
	insert into czrz(xname,partname,xdatetime,czlx,cs1,cs2,cs3,cs4,cs5)
    values (@zdr,'模具入库登记',getdate(),'修改',@cldm,@gys,@shdh,@ph,@cllbdm)      
  if @@error <> 0 set @result ='08'
  --处理采购单号
  if len(@cgdh)>0  
  begin
    --格式为'[0001#90_1][0002#80_2][0003#3_3][0004#64_2][0005#550_3]' #前面表示采购单号，后面表示数量,_表示次序
    set @endp=0
    set @i=1
    while @i<=len(rtrim(ltrim(@cgdh)))
    begin
      set @i=@i+1
      if substring(@cgdh,@i,1)='>' --发现end
      begin
        set @startp=@endp+1         --获取点信息:收货单号，数量，行次序
        set @endp=@i
        set @nowcgdh=substring(@cgdh,@startp+1,@endp-@startp-1)
        set @passcgdh=substring(@nowcgdh,1,charindex('#',@nowcgdh)-1)
        set @passsl=substring(@nowcgdh,charindex('#',@nowcgdh)+1,charindex('=',@nowcgdh)-charindex('#',@nowcgdh)-1)  
        set @passcx=substring(@nowcgdh,charindex('=',@nowcgdh)+1,len(@nowcgdh)-charindex('=',@nowcgdh))  
        --开始动作
        update cljhcgdnr set shsl=isnull(shsl,0)+@passsl where ltrim(rtrim(cgdh))=@passcgdh and cx=@passcx
        if @@error <> 0 set @result ='09' 
      end
    end
  end
end
if @jj='del'
begin
  --取回采购计划           
  if exists( select * from clshdnr where shdh=@shdh and cx=@cx )
  begin
    select @oldcgdh=cgdh from clshdnr where shdh=@shdh and cx=@cx 
    if len(@oldcgdh)>0 --处理采购单号
    begin
      --格式为'[0001#90_1][0002#80_2][0003#3_3][0004#64_2][0005#550_3]' #前面表示采购单号，后面表示数量,_表示次序
      set @endp=0
      set @i=1
      while @i<=len(rtrim(ltrim(@oldcgdh)))
      begin
        set @i=@i+1
        if SUBSTRING(@oldcgdh,@i,1)='>' --发现END
        begin
          set @startp=@endp+1         --获取点信息:收货单号，数量，行次序
          set @endp=@i
          set @nowcgdh=SUBSTRING(@oldcgdh,@startp+1,@endp-@startp-1)
          set @passcgdh=substring(@nowcgdh,1,CHARINDEX('#',@nowcgdh)-1)
          set @passsl=substring(@nowcgdh,CHARINDEX('#',@nowcgdh)+1,CHARINDEX('=',@nowcgdh)-CHARINDEX('#',@nowcgdh)-1)  
          set @passcx=substring(@nowcgdh,CHARINDEX('=',@nowcgdh)+1,len(@nowcgdh)-CHARINDEX('=',@nowcgdh))  
          --开始动作
          update cljhcgdnr set shsl=isnull(shsl,0)-@passsl where ltrim(rtrim(cgdh))=@passcgdh and cx=@passcx
          if @@error <> 0 set @result ='06'
        end
      end
    end  --取回结束
    --删除
    delete from clshdnr where shdh=@shdh and cx=@cx
    if @@error <> 0
     set @result ='22'
    --查找是否还有数据
    if exists( select * from clshdnr where shdh=@shdh)
    begin
      --更改行次
      update clshdnr 
       set cx =cx-1
      where shdh = @shdh and cx>@cx
      if @@error <> 0
        set @result ='23'
    end
    else
    begin
	  delete from clshdml where shdh = @shdh
      if @@error <> 0
        set @result ='24'
    end
    --删除共用模具
    delete from mjOtherWlxhs where shdh=@shdh and cx=@cx
    if @@error <> 0
      set @result ='52'
    update mjOtherWlxhs
     set cx=cx-1
    where shdh=@shdh
    and cx>@cx
    
    --写日志
    insert into czrz(xname,partname,xdatetime,czlx,cs1,cs2,cs3,cs4,cs5)
      values (@zdr,'模具入库登记',getdate(),'删除',@cldm,@gys,@shdh,@ph,@storePosition)  
    if @@error <> 0
      set @result ='25'
  end
end
if @@error<>0  
   set @result='00'
















GO

-- ============================================================
-- dbo.edit_mjsyjl  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================





CREATE PROCEDURE [dbo].[edit_mjsyjl]
@rbdh varchar(16),
@cx   integer,
@cldm varchar(30),
@mjbh char(30),
@produceWeight float(8), 
@factMz decimal(7,2),
@cs1OutR varchar(30),
@cs2InnerR varchar(30),
@cs3Thickness varchar(30),
@mjzt    char(2),
@zdr  varchar(16),
@zdrq datetime,
@scbz varchar(16),
@scsb varchar(16),
@bz varchar(30),
@jj char(3),
@result char(2) output
AS
if len(ltrim(rtrim(@cldm))) = 0 
   set @cldm = null
set @result = '01'
if @jj='add' 
     begin
       if @mjzt='08' 
       begin
         select @cx=isnull(max(cx),0)+1
         from mjsyjl
         where rbdh = @rbdh
         if @@error<>0 set @result='00'
       end
       insert mjsyjl ( rbdh,cldm,mjbh,produceWeight,factMz,cs1OutR,cs2InnerR ,cs3Thickness,mjzt,cx,zdr,zdrq,scbz,scsb,bz)
            values (@rbdh,@cldm,@mjbh,@produceWeight,@factMz,@cs1OutR,@cs2InnerR ,@cs3Thickness,@mjzt,@cx,@zdr,@zdrq,@scbz,@scsb,@bz)
	   if @@error<>0 set @result='00'
     end
if @jj='upe'
     begin
       if exists (select rbdh from mjsyjl where rbdh=@rbdh and cx=@cx)
          begin
               if @mjzt='03' and @rbdh = @mjbh
               begin
			     update mjsyjl set bz = @bz,mjzt=@mjzt,zdr=@zdr,zdrq=@zdrq
                 where rbdh=@rbdh and mjzt = '08'
                 if @@error<>0 set @result='00'
               end
               else
               begin
				 update mjsyjl set cldm=@cldm,mjbh=@mjbh,
                 produceWeight=@produceWeight,factMz=@factMz,cs1OutR=@cs1OutR,
                  cs2InnerR=@cs2InnerR ,cs3Thickness=@cs3Thickness,
                  mjzt=@mjzt,zdr=@zdr,zdrq=@zdrq,scbz=@scbz,scsb=@scsb,bz=@bz  where rbdh=@rbdh and cx=@cx 
			     if @@error<>0 set @result='00'
               end
          end
         else
           begin
            insert mjsyjl ( rbdh,cldm,mjbh,produceWeight,factMz,cs1OutR,cs2InnerR ,cs3Thickness,mjzt,cx,zdr,zdrq,scbz,scsb,bz)
             values (@rbdh,@cldm,@mjbh,@produceWeight,@factMz,@cs1OutR,@cs2InnerR ,@cs3Thickness,@mjzt,@cx,@zdr,@zdrq,@scbz,@scsb,@bz)
			if @@error<>0 set @result='00'
           end
     end
if @jj='del'
     begin
       delete mjsyjl where rbdh=@rbdh and cx=@cx
	   if @@error<>0 set @result='00'
       update mjsyjl set cx=cx-1 where rbdh=@rbdh and cx>@cx
       if @@error<>0 set @result='00'
     end
if @jj = 'noP' --驳回
begin
  delete mjsyjl where rbdh = @rbdh and mjzt = '08'
  if @@error<>0 set @result='00'
end 
if @jj = 'liv'  --复活
begin
  if exists( 
		select * 
		from mjsyjl 
		where cldm = @cldm
			and mjbh = @mjbh
			and mjzt = '03'
			and rbdh = @mjbh) 
  begin
    update mjsyjl 
      set mjzt = '02',
        bz = '模具复活,报废被取消:'+cast(year(@zdrq) as varchar(4))+cast(month(@zdrq) as varchar(2))+cast(day(@zdrq) as varchar(2))
    where cldm = @cldm
        and mjbh = @mjbh
        and mjzt = '03'
        and rbdh = @mjbh
    if @@error<>0 set @result='00'
  end
  else
  begin
	update clshdnr 
      set modalState = 1
    where ph =  @mjbh
		  and cldm = @cldm
	if @@error<>0 set @result='00'
    insert mjsyjl ( rbdh,cldm,mjbh,produceWeight,factMz,cs1OutR,cs2InnerR ,cs3Thickness,mjzt,cx,zdr,zdrq,scbz,scsb,bz)
              values (@rbdh,@cldm,@mjbh,@produceWeight,@factMz,@cs1OutR,@cs2InnerR ,@cs3Thickness,@mjzt,@cx,@zdr,@zdrq,@scbz,@scsb,@bz)
    if @@error<>0 set @result='00'

  end
end 
return






GO

-- ============================================================
-- dbo.edit_modelInOut  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================

CREATE PROCEDURE [dbo].[edit_modelInOut]
@djhm varchar(10) ,
@cx int,
@mjbh varchar(60) ,
@mjdm varchar(30) ,
@fsrq datetime,
@inorout int,
@finishDate datetime,
@fxyy varchar(100),
@amount decimal(7,2),
@jsr varchar(16) ,
@khdm varchar(16),
@bz  varchar(50),
@zdr varchar(16),
@type char(3),
@result char(2) output
AS
set @result = '00'
if @finishDate = '2000-01-01' 
  set @finishDate = null
if ltrim(rtrim(@khdm)) = '' 
  set @khdm  =null 
if ltrim(rtrim(@mjdm)) = '' 
  set @mjdm  =null 
if @type = 'add'
begin
  insert into modelInOut(mjbh,mjdm,djhm,cx,fsrq,inorout,finishdate,fxyy,amount,jsr,khdm,bz,zdr)
   values (@mjbh,@mjdm,@djhm,@cx,@fsrq,@inorout,@finishDate,@fxyy,@amount,@jsr,@khdm,@bz,@zdr)
  if @@error <> 0
    set @result = '01'  
end

if @type = 'upe'
begin
  if exists(
    select * 
    from modelInOut
    where djhm = @djhm
          and cx = @cx
  )
    update modelInOut
      set mjbh =  @mjbh ,mjdm = @mjdm ,
          fsrq = @fsrq ,inorout = @inorout,
          fxyy = @fxyy ,amount = @amount,finishDate = @finishDate ,jsr = @jsr,khdm = @khdm,bz = @bz,zdr = @zdr 
    where djhm = @djhm
          and cx = @cx
  else
    insert into modelInOut(mjbh,mjdm,djhm,cx,fsrq,inorout,finishDate,fxyy,amount,jsr,khdm,bz,zdr)
     values (@mjbh,@mjdm,@djhm,@cx,@fsrq,@inorout,@finishDate,@fxyy,@amount,@jsr,@khdm,@bz,@zdr)
  if @@error <> 0
    set @result = '01'  
end  

if @type = 'del'
begin
  delete from modelInOut
  where djhm = @djhm
       and cx = @cx
  if @@error <> 0
    set @result = '01'  
  update modelInOut
    set cx = cx - 1 
  where cx > @cx
        and djhm = @djhm
  if @@error <> 0 
    set @result = '01'

end 
return



GO

-- ============================================================
-- dbo.edit_modelWhjl  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================


CREATE PROCEDURE [dbo].[edit_modelWhjl] 
@djhm varchar(10),
@hc int,
@mjbh varchar(30),
@mjdm varchar(30),
@whyx varchar(100),
@whry varchar(30),
@bz varchar(50),
@whrq char(10),
@whfs varchar(16),
@zdr  varchar(16),
@type varchar(3),
@result char(2) output
AS
set @result = '00'
if len(ltrim(rtrim(@whry))) = 0 
  set @whry = null
if len(ltrim(rtrim(@mjdm))) = 0 
  set @mjdm = null
if @type = 'add' 
begin
  insert into modelWhjl(djhm,hc,mjbh,mjdm,whyx,whry,bz,whrq,whfs,zdr)
   values
  (@djhm,@hc,@mjbh,@mjdm,@whyx,@whry,@bz,@whrq,@whfs,@zdr)
  
  if @@error <> 0 
    set @result = '01'
end
if @type = 'upe' 
begin
  if exists(
   select * 
   from modelWhjl
   where djhm = @djhm
        and hc = @hc
  ) 
    update modelWhjl
      set mjbh = @mjbh,mjdm = @mjdm ,whyx = @whyx,
          whry = @whry,bz = @bz,whrq = @whrq,whfs = @whfs,
          zdr = @zdr    
    where djhm = @djhm
        and hc = @hc
  else
    insert into modelWhjl(djhm,hc,mjbh,mjdm,whyx,whry,bz,whrq,whfs,zdr)
     values
    (@djhm,@hc,@mjbh,@mjdm,@whyx,@whry,@bz,@whrq,@whfs,@zdr)

  if @@error <> 0 
    set @result = '01'
end
if @type = 'del'
begin
  delete from modelWhjl
  where djhm = @djhm
        and hc = @hc
  if @@error <> 0 
    set @result = '01'
  
update modelwhjl
  set hc = hc - 1 
where hc > @hc
      and djhm = @djhm
  if @@error <> 0 
    set @result = '01'

end


return



GO

-- ============================================================
-- dbo.edit_new_clrkd  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================



CREATE PROCEDURE [dbo].[edit_new_clrkd]
@rkdh varchar(16),
@returnFlag int,
@cx integer,
@gys varchar(16),
@rksj datetime,
@zje float,
@ck varchar(16),
@rkms char(2),
@zdr varchar(16),
@jsr varchar(16),
@fphm varchar(30),
@djlx char(1),
@shdh varchar(30),
@cldm varchar(30),
@sl float,
@hssl float,
@dj float,
@csj float,
@je decimal(10,2),
@se float,
@tax float,
@ph varchar(16),
@cgdh varchar(30),
@bz varchar(40),
@rkly varchar(2),
@wllx varchar(2),
@jj char(3),
@pmFee float,
@result char(2) output
AS
declare @i integer
declare @upsl float
declare @gydm char(16)
declare @pldh char(16)
declare @oldgydm char(16)
declare @oldpldh char(16)
declare @oldcldm char(30)
declare @oldcgdh varchar(30)
declare @oldReturn int
declare @oldsl char(16)
declare @nowshdh  varchar(30)
declare @startp integer
declare @endp integer
declare @passshdh varchar(30)
declare @passsl float
declare @passcx integer
declare @oldshdh varchar(30)
set @result='01' 
if @jj='add'
begin
  if @cx=1 
  begin
    insert into clrkdml(rkdh,returnFlag,gysdm,rksj,je,dfck,rkms,jsr,fphm,zdr,
          djlx,rkly,wllx,kpkhdm,gjbs,jzzt,rkdzt,lastUpdateDate) 
    values(@rkdh,@returnFlag,@gys,@rksj,@zje,@ck,@rkms,@jsr,@fphm,@zdr,@djlx,@rkly,@wllx,@gys,'01','01','01',CONVERT(varchar(30), GETDATE(), 120))
    if @@error<>0  set @result='01'
  end
  insert into clrkdnr(rkdh,cldm,sl,hssl,dj,csj,je,se,dfck,cgdh,shdh,fphm,ph,cx,bz,tax,rkly,sffl,jzzt,pmFee) 
      values(@rkdh,@cldm,@sl,@hssl,@dj,@csj,@je,@se,@ck,@cgdh,@shdh,@fphm,@ph,@cx,@bz,@tax,@rkly,'01','01',@pmFee)
  if @@error<>0  set @result='02' 
  if len(@cgdh)>0  --处理末开标转为已开票 
  begin
    --格式为'<0001#90=1><0002#80_2><0003#3=3><0004#64=2>]' #前面表示收货单号，后面表示数量,_表示次序
    set @endp=0
    set @i=1
    while @i<=len(rtrim(ltrim(@cgdh)))
    begin
      set @i=@i+1
      if SUBSTRING(@cgdh,@i,1)='>' --发现END
      begin
        set @startp=@endp+1         --获取点信息:收货单号，数量，行次序
        set @endp=@i
        set @nowshdh=SUBSTRING(@cgdh,@startp+1,@endp-@startp-1)
        set @passshdh=substring(@nowshdh,1,CHARINDEX('#',@nowshdh)-1)
        set @passsl=substring(@nowshdh,CHARINDEX('#',@nowshdh)+1,CHARINDEX('=',@nowshdh)-CHARINDEX('#',@nowshdh)-1)  
        set @passcx=substring(@nowshdh,CHARINDEX('=',@nowshdh)+1,len(@nowshdh)-CHARINDEX('=',@nowshdh))  
        --锁定
        select cgdh 
        from cljhcgdnr with (UPDLOCK)
		where ltrim(rtrim(cgdh))=@passshdh and cx=@passcx
        --开始动作
        update cljhcgdnr 
          set shsl=isnull(shsl,0)+@passsl*case when @returnFlag=1 then -1 else 1 end 
        where ltrim(rtrim(cgdh))=@passshdh and cx=@passcx
        if @@error<>0  set @result='0A' 
      end
    end
  end
end
if @jj='upe'
begin
  
  if exists(select * from clrkdnr where rkdh=@rkdh and cx=@cx)
  begin
    select @oldcgdh=ltrim(rtrim(a.cgdh)),@oldReturn=b.returnFlag
    from clrkdnr a,clrkdml b
    where a.rkdh=b.rkdh and a.rkdh=@rkdh and cx=@cx   --取回已开票数量
    if len(@oldcgdh)>0   
    begin
      --格式为'[0001#90_1][0002#80_2][0003#3_3][0004#64_2][0005#550_3]' #前面表示收货单号，后面表示数量,_表示次序
      set @endp=0
      set @i=1
      while @i<=len(rtrim(ltrim(@oldcgdh)))
      begin
        set @i=@i+1
        if SUBSTRING(@oldcgdh,@i,1)='>' --发现END
        begin
          set @startp=@endp+1         --获取点信息:收货单号，数量，行次序
          set @endp=@i
          set @nowshdh=SUBSTRING(@oldcgdh,@startp+1,@endp-@startp-1)
          set @passshdh=substring(@nowshdh,1,CHARINDEX('#',@nowshdh)-1)
          set @passsl=substring(@nowshdh,CHARINDEX('#',@nowshdh)+1,CHARINDEX('=',@nowshdh)-CHARINDEX('#',@nowshdh)-1)  
          set @passcx=substring(@nowshdh,CHARINDEX('=',@nowshdh)+1,len(@nowshdh)-CHARINDEX('=',@nowshdh))   
          --锁定
          select cgdh 
          from cljhcgdnr with (UPDLOCK)
          where ltrim(rtrim(cgdh))=@passshdh and cx=@passcx
          --开始动作
          update cljhcgdnr set shsl=isnull(shsl,0)-@passsl*case when @oldReturn=1 then -1 else 1 end  
          where ltrim(rtrim(cgdh))=@passshdh and cx=@passcx
          if @@error<>0  set @result='0B' 
        end
      end
    end 
    if @cx=1 
    begin
      update clrkdml 
      set returnFlag=@returnFlag,kpkhdm=@gys,wllx=@wllx,rkdh=@rkdh,
          gysdm=@gys,rksj=@rksj,je=@zje,dfck=@ck,rkms=@rkms,jsr= @jsr,fphm= @fphm,
          rkly=@rkly,
          zdr=@zdr,djlx=@djlx,lastUpdateDate=CONVERT(varchar(30), GETDATE(), 120) 
      where rkdh=@rkdh 
      if @@error<>0  set @result='03'
    end
    update  clrkdnr 
      set cldm=@cldm,sl=@sl,hssl=@hssl,dj=@dj,csj=@csj,je=@je,
          se=@se,dfck=@ck,cgdh=@cgdh,shdh=@shdh,fphm=@fphm,ph=@ph,cx=@cx,bz=@bz,tax=@tax,rkly=@rkly,pmFee=@pmFee  
    where rkdh=@rkdh and cx=@cx        --再更新入库单的基本信息
  end
  else
  begin
    insert into clrkdnr(rkdh,cldm,sl,hssl,dj,csj,je,se,dfck,cgdh,shdh,fphm,ph,cx,bz,tax,rkly,sffl,jzzt,pmFee) 
              values(@rkdh,@cldm,@sl,@hssl,@dj,@csj,@je,@se,@ck,@cgdh,@shdh,@fphm,@ph,@cx,@bz,@tax,'01','01','01',@pmFee)
    if @@error<>0  set @result='04' 
  end       
  if len(@cgdh)>0  --处理末开标转为已开票 
  begin
    --格式为'[0001#90_1][0002#80_2][0003#3_3][0004#64_2][0005#550_3]' #前面表示收货单号，后面表示数量,_表示次序
    set @endp=0
    set @i=1
    while @i<=len(rtrim(ltrim(@cgdh)))
    begin
      set @i=@i+1
      if SUBSTRING(@cgdh,@i,1)='>' --发现END
      begin
        set @startp=@endp+1         --获取点信息:收货单号，数量，行次序
        set @endp=@i
        set @nowshdh=SUBSTRING(@cgdh,@startp+1,@endp-@startp-1)
        set @passshdh=substring(@nowshdh,1,CHARINDEX('#',@nowshdh)-1)
        set @passsl=substring(@nowshdh,CHARINDEX('#',@nowshdh)+1,CHARINDEX('=',@nowshdh)-CHARINDEX('#',@nowshdh)-1)  
        set @passcx=substring(@nowshdh,CHARINDEX('=',@nowshdh)+1,len(@nowshdh)-CHARINDEX('=',@nowshdh))  
        --锁定
        select cgdh 
	    from cljhcgdnr with (UPDLOCK)
        where ltrim(rtrim(cgdh))=@passshdh and cx=@passcx
        --开始动作
        update cljhcgdnr 
          set shsl=isnull(shsl,0)+@passsl*case when @returnFlag=1 then -1 else 1 end 
        where ltrim(rtrim(cgdh))=@passshdh and cx=@passcx
        if @@error<>0  set @result='0C' 
      end
    end
  end  
end
if @jj='del'
begin
  if exists(select * from clrkdnr where rkdh=@rkdh and cx=@cx)
  begin
    select @oldcgdh=ltrim(rtrim(a.cgdh)),@oldReturn=b.returnFlag 
    from clrkdnr a,clrkdml b 
    where a.rkdh=b.rkdh 
          and   a.rkdh=@rkdh and cx=@cx   --取回已开票数量
    if len(@oldcgdh)>0   
    begin
      --格式为'[0001#90_1][0002#80_2][0003#3_3][0004#64_2][0005#550_3]' #前面表示收货单号，后面表示数量,_表示次序
      set @endp=0
      set @i=1
      while @i<=len(rtrim(ltrim(@oldcgdh)))
      begin
        set @i=@i+1
        if SUBSTRING(@oldcgdh,@i,1)='>' --发现END
        begin
          set @startp=@endp+1         --获取点信息:收货单号，数量，行次序
          set @endp=@i
          set @nowshdh=SUBSTRING(@oldcgdh,@startp+1,@endp-@startp-1)
          set @passshdh=substring(@nowshdh,1,CHARINDEX('#',@nowshdh)-1)
          set @passsl=substring(@nowshdh,CHARINDEX('#',@nowshdh)+1,CHARINDEX('=',@nowshdh)-CHARINDEX('#',@nowshdh)-1)  
          set @passcx=substring(@nowshdh,CHARINDEX('=',@nowshdh)+1,len(@nowshdh)-CHARINDEX('=',@nowshdh))   
          --锁定
          select cgdh 
          from cljhcgdnr with (UPDLOCK)
          where ltrim(rtrim(cgdh))=@passshdh and cx=@passcx
          --开始动作
          update cljhcgdnr set shsl=isnull(shsl,0)-@passsl*case when @oldReturn=1 then -1 else 1 end 
          where ltrim(rtrim(cgdh))=@passshdh and cx=@passcx
          if @@error<>0  set @result='0B' 
        end
      end
    end 
    update  clrkdnr 
      set cldm=@cldm,sl=@sl,hssl=@hssl,dj=@dj,csj=@csj,je=@je,
           se=@se,dfck=@ck,cgdh=@cgdh,shdh=@shdh,fphm=@fphm,ph=@ph,
           cx=@cx,bz=@bz,tax=@tax,rkly=@rkly  
    where rkdh=@rkdh and cx=@cx        --再更新入库单的基本信息
  end
  --再删除  
  delete from clrkdnr 
  where rkdh=@rkdh
    and cx = @cx
  if @@error<>0  set @result='06' 
  update clrkdnr 
     set cx = cx -1
  where rkdh=@rkdh
    and cx > @cx   
  if @@error<>0  set @result='07' 
  if not exists(select * from clrkdnr where rkdh=@rkdh)
  begin
    delete from clrkdml
    where rkdh = @rkdh
    if @@error<>0  set @result='08' 
  end 
  else
  begin
    update clrkdml
      set je = (select SUM(je) from clrkdnr where rkdh=@rkdh)
    where rkdh = @rkdh  
    if @@error<>0  set @result='09' 
  end 
end
 
if @@error<>0  set @result='05' 
return

GO

-- ============================================================
-- dbo.edit_new_gyxx  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================
CREATE PROCEDURE [dbo].[edit_new_gyxx]
@xgydm varchar(16),
@endGydm varchar(16),
@xgymc varchar(30),
@otherName varchar(30),
@bmGroupCode varchar(16),
@xbzsl integer,
@xzylx varchar(2),
@gyOrder integer,
@costDay decimal(3,1),
@cutFlag int,
@surfaceFlag int,
@machineFlag int,
@stopFlag int,
@boxFlag int,
@transTime decimal(8,2),
@noPmDevice int,
@gylbmc varchar(16),
@jj varchar(3),
@result varchar(2) output 
as
set @result = '01'
declare @oldGyOrder int
declare @gylbId int
if @endGydm=''
  set @endGydm=null 
set @gylbId=(select top 1 gylbId from pubgylb where gylbmc=@gylbmc) 
if @jj='add' 
 begin
  update pubgyxx set gyOrder = gyOrder + 1 where gyOrder >= @gyOrder  
  insert into pubgyxx(gydm,endGydm,gymc,otherName,bmGroupCode,bzsl,zylx,gyOrder,costDay,
    cutFlag,surfaceFlag,machineFlag,stopFlag,boxFlag,transTime,noPmDevice,gylbId) values 
    (@xgydm,@endGydm,@xgymc,@otherName,@bmGroupCode,@xbzsl,@xzylx,@gyOrder,@costDay,@cutFlag,
    @surfaceFlag,@machineFlag,@stopFlag,@boxFlag,@transTime,@noPmDevice,@gylbId)
     if @@error<>0 
     set @result='0b'
end
if @jj='upe'
   begin
    select @oldGyOrder = gyOrder 
    from pubgyxx 
    where gydm = @xgydm
    update pubgyxx set gyOrder = gyOrder - 1 where gyOrder > @oldGyOrder 
    update pubgyxx set gyOrder = gyOrder + 1 where gyOrder >= @gyOrder 
    update  pubgyxx 
       set gydm=@xgydm,gymc=@xgymc,otherName=@otherName,endGydm=@endGydm,
             bmGroupCode=@bmGroupCode,bzsl=@xbzsl,cutFlag=@cutFlag,surfaceFlag=@surfaceFlag,
             zylx=@xzylx,gyOrder = @gyOrder,costDay = @costDay,
             noPmDevice=@noPmDevice,gylbId=@gylbId,
             machineFlag=@machineFlag,stopFlag=@stopFlag,boxFlag=@boxFlag,transTime=@transTime
     where ltrim(rtrim(gydm))=ltrim(rtrim(@xgydm))
     if @@error<>0 
       set @result='0c'
   end
if @jj='del'
  begin
     delete pubgyxx where ltrim(rtrim(gydm))=ltrim(rtrim(@xgydm))
     if @@error<>0 
       set @result='0e'
     update pubgyxx set gyOrder = gyOrder - 1 where gyOrder > @gyOrder
     if @@error<>0 
       set @result='0d'
  end
 if @@error<>0 
     set @result='0f'
     
  

GO

-- ============================================================
-- dbo.edit_new_MaterilNeed  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================

CREATE PROCEDURE [dbo].[edit_new_MaterilNeed]
@sqdh	varchar(10),
@sqrq	varchar(10),
@sqbm	varchar(10),
@zdrdm	varchar(16),
@cx	int	,
@cldm	varchar(16),
@needReason	varchar(30),
@needQuantity	decimal(10, 3),
@iNote	varchar(100),
@bindWfddbh varchar(1000),
@bindScsb varchar(2000),
@lyyPerson varchar(16),
@monthFlag int ,
@jj varchar(3),
@result char(2) output 
as
set @result='01'
if @jj='add'
begin
  if @cx=1 
  begin
    insert into materialNeedCata(sqdh,sqrq,sqbm,zdrdm,createDate,lastUpdateDate,monthFlag) values 
      (@sqdh,@sqrq,@sqbm,@zdrdm,CONVERT(varchar(30), GETDATE(), 120),CONVERT(varchar(30), GETDATE(), 120),@monthFlag)
    if @@error<>0 
     set @result='00'  
  end
  insert into materialNeedDetails(sqdh,cx,cldm,needReason,needQuantity,iNote,iState,bindWfddbh,bindScsb,lyyPerson) values
  (@sqdh,@cx,@cldm,@needReason,@needQuantity,@iNote,'01',@bindWfddbh,@bindScsb,@lyyPerson)
  if @@error<>0 
   set @result='00'

end
if @jj='upe'
begin
  if @cx=1 
  begin
    update materialNeedCata
      set sqrq=@sqrq,sqbm=@sqbm,lastUpdateDate=CONVERT(varchar(30), GETDATE(), 120),monthFlag=@monthFlag
    where sqdh=@sqdh  
  end
  if exists( select * from materialNeedDetails where sqdh=@sqdh and cx=@cx)
  begin
    update materialNeedDetails
      set cldm=@cldm,needReason=@needReason,needQuantity=@needQuantity,iNote=@iNote,
      bindWfddbh=@bindWfddbh,bindScsb=@bindScsb,lyyPerson=@lyyPerson,
      iState=case when iState='03' then '01' else iState end
    where sqdh=@sqdh
     and cx=@cx
    if @@error<>0 
      set @result='00' 
  end
  else
  begin
   insert into materialNeedDetails(sqdh,cx,cldm,needReason,needQuantity,iNote,iState,bindWfddbh,bindScsb,lyyPerson) values
    (@sqdh,@cx,@cldm,@needReason,@needQuantity,@iNote,'01',@bindWfddbh,@bindScsb,@lyyPerson)
    if @@error<>0 
     set @result='00'
  end
end
if @jj='del'
begin
  delete from materialNeedDetails 
  where sqdh=@sqdh
   and cx=@cx
  if @@error<>0 
   set @result='00'
  if exists( select * from materialNeedDetails where sqdh=@sqdh)
  begin   
    update materialNeedDetails
      set cx=cx-1
    where sqdh=@sqdh 
      and cx>@cx
    if @@error<>0 
     set @result='00'  
  end
  else
  begin
    delete from materialNeedCata
    where sqdh=@sqdh
    if @@error<>0 
     set @result='00'
  end 
  --删除相关订单
  delete materialNeedBindkhdd where sqdh=@sqdh and sqdcx=@cx
  if @@error<>0 
     set @result='00'
  update materialNeedBindkhdd
    set sqdcx=sqdcx-1
  where sqdh=@sqdh 
      and sqdcx>@cx
  if @@error<>0 
     set @result='00'             
  --删除相关设备
  delete materialNeedBindScsb where sqdh=@sqdh and sqdcx=@cx
  if @@error<>0 
     set @result='00'
  update materialNeedBindScsb
    set sqdcx=sqdcx-1
  where sqdh=@sqdh 
      and sqdcx>@cx
  if @@error<>0 
     set @result='00'    
end


 if @@error<>0 
   set @result='00'
 return




GO

-- ============================================================
-- dbo.edit_order_job  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================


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


GO

-- ============================================================
-- dbo.edit_other_sellfee  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================


CREATE PROCEDURE [dbo].[edit_other_sellfee]
@feename              char(16)  ,       --费用名称
@feeperiod            char(1),          --费用周期
@objectcustomer   char(16)  ,         --目标客户
@occurdate           datetime  ,        --发生日期
@feeamount          float(8)    ,         --总金额
@sellerscale          float(8)    ,         --销售员承担比例
@feetype               char(2)   ,         --费用列支类别
@remark                char(30) ,         --备注
@billid                    char(16) ,         --票据号
@iorder                  integer   ,         --行次
@makeoutdate      datetime,         --制单日期
@seller                   char(16),         --销售员
@makeoutperson  char(16),         --制单人
@total_amount      float(8) ,          --总金额
@goodssort          char(16),        --物料类别
@goodstype         char(16),          --型号
@goodscolor        char(16),          --色质

@jj char(3),
@result char(2)  output
 AS
if @jj='add'
  begin
            if @iorder=1  insert into other_sellfee_catalog (billid,makeoutdate,seller,makeoutperson,total_amount) values (@billid,@makeoutdate,@seller,@makeoutperson,@total_amount)
           insert into other_sellfee_details  (feename,feeperiod,objectcustomer,occurdate,feeamount,sellerscale,feetype,remark,billid,iorder,goodssort,goodstype,goodscolor)
               values (@feename,@feeperiod,@objectcustomer,@occurdate,@feeamount,@sellerscale,@feetype,@remark,@billid,@iorder,@goodssort,@goodstype,@goodscolor)
  end
if @jj='upe'
  begin
          if @iorder=1  update other_sellfee_catalog set  makeoutdate=@makeoutdate,seller=@seller,makeoutperson=@makeoutperson,total_amount= @total_amount    where  billid=@billid
        
         if not exists(  select billid from other_sellfee_details where  billid=@billid and iorder=@iorder)
             begin
                insert into other_sellfee_details  (feename,feeperiod,objectcustomer,occurdate,feeamount,sellerscale,feetype,remark,billid,iorder,goodssort,goodstype,goodscolor)
                    values (@feename,@feeperiod,@objectcustomer,@occurdate,@feeamount,@sellerscale,@feetype,@remark,@billid,@iorder,@goodssort,@goodstype,@goodscolor)
            end
            else
            begin
                   update other_sellfee_details set feename=@feename,feeperiod=@feeperiod,objectcustomer=@objectcustomer,occurdate=@occurdate,feeamount=@feeamount, sellerscale=@sellerscale,
                               feetype=@feetype,remark=@remark ,goodssort=@goodssort,goodstype=@goodstype,goodscolor=@goodscolor  where billid=@billid and iorder=@iorder
            end

  end
if @jj='del'
  begin
      delete other_sellfee_details where billid=@billid and iorder=@iorder
      update other_sellfee_details set  iorder=iorder-1 where billid=@billid and iorder>@iorder
      if not exists(  select billid from other_sellfee_details where  billid=@billid)
         delete other_sellfee_catalog where billid=@billid

 end
if @@error<>0 set @result='00'  else set @result='01'
return


GO

-- ============================================================
-- dbo.edit_outDoBill  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================








CREATE PROCEDURE [dbo].[edit_outDoBill]
@billNO varchar(16),
@docBillNo varchar(60),
@billKhdm varchar(16),
@totalAmount decimal(10,2),
@cataNote varchar(100),
@feeFlag int,
@billDate datetime,
@payDate datetime,
@makePerson varchar(16),
@cx int,
@busiKhdm varchar(16),
@sourceType int,
@sourceBillNo varchar(16),
@sourceBillRow int,
@rowAmount decimal(10,2),
@tax decimal(5,2),
@details varchar(100),
@bookDate datetime,
@virtualFlag int,
@jj varchar(3),
@result char(2) output 
as
declare @oldSourceBillNO varchar(16)
declare @oldSourceBillRow int
declare @oldAmount decimal(10,2)
declare @oldSourceType int
declare @oldKhdm varchar(16)
set @result  = '01'
if LEN(RTRIM(ltrim(@billKhdm)))=0 
  set @billKhdm = null
--处理来源的业务数据 
--1委外加工 2采购入库 3模具结算 4期初 5调整
if (@sourceType>0) or (@jj='del') 
begin
  --先取回旧的业务开票数据
  if(@jj='upe' or @jj='del') and exists(select * from outDoBillDet where billNO=@billNO and cx=@cx) 
  begin
    select @oldSourceBillNO=isnull(a.sourceBillNo,''),@oldAmount=isnull(a.Amount,0),
           @oldSourceBillRow=ISNULL(a.sourceBillRow,-1),
           @oldSourceType=ISNULL(a.sourceType,0),
           @oldKhdm=ISNULL(b.billKhdm,'')
    from outDoBillDet a,outDoBillCata b 
    where a.billNO=b.billNO
          and a.billNO=@billNO 
          and a.cx=@cx  
    --采购入库      
    if @oldSourceType=2 
    begin
      --先锁住
      select *
      from clrkdml with(UPDLOCK)
      where rkdh=@oldSourceBillNO
      select *
      from clrkdnr with(UPDLOCK)
      where rkdh=@oldSourceBillNO
            and cx=@oldSourceBillRow
      --更新
      update clrkdml
        set kpje=ISNULL(kpje,0)-@oldAmount
      where rkdh=@oldSourceBillNO 
      update clrkdnr
        set ykpje=ISNULL(ykpje,0)-@oldAmount
      where rkdh=@oldSourceBillNO 
            and cx=@oldSourceBillRow
       
    end 
    --期初
    if @oldSourceType=4 
    begin
      --先锁住
      select *
      from yfkqcye with(UPDLOCK)
      where khdm=@oldKhdm
      --更新
      update yfkqcye
        set ykpje=ISNULL(ykpje,0)-@oldAmount
      where khdm=@oldKhdm 
    end 
    --调整
    if @oldSourceType=5 
    begin
      --先锁住
      select *
      from yfwlztz with(UPDLOCK)
      where djid=@oldSourceBillNO
      --更新
      update yfwlztz
        set kpje=ISNULL(kpje,0)-@oldAmount,kpkhdm=null,kpdate=null
      where djid=@oldSourceBillNO  
    end 
    --运费
    if @oldSourceType=6 
    begin
      --先锁住
      select *
      from carManageDet with(UPDLOCK)
      where djid=@oldSourceBillNO
           and cx=@oldSourceBillRow
      --更新
      update carManageDet
        set kpAmount=ISNULL(kpAmount,0)-@oldAmount,kpkhdm=null,kpdate=null
      where djid=@oldSourceBillNO
         and cx=@oldSourceBillRow  
    end 
    --委外入库 
    if @oldSourceType=1
    begin
      --先锁住
      select *
      from outDoRkdCata with(UPDLOCK)
      where djbh=@oldSourceBillNO
      --更新
      update outDoRkdCata
        set kpje=ISNULL(kpje,0)-@oldAmount,kpkhdm=null,kpdate=null
      where djbh=@oldSourceBillNO  
    end 
    --模具入库 
    if @oldSourceType=3
    begin
      --先锁住
      select *
      from clshdnr with(UPDLOCK)
      where shdh=@oldSourceBillNO
            and cx=@oldSourceBillRow 
      --更新
      update clshdnr
        set ykpje=ISNULL(ykpje,0)-@oldAmount,ykpsl=0
      where shdh=@oldSourceBillNO 
            and cx=@oldSourceBillRow 
    end       
  end
  --更新业务开票数据
   --入库单
   if (@sourceType=2) and (@jj<>'del')
   begin
      --先锁住
      select *
      from clrkdml with(UPDLOCK)
      where rkdh=@oldSourceBillNO
      select *
      from clrkdnr with(UPDLOCK)
      where rkdh=@oldSourceBillNO
            and cx=@sourceBillRow
      --更新
      update clrkdml
        set kpje=ISNULL(kpje,0)+@rowAmount,kpkhdm=@busiKhdm,kpdate=GETDATE()
      where rkdh=@sourceBillNo 
      update clrkdnr
        set ykpje=ISNULL(ykpje,0)+@rowAmount
      where rkdh=@sourceBillNo 
          and cx=@sourceBillRow
       
   end
   --期初
    if (@sourceType=4) and (@jj<>'del') 
    begin
      --先锁住
      select *
      from yfkqcye with(UPDLOCK)
      where khdm=@billKhdm
      --更新
      update yfkqcye
        set ykpje=ISNULL(ykpje,0)+@rowAmount
      where khdm=@billKhdm 
    end 
   --调整
   if (@sourceType=5) and (@jj<>'del')
   begin
      --先锁住
      select *
      from yfwlztz with(UPDLOCK)
      where djid=@oldSourceBillNO
      --更新
      update yfwlztz
        set kpje=ISNULL(kpje,0)+@rowAmount,kpkhdm=@busiKhdm,kpdate=GETDATE()
      where djid=@sourceBillNo  
   end
   --委外入库
   if (@sourceType=1) and (@jj<>'del')
   begin
      --先锁住
      select *
      from outDoRkdCata with(UPDLOCK)
      where djbh=@oldSourceBillNO
      --更新
      update outDoRkdCata
        set kpje=ISNULL(kpje,0)+@rowAmount,kpkhdm=@busiKhdm,kpdate=GETDATE()
      where djbh=@sourceBillNo  
   end
    --模具入库 
    if (@sourceType=3) and (@jj<>'del')
    begin
      --先锁住
      select *
      from clshdnr with(UPDLOCK)
      where shdh=@oldSourceBillNO
            and cx=@oldSourceBillRow 
      --更新
      update clshdnr
        set ykpje=ISNULL(ykpje,0)+@rowAmount,ykpsl=1
      where shdh=@sourceBillNo 
            and cx=@sourceBillRow 
    end 
    --运费 
    if (@sourceType=6) and (@jj<>'del')
    begin
      --先锁住
      select *
      from carManageDet with(UPDLOCK)
      where djid=@sourceBillNo
            and cx=@sourceBillRow 
      --更新
      update carManageDet
        set kpAmount=ISNULL(kpAmount,0)+@rowAmount,kpkhdm=@busiKhdm,kpdate=CONVERT(varchar(30), GETDATE(), 120)
      where djid=@sourceBillNo 
            and cx=@sourceBillRow 
    end            
end 
  
  
if @jj='add' 
 begin
  if @cx=1 
  begin
     insert into outDoBillCata(billNo,docBillNo,totalAmount,cataNote,billDate,payDate,billKhdm,
      makePerson,feeFlag,createDate,lastMakeDate,bookDate,virtualFlag) 
      values (@billNo,@docBillNo,@totalAmount,@cataNote,@billDate,@payDate,@billKhdm,
      @makePerson,@feeFlag,
     CONVERT(varchar(30), GETDATE(), 120),CONVERT(varchar(30), GETDATE(), 120),@bookDate,@virtualFlag
     )
  end
  insert into outDoBillDet(billNO,cx,busiKhdm,sourceType,sourceBillNo,sourceBillRow,details,amount,tax)
  values(@billNO,@cx,@busiKhdm,@sourceType,@sourceBillNo,@sourceBillRow,@details,@rowAmount,@tax)
  if @@error<>0 
   begin
     set @result='00'
     return
   end
 end
 if @jj='upe'
 begin
   if @cx =1 
   begin
     update outDoBillCata
       set  docBillNo=@docBillNo,totalAmount=@totalAmount,cataNote=@cataNote,
            billDate=@billDate,payDate=@payDate,billKhdm=@billKhdm,
            bookDate=@bookDate,virtualFlag=@virtualFlag,
      feeFlag=@feeFlag,lastMakeDate=CONVERT(varchar(30), GETDATE(), 120)
     where billNO=@billNO 
     if @@error<>0 
     begin
       set @result='00'
       return
     end  
   
   end
   if exists(
     select * 
     from outDoBillDet 
     where billNO=@billNO 
           and cx=@cx)
   begin
     update outDoBillDet
       set busiKhdm=@busiKhdm,sourceType=@sourceType,sourceBillNo=@sourceBillNo,
           sourceBillRow=@sourceBillRow,
           details=@details,amount=@rowAmount,tax=@tax
     where billNO=@billNO 
           and cx=@cx
     if @@error<>0 
     begin
       set @result='00'
       return
     end      
   end
   else
   begin
     insert into outDoBillDet(billNO,cx,busiKhdm,sourceType,sourceBillNo,sourceBillRow,details,amount,tax)
      values(@billNO,@cx,@busiKhdm,@sourceType,@sourceBillNo,@sourceBillRow,@details,@rowAmount,@tax)
     if @@error<>0 
     begin
       set @result='00'
       return
     end		
   end        
 end
 if @jj='del'
 begin
   --先锁住
   select *
   from outDoBillDet with(UPDLOCK)
   where billNO=@billNO
   select *
   from outDoBillCata with(UPDLOCK)
   where billNO=@billNO 
   delete from outDoBillDet 
   where billNO=@billNO
         and cx=@cx
   if @@error<>0 
   begin
     set @result='00'
     return
   end
   if exists(
     select * 
     from outDoBillDet
     where billNO=@billNO )
   begin  
      update outDoBillDet
         set cx=cx-1
      where billNO=@billNO 
        and cx>@cx 
      --更新金额
      update outDoBillCata
        set totalAmount = (select SUM(b.Amount) from outDoBillDet b where b.billNO=@billNO)
      where billNO=@billNO        
   end
   else
   begin
     delete from outDobillCata
     where billNO=@billNO  
   end
   if @@error<>0 
   begin
     set @result='00'
     return
   end
 end

 


















GO

-- ============================================================
-- dbo.edit_outDoCapactiyPrice  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================
create PROCEDURE [dbo].[edit_outDoCapactiyPrice]
@contractId int,
@costFlag int,
@cusMaterialFlag int,
@khdm varchar(16),
@wllb varchar(16),
@wlxh varchar(30),
@mzDown decimal(8,2),
@mzUp decimal(8,2),
@iColor varchar(60),
@iLengthDown decimal(8,2),
@iLengthUp decimal(8,2),
@surThickness varchar(60),
@gydm varchar(16),
@bzfs varchar(60),
@startDate datetime,
@endDate datetime,
@price decimal(10, 4),
@taxRate decimal(8, 1),
@jldw int,
@normalCapacity decimal(8, 1),
@maxCapacity decimal(8, 1),
@normalDeliverDays int,
@minDeliverDays int,
@note varchar(60),
@makePerson varchar(16),
@jj varchar(3),
@result char(2) output 
as
set @result='01'
if LTRIM(RTRIM(@khdm))=''
  set @khdm=null

if @jj='add' 
 begin
  insert into outDOcapacityPrice(contractId,costFlag,cusMaterialFlag,wllb,wlxh,icolor,surThickness,mzDown,mzUp,iLengthDown,iLengthUp,gydm,
    bzfs,khdm,startDate,endDate,price,taxRate,jldw,
             normalCapacity,maxCapacity,normalDeliverDays,minDeliverDays,note,makePerson,createDate,lastUpdateDate) values (
             @contractId,@costFlag,@cusMaterialFlag,@wllb,@wlxh,@iColor,@surThickness,@mzDown,@mzUp,@iLengthDown,@iLengthUp,@gydm,
             @bzfs,
             @khdm,@startDate,@endDate,@price,@taxRate,@jldw,
             @normalCapacity,@maxCapacity,@normalDeliverDays,@minDeliverDays,@note,@makePerson,
             CONVERT(varchar(30), GETDATE(), 120),CONVERT(varchar(30), GETDATE(), 120))
  if @@error<>0 
     set @result='05'
end
if @jj='upe'
begin
  update outDoCapacityPrice 
     set costFlag=@costFlag,cusMaterialFlag=@cusMaterialFlag,
      wllb=@wllb,wlxh=@wlxh,icolor=@iColor,surThickness=@surThickness,mzDown=@mzDown,mzUp=@mzUp,
      iLengthDown=@iLengthDown,iLengthUp=@iLengthUp,gydm=@gydm,
      bzfs=@bzfs,khdm=@khdm,startDate=@startDate,endDate=@endDate,
      price=@price,taxRate=@taxRate,jldw=@jldw,normalCapacity=@normalCapacity,maxCapacity=@maxCapacity,
      normalDeliverDays=@normalDeliverDays,minDeliverDays=@minDeliverDays,note=@note,makePerson=@makePerson,
      lastUpdateDate=CONVERT(varchar(30), GETDATE(), 120)
  where contractId = @contractId
  if @@error<>0 
    set @result='06'
            
end
if @jj='del'
begin
  delete from outDoCapacityPrice 
  where contractId=@contractId
  and ISNULL(busiCount,0)<=0
  if @@error<>0 
    set @result='07'

end
GO

-- ============================================================
-- dbo.edit_outDoCkd  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================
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
GO

-- ============================================================
-- dbo.edit_outDoRkd  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================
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



GO

-- ============================================================
-- dbo.edit_prate  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================


CREATE PROCEDURE [dbo].[edit_prate]
@goodscode char(30),
@occurdate   char(7),
@rate   float(8),
@makeoutperson char(30),
@remark   varchar(20),
@jj char(3),
@result char(2) output
 AS
if @jj='add'   
  begin
     insert into productionrate (goodscode,occurdate,rate,makeoutperson,remark) values (@goodscode,@occurdate,@rate,@makeoutperson,@remark)
 end
if @jj='upe'
  begin
      update  productionrate set rate=@rate,makeoutperson=@makeoutperson,remark=@remark where goodscode=@goodscode and occurdate=@occurdate
  end
if @jj='del'
  begin
    delete productionrate where goodscode=@goodscode and occurdate=@occurdate

  end
if @@error<>0 set @result='00' else set @result='01'
return


GO

-- ============================================================
-- dbo.edit_quInfo  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================
CREATE PROCEDURE [dbo].[edit_quInfo]
@wlxh 	varchar(30),
@rowOrder integer,
@iDate char(10),
@mainCus varchar(16),
@keywords varchar(100),
@makePerson varchar(16),
@info varchar(2000),
@initFileName varchar(60),
@ftpFileName varchar(30),
@dealType varchar(20),
@quanType varchar(16),
@gymc varchar(100),
@goodsPh varchar(200),
@dealInfo varchar(2000),
@dealPerson varchar(16),
@badQuan int ,
@totalQuan int,
@riskType varchar(8),
@jj char(3),
@result char(2) output 
as
if @jj='add' 
 begin
  insert into wlQuInfo(wlxh,rowOrder,iDate,mainCus,makePerson,info,dealType,keyWords,initFileName,ftpFileName,createDate,lastUpdateDate,
    quanType,gymc,goodsPh,dealInfo,dealPerson,badQuan,totalQuan,riskType) 
    values (@wlxh,@rowOrder,@iDate,@mainCus,@makePerson,@info,@dealType,@keyWords,@initFileName,@ftpFileName,
    CONVERT(varchar(30), GETDATE(), 120),CONVERT(varchar(30), GETDATE(), 120),@quanType,@gymc,@goodsPh,@dealInfo,@dealPerson,
    @badQuan,@totalQuan,@riskType)
 end
if @jj='upe'
   begin
    update  wlQuInfo 
       set iDate=@iDate,
	   mainCus=@mainCus,
	   makePerson=@makePerson,
	   dealType = @dealType,
       info=@info,
       keyWords=@keywords,
       initFileName=@initFileName,
       ftpFileName=@ftpFileName,
       lastUpdateDate=CONVERT(varchar(30), GETDATE(), 120),
       quanType=@quanType,goodsPh=@goodsPh,dealInfo=@dealInfo,
       dealPerson=@dealPerson,badQuan=@badQuan,totalQuan=@totalQuan,riskType=@riskType
     where wlxh = @wlxh and rowOrder = @rowOrder
     
   end
if @jj='aud' 
begin
  update  wlQuInfo 
       set 
	   dealType = @dealType,
       lastUpdateDate=CONVERT(varchar(30), GETDATE(), 120),
       dealInfo=@dealInfo,
       gymc=@gymc,
       dealPerson=@dealPerson,riskType=@riskType
     where wlxh = @wlxh and rowOrder = @rowOrder
end   
if @jj='del'
  begin
     delete wlQuInfo where wlxh = @wlxh and rowOrder = @rowOrder
  end
 if @@error<>0 
   begin
     set @result='00'
     return
   end
  else
   begin
    set @result='01'
    return
   end

GO

-- ============================================================
-- dbo.edit_rkclcx  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================



CREATE PROCEDURE [dbo].[edit_rkclcx]
@rkdh char(16),
@cldm char(30),
@sl float,
@cx integer,
@csj float,
@jj char(3),
@result char(2) output 
as
declare @oldczms float 
declare @oldczmje float
declare @bzcysl  float   --本张差异数量贡献
declare @bzcyje  float   --本张差异金额贡献
declare @oldsl float
declare @oldcsj float
declare @oldcy  float
declare @oldfhsl float
declare @oldrksl float
declare @oldqcsl float
declare @oldqcje float
declare @oldrkje float
declare @oldlyje float
if @jj='add' --      //新增材料入库单时          -----
 begin
  update clckcy set ydjs=
   case   
    when ydjs+@sl>czms then  czms
    when ydjs+@sl<=czms then ydjs+@sl
   end,
   zcyje=
    case
     when ydjs+@sl<=czms   then zcyje+(@csj/@sl-czmje/czms)*@sl 
     when ydjs+@sl>czms    then zcyje+(@csj/@sl- czmje/czms)*(czms-ydjs)
    end
    where  cldm=@cldm and czms-ydjs>0
 end
if @jj='del' --      //删除材料入库单时   -----
 begin
  --找回差异 
   select @oldsl,@oldcsj from clrkdnr where rkdh=@rkdh and cx=@cx
   select @oldqcsl=isnull(sum(bykcgrsl+bykchssl),0),@oldqcje=isnull(sum(bykcgrje+bykchsje),0) from clpdbnr where rtrim(cldm)=rtrim(@cldm) 
   select @oldrksl=isnull(sum(sl),0),@oldrkje=isnull(sum(csj),0) from clrkdnr where rtrim(cldm)=rtrim(@cldm) and  rkdh<>@rkdh and cx<>@cx and rkdzt<>'02'
   select @oldfhsl=isnull(sum(sl),0),@oldlyje=isnull(sum(csj),0) from clckdnr where rtrim(cldm)=rtrim(@cldm)
   set @oldczms=@oldfhsl-@oldqcsl-@oldrksl --除了本张入库单外的超帐面数
   set @oldczmje=@oldlyje-@oldqcje-@oldrkje
   if @oldczms>0
    begin
     set @bzcyje=(@oldcsj/@oldsl-@oldczmje/@oldczms)
     update clckcy set czms=@oldczms,czmje=@oldczmje,ydjs=ydjs-@oldsl,zcyje=zcyje-@bzcyje where cldm=@cldm
     update clckcy set ydjs=0,zcyje=0,ydjs=0 where ydjs<=0 and cldm=@cldm
   end
end
if @jj='upe' --      //修改材料入库单时   -----
 begin
   --先找回差异 
    select @oldsl,@oldcsj from clrkdnr where rkdh=@rkdh and cx=@cx
    select @oldqcsl=isnull(sum(bykcgrsl+bykchssl),0),@oldqcje=isnull(sum(bykcgrje+bykchsje),0) from clpdbnr where rtrim(cldm)=rtrim(@cldm) 
    select @oldrksl=isnull(sum(sl),0),@oldrkje=isnull(sum(csj),0) from clrkdnr where rtrim(cldm)=rtrim(@cldm) and  rkdh<>@rkdh and cx<>@cx and rkdzt<>'02'
    select @oldfhsl=isnull(sum(sl),0),@oldlyje=isnull(sum(csj),0) from clckdnr where rtrim(cldm)=rtrim(@cldm)
    set @oldczms=@oldfhsl-@oldqcsl-@oldrksl --除了本张入库单外的超帐面数
    set @oldczmje=@oldlyje-@oldqcje-@oldrkje
    if @oldczms>0
     begin
      set @bzcyje=(@oldcsj/@oldsl-@oldczmje/@oldczms)
      update clckcy set czms=@oldczms,czmje=@oldczmje,ydjs=ydjs-@oldsl,zcyje=zcyje-@bzcyje where cldm=@cldm
       update clckcy set ydjs=0,zcyje=0,ydjs=0 where ydjs<=0 and cldm=@cldm
     end
   --找回差异结束
   update clckcy set ydjs=
    case   
     when ydjs+@sl>czms then  czms
     when ydjs+@sl<=czms then ydjs+@sl
    end,
    zcyje=
     case
      when ydjs+@sl<=czms then zcyje+(@csj/@sl-czmje/czms)*@sl 
      when ydjs+@sl>czms  then zcyje+(@csj/@sl- czmje/czms)*(czms-ydjs)
     end
     where  cldm=@cldm and czms-ydjs>0
 end
if @@error<>0
 begin
  set @result='00'
 end
 else
 begin
  set @result='01'
 end







GO

-- ============================================================
-- dbo.edit_rkdgj  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================


CREATE PROCEDURE [dbo].[edit_rkdgj]
@rkdh char(16),
@gjbs  char(2),
@kpkhdm char(16),
@wllx char(2),
@kpdate datetime,
@resuelt char(2) output
 AS
   update clrkdml set gjbs=@gjbs,kpkhdm=@kpkhdm ,wllx=@wllx ,kpdate=@kpdate where rkdh=@rkdh and rkly='01'


if @@error<>0 set @resuelt='00' else set @resuelt='01'
return


GO

-- ============================================================
-- dbo.edit_rkdpldh  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================


CREATE PROCEDURE [dbo].[edit_rkdpldh]
@rkdh char(16),
@dfck char(16),
@cx integer,
@cldm  char(30),   
@wlph char(32),
@sl     float,
@jj char(3),
@result char(2) output 
as
declare @oldpldh char(16)
declare @xsl float
declare @oldhygx char(16)
declare @oldcldm char(30)
declare @pldh char(16)
declare @gydm char(16)
declare @oldcgdh char(16)
if len(rtrim(@wlph))>0 
 begin
  set @gydm=substring(@wlph,charindex('{',@wlph)+1,charindex('}',@wlph)-charindex('{',@wlph)-1)
  set @pldh=substring(@wlph,1,charindex('{',@wlph)-1)
 end
 else
 begin
  set @gydm=''
  set @pldh=''
 end

if @jj='del'
 begin
     update pldnr set ylysl=isnull(ylysl,0)-@sl  where pldh=@pldh and gydm=@gydm and cldm=@cldm end
if @jj='upe'
  begin
     if exists (select rkdh from clrkdnr where rkdh=@rkdh  and cx=@cx) 
          begin
            select @xsl=isnull(sl,0),@oldcgdh=cgdh,@oldcldm=cldm from clrkdnr where rtrim(rkdh)=rtrim(@rkdh) and  rtrim(dfck)=rtrim(@dfck) and cx=@cx
             if charindex('{',@oldcgdh)>0       
                 begin
                  set @oldhygx=substring(@oldcgdh,charindex('{',@oldcgdh)+1,charindex('}',@oldcgdh)-charindex('{',@oldcgdh)-1)
                  set @oldpldh=substring(@oldcgdh,1,charindex('{',@oldcgdh)-1)
                  --修改原配料单
                  update pldnr set ylysl=isnull(ylysl,0)-@xsl  where rtrim(pldh)=rtrim(@oldpldh) and rtrim(gydm)=rtrim(@oldhygx) and rtrim(cldm)=rtrim(@oldcldm)
                 end 
             update pldnr set ylysl=isnull(ylysl,0)+@sl  where rtrim(pldh)=rtrim(@pldh) and rtrim(gydm)=rtrim(@gydm) and rtrim(cldm)=rtrim(@cldm)          end 
         else
          begin
            update pldnr set ylysl=isnull(ylysl,0)+@sl where rtrim(pldh)=rtrim(@pldh) and rtrim(gydm)=rtrim(@gydm) and rtrim(cldm)=rtrim(@cldm)
          end
  end
 if @@error<>0 
   begin
     set @result='00'
     return
   end
  else
   begin
    set @result='01'
    return
   end












GO

-- ============================================================
-- dbo.edit_sailBill  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================



CREATE PROCEDURE [dbo].[edit_sailBill] 
@billId varchar(12),
@billDate varchar(10),
@cusCode varchar(16),
@billMakePerson varchar(16),
@billAmt float,
@billQuantity float,
@billNo varchar(20),
@billRowOrder int,
@rowWeight float,
@rowAmt float,

@sourceBillType varchar(2),
@sourceBillId varchar(12),
@sourceBillRowOrder int,
@billNote varchar(160),
@doType varchar(3),
@result char(2) output
AS
declare @initNoCancelAmt float
declare @errorCount int
declare @oldSourceRow int
declare @oldSourceBillId varchar(12)
declare @oldType varchar(2)
declare @oldAmt float
set @result='00'
set @initNoCancelAmt =null
if exists(select * from pubkhxx a where a.khdm=@cusCode and ISNULL(a.initCancelFlag,0)=1)
begin
  set @initNoCancelAmt=@billAmt
  if @@error<>0 set @result='00' 
end

if @sourceBillType = 'Y'
begin
  ---update tz 
  if @doType ='add' 
  begin
    update wlztz set ykpje = isnull(ykpje,0)+@rowAmt 
    where djid = @sourceBillId
    if @@error<>0 
      set @result='01'
  end
  if @doType = 'upe'
  begin
    --withdraw old data
    select @oldSourceRow=sourceBillRowOrder ,@oldSourceBillId=sourceBillId,@oldAmt=amount,@oldType = sourceType
    from sailBillDet
    where billId=@billId and rowOrder=@billRowOrder
    if @@error<>0 
      set @result='02'
    if @oldType = 'Y' 
    begin
      update wlztz
       set ykpje = isnull(ykpje,0)-@oldAmt 
      where djid = @oldSourceBillId 
      if @@error<>0 
       set @result='03'
    end
    else
    begin
      update xsjsdml set ykpje = isnull(ykpje,0)-abs(@oldAmt)
      where jsdh = @oldSourceBillId
      if @@error<>0 
        set @result='0301'
      update xsjsdnr
        set ykpje = isnull(ykpje,0)-abs(@oldAmt) 
      where jsdh = @oldSourceBillId
          and cx = @oldSourceRow
      if @@error<>0 
        set @result='0302'
    end

    --add new data
    update wlztz set ykpje = isnull(ykpje,0)+@rowAmt 
    where djid = @sourceBillId
    if @@error<>0 
      set @result='04'

  end 
  if @doType = 'del'
  begin
    --withdraw old data
    select @oldSourceRow=sourceBillRowOrder ,@oldSourceBillId=sourceBillId,@oldAmt=amount
    from sailBillDet
    where billId=@billId and rowOrder=@billRowOrder
    if @@error<>0 
      set @result='05'

    update wlztz
      set ykpje = isnull(ykpje,0)-@oldAmt 
    where djid = @oldSourceBillId 
    if @@error<>0 
      set @result='06'

  end  
  if @doType = 'zf'
  begin
    --withdraw old data
    select @oldSourceRow=sourceBillRowOrder ,@oldSourceBillId=sourceBillId,@oldAmt=amount
    from sailBillDet
    where billId=@billId and rowOrder=@billRowOrder
    if @@error<>0 
      set @result='05'

    update wlztz
      set ykpje = isnull(ykpje,0)-@oldAmt 
    where djid = @oldSourceBillId 
    if @@error<>0 
      set @result='06'

  end  

end
else
begin
  -- updata xjsjd
   if @doType ='add' 
  begin
    update xsjsdnr 
      set ykpje = isnull(ykpje,0)+case when thbs='0' then abs(@rowAmt) else @rowAmt end 
    where jsdh = @sourceBillId
          and cx = @sourceBillRowOrder
    if @@error<>0 
      set @result='07'
    update xsjsdml 
      set  ykpje = isnull(ykpje,0)+ case when thbs=0 then abs(@rowAmt) else @rowAmt end 
    where jsdh = @sourceBillId
    if @@error<>0 
      set @result='0701'



  end
  if @doType = 'upe'
  begin
    --withdraw old data
    select @oldSourceRow=sourceBillRowOrder ,@oldSourceBillId=sourceBillId,@oldAmt=amount,@oldType = sourceType
    from sailBillDet
    where billId=@billId and rowOrder=@billRowOrder
    if @@error<>0 
      set @result='08'

    if @oldType = 'Y' 
    begin
      update wlztz
       set ykpje = isnull(ykpje,0)-@oldAmt 
      where djid = @oldSourceBillId 
      if @@error<>0 
       set @result='0801'
    end
    else
    begin
      update xsjsdml 
        set ykpje = isnull(ykpje,0)- case when thbs=0 then  abs(@oldAmt) else @oldAmt end
      where jsdh = @oldSourceBillId
      if @@error<>0 
        set @result='0802'
      update xsjsdnr
        set ykpje = isnull(ykpje,0)-case when thbs=0 then  abs(@oldAmt) else @oldAmt end 
      where jsdh = @oldSourceBillId
          and cx = @oldSourceRow
      if @@error<>0 
        set @result='0803'
    end


    --add new data
    update xsjsdnr 
      set ykpje = isnull(ykpje,0)+ case when thbs=0 then abs(@rowAmt) else @rowAmt end 
    where jsdh = @sourceBillId
          and cx = @sourceBillRowOrder
    if @@error<>0 
      set @result='10'

    update xsjsdml set ykpje = isnull(ykpje,0)+ case when thbs=0 then abs(@rowAmt) else @rowAmt end
    where jsdh = @sourceBillId
    if @@error<>0 
      set @result='1001'

  end 
  if @doType = 'del'
  begin
    --withdraw old data
    select @oldSourceRow=sourceBillRowOrder ,@oldSourceBillId=sourceBillId,@oldAmt=amount
    from sailBillDet
    where billId=@billId and rowOrder=@billRowOrder
    if @@error<>0 
      set @result='11'

    update xsjsdnr
      set ykpje = isnull(ykpje,0)-case when thbs=0 then abs(@oldAmt) else @oldAmt end  
    where jsdh = @oldSourceBillId
          and cx = @oldSourceRow
    if @@error<>0 
      set @result='12'

    update xsjsdml
      set ykpje = isnull(ykpje,0)-case when thbs=0 then  abs(@oldAmt) else @oldAmt end 
    where jsdh = @oldSourceBillId
    if @@error<>0 
      set @result='1201'


  end  
  
  if @doType = 'zf'
  begin
    --withdraw old data
    select @oldSourceRow=sourceBillRowOrder ,@oldSourceBillId=sourceBillId,@oldAmt=amount
    from sailBillDet
    where billId=@billId and rowOrder=@billRowOrder
    if @@error<>0 
      set @result='11'

    update xsjsdnr
      set ykpje = isnull(ykpje,0)-case when thbs=0 then  abs(@oldAmt) else @oldAmt end 
    where jsdh = @oldSourceBillId
          and cx = @oldSourceRow
    if @@error<>0 
      set @result='12'

    update xsjsdml
      set ykpje = isnull(ykpje,0)-case when thbs=0 then abs(@oldAmt) else @oldAmt end 
    where jsdh = @oldSourceBillId
    if @@error<>0 
      set @result='1201'


  end  
  
  
end

if @doType ='add' 
begin
    if @billRowOrder = 1
    begin
	   insert into sailBillCat(billId,makeDate,cusCode,makePerson,amount,quantity,billNo,initNoCancelAmt) 
		values (@billId,@billDate,@cusCode,@billMakePerson,@billAmt,@billQuantity,@billNo,@initNoCancelAmt)
	   if @@error<>0 
          set @result='13'
 
    end else
    begin
      if not exists(select * from sailBillCat where billId = @billId ) 
      begin
		insert into sailBillCat(billId,makeDate,cusCode,makePerson,amount,quantity,billNo,initNoCancelAmt) 
		values (@billId,@billDate,@cusCode,@billMakePerson,@billAmt,@billQuantity,@billNo,@initNoCancelAmt)
		if @@error<>0 
           set @result='13'
      end 

    end 
    insert into sailBillDet(billId,rowOrder,sourceBillId,sourceBillRowOrder,sourceType,iweight,amount,note)
	    values(@billId,@billRowOrder,@sourceBillId,@sourceBillRowOrder,@sourceBillType,@rowWeight,@rowAmt,@billNote)
    if @@error<>0 
          set @result='14'   
end
if @doType = 'upe'
begin
    if not exists(select * from sailBillCat where billId = @billId ) 
   begin
		insert into sailBillCat(billId,makeDate,cusCode,makePerson,amount,quantity,billNo,initNoCancelAmt) 
		values (@billId,@billDate,@cusCode,@billMakePerson,@billAmt,@billQuantity,@billNo,@initNoCancelAmt)
		if @@error<>0 
         		 set @result='13'
    end else
    begin
  	  update sailBillCat
   	 set makeDate =@billDate ,makePerson=@billMakePerson,
   	 amount=@billAmt,quantity=@billQuantity,cusCode = @cusCode,billNo=@billNo,
   	 initNoCancelAmt=case when isnull(sailBillCat.handCancelFlag,0)=1 then initNoCancelAmt else @initNoCancelAmt end
 	 where billId = @billId
   end   

if @@error<>0 
          set @result='15'
  if exists(select * from sailBillDet where billId = @billId and rowOrder = @billRowOrder)
  begin
    update sailBillDet
      set sourceBillId=@sourceBillId,sourceBillRowOrder=@sourceBillRowOrder,
      sourceType=@sourceBillType,iWeight=@rowWeight,amount=@rowAmt,note=@billNote
    where billId=@billId and rowOrder=@billRowOrder
    if @@error<>0 
          set @result='16'  
  end 
  else
  begin
    insert into sailBillDet(billId,rowOrder,sourceBillId,sourceBillRowOrder,sourceType,iWeight,amount,note)
	    values(@billId,@billRowOrder,@sourceBillId,@sourceBillRowOrder,@sourceBillType,@rowWeight,@rowAmt,@billNote) 
    if @@error<>0 
          set @result='17'
  end 
end
if @doType ='del'
begin
  delete from sailBillDet 
  where billId=@billId and rowOrder=@billRowOrder
  if @@error<>0 
          set @result='18'
  if not exists(select * from sailBillDet where billId = @billId )
  begin
    delete from sailBillCat 
    where billId=@billId 
   if @@error<>0 
      set @result='19'
  end 
  else
  begin
    update sailBillDet set rowOrder = rowOrder -1
    where billId=@billId and rowOrder>@billRowOrder
    update sailBillCat 
      set amount = (select SUM(amount) from sailBillDet where billId=@billId)
    where billId = @billId
    
  end
end

GO

-- ============================================================
-- dbo.edit_sbxx  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================
CREATE PROCEDURE [dbo].[edit_sbxx]
@xsbdm varchar(16),
@xsbmc varchar(40),
@xbmdm varchar(16),
@khdm  varchar(16),
@outDoSbFlag integer,
@xsyzt char(2),
@xsjgh  float,
@xyxgh  float,
@xgmsj  datetime, 
@xzzcs  varchar(60),
@xzzdz  varchar(60),
@xwxrx  varchar(16),
@xsbbh  varchar(30),
@stickRadius int,
@maxStickLength int,
@machineLength int,
@pressRemainWeight decimal(8,2),
@middleCutMinLength int,
@middleCutMaxLength int ,
@capacityType int,
@transTime decimal(8,2),
@pmStartDate	date,
@endDate	varchar(10),
@managerCode	varchar(16),
@initCareDate	date,
@careDays	int	,
@sbgg varchar(60),
@sbPosition varchar(60),
@mainParas varchar(60),
@bindSbdm varchar(16),
@jj char(3),
@result char(2) output 
as
if @endDate=''
  set @endDate=null
  
if @jj='add' 
 begin
  insert into pubsbxx(sbdm,sbmc,bmdm,khdm,outDoSbFlag,syzt,sjgh,yxgh,gmsj,zzcs,zzdz,wxrx,sbbh,
   stickRadius,maxStickLength,machineLength,pressRemainWeight,middleCutMinLength,middleCutMaxLength,capacityType,transTime,
   pmStartDate,endDate,managerCode,initCareDate,careDays,sbgg,sbPosition,mainParas,bindSbdm)
     values (@xsbdm,@xsbmc,@xbmdm,@khdm,@outDoSbFlag,@xsyzt,@xsjgh,@xyxgh,@xgmsj,@xzzcs,@xzzdz,@xwxrx,@xsbbh,
     @stickRadius,@maxStickLength,@machineLength,@pressRemainWeight,@middleCutMinLength,@middleCutMaxLength,@capacityType,@transTime,
     @pmStartDate,@endDate,@managerCode,@initCareDate,@careDays,@sbgg,@sbPosition,@mainParas,@bindSbdm)
  if @@error<>0 
   begin
     set @result='00'
     return
   end
  else
   begin
    set @result='01'
    return
   end
 end
else
 begin
  if @jj<>'del'
   begin
    update  pubsbxx set sbdm=@xsbdm,sbmc=@xsbmc,bmdm=@xbmdm,syzt=@xsyzt,
                 sjgh=@xsjgh,yxgh=@xyxgh,gmsj=@xgmsj,zzcs=@xzzcs,
                 stickRadius=@stickRadius,maxStickLength=@maxStickLength,
                 machineLength=@machineLength,pressRemainWeight=@pressRemainWeight,
                 middleCutMinLength=@middleCutMinLength,middleCutMaxLength=@middleCutMaxLength,
                 zzdz=@xzzdz,wxrx=@xwxrx,sbbh=@xsbbh,capacityType=@capacityType,
                 khdm=@khdm,outDoSbFlag=@outDoSbFlag,transTime=@transTime,
                 pmStartDate=@pmStartDate,endDate=@endDate,managerCode=@managerCode,
                 initCareDate=@initCareDate,careDays=@careDays,sbgg=@sbgg,sbPosition=@sbPosition,
                 mainParas=@mainParas,bindSbdm=@bindSbdm
   where ltrim(rtrim(sbdm))=ltrim(rtrim(@xsbdm))
    if @@error<>0
      begin
       set @result='00'
       return
      end
    else
     begin
       set @result='01'
       return
     end
   end
   else 
    begin
     delete pubsbxx where ltrim(rtrim(sbdm))=ltrim(rtrim(@xsbdm))
     if @@error<>0
      begin
       set @result='00'
       return
      end
     else
      begin
        set @result='01'
        return
     end
    end
 end

GO

-- ============================================================
-- dbo.edit_scbz  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================






CREATE PROCEDURE [dbo].[edit_scbz]
@xbzmc varchar(30),
@xbzdm varchar(16),
@xbmdm varchar(16),
@xbzrs integer,
@xbmfzr varchar(16),
@jj char(3),
@result char(2) output 
as
if @jj='add' 
 begin
  insert into pubscbz(bzmc,bzdm,bmdm,bzrs,BMFZR) values (@xbzmc,@xbzdm,@xbmdm,@xbzrs,@xbmfzr)
  if @@error<>0 
   begin
     set @result='00'
     return
   end
  else
   begin
    set @result='01'
    return
   end
 end
else
 begin
  if @jj<>'del'
   begin
    update  pubscbz set bzmc=@xbzmc,bmdm=@xbmdm,bzrs=@xbzrs,bmfzr=@xbmfzr where ltrim(rtrim(bzdm))=ltrim(rtrim(@xbzdm))
    if @@error<>0
      begin
       set @result='00'
       return
      end
    else
     begin
       set @result='01'
       return
     end
   end
   else 
    begin
     delete pubscbz where ltrim(rtrim(bzdm))=ltrim(rtrim(@xbzdm))
     if @@error<>0
      begin
       set @result='00'
       return
      end
     else
      begin
        set @result='01'
        return
     end
    end
 end
















GO

-- ============================================================
-- dbo.edit_sccl  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================


CREATE PROCEDURE [dbo].[edit_sccl]
@cpdm char(30),
@hc integer,
@bzcl float,
@zhcl float,
@bzgs float,
@czgrs integer,
@result char(2) output 
as
update pubcpzpgxb set bzcl=@bzcl,bzgs=@bzgs,czgrs=@czgrs,zhcl=@zhcl where cpdm=@cpdm and hc=@hc
if @@error<>0
  begin
   set @result='00'
  end
 else
  begin
   set @result='01' 
  end
return




GO

-- ============================================================
-- dbo.edit_SchedulDetails  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================


CREATE PROCEDURE [dbo].[edit_SchedulDetails]
@wfddbh varchar(16),
@ddhc integer,
@oldPccx integer,
@newPccx integer,
@iDate datetime,
@syjl char(2),
@tccd float,
@tcbs integer,
@gydm varchar(16),
@sbdm varchar(16),
@schedulQuantity float,
@schedulWeight float,
@iNote  varchar(100),
@totalschedulQuantity float,
@totalschedulWeight float,
@sourceFlag char(1),
@continueFlag char(1),
@SchedulState char(2),
@continueRate float,
@sourcePccx integer,
@jj varchar(3),
@nowGyzt char(2) output,
@result char(2) output
 AS
 declare @tepQuan float
 declare @tepStr varchar(2)
 declare @oldScsb varchar(16)
 declare @oldDate datetime 
 declare @oldschedulWeight float
 declare @oldContineFlag char(1)
 declare @oldStateFlag char(2)
   --反写全部改成支 
-- declare @orderLen float
-- declare @mz float
 --declare @wlxh varchar(16)
-- select @wlxh = rtrim(cpdm)
 --from khddnr
 --where wfddbh = @wfddbh
 --           and cx = @ddhc
-- select @mz = mz
 --from wlmz
 --where wlxh = @wlxh 
 ----

  set @result = '01' 
 if @newPccx = 1
 begin
    --反写全部改成支 
    update khddcpzpgxb 
         set ypcsl = @totalschedulQuantity
    where wfddbh = @wfddbh 
               and ddhc = @ddhc
               and gydm = @gydm
    if @@error<> 0
      set @result = '00'
 end  

if ( @jj = 'del' or @jj = 'upe' ) 
begin
     select  @oldScsb = rtrim(sbdm),@oldDate = iDate,@oldschedulWeight = schedulWeight,
                   @oldContineFlag = isnull(continueFlag,'N'),
                   @oldStateFlag  = isnull(schedulstate,'01')
     from orderSchedulDetails
     where wfddbh = @wfddbh
                and ddhc = @ddhc
                and gydm = @gydm
                and  pccx = @oldPccx
    if @@error<> 0
       set @result = '00' 
  
    if  ( @oldContineFlag = 'N' )  and (@oldStateFlag = '01') 
         update scheduleTotalInfo
             set scheduleWeight = scheduleWeight  - @oldschedulWeight
         where iDate = @oldDate
                  and Gydm = @gydm
                 and scsb =  @oldScsb
       
    if @@error<> 0
      set @result = '00'
 end

 if ( @jj = 'add' or @jj = 'upe' ) and  (@continueFlag = 'N' )  and  ( @SchedulState = '01' )
 begin
     if exists(
       select  Gydm
       from scheduleTotalInfo
       where  iDate = @iDate
                  and Gydm = @gydm
                  and scsb =  @sbdm
     )
     begin
         update scheduleTotalInfo
             set scheduleWeight = scheduleWeight + @schedulWeight
         where iDate = @iDate
                    and Gydm = @gydm
                    and scsb =  @sbdm
     end
     else 
     begin
         insert into scheduleTotalInfo (iDate,Gydm,Scsb,scheduleWeight,finishWeight)
              values (@iDate,@Gydm,@Sbdm,@schedulWeight,0 ) 
     end

 end


 if @jj <> 'del' 
 begin
     if exists( select wfddbh 
                    from orderSchedulDetails
                    where wfddbh = @wfddbh 
                               and ddhc = @ddhc
                               and gydm = @gydm 
                              and pccx = @oldPccx)
     begin
         update orderSchedulDetails 
             set  pccx = @newPccx,  
                    iDate = @iDate  ,syjl = @syjl ,
                    tccd = @tccd ,tcbs = @tcbs ,gydm = @gydm , 
                    sbdm = @sbdm , schedulQuantity = @schedulQuantity ,
                    schedulWeight = @schedulWeight ,iNote = @iNote,
                    sourcePccx  = @sourcePccx,
                    sourceFlag = @sourceFlag,
                    continueFlag = @continueFlag,
                   SchedulState = @SchedulState,
                   continueRate = @continueRate
            where wfddbh = @wfddbh 
                    and ddhc = @ddhc
                    and gydm = @gydm 
                    and pccx = @oldPccx
    end 
    else
    begin
         insert into orderSchedulDetails(wfddbh ,ddhc,pccx,
                           iDate ,syjl ,tccd ,tcbs,gydm , sbdm ,
                           schedulQuantity,schedulWeight,iNote,sourceFlag,continueFlag,SchedulState,continueRate,sourcePccx) 
         values (  @wfddbh ,@ddhc,@newpccx,
                         @iDate ,@syjl ,@tccd ,@tcbs,@gydm , @sbdm ,
                        @schedulQuantity,@schedulWeight,@iNote,@sourceFlag,@continueFlag,@SchedulState,@continueRate,@sourcePccx)
    end 
    if @@error<> 0
      set @result = '00'
end
  if @jj = 'del'
 begin
     delete from orderSchedulDetails
     where  wfddbh = @wfddbh 
                 and ddhc = @ddhc
                 and gydm = @gydm 
                 and pccx = @oldpccx
   if @@error<> 0
      set @result = '00'  
   update orderSchedulDetails
         set pccx = pccx -1
    where wfddbh = @wfddbh 
                 and ddhc = @ddhc
                 and gydm = @gydm 
                 and pccx > @oldpccx
   if @@error<> 0
      set @result = '00'
   update orderSchedulDetails
         set sourcepccx = sourcepccx -1
    where wfddbh = @wfddbh 
                 and ddhc = @ddhc
                 and gydm = @gydm 
                 and sourcepccx > @oldpccx
   if @@error<> 0
      set @result = '00'
  
  if @sourcePccx <> 0 
     update orderSchedulDetails
         set continueFlag = 'N'
      where wfddbh = @wfddbh 
                 and ddhc = @ddhc
                 and gydm = @gydm 
                 and pccx = @sourcePccx
   if @@error<> 0
      set @result = '00'

    update khddnr 
        set gyzt = '01'
    where wfddbh = @wfddbh
               and cx = @ddhc
    if @@error<> 0
      set @result = '00'

 end 

   -- deal order details 
   select  @tepQuan = max(ypcsl)  
   from khddcpzpgxb 
   where wfddbh = @wfddbh
              and ddhc = @ddhc
   if @@error<> 0
      set @result = '00'
   update khddnr 
       set dosl = @tepQuan   --已折算成计单的标准长度
   where wfddbh = @wfddbh 
              and cx = @ddhc
  
  --如果工序下的计划已经全部关闭，则关系表中该工序也关闭
  if not exists(
    select wfddbh 
    from orderschedulDetails 
    where rtrim(wfddbh) = rtrim(@wfddbh)
               and ddhc = @ddhc 
               and isnull(schedulState,'01') = '01'
               and gydm = @gydm
  )
 begin
     update khddcpzpgxb
         set istate = '02'
     where wfddbh = @wfddbh
                and ddhc = @ddhc
                and gydm = @gydm
 end
 else
 begin
   update khddcpzpgxb
     set istate = '01'
   where wfddbh = @wfddbh
         and ddhc = @ddhc
         and gydm = @gydm
 end 


 if @@error<> 0
    set @result = '00'

  -- deal order gyzt  
  if exists(
     select wfddbh 
     from khddcpzpgxb
     where rtrim(wfddbh) = rtrim(@wfddbh)
                and ddhc = @ddhc
                and isnull(ypcsl,0) = 0
                and isnull(istate,'01') = '01'
    )
     set @tepStr = '02'       
 else
    set @tepStr = '03'

  if @@error<> 0
    set @result = '00'
  
  update khddnr 
      set gyzt = @tepStr
  where wfddbh = @wfddbh
             and cx = @ddhc  

  set @nowGyzt = @tepStr 

 if @@error<> 0
    set @result = '00'

 return

GO

-- ============================================================
-- dbo.edit_sclzfk  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================


CREATE PROCEDURE  [dbo].[edit_sclzfk]
@rkdh char(16),
@rkdcx integer,
@newlkbh   char(4),
@result char(2)  output
 AS
update clrkdnr set lkbh=@newlkbh where rkdh=@rkdh and cx=@rkdcx and rkly='02'
if @@error<>0 set @result='00'  else set @result='01'
return


GO

-- ============================================================
-- dbo.edit_shd  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================



CREATE PROCEDURE [dbo].[edit_shd]
@shdh varchar(16),
@cx integer,
@gys varchar(16),
@rksj datetime,
@zje float,
@ck varchar(16),
@ms varchar(10),
@zdr varchar(16),
@jsr varchar(10),
@djlx varchar(6),
@cldm varchar(30),
@wlgg varchar(50),
@sl float,
@dj float,
@csj float,
@je float,
@se float,
@tax float,
@ph varchar(16),
@cgdh varchar(360),
@bz varchar(40),
@fjhm varchar(30),
@ysqx varchar(11),
@jj char(3),
@result char(2) output
AS
declare @i integer
declare @upsl float
declare @oldsl char(16)
declare @nowcgdh  varchar(360)
declare @startp integer
declare @endp integer
declare @passcgdh char(16)
declare @passsl float
declare @passcx integer
declare @oldcgdh varchar(360)
set @result = '01'
if @jj='add' 
     begin  
          if len(ltrim(@ph))>0 --搜索批号的唯一性
             begin
                if exists (select * from clshdnr where cldm=@cldm and ph=@ph and len(rtrim(ltrim(@ph)))>4)
                   and ( not exists(select * from mjsyjl where cldm=@cldm and mjbh=@ph and mjzt='03')  ) 
                     begin
                        set @result='03' 
                        return
                     end
             end                
          if @cx=1  
              begin
                insert into clshdml(shdh,gysdm,rksj,je,dfck,rkms,jsr,djlx,zdr,fjhm) values(@shdh,@gys,@rksj,@zje,@ck,@ms,@jsr,@djlx,@zdr,@fjhm)
                if @@error <> 0 set @result ='10'
              end
          insert into clshdnr(shdh,gysdm,cldm,wlgg,sl,dj,csj,je,tax,se,dfck,cx,ph,cgdh,bz,ysqx,ykpsl) 
              values(@shdh,@gys,@cldm,@wlgg,@sl,@dj,@csj,@je,@tax,@se,@ck,@cx,@ph,@cgdh,@bz,@ysqx,0)
          if @@error <> 0 set @result ='11'
          if len(@cgdh)>0  --处理采购单号
                begin
                             --格式为'<0001#90=1><0002#80=2><0003#3=3><0004#64=2><0005#550=3>' #前面表示采购单号，后面表示数量,=表示次序
                         set @endp=0
                         set @i=1
                         while @i<=len(rtrim(ltrim(@cgdh)))
                              begin
                                    set @i=@i+1
                                    if SUBSTRING(@cgdh,@i,1)='>' --发现END
                                        begin
                                             set @startp=@endp+1         --获取点信息:收货单号，数量，行次序
                                             set @endp=@i
                                             set @nowcgdh=SUBSTRING(@cgdh,@startp+1,@endp-@startp-1)
                                             set @passcgdh=substring(@nowcgdh,1,CHARINDEX('#',@nowcgdh)-1)
                                             set @passsl=substring(@nowcgdh,CHARINDEX('#',@nowcgdh)+1,CHARINDEX('=',@nowcgdh)-CHARINDEX('#',@nowcgdh)-1)  
                                             set @passcx=substring(@nowcgdh,CHARINDEX('=',@nowcgdh)+1,len(@nowcgdh)-CHARINDEX('=',@nowcgdh))  
                                             --开始动作
                                             update cljhcgdnr set shsl=isnull(shsl,0)+@passsl where ltrim(rtrim(cgdh))=@passcgdh and cx=@passcx
                                             if @@error <> 0 set @result ='04'
                                        end
                              end
                end

   end
if @jj='upe'
   begin    
          if len(ltrim(@ph))>0 --搜索批号的唯一性
             begin
                if exists (select * from clshdnr where  cldm=@cldm and ph=@ph and shdh<>@shdh)
                     begin
                        set @result='03' 
                        return
                     end
             end                           
           if @cx=1  
                begin
                   update  clshdml set shdh=@shdh,gysdm=@gys,rksj=@rksj,je=@zje,dfck=@ck,rkms=@ms
                           ,jsr=@jsr,djlx=@djlx,zdr=@zdr,fjhm=@fjhm where shdh=@shdh
                   if @@error <> 0 set @result ='05'
                end
           --取回采购计划
           
           if exists( select * from clshdnr where shdh=@shdh and cx=@cx )
               begin
                     select @oldcgdh=cgdh from clshdnr where shdh=@shdh and cx=@cx 
                     if len(@oldcgdh)>0 --处理采购单号
                          begin
                                          --格式为'[0001#90_1][0002#80_2][0003#3_3][0004#64_2][0005#550_3]' #前面表示采购单号，后面表示数量,_表示次序
                                 set @endp=0
                                 set @i=1
                                 while @i<=len(rtrim(ltrim(@oldcgdh)))
                                     begin
                                           set @i=@i+1
                                           if SUBSTRING(@oldcgdh,@i,1)='>' --发现END
                                                begin
                                                     set @startp=@endp+1         --获取点信息:收货单号，数量，行次序
                                                     set @endp=@i
                                                     set @nowcgdh=SUBSTRING(@oldcgdh,@startp+1,@endp-@startp-1)
                                                     set @passcgdh=substring(@nowcgdh,1,CHARINDEX('#',@nowcgdh)-1)
                                                     set @passsl=substring(@nowcgdh,CHARINDEX('#',@nowcgdh)+1,CHARINDEX('=',@nowcgdh)-CHARINDEX('#',@nowcgdh)-1)  
                                                     set @passcx=substring(@nowcgdh,CHARINDEX('=',@nowcgdh)+1,len(@nowcgdh)-CHARINDEX('=',@nowcgdh))  
                                                     --开始动作
                                                     update cljhcgdnr set shsl=isnull(shsl,0)-@passsl where ltrim(rtrim(cgdh))=@passcgdh and cx=@passcx
                                                     if @@error <> 0 set @result ='06'
                                                 end
                                     end
                        end  --取回结束
                        update clshdnr set shdh=@shdh,gysdm=@gys,cldm=@cldm,wlgg = @wlgg,
                            sl=@sl,dj=@dj,csj=@csj,je=@je,tax=@tax,se=@se,dfck=@ck,cx=@cx,ph=@ph,cgdh=@cgdh,bz=@bz,ysqx=@ysqx
                               where shdh=@shdh and cx=@cx
                        if @@error <> 0 set @result ='07'
             end
             else  
              insert into clshdnr(shdh,gysdm,cldm,wlgg,sl,dj,csj,je,tax,se,dfck,cx,ph,cgdh,bz,ysqx,ykpsl)
              values(@shdh,@gys,@cldm,@wlgg,@sl,@dj,@csj,@je,@tax,@se,@ck,@cx,@ph,@cgdh,@bz,@ysqx,0)       
           if @@error <> 0 set @result ='08'
          --处理采购单号
            if len(@cgdh)>0  
                begin
                             --格式为'[0001#90_1][0002#80_2][0003#3_3][0004#64_2][0005#550_3]' #前面表示采购单号，后面表示数量,_表示次序
                         set @endp=0
                         set @i=1
                         while @i<=len(rtrim(ltrim(@cgdh)))
                              begin
                                    set @i=@i+1
                                    if SUBSTRING(@cgdh,@i,1)='>' --发现END
                                        begin
                                             set @startp=@endp+1         --获取点信息:收货单号，数量，行次序
                                             set @endp=@i
                                             set @nowcgdh=SUBSTRING(@cgdh,@startp+1,@endp-@startp-1)
                                             set @passcgdh=substring(@nowcgdh,1,CHARINDEX('#',@nowcgdh)-1)
                                             set @passsl=substring(@nowcgdh,CHARINDEX('#',@nowcgdh)+1,CHARINDEX('=',@nowcgdh)-CHARINDEX('#',@nowcgdh)-1)  
                                             set @passcx=substring(@nowcgdh,CHARINDEX('=',@nowcgdh)+1,len(@nowcgdh)-CHARINDEX('=',@nowcgdh))  
                                             --开始动作
                                             update cljhcgdnr set shsl=isnull(shsl,0)+@passsl where ltrim(rtrim(cgdh))=@passcgdh and cx=@passcx
                                             if @@error <> 0 set @result ='09' 

                                       end
                              end
                end

   end





if @@error<>0  set @result='00'




GO

-- ============================================================
-- dbo.edit_sheet  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================


CREATE PROCEDURE [dbo].[edit_sheet]
@sheetid integer,
@sheetname  char(30),
@sheettitle char(300),
@sheetsql   text,
@jj char(3),
@result char(2) output
AS
declare @maxsheetid integer
if @jj='add'
    begin
     select @maxsheetid=max(sheetid) from customersheet
     if @maxsheetid is null set @maxsheetid=1 else set @maxsheetid=@maxsheetid+1     
     insert customersheet (sheetid,sheetname,sheettitle,sheetsql) values (@maxsheetid,@sheetname,@sheettitle,@sheetsql)
    end
if @jj='upe'
    begin
      update customersheet set sheetname=@sheetname,sheettitle=@sheettitle,sheetsql=@sheetsql where sheetid=@sheetid
    end

if @jj='del'
    begin
      delete customersheet where sheetid=sheetid
    end
if @@error<>0 set @result='00' else set @result='01' 
return






GO

-- ============================================================
-- dbo.edit_sheetuseperson  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================


CREATE PROCEDURE [dbo].[edit_sheetuseperson]
@sheetid integer,
@sheetuseperson char(16),
@jj char(3),
@result char(2) output 
as
if @jj='add'
  begin
    update customersheet set sheetuseperson=ltrim(rtrim(sheetuseperson))+'<'+ltrim(rtrim(@sheetuseperson))+'>' where @sheetid=sheetid
  end
if @jj='del'
  begin
    update customersheet set sheetuseperson=substring(ltrim(rtrim(sheetuseperson)),1,charindex('<'+ltrim(rtrim(@sheetuseperson))+'>',ltrim(rtrim(sheetuseperson)))-1)+
         substring(ltrim(rtrim(sheetuseperson)),charindex('<'+ltrim(rtrim(@sheetuseperson))+'>',ltrim(rtrim(sheetuseperson)))+len(ltrim(rtrim(@sheetuseperson)))+2,len(ltrim(rtrim(sheetuseperson)))-charindex('<'+ltrim(rtrim(@sheetuseperson))+'>',ltrim(rtrim(sheetuseperson)))+len(ltrim(rtrim(@sheetuseperson)))-1)
      where @sheetid=sheetid
  end


if @@error<>0 set @result='00' else set @result='01'

return


GO

-- ============================================================
-- dbo.edit_thjl  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================


CREATE PROCEDURE [dbo].[edit_thjl] 
@thdh varchar(16),
@yythdh varchar(16),
@khdm char(16),
@thrq datetime,
@zzl  float(8),
@zzs  float(8),
@zje  float(8),
@zdr  char(16),
@cpdm varchar(16),
@iLength float(8),
@iColor varchar(60),
@cx   integer,
@sl   float(8),
@hssl float(8),
@twyy char(2) ,
@xgbh1 char(16),
@xgbh2 char(16),
@czddj float(8),
@clyj  varchar(50) ,--处理意见
@bz   char(30),
@syjl char(2),
@jj   char(3),
@result char(2) output
AS
declare @oldsl float(8)
declare @oldhssl float(8)
declare @oldczddj float(8)
declare @oldsyjl char(2)
 set @result='01'
if @jj='add'
  begin
    if @cx=1 
       begin
           insert thjlml(thdh,yythdh,thrq,zdr,khdm,zzl,zje ,zzs) values (@thdh,@yythdh,@thrq,@zdr,@khdm,@zzl,@zje,@zzs)
          if @@error<>0    set @result='00'
       end    
    insert thjlnr (thdh,cx,cpdm,iLength,iColor,sl,hssl,twyy,xgbh1,xgbh2,czddj,clyj,bz,syjl) values (@thdh,@cx,@cpdm,@iLength,@iColor,@sl,@hssl,@twyy,@xgbh1,@xgbh2,@czddj,@clyj,@bz,@syjl)
   if @@error<>0    set @result='00'
  end
if @jj='upe' 
  begin
    if @cx=1
       begin
          update thjlml set thrq=@thrq,yythdh=@yythdh,zdr=@zdr,khdm=@khdm,zzl=@zzl,zje=@zje,zzs=@zzs where thdh=@thdh
         if @@error<>0    set @result='00'
       end  
     if exists(select thdh from thjlnr where thdh=@thdh and cx=@cx)
        update thjlnr 
           set cpdm=@cpdm,iColor = @iColor ,iLength = @iLength ,sl=@sl,hssl=@hssl,
                  twyy=@twyy,xgbh1=@xgbh1,xgbh2=@xgbh2,czddj=@czddj,clyj=@clyj,bz=@bz,syjl=@syjl where thdh=@thdh and cx=@cx
       else
         insert thjlnr (thdh,cx,cpdm,iLength,iColor,sl,hssl,twyy,xgbh1,xgbh2,czddj,clyj,bz,syjl) values (@thdh,@cx,@cpdm,@iLength,@iColor,@sl,@hssl,@twyy,@xgbh1,@xgbh2,@czddj,@clyj,@bz,@syjl)
    if @@error<>0    set @result='00'  

end
if @jj='del'
  begin
      select @oldsl=sl,@oldhssl=hssl,@oldczddj=czddj,@oldsyjl=syjl from thjlnr where thdh=@thdh and cx=@cx  
      delete thjlnr where thdh=@thdh and cx=@cx
      update thjlnr set cx=cx-1 where cx>@cx and thdh=@thdh
      if not exists(select thdh from thjlnr where thdh=@thdh )
           delete thjlml where thdh=@thdh
          else
             update thjlml set zzl=zzl-@oldsl,zzs=zzs-@oldhssl,zje=zje-case when @oldsyjl='01' then @oldsl*@oldczddj else @oldhssl*@oldczddj end where thdh=@thdh
   if @@error<>0    set @result='00' 
end
if @jj='dal'
  begin
     delete thjlnr where thdh=@thdh
     delete thjlml where thdh=@thdh

  end

if @@error<>0    set @result='00'

return


GO

-- ============================================================
-- dbo.edit_wastAlRk  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================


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



GO

-- ============================================================
-- dbo.edit_wastOut  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================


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

GO

-- ============================================================
-- dbo.edit_wjgbl  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================


CREATE PROCEDURE [dbo].[edit_wjgbl]
@jgdh char(16),
@jgdcx integer,
@cx integer,
@wldm char(30),
@jhsl float,
@hssl float,
@xhde float,
@sfdxjgf char(2),
@bz char(30),
@jj char(3),
@result char(2) output
AS
if @jj='add'
  begin
    insert wljgbl (jgdh,jgdcx,cx,wldm,jhsl,hssl,xhde,sfdxjgf,bz,fssl) values
                 (@jgdh,@jgdcx,@cx,@wldm,@jhsl,@hssl,@xhde,@sfdxjgf,@bz,0)
  end
if @jj='upe' 
  begin
   if exists( select jgdh from wljgbl where jgdh=@jgdh and jgdcx=@jgdcx and cx=@cx )
             update wljgbl set jgdh=@jgdh,jgdcx=@jgdcx,cx=@cx,wldm=@wldm,
                       jhsl=@jhsl,hssl=@hssl,xhde=@xhde,sfdxjgf=@sfdxjgf,bz=@bz
                      where  jgdh=@jgdh and jgdcx=@jgdcx and cx=@cx
         else
             insert wljgbl (jgdh,jgdcx,cx,wldm,jhsl,hssl,xhde,sfdxjgf,bz,fssl) values
                 (@jgdh,@jgdcx,@cx,@wldm,@jhsl,@hssl,@xhde,@sfdxjgf,@bz,0)
  end
if @jj='del'
  begin
     delete wljgbl   where  jgdh=@jgdh and jgdcx=@jgdcx and cx=@cx
     update wljgbl set cx=cx-1 where cx>@cx and jgdh=@jgdh and jgdcx=@jgdcx
  end
if @@error<>0 set @result='00' else set @result='01'
return


GO

-- ============================================================
-- dbo.edit_wlfl  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================


CREATE PROCEDURE [dbo].[edit_wlfl]
@rkdh char(16),
@cx integer,
@jj char(3),
@result char(2) output
AS
 if @jj='add'
     update clrkdnr set sffl='02'  where rkdh=@rkdh and cx=@cx and rkly='02'
 if @jj='del'
         update clrkdnr set sffl='01'  where rkdh=@rkdh and cx=@cx and rkly='02'
 if @@error<>0 
    set @result='00'
  else
   set @result='01'
 return


GO

-- ============================================================
-- dbo.edit_wlk  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================
CREATE PROCEDURE [dbo].[edit_wlk]
@pjid varchar(16),
@inputBankAccNumber varchar(60),
@outputBankAccNumber varchar(60),
@khdm varchar(16),
@pjhm varchar(30),
@je   float,
@bz   char(2),
@hl   float,
@detail varchar(50),
@jsr  varchar(16),
@zdr  varchar(16),
@fsrq datetime,
@pjzl varchar(2),
@wllx varchar(2),
@yeswlkhl varchar(1),
@nonAcc int,
@accType int,
@payDate varchar(10),
@billBankName varchar(100),
@billPjid varchar(200),
@changeSourcePjid varchar(16),
@jj   varchar(3),
@result varchar(2) output
AS
declare @oldChangeSourcePjId varchar(16)
declare @oldAmount float
declare @oldPjids varchar(200)
declare @oldInputBankAccNumber varchar(60)
declare @initNoCancelAmt float
set @initNoCancelAmt=null
set @khdm=LTRIM(RTRIM(@khdm))
if LEN(LTRIM(rtrim(@payDate)))=0 
  set @payDate=null
if LEN(ltrim(rtrim(@khdm)))=0  
  set @khdm  = null
if LEN(ltrim(rtrim(@inputBankAccNumber)))=0  
  set @inputBankAccNumber  = null
if LEN(ltrim(rtrim(@outputBankAccNumber)))=0  
  set @outputBankAccNumber  = null
if exists(select * from pubkhxx a where a.khdm=@khdm and ISNULL(a.initCancelFlag,0)=1)
begin
  set @initNoCancelAmt=@je*case when @inputBankAccNumber is not null then 1 else -1 end
  if @@error<>0 set @result='00' 
end  
--非承兑支付，不需要原始承兑汇票  
if @outputBankAccNumber<>'001' and @outputBankAccNumber<>'002' 
  set @billPjid =''
--非承兑收入，不需要到付日期、承兑行  
if @inputBankAccNumber<>'001' and @inputBankAccNumber<>'002' 
begin
  set @payDate=null
  set @billBankName=null
end   
set @result='01'  
if @jj='add'
  begin
    insert into hkhl (pjid,importBankAccNumber,outputBankAccNumber,khdm,pjhm,
                      je,bz,hl,detail,jsr,zdr,fsrq,pjzl,wllx,yeswlkhl,
                      auditState,lastMakeDate,nonAcc,accType,payDate,storeFlag,billBankName,billPjid,initNoCancelAmt
                      ,changeSourcePjid) values
                     (@pjid,@inputBankAccNumber,@outputBankAccNumber,@khdm,@pjhm,
                     @je,@bz,@hl,@detail,@jsr,@zdr,@fsrq,@pjzl,'01',@yeswlkhl,'00',
                     CONVERT(varchar(30), GETDATE(), 120),@nonAcc,@accType,@payDate,
                     case when @inputBankAccNumber in ('001','002') then 1 else 0 end,@billBankName,@billPjid,
                     @initNoCancelAmt,@changeSourcePjid)
  end
if @jj='upe' or @jj='del' 
begin
  --先取回旧的承兑票据
  select @oldPjids=ISNULL(billPjid,''),@oldInputBankAccNumber=isnull(importBankAccNumber,''),
      @oldAmount=isnull(je,0),@oldChangeSourcePjId = isnull(changeSourcePjid,'')
  from hkhl
  where pjid=@pjid
  if @@error<>0 set @result='00' 
  if LTRIM(RTRIM(isnull(@oldPjids,'')))<>'' 
  begin
    update hkhl
     set storeFlag=1
    where charindex('['+LTRIM(rtrim(pjid))+']',@oldPjids)>0 
    if @@error<>0 set @result='00' 
  end
  --先取回找零的金额
  if LTRIM(RTRIM(@oldChangeSourcePjId))<>''
  begin
    update hkhl
     set changedAmt = ISNULL(changedAmt,0)-@oldAmount
    where pjid=@oldChangeSourcePjId  
    if @@error<>0 set @result='00' 
  end 
end  
if @jj='upe'
  begin
    update  hkhl 
      set importBankAccNumber=@inputBankAccNumber,
          outputBankAccNumber=@outputBankAccNumber,
          khdm=@khdm,pjhm=@pjhm,je=@je,bz=@bz,hl=@hl,yeswlkhl=@yeswlkhl,
          detail=@detail,jsr=@jsr,zdr=@zdr,fsrq=@fsrq,pjzl=@pjzl,
          billBankName=@billBankName,billPjid=@billPjid,
          nonAcc=@nonAcc,accType=@accType,
          payDate=@payDate,
          initNoCancelAmt= case when isnull(hkhl.handCancelFlag,0)=1 then initNoCancelAmt else @initNoCancelAmt end,
          lastMakeDate = CONVERT(varchar(30), GETDATE(), 120),
          changeSourcePjid=@changeSourcePjid
    where pjid=@pjid 
    if @@error<>0 set @result='00' 
    --如果原来不是承兑账户，修改成承兑账号，那么库存标志改成是
    if  (@oldInputBankAccNumber<>'001' and @oldInputBankAccNumber<>'002') and 
        (@InputBankAccNumber='001' or @inputBankAccNumber='002')
    begin
      update hkhl 
         set storeFlag=1
      where pjid=@pjid  
      if @@error<>0 set @result='00'    
    end
    else
    begin
      if (@InputBankAccNumber<>'001' and @inputBankAccNumber<>'002') 
      begin
        update hkhl 
           set storeFlag=0
         where pjid=@pjid  
         if @@error<>0 set @result='00'
      end
    end    
  end
--更改承兑库存  
if @jj='add' or @jj='upe'
begin
  if LTRIM(RTRIM(isnull(@billPjid,'')))<>'' 
  begin
    update hkhl
     set storeFlag=0
    where charindex('['+LTRIM(rtrim(pjid))+']',@billPjid)>0 
    if @@error<>0 set @result='00' 
  end
  --更改找零
  if LTRIM(RTRIM(@changeSourcePjid))<>''
  begin
    update hkhl
     set changedAmt = ISNULL(changedAmt,0)+@je
    where pjid=@changeSourcePjid  
    if @@error<>0 set @result='00' 
  end
end  
if @jj='del'
  begin
   delete hkhl where pjid=@pjid and wllx=@wllx
   --删除用承兑汇票支持的明细
   delete hkhlHonourDet where pjid=@pjid
  end
if @@error<>0 set @result='00' 
return



GO

-- ============================================================
-- dbo.edit_wlkqcye  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================


CREATE PROCEDURE [dbo].[edit_wlkqcye]
@khdm char(16),
@zmye float,
@wjsye float,
@bz char(2),
@hl float,
@wllx char(2),
@jj char(3),
@result char(2) output
AS
if @jj='add'
 begin
  insert wlkqcye (khdm,zmye,wjsye,bz,hl,wllx) values (@khdm,@zmye,@wjsye,@bz,@hl,@wllx)
 end
if @jj='upe'
  begin
   update wlkqcye set zmye=@zmye,wjsye=@wjsye,bz=@bz,hl=@hl,wllx=@wllx where khdm=@khdm
  end
if @jj='del'
  begin
   delete wlkqcye where khdm=@khdm
  end
if @@error<>0 set @result='00' else set @result='01'
return




GO

-- ============================================================
-- dbo.edit_wlmz  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================

CREATE PROCEDURE  [dbo].[edit_wlmz]
@wlxh varchar(30),
@pTestFlag int, 
@wlmc varchar(60),
@wllb varchar(16),
@mz decimal(8,4),
@productWeight decimal(8,4),
@produceLength decimal(8,2),
@produceLengthError varchar(30),
@bestTccd decimal(8,2),
@comBestTccd decimal(8,2),
@bestTccdError varchar(30),
@fixLength decimal(8,2),
@fixLengthError varchar(30),
@mjsize varchar(60),
@bz varchar(100),
@zdr varchar(16), 
@endupdate datetime,
@zlong float,
@produceHeight decimal(9,2),
@produceWidth decimal(9,2),
@mjdm varchar(30),
@objectwldm varchar(30),
@khdm  varchar(16),
@khcpmc  varchar(60),
@khmjbh  varchar(60),
@hdcpl decimal(8,2),
@qcRate decimal(8,2),
@hdmjfy integer,
@hjzt char(2),
@iState char(1),
@bzcl float,
@yd varchar(20),
@ageing varchar(20),
@productFun varchar(60),
@iColor varchar(60),
@sourceType int,
@bjcz varchar(2),
@cutBegin decimal(8,1),
@cutEnd decimal(8,1),
@firstSbdm  varchar(16),
@secondSbdm  varchar(16),
@thirdSbdm  varchar(16),
@bzfs varchar(30),
@perBoxCount int,
@czbq varchar(2),
@modelRolCount int,
@fixtureLength decimal(8,2),
@qcTools varchar(60),
@gtCount integer,
@sameWlhx varchar(30),
@tracMjbh varchar(100),
@blankTieGrap int,
@unBlankTieGrap int,
@cutGrap int,
@jj char(3),
@result  char(2) output
AS
set @result='01'
if len(ltrim(rtrim(@khdm)))=0 or ltrim(rtrim(@khdm)) = 'null'
begin
   set @khdm = null;
end;
if len(ltrim(rtrim(@firstSbdm)))=0 or ltrim(rtrim(@firstSbdm)) = 'null'
begin
   set @firstSbdm = null;
end;
if len(ltrim(rtrim(@secondSbdm)))=0 or ltrim(rtrim(@secondSbdm)) = 'null'
begin
   set @secondSbdm = null;
end;
if len(ltrim(rtrim(@thirdSbdm)))=0 or ltrim(rtrim(@thirdSbdm)) = 'null'
begin
   set @thirdSbdm = null;
end;
set @wlxh=UPPER(@wlxh)
if @jj='add'
  begin
    insert into czrz(xname,partname,xdatetime,czlx,cs1,cs2,cs3,cs4,cs5)
     values (@zdr,'产品工程',getdate(),'增加',@wlxh,@wlmc,@produceLength,@bestTccd,@fixLength)
     if @@error<>0 
       set @result='0B' 
   insert into wlmz(wlxh,pTestFlag,wlmc,wllb,mz,productWeight,fixLength,fixLengthError,mjsize,bz,zdr,endupdate,zlong,mjdm,objectwldm 
    ,khdm, khcpmc, khmjbh,hdcpl,qcRate, hdmjfy,hjzt,iState,bzcl,
     yd,ageing,bestTccd,comBestTccd,bestTccdError,
     productFun,iColor,sourceType,bjcz,cutBegin,cutEnd,firstSbdm,secondSbdm,
     thirdSbdm,bzfs,perBoxCount,czbq,produceWidth,produceHeight,modelRolCount,
     fixtureLength,produceLength,produceLengthError,qcTools,gtCount,sameWlxh,tracmjbh,blankTieGrap,unBlankTieGrap,cutGrap) values
  (@wlxh ,@pTestFlag,@wlmc,@wllb  ,@mz,@productWeight,@fixLength,@fixLengthError ,@mjsize,@bz ,@zdr ,@endupdate,@zlong,@mjdm,@objectwldm,
   @khdm, @khcpmc, @khmjbh,@hdcpl,@qcRate, @hdmjfy ,@hjzt,@istate,
   @bzcl,@yd,@ageing,@bestTccd,@comBestTccd,@bestTccdError,@productFun,
   @iColor,@sourceType,@bjcz,@cutBegin,@cutEnd,@firstSbdm,
   @secondSbdm,@thirdSbdm,@bzfs,@perBoxCount,@czbq,@produceWidth,@produceHeight,@modelRolCount,
   @fixtureLength,@produceLength,@produceLengthError,@qcTools,@gtCount,@sameWlhx,@tracMjbh,@blankTieGrap,@unBlankTieGrap,@cutGrap)
   if @@error<>0 set @result='0C' 
  end
if @jj='upe'
  begin
    insert into czrz(xname,partname,xdatetime,czlx,cs1,cs2,cs3,cs4,cs5)
     values (@zdr,'产品工程',getdate(),'编辑',@wlxh,
       (select wlmc from wlmz where wlxh=@wlxh),
       (select produceLength from wlmz where wlxh=@wlxh),
       (select bestTccd from wlmz where wlxh=@wlxh),
       (select fixLength from wlmz where wlxh=@wlxh))
  if @@error<>0
     set @result='0D' 
     
   update wlmz
   set wlmc=@wlmc, wllb=@wllb,mz=@mz ,pTestFlag=@pTestFlag,
    productWeight=@productWeight,produceLength=@produceLength,produceLengthError=@produceLengthError,
    bestTccd = @bestTccd,comBestTccd=@comBestTccd,bestTccdError=@bestTccdError,
    fixLength=@fixLength,fixLengthError=@fixLengthError,
    mjsize=@mjsize,bz=@bz,tracMjbh=@tracMjbh,
    zdr=@zdr ,endupdate=@endupdate,zlong=@zlong ,mjdm=@mjdm,
    objectwldm=@objectwldm, khdm=@khdm, khcpmc=@khcpmc, khmjbh=@khmjbh, 
    --hdcpl=@hdcpl,qcRate=@qcRate,取消这里更新，又欠料表端更新
     hdmjfy=@hdmjfy,hjzt = @hjzt ,
    iState = @istate , bzcl = @bzcl ,yd = @yd ,modelRolCount=@modelRolCount,
    fixtureLength=@fixtureLength,
    produceWidth=@produceWidth,produceHeight=@produceHeight,
	ageing = @ageing,
	productFun=@productFun,
    iColor = @iColor,sourceType=@sourceType,bjcz = @bjcz ,cutBegin = @cutBegin,cutEnd=@cutEnd,
    firstSbdm=@firstSbdm,secondSbdm=@secondSbdm,thirdSbdm=@thirdSbdm,bzfs=@bzfs,
    perBoxCount=@perBoxCount,czbq=@czbq,qcTools=@qcTools,gtCount=@gtCount,sameWlxh=@sameWlhx,
    blankTieGrap=@blankTieGrap,unBlankTieGrap=@unBlankTieGrap,cutGrap=@cutGrap
   where wlxh=@wlxh 
   if @@error<>0 set @result='00' else set @result='01'
  end
if @jj='del'
  begin
    insert into czrz(xname,partname,xdatetime,czlx,cs1,cs2,cs3,cs4,cs5)
     values (@zdr,'产品工程',getdate(),'删除',@wlxh,
       (select wlmc from wlmz where wlxh=@wlxh),
       (select produceLength from wlmz where wlxh=@wlxh),
       (select bestTccd from wlmz where wlxh=@wlxh),
       (select fixLength from wlmz where wlxh=@wlxh))
  if @@error<>0
     set @result='0D' 
   delete wlPmNo where wlxh=rtrim(@wlxh) and rtrim(pmno)='normalPmno'
   if @@error<>0
     set @result='0e'
   delete wlmz where wlxh=@wlxh 
   if @@error<>0
     set @result='0g'
 end
 
return









GO

-- ============================================================
-- dbo.edit_wlpd  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================


CREATE PROCEDURE [dbo].[edit_wlpd]
@cldm char(30),
@cfck char(16),
@pkpylb char(1),
@sl  float(8),
@hssl float(8),
@dj  float(8),
@tzkjqj char(6),
@zdr char(16),
@zdrq datetime,
@bz char(30),
@jj char(3),
@result char(2) output
AS
if @jj='add'
   begin
     insert into wlpdjl(cldm,cfck,pkpylb,sl,hssl,dj,tzkjqj,zdr,zdrq,bz) values (@cldm,@cfck,@pkpylb,@sl,@hssl,@dj,@tzkjqj,@zdr,@zdrq,@bz)
     insert into czrz(xname,partname,xdatetime,czlx,cs1,cs2,cs3,cs4,cs5)
     values (@zdr,'物料盘点盘亏',getdate(),'增加',@cldm,'仓库'+rtrim(ltrim(@cfck)),'数量'+cast (@sl as char(30)),'类别:'+@pkpylb,'期间:'+@tzkjqj)
   end
if @jj='upe'
   begin
     update wlpdjl set pkpylb=@pkpylb,sl=@sl,hssl=@hssl,dj=@dj,zdr=@zdr,zdrq=@zdrq,bz=@bz     
          where cldm=@cldm and tzkjqj=@tzkjqj and cfck=@cfck
     if exists(select * from wlpdjl where cldm=@cldm and tzkjqj=@tzkjqj and cfck=@cfck )     
        insert into czrz(xname,partname,xdatetime,czlx,cs1,cs2,cs3,cs4,cs5)
        values (@zdr,'物料盘点盘亏',getdate(),'修改',@cldm,'仓库'+rtrim(ltrim(@cfck)),'数量'+cast (@sl as char(30)),'类别:'+@pkpylb,'期间:'+@tzkjqj)
   end
if @jj='del'
  begin
    delete wlpdjl where tzkjqj=@tzkjqj and cfck=@cfck and cldm=@cldm
    insert into czrz(xname,partname,xdatetime,czlx,cs1,cs2,cs3,cs4,cs5)
     values (@zdr,'物料盘点盘亏',getdate(),'删除',@cldm,'仓库'+rtrim(ltrim(@cfck)),'期间:'+@tzkjqj,'','')
  end
if @@error<>0  set @result='00' else set @result='01'


GO

-- ============================================================
-- dbo.edit_wlxhTotalFinished  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================
CREATE PROCEDURE [dbo].[edit_wlxhTotalFinished]
@doType varchar(3),
@flowVouId varchar(10),
@flowVouCx int,
@sbdm varchar(16),
@finishDate date,
@wlxh varchar(30),
@pmno varchar(60),
@iLength float,
@iColor varchar(60),
@gydm varchar(16),
@importGydm varchar(16),
@cataOutPutBmdm varchar(16),
@cataImportBmdm varchar(16),
@sourcePosition varchar(16),
@quantity int,
@qaState int,
@outDoFlag int,
@result varchar(2) output
AS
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
 declare @pmPrjDate date
set @result='01'




--01取回旧的的产量
if (@doType<>'add')
begin
  if @outDoFlag=0
  begin
	  select @oldPmno=ISNULL(pmno,''),@oldStorePosition=isnull(storePosition,''),
		  @oldDate = finishDate ,   @oldgydm = isnull(gydm,''),@oldImportGydm=ISNULL(importGydm,''),
		  @oldscsb = isnull(scsb,'') ,   @oldQuantity = isnull(quantity,0) ,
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
		  @oldQaState=ISNULL(qaState,'')
	  from  produceFinishDetails with(nolock)
	  where flowVouId = @flowVouId
		 and  flowVouCx = @flowVouCx
  end
  else
  begin
    select @oldPmno=ISNULL(a.pmno,''),@oldStorePosition='',
		  @oldDate = b.fsrq ,   @oldgydm = isnull(a.gydm,''),@oldImportGydm=isnull(a.gydm,''),
		  @oldscsb = 
		    isnull((select top 1 s1.sbdm
                    from pubsbxx s1,pubsbGy s2
                    where s1.sbdm=s2.sbdm
                     and ISNULL(s1.outDoSbFlag,0)=1
                     and s2.gydm=a.gydm
                     and s1.khdm=b.gysdm),'') ,   
		  
		  
		  @oldQuantity = isnull(a.iQuantity,0) ,
		  @oldWeight = ISNULL(a.iWeight,0) ,@oldLength = a.iLength,
		  @oldDdColor = a.iColor,
		  @oldModelFunction ='' ,
		  @oldStickLen =0,
		  @oldStickQuantity = 0,
		  @oldStickDiameter=0,
		  @oldMjbh = '',
		  @oldWldm=ISNULL(a.cpdm,''),
		  @oldCataImportBmdm=ISNULL(b.bmdm,''),
		  @oldCataOutputBmdm=ISNULL(b.bmdm,''),
		  @oldSourcePosition='',
		  @oldQaState=case when a.scrapFlag=0 then 0   --合格
		                   when a.scrapFlag=1 then 2   --报废
		                   when a.scrapFlag=2 then 1   --不良
		                   when a.scrapFlag is null then 0
		              end
	  from  outDoRkDetails a with(nolock) 
	    ,outDoRkdCata b 
	  where a.djbh=b.djbh
	    and a.djbh = @flowVouId
		and  a.cx = @flowVouCx
  end
  
  --获取产量何时联动计划，,取最小的排产日期
  select @pmPrjDate=isnull(min(a.prjDate),'2099-01-01')
  from wlxhPmPrjCata a with(NOLOCK)
    left join wlPmNo aa
      on a.wlxh=aa.wlxh
       and a.pmno=case when aa.pmNO='normalPmno' then '' else aa.pmNO end 
  where 
    exists(
      select *
      from wlPmNo s1
      where s1.wlxh=a.wlxh
       and case when s1.pmNO='normalPmno' then '' else s1.pmNO end=@oldPmno
       and case when ISNULL(s1.samePmno,'')='' then ISNULL(s1.pmNO,'') else s1.samePmno end=
         case when ISNULL(aa.samePmno,'')='' then ISNULL(aa.pmNO,'') else aa.samePmno end
   ) and a.wlxh=@oldWldm
   and ( a.gydm=@oldgydm or a.gydm in (select sonGydm from gyBase s2 where s2.fatherGydm=@oldgydm))

  
     
  if @@error <> 0 
       set @result = 'P7'

  --获得旧生产工序的工序锯切性质是：否精锯
  select @oldGyCutFlag =cutFlag
  from pubgyxx 
  where gydm = @oldgydm
  if @@error <> 0
  begin 
    set @result = 'P8'
    return 
  end
  --get old order details add by 2007.06.11
  select @oldddLength = fixLength,@cutFlag = cutFlag,@khddColor=iColor 
  from wlPmNo with(nolock) 
  where wlxh=@oldWldm
    and pmNO=case when @oldPmno='' then 'normalPmno' else @oldPmno end
  if @@error <> 0 
  begin
    set @result = 'P9'
    return 
  end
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
 
  if @oldCataImportBmdm=@oldCataOutputBmdm
     and @oldSourcePosition=''
     and @oldgydm=@oldImportGydm
     and cast(@oldDate as date)>=@pmPrjDate
     and @oldQaState<>2
  begin 
    set @oldQuantity =  
         case when @oldddLength = 0 or @oldGyCutFlag = 1 
              then @oldQuantity --组合件订单长度是0,或者锯切工艺
              else
              --非组合件
                      --一倍长没扎丝痕
                case when  round(@oldLength+0.001,2) = round(@oldddLength+0.001,2)  then @oldQuantity 
                     --1倍长有扎丝痕(l理论是15，放宽到30)
                     when round(@oldLength+0.001,2) > round(@oldddLength+0.001,2) and round(@oldLength+0.001,2) <= round(@oldddLength+0.001,2)+100 
                       then  @oldQuantity
                   --多倍长
                     when  round(@oldLength+0.001,2) > round(@oldddLength+0.001,2)+100  then  
                        case when charindex('坯料',@oldDdColor)>0 then @oldQuantity*floor((@oldLength-40)/(@oldddLength+5))
                             else @oldQuantity*floor((@oldLength-80)/(@oldddLength+5))
                        end
                     when  round(@oldLength+0.001,2) < round(@oldddLength+0.001,2)  then   @oldQuantity             
                end
         end
  end
  --有作业令才增加
  if  cast(@oldDate as date)>=@pmPrjDate
    and @oldQaState<>2
    and @oldCataImportBmdm=@oldCataOutputBmdm
    and @oldSourcePosition=''
    and @oldgydm=@oldImportGydm
  begin
    --没有就增加
    if not exists(select * 
      from wlxhFinishedQuan s1 
      where s1.wlxh=@oldWldm
       and s1.pmno=@oldPmno
       and s1.gydm=@oldgydm
       and s1.sbdm=@oldscsb)
    begin
      insert into wlxhFinishedQuan(wlxh,pmno,gydm,quantity,sbdm) values(
        @oldWldm,@oldPmno,@oldgydm,@oldQuantity*(-1),@oldscsb)
      if @@error <> 0
      begin 
        set @result = 'S1'
        return 
      end
    end
    else
    begin
      update wlxhFinishedQuan
        set quantity=ISNULL(quantity,0)-ISNULL(@oldQuantity,0)
      where wlxh=@oldWldm
       and pmno=@oldPmno
       and gydm=@oldgydm
       and sbdm=@oldscsb
      if @@error <> 0
      begin 
        set @result = 'S2'
        return 
      end  
    end
  end 
end
if (@doType='del')
begin
  return 
end
--02增加新的
--获取产量何时联动计划,取最小的排产日期
  select @pmPrjDate=isnull(min(a.prjDate),'2099-01-01')
  from wlxhPmPrjCata a with(NOLOCK)
    left join wlPmNo aa with(nolock) 
      on a.wlxh=aa.wlxh
       and a.pmno=case when aa.pmNO='normalPmno' then '' else aa.pmNO end
  where exists(
      select *
      from wlPmNo s1
      where s1.wlxh=a.wlxh
       and  case when s1.pmNO='normalPmno' then '' else s1.pmNO end=@Pmno
       and case when ISNULL(s1.samePmno,'')='' then ISNULL(s1.pmNO,'') else s1.samePmno end=
         case when ISNULL(aa.samePmno,'')='' then ISNULL(aa.pmNO,'') else aa.samePmno end
   ) 
   and a.wlxh=@wlxh
   and ( a.gydm=@gydm or a.gydm in (select sonGydm from gyBase s2 where s2.fatherGydm=@gydm))
   
select @oldGyCutFlag =cutFlag
from pubgyxx with(nolock)
where gydm = @gydm
if @@error <> 0
begin 
  set @result = 'S3'
  return 
end
--get old order details add by 2007.06.11
select @oldddLength = fixLength,@cutFlag = cutFlag,@khddColor=iColor 
from wlPmNo with(nolock)
where wlxh=@wlxh
and pmNO=case when @pmno='' then 'normalPmno' else @pmno end
if @@error <> 0 
begin
  set @result = 'S4'
  return 
end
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
set @oldQuantity=0 
if @cataImportBmdm=@cataOutputBmdm
 and @sourcePosition=''
 and @gydm=@ImportGydm
 and cast(@finishDate as date)>=@pmPrjDate
 and @qaState<>2
begin 
  set @oldQuantity =  
     case when @oldddLength = 0 or @oldGyCutFlag = 1 
          then @quantity --组合件订单长度是0,或者锯切工艺
          else
          --非组合件
                  --一倍长没扎丝痕
            case when  round(@iLength+0.001,2) = round(@oldddLength+0.001,2)  then @quantity 
                 --1倍长有扎丝痕(l理论是15，放宽到30)
                 when round(@iLength+0.001,2) > round(@oldddLength+0.001,2) and round(@iLength+0.001,2) <= round(@oldddLength+0.001,2)+100 
                   then  @quantity
               --多倍长
                 when  round(@iLength+0.001,2) > round(@oldddLength+0.001,2)+100  then  
                    case when charindex('坯料',@khddColor)>0 then @quantity*floor((@iLength-40)/(@oldddLength+5))
                         else @quantity*floor((@iLength-80)/(@oldddLength+5))
                    end
                 when  round(@iLength+0.001,2) < round(@oldddLength+0.001,2)  then @quantity             
            end
     end
end
--有作业令才且大于指定日期的增加
if @cataImportBmdm=@cataOutputBmdm
 and @sourcePosition=''
 and @gydm=@ImportGydm
 and cast(@finishDate as date)>=@pmPrjDate
 and @qaState<>2
begin
  --没有就增加
  if not exists(select * 
    from wlxhFinishedQuan s1 
    where s1.wlxh=@wlxh
     and s1.pmno=@pmno
     and s1.gydm=@gydm
     and s1.sbdm=@sbdm)
  begin
    insert into wlxhFinishedQuan(wlxh,pmno,gydm,quantity,sbdm) values(
      @wlxh,@pmno,@gydm,@oldQuantity,@sbdm)
    if @@error <> 0
    begin 
      set @result = 'P8'
      return 
    end
  end
  else
  begin
    update wlxhFinishedQuan
      set quantity=ISNULL(quantity,0)+ISNULL(@oldQuantity,0)
    where wlxh=@wlxh
     and pmno=@pmno
     and gydm=@gydm
     and sbdm=@sbdm
    if @@error <> 0
    begin 
      set @result = 'P8'
      return 
    end  
  end
end 



GO

-- ============================================================
-- dbo.edit_wlztz  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================



CREATE PROCEDURE [dbo].[edit_wlztz]
@djid char(16),
@khdm char(16),
@zdrq datetime,
@zdr  char(16),
@weight float,
@je   float,
@yy   char(2),
@bz   varchar(200),
@wllx char(1),
@payDate datetime,
@jj   char(3),
@result char(2) output 
AS
if @jj='add'
    insert wlztz(djid,khdm,zdrq,zdr,iWeight,je,yy,wllx,bz,payDate) values (@djid,@khdm,@zdrq,@zdr,@weight,@je,@yy,@wllx,@bz,@payDate)
if @jj='upe'
    update wlztz 
    set khdm=@khdm,zdrq=@zdrq,zdr=@zdr,je=@je,yy=@yy, wllx=@wllx,bz=@bz ,payDate = @payDate,
        iWeight=@weight 
    where djid=@djid and wllx=@wllx 
if @jj='del' 
    delete wlztz where djid=@djid  and wllx=@wllx
if @@error<>0  set @result='00' else set @result='01'
return





GO

-- ============================================================
-- dbo.edit_xsfhdnr  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================


CREATE PROCEDURE [dbo].[edit_xsfhdnr]
@xsfhdh varchar(16),
@cx integer,
@fhrq date,
@khdm varchar(16),
@bmdm varchar(16),
@jsrdm varchar(16),
@zbz  varchar(30),
@zdrdm varchar(16),
@bz    varchar(30),
@materialFlag int,
@wldm varchar(30),
@pmno varchar(60),
@iColor varchar(60),
@iLength float,
@fhsl float,
@hssl float,
@js   integer,
@yjssl float,
@xsydm varchar(16),
@ddbh  varchar(16),
@ddhc integer,
@jhfhdh varchar(16),
@jhfhdhc integer,
@fhjg  float,
@carno varchar(16),
@shfs char(2),
@syjl  char(2),
@thbs  char(1),
@sourceType int,
@jj    char(3),
@result char(2) output
AS
declare @hasLock int
declare @oldwldm varchar(60)
declare @oldpmno varchar(60)
declare @xxsl float
declare @oldddbh varchar(16)
declare @oldddhc integer
declare @oldfhsl float
declare @oldhssl float
declare @oldthbs char(1)
declare @passsl float
declare @oldMaterialFlag int
set @xxsl=0
set @result = '01'
set @hasLock = 0
--减少库存
if (@jj='add' or @jj='upe') and (@materialFlag=0)
begin
  --是否有库存,如果有更新,如果没有新增
  if exists(
    select * 
    from wlGyStore
    where gydm='009'
      and wlxh=@wldm
      and pmno=@pmno)
  begin
    --先锁住
    select *
    from wlGyStore with (UPDLOCK)
    where gydm='009'
      and wlxh=@wldm
      and pmno=@pmno
    if @@error<>0  
       set @result ='4w'
    set @hasLock=1 
    --减少
    update wlGyStore
      set quantity=quantity-@hssl*case when @thbs='0' then 1 else -1 end
    where gydm='009'
      and wlxh=@wldm
      and pmno=@pmno
    if @@error<>0  
      set @result ='5w'
  end 
  else
  begin
    --插入
    insert into wlGyStore(wlxh,pmno,gydm,quantity) values
    (@wldm,@pmno,'009',@hssl*(-1)*case when @thbs=0 then 1 else -1 end)
    if @@error<>0  
      set @result ='1d'
  end
end
--归还旧的发货的库存
if @jj='del' or @jj='upe'
begin
  --如果有就操作，因为此2个状态下可能没有值
  if exists(
     select *
     from xsfhdnr a
     where a.xsfhdh=@xsfhdh
       and a.cx=@cx
    )
  begin
    select @oldwldm=a.wldm,@oldpmno=a.pmno,@oldhssl=a.hssl,@oldthbs=b.thbs,@oldMaterialFlag=materialFlag
    from xsfhdnr a,xsfhdml b
    where a.xsfhdh=b.xsfhdh
       and  a.xsfhdh=@xsfhdh
       and a.cx=@cx
    if ISNULL(@oldMaterialFlag,-1)=0 
    begin
      if exists(
         select * 
         from wlGyStore
         where gydm='009'
           and wlxh=@oldwldm
           and pmno=@oldpmno)
      begin
        --防止重复锁
        if (@oldpmno<>@pmno) 
           or (@oldwldm<>@wldm) 
           or (@hasLock=0) 
        begin
          select *
          from wlGyStore with (UPDLOCK)
          where gydm='009'
            and wlxh=@oldwldm
            and pmno=@oldpmno
        end
        if @@error<>0  
          set @result ='1c' 
        --归还库存
        update wlGyStore
          set quantity=quantity+@oldhssl*case when @oldthbs='0' then 1 else -1 end
        where gydm='009'
          and wlxh=@oldwldm
          and pmno=@oldpmno
        if @@error<>0  
          set @result ='2c' 
      end
      else
      begin
        --插入
        insert into wlGyStore(wlxh,pmno,gydm,quantity) values 
         (@oldwldm,@oldpmno,'009',@oldhssl*case when @oldthbs=0 then 1 else -1 end)
        if @@error<>0  
          set @result ='3d' 
    
      end 
    end   
  end
end
if @jj='add' 
begin
  if @cx=1 
  begin
    insert xsfhdml (xsfhdh,fhrq,khdm,bmdm,jsrdm,bz,zdrdm,carno,shfs,thbs,sourceType)
          values  (@xsfhdh,@fhrq,@khdm,@bmdm,@jsrdm,@zbz,@zdrdm,@carno,@shfs,@thbs,@sourceType)
    if @@error<>0  
      set @result ='1w'
  end
  if len(ltrim(rtrim(@ddbh)))>0  --处理相关订单内容                    --2
  begin
    update khddnr 
      set sjfhsl = isnull(sjfhsl,0)+@fhsl*case when @thbs='1' then -1 else 1 end,
        sjfhhssl=isnull(sjfhhssl,0)+@hssl*case when @thbs='1' then -1 else 1 end 
    where ltrim(rtrim(wfddbh))=@ddbh and cx=@ddhc
    if @@error<>0  
      set @result ='2w'                     
  end   --2更新结束
  insert xsfhdnr (xsfhdh,cx,bz,materialFlag,wldm,pmno,icolor,iLength,fhsl,hssl,js,yjssl,xsydm,ddbh,
 	 ddhc,fhjg,syjl,jhfhdh,jhfhdhc)
     values  (@xsfhdh,@cx,@bz,@materialFlag,@wldm,@pmno,@icolor,@iLength,@fhsl,@hssl,@js,0,
              @xsydm,@ddbh,@ddhc,@fhjg,@syjl,@jhfhdh,@jhfhdhc)           
  if @@error<>0  
      set @result ='3w' 
  
end
if @jj='upe'
begin
  --先取回发货计划单数据中实际发货数量
  select @oldddbh=ltrim(rtrim(a.ddbh)), @oldddhc = a.ddhc ,@oldfhsl =a.fhsl ,@oldhssl =a.hssl,
       @oldthbs=b.thbs
  from xsfhdnr a,xsfhdml b  
  where a.xsfhdh=b.xsfhdh and a.cx=@cx and a.xsfhdh=@xsfhdh
  if @@error<>0  
    set @result ='6w' 
  if @cx=1
  begin
    update xsfhdml set fhrq=@fhrq,khdm=@khdm,sourceType=@sourceType,
                 bmdm=@bmdm,jsrdm=@jsrdm,bz=@zbz,zdrdm=@zdrdm,shfs=@shfs,carno=@carno,thbs=@thbs 
    where xsfhdh=@xsfhdh 
    if @@error<>0  
      set @result ='7w'        
  end
  if not exists (select xsfhdh from xsfhdnr where xsfhdh=@xsfhdh and cx=@cx)
  begin
    insert xsfhdnr (xsfhdh,cx,bz,materialFlag,wldm,pmno,icolor,iLength,fhsl,hssl,js,yjssl,xsydm,
		ddbh,ddhc,fhjg,syjl,jhfhdh,jhfhdhc)
        values  (@xsfhdh,@cx,@bz,@materialFlag,@wldm,@pmno,@icolor,@iLength,@fhsl,@hssl,@js,0,@xsydm,
        @ddbh,@ddhc,@fhjg,@syjl,@jhfhdh,@jhfhdhc)           
    if @@error<>0  
      set @result ='8w'      
    if len(rtrim(@ddbh))>0  --处理相关订单内容                   --2
    begin
      update khddnr 
        set sjfhsl=isnull(sjfhsl,0)+@fhsl *case when @thbs='1' then -1 else 1 end,
            sjfhhssl=isnull(sjfhhssl,0)+@hssl *case when @thbs='1' then -1 else 1 end  
      where ltrim(rtrim(wfddbh))=@ddbh and cx=@ddhc
      if @@error<>0  
         set @result ='9w' 
    end   --2更新结束 
  end        
  else 
  begin
    if len(ltrim(rtrim(@oldddbh)))>0  --2取回订单内容
    begin
      update khddnr 
        set sjfhsl=isnull(sjfhsl,0)-isnull(@oldfhsl,0)*case when @oldthbs='1' then -1 else 1 end ,
          sjfhhssl=isnull(sjfhhssl,0)-isnull(@oldhssl,0)*case when @oldthbs='1' then -1 else 1 end
      where ltrim(rtrim(wfddbh))=@oldddbh and cx=@oldddhc
      if @@error<>0  
         set @result ='1a' 
    end
    --再更新
    update xsfhdnr
       set xsfhdh=@xsfhdh,cx=@cx,bz=@bz,materialFlag=@materialFlag,wldm=@wldm,pmno=@pmno,
              iColor = @iColor ,iLength = @iLength ,fhsl=@fhsl,hssl=@hssl,
             js=@js,xsydm=@xsydm,ddbh=@ddbh,ddhc = @ddhc ,fhjg=@fhjg,syjl=@syjl,
             jhfhdh=@jhfhdh,jhfhdhc=@jhfhdhc
    where xsfhdh=@xsfhdh and cx=@cx
    if @@error<>0  
       set @result ='2a' 
    if len(ltrim(rtrim(@ddbh)))>0  --处理相关订单内容                   --2
    begin
      update khddnr 
        set sjfhsl=isnull(sjfhsl,0)+@fhsl*case when @thbs='1' then -1 else 1 end,
        sjfhhssl=isnull(sjfhhssl,0)+@hssl*case when @thbs='1' then -1 else 1 end
      where ltrim(rtrim(wfddbh))=@ddbh and cx=@ddhc
      if @@error<>0  
        set @result ='3a' 
    end   
  end
end
if @jj='del'
begin
  --先取回发货计划单数据中实际发货数量
  select @oldddbh=ltrim(rtrim(ddbh)), @oldddhc = ddhc ,@oldfhsl =fhsl ,@oldhssl =hssl,@oldthbs=b.thbs
  from xsfhdnr a,xsfhdml b
  where a.xsfhdh = b.xsfhdh and a.cx=@cx and a.xsfhdh=@xsfhdh
  if @@error<>0  
     set @result ='4a' 
 
   update khddnr
     set sjfhsl=isnull(sjfhsl,0)-isnull(@oldfhsl,0)*case when @oldthbs='1' then -1 else 1 end ,
       sjfhhssl=isnull(sjfhhssl,0)-isnull(@oldhssl,0)*case when @oldthbs='1' then -1 else 1 end   
   where ltrim(rtrim(wfddbh))=@oldddbh and cx=@oldddhc
   if @@error<>0  
      set @result ='5a' 

  delete xsfhdnr where xsfhdh=@xsfhdh and cx=@cx
  if not exists( select xsfhdh from xsfhdnr where xsfhdh=@xsfhdh  )
  begin
      delete xsfhdml where xsfhdh=@xsfhdh
      if @@error<>0  
         set @result ='6a' 
  end
  else
  begin
       update xsfhdnr set cx=cx-1 where cx>@cx and xsfhdh=@xsfhdh
       if @@error<>0  
               set @result ='7a' 
  end       
end
  
GO

-- ============================================================
-- dbo.edit_xsjsdnr  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================



CREATE PROCEDURE [dbo].[edit_xsjsdnr]
@khdm varchar(16),
@jsrq datetime,
@zdrdm varchar(16),
@bz varchar(40),
@zsl float,
@zje float,
@jsdh varchar(16),
@cx   integer,
@cldm varchar(30),
@iColor varchar(60),
@iLength real,
@sl float,
@hssl float,
@dj float,
@jsjl char(2),
@xsfhdh varchar(16),
@fhdhc integer,
@yesint char(1),
@alreadyf float,
@fkfs char(16),
@jsxs float,
@thbs char(1),
@payDate datetime,
@sourceType int,
@jj char(3),
@result char(2) output
AS
declare @oldfhdhc int
declare @oldfhd  integer
declare @oldQuantity real
declare @oldWeight real
declare @errcount integer
set @errcount=0
if @jj='add' 
begin
      --目录
      if  @cx=1
        begin
          insert xsjsdml (jsdh,khdm,jsrq,zdrdm,bz,zsl,zje,yesint,alreadyf,fkfs,thbs,payDate,sourceType) 
             values (@jsdh,@khdm,@jsrq,@zdrdm,@bz,round(@zsl,2),round(@zje,2),@yesint,@alreadyf,@fkfs,@thbs,@payDate,@sourceType)
          if @@error<>0 set @errcount=1
        end
      insert xsjsdnr (jsdh,cx,cldm, iColor, iLength , sl,hssl,dj,jsjl,xsfhdh , fhdhc , jsxs,thbs) 
         values (@jsdh,@cx,@cldm, @iColor, @iLength , @sl,@hssl,@dj,@jsjl,@xsfhdh, @fhdhc , @jsxs,@thbs)
      if @@error<>0 set @errcount=2
      update xsfhdnr 
         set yjssl=yjssl+@sl ,  yjshssl=yjshssl+@hssl 
      where ltrim(rtrim(xsfhdh))=@xsfhdh
                  and cx=@fhdhc
      if @@error<>0 set @errcount=3
end
if @jj='upe' 
  begin
      --目录
      if  @cx=1 
      begin
           if not exists(select khdm from  xsjsdml where  jsdh=@jsdh )
             insert xsjsdml (jsdh,khdm,jsrq,zdrdm,bz,zsl,zje,yesint,alreadyf,fkfs,thbs,sourceType) 
                values (@jsdh,@khdm,@jsrq,@zdrdm,@bz,round(@zsl,2),round(@zje,2),@yesint,@alreadyf,@fkfs,@thbs,@sourceType)
          else
            update xsjsdml 
               set khdm=@khdm,jsrq=@jsrq,zdrdm=@zdrdm,sourceType=@sourceType,
                     bz=@bz,zsl=round(@zsl,2),zje=round(@zje,2),
                     yesint=@yesint,alreadyf=@alreadyf,fkfs=@fkfs,thbs=@thbs,payDate = @payDate
            where jsdh=@jsdh
           if @@error<>0 set @errcount=4
      end
      if exists( select jsdh from xsjsdnr where jsdh=@jsdh and cx=@cx)
      begin ---ccc    
               select @oldfhd =xsfhdh,@oldfhdhc = fhdhc , @oldWeight = sl , @oldQuantity = hssl
               from xsjsdnr where jsdh=@jsdh and cx=@cx
              
                update xsfhdnr
                    set yjssl=yjssl-@oldWeight ,yjshssl=yjshssl - @oldQuantity
               where ltrim(rtrim(xsfhdh))=@oldfhd  and cx=@oldfhdhc
                if @@error<>0 set @errcount=5
              
                 update xsjsdnr
                   set cldm=@cldm, iColor = @iColor , iLength = @iLength ,
                         sl=@sl,hssl=@hssl,dj=@dj,jsjl=@jsjl,
                         xsfhdh=@xsfhdh, fhdhc = @fhdhc ,jsxs=@jsxs,thbs=@thbs 
               where jsdh=@jsdh and cx=@cx
               if @@error<>0 set @errcount=6
     end   ----ccc
     else
     begin
         insert xsjsdnr (jsdh,cx,cldm, iColor , iLength , sl,hssl,dj,jsjl,xsfhdh, fhdhc , jsxs,thbs) 
           values (@jsdh,@cx,@cldm, @iColor , @iLength ,@sl,@hssl,@dj,@jsjl,@xsfhdh,@fhdhc , @jsxs,@thbs)
          if @@error<>0 set @errcount=7
     end
     if len(@xsfhdh)>0  --处理相关发货单内容
     begin
          update xsfhdnr 
              set yjssl=yjssl+@sl  ,yjshssl=yjshssl+@hssl 
          where ltrim(rtrim(xsfhdh))=@xsfhdh 
                     and cx=@fhdhc
         if @@error<>0 set @errcount=8
     end
  end
if @jj='del'
begin
     select @oldfhd =xsfhdh,@oldfhdhc = fhdhc , @oldWeight = sl , @oldQuantity = hssl
     from xsjsdnr where jsdh=@jsdh and cx=@cx
     update xsfhdnr 
         set yjssl=yjssl-@oldWeight , yjshssl=yjshssl-@oldQuantity
     where ltrim(rtrim(xsfhdh))=@oldfhd and cx=@oldfhdhc
      if @@error<>0 set @errcount=9
     --再删除
     delete xsjsdnr  where  jsdh=@jsdh and cx=@cx
     if @@error<>0 set @errcount=10
     update xsjsdnr set cx=cx-1 where jsdh=@jsdh and cx>@cx
     if @@error<>0 set @errcount=11
     if not exists(select jsdh from xsjsdnr where jsdh=@jsdh) 
     begin        
          delete xsjsdml where jsdh=@jsdh
           if @@error<>0 set @errcount=12
     end
end
if @errcount<>0 set @result= cast(@errcount as varchar) else set @result='01'
return
GO

-- ============================================================
-- dbo.edit_yfkqcye  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================


CREATE PROCEDURE [dbo].[edit_yfkqcye]
@accsetId varchar(16),
@khdm varchar(16),
@zmye float,
@payAmount float,
@wjsye float,
@bz varchar(2),
@hl float,
@wllx varchar(2),
@initAccDate datetime,
@initBillDate datetime,
@iNote varchar(200),
@jj char(3),
@result char(2) output
AS
set @result='01'
if @jj='add'
 begin
  insert yfkqcye (accsetId,khdm,zmye,payAmount,wjsye,bz,hl,wllx,initAccDate,initBillDate,iNote) 
    values (@accsetId,@khdm,@zmye,@payAmount,@wjsye,@bz,@hl,'02',@initAccDate,@initBillDate,@iNote)
  if @@error<>0 set @result='00'
  update pubkhxx 
    set accYfkStartDate=@initAccDate
  where khdm=@khdm  
  if @@error<>0 set @result='00'  
 end
if @jj='upe'
  begin
   update yfkqcye 
     set zmye=@zmye,
         payAmount=@payAmount,
         wjsye=@wjsye,
         bz=@bz,
         hl=@hl,
         wllx='02',
         initAccDate = @initAccDate ,
         initBillDate = @initBillDate,inote=@iNote
   where khdm=@khdm
         and accsetId = @accsetId
   if @@error<>0 set @result='00'      
   update pubkhxx 
    set accYfkStartDate=@initAccDate
  where khdm=@khdm  
  if @@error<>0 set @result='00'      
  end
if @jj='del'
  begin
   delete yfkqcye where khdm=@khdm and accsetId = @accsetId
   if @@error<>0 set @result='00' 
  end
return


GO

-- ============================================================
-- dbo.edit_yfwlztz  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================


CREATE PROCEDURE [dbo].[edit_yfwlztz]
@djid varchar(16),
@khdm varchar(16),
@zdrq datetime,
@zdr  varchar(16),
@je   float,
@yy   varchar(2),
@bz   varchar(200),
@wllx varchar(2),
@jj   varchar(3),
@result varchar(2) output 
AS
if @jj='add'
    insert yfwlztz(djid,khdm,zdrq,zdr,je,yy,wllx,bz) values (@djid,@khdm,@zdrq,@zdr,@je,@yy,@wllx,@bz)
if @jj='upe'
    update yfwlztz set khdm=@khdm,zdrq=@zdrq,zdr=@zdr,je=@je,yy=@yy, wllx=@wllx,bz=@bz 
    where djid=@djid 
if @jj='del' 
    delete yfwlztz where djid=@djid 
if @@error<>0  set @result='00' else set @result='01'
return


GO

-- ============================================================
-- dbo.edit_ygxx  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================


CREATE PROCEDURE [dbo].[edit_ygxx]
@ygdm varchar(16),
@ygxm varchar(10),
@gzsj varchar(10),
@formalDate varchar(10),
@csrq varchar(10),
@xb char(2),
@xl varchar(30),
@ident  varchar(20),
@profession varchar(30),
@politicFace varchar(30),
@jtzz varchar(200),
@nowzz varchar(200),
@lldh varchar(60),
@jjlldh varchar(60),
@jjlxr varchar(60),
@jjlxrgx varchar(60),
@bmdm varchar(16),
@bzdm  varchar(16),
@gydm varchar(16),
@stationId int,
@zw varchar(16),
@yesornotinjob int,
@boongFlag int,--是原住民
@tempResidenceFlag int,--是否有暂住证
@contractFlag int,--合同状态
@contractDate varchar(10),
@contractEndDate varchar(10),--合同结束日期
@contractConDate varchar(10),
@contractConEndDate varchar(10),
@insurance varchar(30),--保险状态
@sbh varchar(60),
@ybh varchar(60),
@gjjh varchar(60),
@baseWages decimal(10,2),
@makePerson varchar(16),
@tempFlag int,
@bindKhdm varchar(16),
@ygxxTips varchar(1000),
@jj char(3),
@result char(2) output 
as
  declare @iDatetime datetime
  set @iDatetime=GETDATE()
  set @result='01'
  if @contractConDate=''
    set @contractConDate = null
  if @contractConEndDate=''
    set @contractConEndDate=null
  
  if @contractDate=''
    set @contractDate = null
  if @formalDate =''
     set @formalDate=null
  if @gzsj = '' 
     set @gzsj = null
  if @gydm =''
     set @gydm  = null
  if @csrq = ''
     set @csrq = null
  if @xl = ''
    set @xl = null
  if @bzdm ='' 
    set @bzdm =null
  if @gydm  = ''
    set @gydm = null
  if @contractEndDate = '' 
    set @contractEndDate = null
  if @jj='add'
  begin 
    insert into pubygxx(ygdm,gzsj,formalDate,ygxm,csrq,xb,xl,ident,profession,politicFace,jtzz,
          nowzz,lldh,jjlldh,bmdm,bzdm,gydm,stationId,zw,yesornotinjob,
			boongFlag,tempResidenceFlag,contractFlag,contractDate,contractEndDate,
			contractConDate,contractConEndDate,insurance,sbh,ybh,gjjh,jjlxr,jjlxrgx,
			baseWages,lastupdate,lastUpdateUser,tempFlag,bindKhdm,ygxxTips)
        values (@ygdm,@gzsj,@formalDate,@ygxm,@csrq,@xb,@xl,@ident,@profession,@politicFace,
        @jtzz,@nowzz,@lldh,@jjlldh,@bmdm,@bzdm,@gydm,@stationId,@zw,@yesornotinjob,
			@boongFlag,@tempResidenceFlag,@contractFlag,@contractDate,@contractEndDate,
			@contractConDate,@contractConEndDate,@insurance,@sbh,@ybh,@gjjh,@jjlxr,@jjlxrgx,@baseWages,
			CONVERT(varchar(30), @iDatetime, 120),@makePerson,@tempFlag,@bindKhdm,@ygxxTips)
    if @@error<>0   
      set @result='00'
    insert into czrz(xname,partname,xdatetime,czlx,cs1,cs2,cs3,cs4,cs5)
       values (@makePerson,'员工信息',@iDatetime,'增加',@ygdm,@bmdm,@ident,@lldh,
         @ygdm+cast((@baseWages-200*datepart(minute,@iDatetime))/(20+datepart(minute,@iDatetime)) as varchar))
     if @@error<>0 
       set @result='0B'   
  end
  if @jj='upe'
  begin
     update  pubygxx set gzsj=@gzsj,formalDate=@formalDate,ygxm=@ygxm,csrq=@csrq,xb=@xb,xl=@xl,ident=@ident,
        profession=@profession,politicFace=@politicFace,contractConDate=@contractConDate,contractConEndDate=@contractConEndDate,
				jtzz=@jtzz,lldh=@lldh,jjlldh=@jjlldh,jjlxr=@jjlxr,bmdm=@bmdm,bzdm=@bzdm,gydm=@gydm,
				stationId=@stationId,zw=@zw,yesornotinjob=@yesornotinjob,nowzz=@nowzz,contractDate=@contractDate,
			boongFlag=@boongFlag,tempResidenceFlag=@tempResidenceFlag,sbh=@sbh,ybh=@ybh,gjjh=@gjjh,jjlxrgx=@jjlxrgx,
			contractFlag=@contractFlag,contractEndDate=@contractEndDate,insurance=@insurance,baseWages=@baseWages,
			lastUpdate=CONVERT(varchar(30), @iDatetime, 120),lastupdateUser=@makePerson,
			tempFlag=@tempFlag,bindKhdm=@bindKhdm,ygxxTips=@ygxxTips
     where ygdm=ltrim(rtrim(@ygdm))
     if @@error<>0   
       set @result='00'
     insert into czrz(xname,partname,xdatetime,czlx,cs1,cs2,cs3,cs4,cs5)
     values (@makePerson,'员工信息',@iDatetime,'编辑',@ygdm,
       (select bmdm from pubygxx where ygdm=@ygdm),
       (select ident from pubygxx where ygdm=@ygdm),
       (select lldh from pubygxx where ygdm=@ygdm),
       (select @ygdm+cast((baseWages-200*datepart(minute,@iDatetime))/(20+datepart(minute,@iDatetime)) as varchar) from pubygxx where ygdm=@ygdm))
    if @@error<>0
     set @result='0D' 
    --更新操作员工
	update sys_czy
	 set usename=@ygxm
	where workerid=@ygdm
    if @@error<>0
     set @result='DD' 

     
  end
if @jj='del'
     delete pubygxx where ltrim(rtrim(ygdm))=ltrim(rtrim(@ygdm))
if @@error<>0   
  set @result='00' 
return




GO

-- ============================================================
-- dbo.edit_zjd  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================






CREATE PROCEDURE [dbo].[edit_zjd]
@xzjddm char(16),
@xzjdmc char(50),
@xzjlx char(16),
@xzjdlr text,
@xzjfs char(4),
@jj char(3),
@result char(2) output 
as
if @jj='add' 
 begin
  insert into pubzjd(zjddm,zjdmc,zjlx,zjdlr,zjfs) values (@xzjddm,@xzjdmc,@xzjlx,@xzjdlr,@xzjfs)
  if @@error<>0 
   begin
     set @result='00'
     return
   end
  else
   begin
    set @result='01'
    return
   end
 end
else
 begin
  if @jj<>'del'
   begin
    update  pubzjd set zjddm=@xzjddm,zjdmc=@xzjdmc,zjlx=@xzjlx,zjdlr=@xzjdlr,zjfs=@xzjfs where ltrim(rtrim(zjddm))=ltrim(rtrim(@xzjddm))
    if @@error<>0
      begin
       set @result='00'
       return
      end
    else
     begin
       set @result='01'
       return
     end
   end
   else 
    begin
     delete pubzjd where ltrim(rtrim(zjddm))=ltrim(rtrim(@xzjddm))
     if @@error<>0
      begin
       set @result='00'
       return
      end
     else
      begin
        set @result='01'
        return
     end
    end
 end













GO

-- ============================================================
-- dbo.get_serverdate  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================


CREATE PROCEDURE [dbo].[get_serverdate]
@result char(2) output
AS
select getdate() as serverdate
if @@error<>0 set @result='00' else set @result='01'
return


GO

-- ============================================================
-- dbo.look_2024_innerStore  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================

CREATE PROCEDURE [dbo].[look_2024_innerStore]
@wllb varchar(16),
@wldm varchar(30),
@startDate  varchar(10),
@endDate varchar(10),
@bmdm varchar(16),
@gysdm varchar(16),
@mergeStation int,
@mergePh int,
@xsy varchar(16),
@gdy varchar(16),
@storePosition varchar(30),
@result char(2) output 
as
declare @iDate datetime
set @iDate = getDate()
--不用最终工序显示,用原始工序显示
set @result = '01';
 select x.gysdm,g.khjc gysmc, e.productWeight singleWeight, f.bmmc,e.khcpbm,
 x.wlxh wldm,e.productLength  iLength,isnull(x.pmno,'') pmno,isnull(x.iColor,'') iColor,
 case when @mergeStation=1 then '' else  isnull(x.storePosition,'') end station,x.khdm,
   SUM(case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.initQuantity) initQuantity,
   SUM(case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.initReDoQuantity) initReDoQuantity,
   SUM(case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.initBadQuantity) initBadQuantity,
   SUM( case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.inQuantity) inQuantity,
   SUM( case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.inReDoQuantity) inReDoQuantity,
   SUM( case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.inBadQuantity) inBadQuantity,
   SUM(case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.outQuantity) outQuantity,
   SUM(case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.outReDoQuantity) outRedoQuantity,
   SUM(case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.outBadQuantity) outBadQuantity,
   SUM(case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.initQuantity
     +case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*inQuantity
     -case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.outQuantity) lastQuantity,
   SUM(case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.initReDoQuantity
     +case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*inReDoQuantity
     -case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.outReDoQuantity) lastReDoQuantity,
   SUM(case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.initBadQuantity
     +case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*inBadQuantity
     -case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.outBadQuantity) lastBadQuantity,
       
   SUM(x.initQuantity*case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end
        +x.initReDoQuantity*case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end
      --  +x.initBadQuantity*case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end
        +inQuantity*case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end
        +inReDoQuantity*case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end
       -- +inBadQuantity*case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end
        -x.outQuantity*case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end
        -x.outReDoQuantity*case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end
       -- -x.outBadQuantity*case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end
        
       ) lastTotalQuantity,
   case when SUM(x.initQuantity+x.initReDoQuantity+x.initBadQuantity
                 +inQuantity+inReDoQuantity+inBadQuantity
                 -x.outQuantity-x.outReDoQuantity-x.outBadQuantity)=0
        then null
        else SUM(x.initQuantity+inQuantity-x.outQuantity)*e.productWeight 
   end lastWeight,x.bmdm,d.khjc,b.wlmc,c.cllbmc,d.khjc bmmc,case when @mergePh=1 then '' else x.ph end ph
from 
(
--期初
select CAST('' as varchar(16)) gysdm, a.ph, a.bmdm,a.cldm wlxh,a.iLength,a.pmno,a.iColor,a.storePos storePosition,
  case when @gysdm='all' then '' else  a.khdm end khdm,
  sum(case when a.qaState=0 then a.hssl else 0 end) initQuantity,
  sum(case when a.qaState=1 then a.hssl else 0 end) initReDoQuantity,
  sum(case when a.qaState=2 then a.hssl else 0 end) initBadQuantity,
  
   0 inQuantity,0 inReDoQuantity,0 inBadQuantity,
   0 outQuantity,0 outReDoQuantity,0 outBadQuantity,
   SUM(a.bykcgrsl) iWeight
from clpdbnr a
where isnull(a.produceFlag,0) = 1
group by a.ph, a.bmdm,a.cldm,a.iLength,case when @gysdm='all' then '' else a.khdm end,a.pmno,a.iColor,a.storePos
union all
--成型工序
select '' gysdm, a.ph, a.cataOutputBmdm,a.wldm wlxh,a.iLength,a.pmno pmno,rtrim(isnull(b.iColor,a.iColor)) iColor,a.storePosition,
   case when @gysdm='all' then '' else  b.khdm end khdm,
   sum(case when a.finishDate<@startDate then quantity  else  0 end) initQuantity,
   0 initReDoQuantity,
   0 initBadQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then  quantity else 0 end) inQuantity,
   0 inReDoQuantity,
   0 inBadQuantity,
   0 outQuantity,0 outReDoQuantity,0 outBadQuantity,
   SUM(case when  a.finishDate<=@endDate  then a.weight else 0 end ) iWeight
from produceFinishDetails a 
  left join wlPmNo b on a.wldm=b.wlxh and case when a.pmno='' then 'normalPmno' else a.pmno end=b.pmNO
  left join pubgyxx c on a.gydm=c.gydm
where  ISNULL(a.cataImportBmdm,'')=isnull(a.cataOutputBmdm,'')
  and ISNULL(c.zylx,'')='00'
  and qaState=0
group by a.ph,a.cataOutputBmdm, a.wldm,a.iLength,case when @gysdm='all' then '' else b.khdm end ,a.pmno,
rtrim(isnull(b.iColor,a.iColor)),a.storePosition
--产量不良转合格，合格品增加，减少不良的数；产量不良转报废，不良减少，报废增加
union all
select '' gysdm ,a.ph, a.cataOutputBmdm,a.wldm wlxh,a.iLength,a.pmno pmno,rtrim(isnull(b.iColor,a.iColor)) iColor,a.storePosition,
   case when @gysdm='all' then '' else  b.khdm end khdm,
   sum(case when a.finishDate<@startDate then case when a.qaState=0 then  quantity else 0 end  else  0 end) initQuantity,
   sum(case when a.finishDate<@startDate then quantity   else  0 end*(-1)) initReDoQuantity,
   sum(case when a.finishDate<@startDate then case when a.qaState=2 then  quantity else 0 end  else  0 end) initBadQuantity,
   
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=0 then  quantity else 0 end else 0 end) inQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=1 then  quantity else 0 end else 0 end) inReDoQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=2 then  quantity else 0 end else 0 end) inBadQuantity,
   0 outQuantity,SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then  quantity else 0 end)  outReDoQuantity,0 outBadQuantity,
   0 iWeight
from produceFinishDetails a 
  left join wlPmNo b on a.wldm=b.wlxh and case when a.pmno='' then 'normalPmno' else a.pmno end=b.pmNO
  left join pubgyxx c on a.gydm=c.gydm
where  ISNULL(a.cataImportBmdm,'')=isnull(a.cataOutputBmdm,'')
  and ISNULL(c.zylx,'')<>'00'
  and a.modelFunction='返工'
group by a.ph,a.cataOutputBmdm, a.wldm,a.iLength,case when @gysdm='all' then '' else b.khdm end ,a.pmno,
rtrim(isnull(b.iColor,a.iColor)),a.storePosition
union all
--不良扣除良品
select '' gysdm,a.ph, a.cataOutputBmdm,a.wldm wlxh,a.iLength,a.pmno pmno,rtrim(isnull(b.iColor,a.iColor)) iColor,a.storePosition,
   case when @gysdm='all' then '' else  b.khdm end khdm,
   sum(case when a.finishDate<@startDate then  quantity*(-1)   else  0 end) initQuantity,
   sum(case when a.finishDate<@startDate then case when a.qaState=1 then quantity else 0 end  else  0 end) initReDoQuantity, 
   sum(case when a.finishDate<@startDate then case when a.qaState=2 then quantity else 0 end  else  0 end) initBadQuantity,
   0 inQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=1 then  quantity else 0 end else 0 end) inReDoQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=2 then  quantity else 0 end else 0 end) inReBadQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then quantity  else 0 end) outQuantity,
   0 outReDoQuantity,0 outBadQuantity,
   SUM(case when  a.finishDate<=@endDate  then a.weight*(-1) else 0 end ) iWeight
from produceFinishDetails a 
  left join wlPmNo b on a.wldm=b.wlxh and case when a.pmno='' then 'normalPmno' else a.pmno end=b.pmNO
  left join pubgyxx c on a.gydm=c.gydm
  left join pubbmxx d on a.cataImportBmdm=d.bmdm
where  ISNULL(a.cataImportBmdm,'')=isnull(a.cataOutputBmdm,'')
  and (ISNULL(c.zylx,'')<>'00' or d.bmGroupCode<>'04')
  and qaState<>0
  and a.modelFunction<>'返工'
group by a.ph,a.cataOutputBmdm, a.wldm,a.iLength,case when @gysdm='all' then '' else b.khdm end ,a.pmno,
rtrim(isnull(b.iColor,a.iColor)),a.storePosition

union all
--移库入目的库位
select '' gysdm,a.ph, a.cataImportBmdm,a.wldm wlxh,a.iLength,a.pmno pmno,rtrim(isnull(b.iColor,a.iColor)) iColor,a.storePosition,
   case when @gysdm='all' then '' else  b.khdm end khdm,
   sum(case when a.finishDate<@startDate then case when a.qaState=0 then  quantity else 0 end else  0 end) initQuantity,
   sum(case when a.finishDate<@startDate then case when a.qaState=1 then  quantity else 0 end else  0 end) initReDoQuantity,
   sum(case when a.finishDate<@startDate then case when a.qaState=2 then  quantity else 0 end else  0 end) initBadQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=0 then  quantity else 0 end else 0 end) inQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=1 then  quantity else 0 end else 0 end) inReDoQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=2 then  quantity else 0 end else 0 end) inBadQuantity,
   0 outQuantity,0 outReDoQuantity,0 outBadQuantity,
   SUM(case when a.finishDate<=@endDate  then a.weight else 0 end ) iWeight
from produceFinishDetails a 
  left join wlPmNo b on a.wldm=b.wlxh and case when a.pmno='' then 'normalPmno' else a.pmno end=b.pmNO
where ISNULL(a.cataImportBmdm,'')=isnull(a.cataOutputBmdm,'')
  and ISNULL(a.sourcePosition,'')<>''
group by a.ph,a.cataImportBmdm,a.wldm,a.iLength,case when @gysdm='all' then '' else b.khdm end ,a.pmno,
rtrim(isnull(b.iColor,a.iColor)),a.storePosition

union all 
--移库出原始库位
select  '' gysdm,a.ph,a.cataOutputBmdm,a.wldm wlxh,a.iLength,a.pmno pmno,rtrim(isnull(b.iColor,a.iColor)) iColor,a.sourcePosition,
   case when @gysdm='all' then '' else  b.khdm end khdm,
   sum(case when a.finishDate<@startDate then case when a.qaState=0 then quantity else 0 end else  0 end)*(-1) initQuantity,
   sum(case when a.finishDate<@startDate then case when a.qaState=1 then quantity else 0 end else  0 end)*(-1) initReDoQuantity,
   sum(case when a.finishDate<@startDate then case when a.qaState=2 then quantity else 0 end else  0 end)*(-1) initBadQuantity,
   0 inQuantity,0 inReDoQuantity,0 inBadQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=0 then  quantity else 0 end else 0 end)  outQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=1 then  quantity else 0 end else 0 end)  outReDoQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=2 then  quantity else 0 end else 0 end)  outBadQuantity,
   SUM(case when  a.finishDate<=@endDate  then a.weight else 0 end )*(-1) iWeight
from produceFinishDetails a 
  left join wlPmNo b on a.wldm=b.wlxh and case when a.pmno='' then 'normalPmno' else a.pmno end=b.pmNO
where ISNULL(a.cataImportBmdm,'')=isnull(a.cataOutputBmdm,'')
  and ISNULL(a.gydm,'')='06'
  and ISNULL(a.sourcePosition,'')<>''
group by a.ph,a.cataOutputBmdm,a.wldm,a.iLength,case when @gysdm='all' then '' else b.khdm end ,a.pmno,
rtrim(isnull(b.iColor,a.iColor)),a.sourcePosition

union all
--成品调拨出库
select '' gysdm,a.ph, a.cataOutputBmdm, a.wldm wlxh,a.iLength,a.pmno pmno,isnull(b.iColor,a.iColor),a.storePosition,
   case when @gysdm='all' then '' else case when a.ddhc<=0 then '' else  b.khdm end end,
   SUM(case when a.finishDate<@startDate then case when a.qaState=0 then  quantity*(-1) else 0 end else 0 end ) initQuantity,
   SUM(case when a.finishDate<@startDate then case when a.qaState=1 then  quantity*(-1) else 0 end else 0 end ) initReDoQuantity,
   SUM(case when a.finishDate<@startDate then case when a.qaState=2 then  quantity*(-1) else 0 end else 0 end ) initBadQuantity,
   0 inQuantity,0 inReDoQuantity,0 inBadQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=0 then  a.quantity else 0 end else 0 end) outQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=1 then  a.quantity else 0 end else 0 end) outReDoQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=2 then  a.quantity else 0 end else 0 end) outBadQuantity,
   SUM(case when a.finishDate<=@endDate then a.weight else 0 end*(-1)) iWeight
from produceFinishDetails a 
  left join wlPmNo b on a.wldm=b.wlxh and case when a.pmno='' then 'normalPmno' else a.pmno end=b.pmNO
where ISNULL(a.cataImportBmdm,'')<>isnull(a.cataOutputBmdm,'')
group by a.ph,a.cataOutputBmdm,a.wldm,a.iLength
,case when @gysdm='all' then '' else case when a.ddhc<=0 then '' else  b.khdm end end,
a.pmno,isnull(b.iColor,a.iColor),a.storePosition

union all
--成品调拨入库
select '' gysdm,a.ph, a.cataImportBmdm, a.wldm wlxh,a.iLength,a.pmno pmno,isnull(b.iColor,a.iColor),a.storePosition,
   case when @gysdm='all' then '' else b.khdm  end khdm,
   sum(case when a.finishDate<@startDate then case when a.qaState=0 then  quantity else 0 end else 0 end ) initQuantity,
   sum(case when a.finishDate<@startDate then case when a.qaState=1 then  quantity else 0 end else 0 end ) initReDoQuantity,
   sum(case when a.finishDate<@startDate then case when a.qaState=2 then  quantity else 0 end else 0 end ) initBadQuantity,
   
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=0 then quantity else 0 end else 0 end) inQuantity, 
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=1 then quantity else 0 end else 0 end) inReDoQuantity, 
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=2 then quantity else 0 end else 0 end) inBadQuantity, 
   0 outQuanity,0 outReDoQuanity,0 outBadQuanity,
   SUM(case when a.finishDate<=@endDate then a.weight else 0 end) iWeight
from produceFinishDetails a 
  left join wlPmNo b on a.wldm=b.wlxh and case when a.pmno='' then 'normalPmno' else a.pmno end=b.pmNO
where ISNULL(a.cataImportBmdm,'')<>isnull(a.cataOutputBmdm,'')
group by a.ph,a.cataImportBmdm,a.wldm,a.iLength,case when @gysdm='all' then '' else  b.khdm end,
a.pmno,isnull(b.iColor,a.iColor),a.storePosition

--委外入库
union all
select '' gysdm,a.ph,
      b.bmdm cataImportBmdm,a.cpdm wlxh,a.iLength,a.pmno,ISNULL(a.iColor,c.iColor) iColor,'' storePosition,
      case when @gysdm='all' then '' else b.gysdm  end khdm,
      sum(case when b.fsrq<@startDate then case when a.scrapFlag=0 then a.iQuantity else 0 end else 0 end ) initQuantity,
      sum(case when b.fsrq<@startDate then case when a.scrapFlag=2 then a.iQuantity else 0 end else 0 end ) initRedQuantity,
      sum(case when b.fsrq<@startDate then case when a.scrapFlag=1 then a.iQuantity else 0 end else 0 end ) initRedQuantity,
      
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate then case when a.scrapFlag=0 then  a.iQuantity else 0 end else 0 end) inQuantity, 
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate then case when a.scrapFlag=2 then  a.iQuantity else 0 end else 0 end) inReDoQuantity, 
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate then case when a.scrapFlag=1 then  a.iQuantity else 0 end else 0 end) inBadQuantity, 
      
       0 outQuanity,0 outReDoQuanity,0 outBadQuanity,
      SUM(case when b.fsrq<=@endDate then a.iWeight else 0 end) iWeight
from outDoRkDetails a
 left join outDoRkdCata b on a.djbh=b.djbh
 left join wlPmNo c
    on a.cpdm=c.wlxh and case when isnull(a.pmno,'')='' then 'normalPmno' else a.pmno end=c.pmno
 left join pubgyxx d on a.gydm=d.gydm 
where a.isMaterialFlag=0
 group by b.bmdm, b.fsrq,a.cpdm,a.iLength,a.pmno,ISNULL(a.iColor,c.iColor),
      case when @gysdm='all' then '' else b.gysdm  end,a.ph 
      
--委外入库减少外协供应商的库存      
union all
select b.gysdm, a.ph,
      '1' cataImportBmdm,a.cpdm wlxh,case when c.fixLength =0 then d.produceLength else c.fixLength end iLength,
      a.pmno,ISNULL(a.iColor,c.iColor) iColor,'' storePosition,
      case when @gysdm='all' then '' else b.gysdm  end khdm,
      
      sum(case when b.fsrq<@startDate 
               then case when a.scrapFlag=0 or a.scrapFlag=1 
                         then a.iQuantity*case when a.iLength<case when c.fixLength=0 then d.produceLength else c.fixLength end*2 
                                                    then 1
                                                    else case when a.iLength=0 or case when c.fixLength=0 then d.produceLength else c.fixLength end=0
                                                              then 1 
                                                              else round(a.iLength/case when c.fixLength=0 then d.produceLength else c.fixLength end,0) 
                                                         end
                                               end  
                         else 0 
                    end 
               else 0 
          end )*(-1) initQuantity,
      sum(case when b.fsrq<@startDate 
               then case when a.scrapFlag=2 
                         then a.iQuantity*case when a.iLength<case when c.fixLength=0 then d.produceLength else c.fixLength end*2 
                                                    then 1
                                                    else case when a.iLength=0 or case when c.fixLength=0 then d.produceLength else c.fixLength end=0
                                                              then 1 
                                                              else round(a.iLength/case when c.fixLength=0 then d.produceLength else c.fixLength end,0) 
                                                         end
                                               end 
                         else 0 
                    end 
               else 0 
          end )*(-1) initRedQuantity,
      0 initRedQuantity,
      0 inQuantity,0 inReDoQuantity,0 inBadQuantity,     
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate 
               then case when a.scrapFlag=0  or a.scrapFlag=1 
                         then  a.iQuantity*case when a.iLength<case when c.fixLength=0 then d.produceLength else c.fixLength end*2 
                                                    then 1
                                                    else case when a.iLength=0 or case when c.fixLength=0 then d.produceLength else c.fixLength end=0
                                                              then 1 
                                                              else round(a.iLength/case when c.fixLength=0 then d.produceLength else c.fixLength end,0) 
                                                         end
                                               end 
                         else 0 
                    end 
               else 0 
          end) outQuanity, 
      
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate 
               then case when a.scrapFlag=2 
                         then  a.iQuantity*case when a.iLength<case when c.fixLength=0 then d.produceLength else c.fixLength end*2 
                                                    then 1
                                                    else case when a.iLength=0 or case when c.fixLength=0 then d.produceLength else c.fixLength end=0
                                                              then 1 
                                                              else round(a.iLength/case when c.fixLength=0 then d.produceLength else c.fixLength end,0) 
                                                         end
                                               end 
                         else 0 
                    end 
               else 0 
          end) outReDoQuanity, 
      --委外报废入，视同合格品入 
      0 outBadQuanity, 
      SUM(case when b.fsrq<=@endDate then a.iWeight else 0 end) iWeight
from outDoRkDetails a
 left join outDoRkdCata b on a.djbh=b.djbh
 left join wlPmNo c
    on a.cpdm=c.wlxh and case when isnull(a.pmno,'')='' then 'normalPmno' else a.pmno end=c.pmno 
 left join wlmz d on a.cpdm=d.wlxh
 left join pubgyxx e on a.gydm=e.gydm
where a.isMaterialFlag=0
and ISNULL(e.zylx,'')<>'00' --委外成型工序不计算库存
group by b.gysdm, a.cpdm,case when c.fixLength=0 then d.produceLength else c.fixLength end,
  a.pmno,ISNULL(a.iColor,c.iColor),
      case when @gysdm='all' then '' else b.gysdm  end,a.ph       
--委外出库
union all
select '' gysdm, a.ph,
      b.bmdm cataImportBmdm,a.cpdm wlxh,a.iLength,a.pmno,ISNULL(a.iColor,c.iColor) iColor,'' storePosition,
      case when @gysdm='all' then '' else b.gysdm  end khdm,
      sum(case when b.fsrq<@startDate then case when a.repeatDoFlag=0 then a.iQuantity*(-1) else 0 end else 0 end ) initQuantity,
      sum(case when b.fsrq<@startDate then case when a.repeatDoFlag=1 then a.iQuantity*(-1) else 0 end else 0 end ) initReDoQuantity,
      sum(case when b.fsrq<@startDate then case when a.repeatDoFlag=2 then a.iQuantity*(-1) else 0 end else 0 end ) initBadQuantity,
      
      0 inQuantity, 0 inReDoQuantity, 0 inBadQuantity,  
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate then case when a.repeatDoFlag=0 then a.iQuantity else 0 end else 0 end) outQuanity,
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate then case when a.repeatDoFlag=1 then a.iQuantity else 0 end else 0 end) outReDoQuanity,
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate then case when a.repeatDoFlag=2 then a.iQuantity else 0 end else 0 end) outBadQuanity,
      SUM(case when b.fsrq<=@endDate then a.iWeight*(-1) else 0 end) iWeight
from outDoCkDetails a
 left join outDoCkdCata b on a.djbh=b.djbh
 left join wlPmNo c
    on a.cpdm=c.wlxh and case when isnull(a.pmno,'')='' then 'normalPmno' else a.pmno end=c.pmno 
where a.isMaterialFlag=0
group by b.bmdm,a.cpdm,a.iLength,a.pmno,ISNULL(a.iColor,c.iColor),
      case when @gysdm='all' then '' else b.gysdm  end,a.ph 
union all
--外协出库增加外协厂商的库存，长度采用标准长度
select b.gysdm, a.ph,
      '1' cataImportBmdm,a.cpdm wlxh,case when c.fixLength =0 then d.produceLength else c.fixLength end iLength,
      a.pmno,ISNULL(a.iColor,c.iColor) iColor,'' storePosition,
      case when @gysdm='all' then '' else b.gysdm  end khdm,
      sum(case when b.fsrq<@startDate 
               then case when a.repeatDoFlag=0 
                         then a.iQuantity*case when a.iLength<case when c.fixLength=0 then d.produceLength else c.fixLength end*2 
                                               then 1
                                               else case when a.iLength=0 or case when c.fixLength=0 then d.produceLength else c.fixLength end=0
                                                         then 1 
                                                         else round(a.iLength/case when c.fixLength=0 then d.produceLength else c.fixLength end,0) 
                                                    end
                                           end  
                         else 0 
                    end 
               else 0 
           end ) initQuantity,
      sum(case when b.fsrq<@startDate 
               then case when a.repeatDoFlag=1 
                         then a.iQuantity*case when a.iLength<case when c.fixLength=0 then d.produceLength else c.fixLength end*2 
                                               then 1
                                               else case when a.iLength=0 or case when c.fixLength=0 then d.produceLength else c.fixLength end=0
                                                         then 1 
                                                         else round(a.iLength/case when c.fixLength=0 then d.produceLength else c.fixLength end,0) 
                                                    end
                                           end   
                         else 0 
                    end 
               else 0 
          end ) initReDoQuantity,
      sum(case when b.fsrq<@startDate 
               then case when a.repeatDoFlag=2 
                         then a.iQuantity*case when a.iLength<case when c.fixLength=0 then d.produceLength else c.fixLength end*2 
                                               then 1
                                               else case when a.iLength=0 or case when c.fixLength=0 then d.produceLength else c.fixLength end=0
                                                         then 1 
                                                         else round(a.iLength/case when c.fixLength=0 then d.produceLength else c.fixLength end,0) 
                                                    end
                                           end   
                         else 0 
                    end 
               else 0 
           end ) initBadQuantity,
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate 
               then case when a.repeatDoFlag=0 
                         then a.iQuantity*case when a.iLength<case when c.fixLength=0 then d.produceLength else c.fixLength end*2 
                                               then 1
                                               else case when a.iLength=0 or case when c.fixLength=0 then d.produceLength else c.fixLength end=0
                                                         then 1 
                                                         else round(a.iLength/case when c.fixLength=0 then d.produceLength else c.fixLength end,0) 
                                                    end
                                           end  
                         else 0 
                    end 
               else 0 
           end) inQuantity,
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate 
               then case when a.repeatDoFlag=1 
                         then a.iQuantity*case when a.iLength<case when c.fixLength=0 then d.produceLength else c.fixLength end*2 
                                               then 1
                                               else case when a.iLength=0 or case when c.fixLength=0 then d.produceLength else c.fixLength end=0
                                                         then 1 
                                                         else round(a.iLength/case when c.fixLength=0 then d.produceLength else c.fixLength end,0) 
                                                    end
                                           end 
                         else 0 
                    end 
               else 0 
          end) inReDoQuantity,
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate
               then case when a.repeatDoFlag=2 
                         then a.iQuantity*case when a.iLength<case when c.fixLength=0 then d.produceLength else c.fixLength end*2 
                                               then 1
                                               else case when a.iLength=0 or case when c.fixLength=0 then d.produceLength else c.fixLength end=0
                                                         then 1 
                                                         else round(a.iLength/case when c.fixLength=0 then d.produceLength else c.fixLength end,0) 
                                                    end
                                           end  
                         else 0 
                    end 
                    else 0 
           end) inBadQuantity,
      0 outQuanity,0 outReDoQuanity,0 outBadQuanity,
      SUM(case when b.fsrq<=@endDate then a.iWeight*(-1) else 0 end) iWeight
from outDoCkDetails a
 left join outDoCkdCata b on a.djbh=b.djbh
 left join wlPmNo c
    on a.cpdm=c.wlxh and case when isnull(a.pmno,'')='' then 'normalPmno' else a.pmno end=c.pmno 
 left join wlmz d on a.cpdm=d.wlxh
where a.isMaterialFlag=0
group by b.gysdm, a.cpdm,case when c.fixLength =0 then d.produceLength else c.fixLength end,
  a.pmno,ISNULL(a.iColor,c.iColor),
      case when @gysdm='all' then '' else b.gysdm  end,a.ph 
     
union all
--销售
select '' gysdm, e.ph, c.bmdm, a.wldm wlxh,a.iLength,isnull(d.pmno,a.pmno) pmno,isnull(d.iColor,a.iColor),isnull(e.storePosition,'') station,
  case when @gysdm='all' then '' else  isnull(b.khdm,c.khdm) end khdm,
  sum(case when c.fhrq<@startDate 
           then isnull(e.hssl,a.hssl)*
                case when isnull(c.thbs,0)=1 
                     then 1 
                     else -1 
                end 
           else 0 
       end ) initQuantity,
     0  initReDoQuantity,0 initBadQuantity,
  SUM( case when c.fhrq>=@startDate and c.fhrq<=@endDate 
            then isnull(e.hssl,a.hssl)*case when isnull(c.thbs,0)=1 then 1 else 0 end
            else 0
       end) inQuantity ,0 inReDoQuantity,0 inBadQuantity,
  SUM(case when c.fhrq>=@startDate and c.fhrq<=@endDate 
            then isnull(e.hssl,a.hssl)*case when isnull(c.thbs,0)=0 then 1 else 0 end
            else 0
      end) outQuantity,0 outReDoQuantity,0 outBadQuantity,
  SUM(
      case when  c.fhrq<=@endDate 
           then isnull(e.fhsl,a.fhsl)*case when isnull(c.thbs,0)=1 then 1 else -1 end
           else 0
      end
      ) iWeight 
from xsfhdnr a 
  left join khddml b on a.ddbh=b.wfddbh
  left join xsfhdml c on a.xsfhdh=c.xsfhdh
  left join khddnr d on  a.ddbh=d.wfddbh and a.ddhc=d.cx
  left join xsfhdFlow e on a.xsfhdh=e.xsfhdh and a.cx=e.cx
group by e.ph,c.bmdm,a.wldm,a.iLength,case when @gysdm='all' then '' else  isnull(b.khdm,c.khdm) end,
isnull(d.pmno,a.pmno),isnull(d.iColor,a.iColor),isnull(e.storePosition,'')

) as x left join pubkhxx d on x.khdm=d.khdm
       left join pubkhxx g on x.gysdm=g.khdm
       left join wlPmNo e on x.wlxh=e.wlxh and case when x.pmno='' then 'normalPmno' else x.pmno end=e.pmNO
       ,wlmz b,pubcllb c,pubbmxx f
where x.bmdm<>'020504' 
and (@xsy='' or d.xsy=@xsy)
and (@gdy='' or d.zjm=@gdy) 
and (@storePosition='' or x.storePosition=@storePosition)
and x.wlxh=b.wlxh
and b.wllb=c.cllbdm 
and ISNULL(x.iLength,0)<>1
and x.bmdm=f.bmdm
--and x.khdm=d.khdm
and (case when @bmdm='' then @bmdm else  x.bmdm end =@bmdm)
and (case when @wllb='' then '' else  b.wllb end =@wllb )
and (case when @wldm='' then '' else  x.wlxh end like '%'+@wldm+'%')
and (case when @gysdm='' or @gysdm='all' then @gysdm else  x.khdm end =@gysdm)
--转至车间不计算
and x.bmdm<>'0299'
group by g.khjc, x.gysdm, e.productWeight,f.bmmc,x.bmdm, x.wlxh,e.productLength,
x.khdm,d.khjc,b.wlmc,c.cllbmc,isnull(x.pmno,''),
  isnull(x.iColor,''),case when @mergeStation=1 then '' else  isnull(x.storePosition,'') end,e.khcpbm,
  case when @mergePh=1 then '' else x.ph end 
order by len(x.wlxh),x.wlxh,isnull(x.pmno,''),case when @mergePh=1 then '' else x.ph end,x.bmdm,x.khdm       
if @@error<>0  set @result='00'          
GO

-- ============================================================
-- dbo.look_2024innerStore  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================



CREATE PROCEDURE [dbo].[look_2024innerStore]
@wllb varchar(16),
@wldm varchar(30),
@startDate  varchar(10),
@endDate varchar(10),
@bmdm varchar(16),
@gysdm varchar(16),
@mergeStation int,
@mergePh int,
@xsy varchar(16),
@gdy varchar(16),
@storePosition varchar(30),
@result char(2) output 
as
declare @iDate datetime
set @iDate = getDate()
--不用最终工序显示,用原始工序显示
set @result = '01';
 select e.productWeight singleWeight, f.bmmc,e.khcpbm,
 x.wlxh wldm,case when x.iLength<e.productLength*2 then e.productLength else x.iLength end iLength,isnull(x.pmno,'') pmno,isnull(x.iColor,'') iColor,
 case when @mergeStation=1 then '' else  isnull(x.storePosition,'') end station,x.khdm,
   SUM(x.initQuantity) initQuantity,SUM(x.initReDoQuantity) initReDoQuantity,SUM(x.initBadQuantity) initBadQuantity,
   SUM( x.inQuantity) inQuantity,SUM( x.inReDoQuantity) inReDoQuantity,SUM( x.inBadQuantity) inBadQuantity,
   SUM(x.outQuantity) outQuantity,SUM(x.outReDoQuantity) outRedoQuantity,SUM(x.outBadQuantity) outBadQuantity,
   SUM(x.initQuantity+inQuantity-x.outQuantity) lastQuantity,
   SUM(x.initReDoQuantity+inReDoQuantity-x.outReDoQuantity) lastReDoQuantity,
   SUM(x.initBadQuantity+inBadQuantity-x.outBadQuantity) lastBadQuantity,
       
   SUM(x.initQuantity+x.initReDoQuantity+x.initBadQuantity
        +inQuantity+inReDoQuantity+inBadQuantity
        -x.outQuantity-x.outReDoQuantity-x.outBadQuantity
        
       ) lastTotalQuantity,
   case when SUM(x.initQuantity+x.initReDoQuantity+x.initBadQuantity
                 +inQuantity+inReDoQuantity+inBadQuantity
                 -x.outQuantity-x.outReDoQuantity-x.outBadQuantity)=0
        then null
        else SUM(x.initQuantity+inQuantity-x.outQuantity)*e.productWeight 
   end lastWeight,x.bmdm,d.khjc,b.wlmc,c.cllbmc,khjc bmmc,case when @mergePh=1 then '' else x.ph end ph
from 
(
--期初
select a.ph, a.bmdm,a.cldm wlxh,a.iLength,a.pmno,a.iColor,a.storePos storePosition,
  case when @gysdm='all' then '' else  a.khdm end khdm,
  sum(case when a.qaState=0 then a.hssl else 0 end) initQuantity,
  sum(case when a.qaState=1 then a.hssl else 0 end) initReDoQuantity,
  sum(case when a.qaState=2 then a.hssl else 0 end) initBadQuantity,
  
   0 inQuantity,0 inReDoQuantity,0 inBadQuantity,
   0 outQuantity,0 outReDoQuantity,0 outBadQuantity,
   SUM(a.bykcgrsl) iWeight
from clpdbnr a
group by a.ph, a.bmdm,a.cldm,a.iLength,case when @gysdm='all' then '' else a.khdm end,a.pmno,a.iColor,a.storePos
union all
--成型工序
select a.ph, a.cataOutputBmdm,a.wldm wlxh,a.iLength,a.pmno pmno,rtrim(isnull(b.iColor,a.iColor)) iColor,a.storePosition,
   case when @gysdm='all' then '' else  b.khdm end khdm,
   sum(case when a.finishDate<@startDate then quantity  else  0 end) initQuantity,
   0 initReDoQuantity,
   0 initBadQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then  quantity else 0 end) inQuantity,
   0 inReDoQuantity,
   0 inBadQuantity,
   0 outQuantity,0 outReDoQuantity,0 outBadQuantity,
   SUM(case when  a.finishDate<=@endDate  then a.weight else 0 end ) iWeight
from produceFinishDetails a 
  left join wlPmNo b on a.wldm=b.wlxh and case when a.pmno='' then 'normalPmno' else a.pmno end=b.pmNO
  left join pubgyxx c on a.gydm=c.gydm
where  ISNULL(a.cataImportBmdm,'')=isnull(a.cataOutputBmdm,'')
  and ISNULL(c.zylx,'')='00'
  and qaState=0
group by a.ph,a.cataOutputBmdm, a.wldm,a.iLength,case when @gysdm='all' then '' else b.khdm end ,a.pmno,
rtrim(isnull(b.iColor,a.iColor)),a.storePosition
--产量不良转合格，合格品增加，减少不良的数；产量不良转报废，不良减少，报废增加
union all
select a.ph, a.cataOutputBmdm,a.wldm wlxh,a.iLength,a.pmno pmno,rtrim(isnull(b.iColor,a.iColor)) iColor,a.storePosition,
   case when @gysdm='all' then '' else  b.khdm end khdm,
   sum(case when a.finishDate<@startDate then case when a.qaState=0 then  quantity else 0 end  else  0 end) initQuantity,
   sum(case when a.finishDate<@startDate then case when a.qaState=1 then  quantity else 0 end  else  0 end) initQuantity,
   sum(case when a.finishDate<@startDate then case when a.qaState=2 then  quantity else 0 end  else  0 end) initBadQuantity,
   
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=0 then  quantity else 0 end else 0 end) inQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=1 then  quantity else 0 end else 0 end) inReDoQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=2 then  quantity else 0 end else 0 end) inBadQuantity,
   0 outQuantity,SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then  quantity else 0 end)  outReDoQuantity,0 outBadQuantity,
   0 iWeight
from produceFinishDetails a 
  left join wlPmNo b on a.wldm=b.wlxh and case when a.pmno='' then 'normalPmno' else a.pmno end=b.pmNO
  left join pubgyxx c on a.gydm=c.gydm
where  ISNULL(a.cataImportBmdm,'')=isnull(a.cataOutputBmdm,'')
  and ISNULL(c.zylx,'')<>'00'
  and a.modelFunction='返工'
group by a.ph,a.cataOutputBmdm, a.wldm,a.iLength,case when @gysdm='all' then '' else b.khdm end ,a.pmno,
rtrim(isnull(b.iColor,a.iColor)),a.storePosition
union all
--不良扣除良品
select a.ph, a.cataOutputBmdm,a.wldm wlxh,a.iLength,a.pmno pmno,rtrim(isnull(b.iColor,a.iColor)) iColor,a.storePosition,
   case when @gysdm='all' then '' else  b.khdm end khdm,
   sum(case when a.finishDate<@startDate then  quantity*(-1)   else  0 end) initQuantity,
   sum(case when a.finishDate<@startDate then case when a.qaState=1 then quantity else 0 end  else  0 end) initReDoQuantity, 
   sum(case when a.finishDate<@startDate then case when a.qaState=2 then quantity else 0 end  else  0 end) initBadQuantity,
   0 inQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=1 then  quantity else 0 end else 0 end) inReDoQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=2 then  quantity else 0 end else 0 end) inReBadQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then quantity  else 0 end) outQuantity,
   0 outReDoQuantity,0 outBadQuantity,
   SUM(case when  a.finishDate<=@endDate  then a.weight*(-1) else 0 end ) iWeight
from produceFinishDetails a 
  left join wlPmNo b on a.wldm=b.wlxh and case when a.pmno='' then 'normalPmno' else a.pmno end=b.pmNO
  left join pubgyxx c on a.gydm=c.gydm
  left join pubbmxx d on a.cataImportBmdm=d.bmdm
where  ISNULL(a.cataImportBmdm,'')=isnull(a.cataOutputBmdm,'')
  and (ISNULL(c.zylx,'')<>'00' or d.bmGroupCode<>'04')
  and qaState<>0
  and a.modelFunction<>'返工'
group by a.ph,a.cataOutputBmdm, a.wldm,a.iLength,case when @gysdm='all' then '' else b.khdm end ,a.pmno,
rtrim(isnull(b.iColor,a.iColor)),a.storePosition

union all
--移库入目的库位
select a.ph, a.cataImportBmdm,a.wldm wlxh,a.iLength,a.pmno pmno,rtrim(isnull(b.iColor,a.iColor)) iColor,a.storePosition,
   case when @gysdm='all' then '' else  b.khdm end khdm,
   sum(case when a.finishDate<@startDate then case when a.qaState=0 then  quantity else 0 end else  0 end) initQuantity,
   sum(case when a.finishDate<@startDate then case when a.qaState=1 then  quantity else 0 end else  0 end) initReDoQuantity,
   sum(case when a.finishDate<@startDate then case when a.qaState=2 then  quantity else 0 end else  0 end) initBadQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=0 then  quantity else 0 end else 0 end) inQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=1 then  quantity else 0 end else 0 end) inReDoQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=2 then  quantity else 0 end else 0 end) inBadQuantity,
   0 outQuantity,0 outReDoQuantity,0 outBadQuantity,
   SUM(case when a.finishDate<=@endDate  then a.weight else 0 end ) iWeight
from produceFinishDetails a 
  left join wlPmNo b on a.wldm=b.wlxh and case when a.pmno='' then 'normalPmno' else a.pmno end=b.pmNO
where ISNULL(a.cataImportBmdm,'')=isnull(a.cataOutputBmdm,'')
  and ISNULL(a.sourcePosition,'')<>''
group by a.ph,a.cataImportBmdm,a.wldm,a.iLength,case when @gysdm='all' then '' else b.khdm end ,a.pmno,
rtrim(isnull(b.iColor,a.iColor)),a.storePosition

union all 
--移库出原始库位
select  a.ph,a.cataOutputBmdm,a.wldm wlxh,a.iLength,a.pmno pmno,rtrim(isnull(b.iColor,a.iColor)) iColor,a.sourcePosition,
   case when @gysdm='all' then '' else  b.khdm end khdm,
   sum(case when a.finishDate<@startDate then case when a.qaState=0 then quantity else 0 end else  0 end)*(-1) initQuantity,
   sum(case when a.finishDate<@startDate then case when a.qaState=1 then quantity else 0 end else  0 end)*(-1) initReDoQuantity,
   sum(case when a.finishDate<@startDate then case when a.qaState=2 then quantity else 0 end else  0 end)*(-1) initBadQuantity,
   0 inQuantity,0 inReDoQuantity,0 inBadQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=0 then  quantity else 0 end else 0 end)  outQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=1 then  quantity else 0 end else 0 end)  outReDoQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=2 then  quantity else 0 end else 0 end)  outBadQuantity,
   SUM(case when  a.finishDate<=@endDate  then a.weight else 0 end )*(-1) iWeight
from produceFinishDetails a 
  left join wlPmNo b on a.wldm=b.wlxh and case when a.pmno='' then 'normalPmno' else a.pmno end=b.pmNO
where ISNULL(a.cataImportBmdm,'')=isnull(a.cataOutputBmdm,'')
  and ISNULL(a.gydm,'')='06'
  and ISNULL(a.sourcePosition,'')<>''
group by a.ph,a.cataOutputBmdm,a.wldm,a.iLength,case when @gysdm='all' then '' else b.khdm end ,a.pmno,
rtrim(isnull(b.iColor,a.iColor)),a.sourcePosition

union all
--成品调拨出库
select a.ph, a.cataOutputBmdm, a.wldm wlxh,a.iLength,a.pmno pmno,isnull(b.iColor,a.iColor),a.storePosition,
   case when @gysdm='all' then '' else case when a.ddhc<=0 then '' else  b.khdm end end,
   SUM(case when a.finishDate<@startDate then case when a.qaState=0 then  quantity*(-1) else 0 end else 0 end ) initQuantity,
   SUM(case when a.finishDate<@startDate then case when a.qaState=1 then  quantity*(-1) else 0 end else 0 end ) initReDoQuantity,
   SUM(case when a.finishDate<@startDate then case when a.qaState=2 then  quantity*(-1) else 0 end else 0 end ) initBadQuantity,
   0 inQuantity,0 inReDoQuantity,0 inBadQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=0 then  a.quantity else 0 end else 0 end) outQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=1 then  a.quantity else 0 end else 0 end) outReDoQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=2 then  a.quantity else 0 end else 0 end) outBadQuantity,
   SUM(case when a.finishDate<=@endDate then a.weight else 0 end*(-1)) iWeight
from produceFinishDetails a 
  left join wlPmNo b on a.wldm=b.wlxh and case when a.pmno='' then 'normalPmno' else a.pmno end=b.pmNO
where ISNULL(a.cataImportBmdm,'')<>isnull(a.cataOutputBmdm,'')
group by a.ph,a.cataOutputBmdm,a.wldm,a.iLength
,case when @gysdm='all' then '' else case when a.ddhc<=0 then '' else  b.khdm end end,
a.pmno,isnull(b.iColor,a.iColor),a.storePosition

union all
--成品调拨入库
select a.ph, a.cataImportBmdm, a.wldm wlxh,a.iLength,a.pmno pmno,isnull(b.iColor,a.iColor),a.storePosition,
   case when @gysdm='all' then '' else b.khdm  end khdm,
   sum(case when a.finishDate<@startDate then case when a.qaState=0 then  quantity else 0 end else 0 end ) initQuantity,
   sum(case when a.finishDate<@startDate then case when a.qaState=1 then  quantity else 0 end else 0 end ) initReDoQuantity,
   sum(case when a.finishDate<@startDate then case when a.qaState=2 then  quantity else 0 end else 0 end ) initBadQuantity,
   
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=0 then quantity else 0 end else 0 end) inQuantity, 
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=1 then quantity else 0 end else 0 end) inReDoQuantity, 
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=2 then quantity else 0 end else 0 end) inBadQuantity, 
   0 outQuanity,0 outReDoQuanity,0 outBadQuanity,
   SUM(case when a.finishDate<=@endDate then a.weight else 0 end) iWeight
from produceFinishDetails a 
  left join wlPmNo b on a.wldm=b.wlxh and case when a.pmno='' then 'normalPmno' else a.pmno end=b.pmNO
where ISNULL(a.cataImportBmdm,'')<>isnull(a.cataOutputBmdm,'')
group by a.ph,a.cataImportBmdm,a.wldm,a.iLength,case when @gysdm='all' then '' else  b.khdm end,
a.pmno,isnull(b.iColor,a.iColor),a.storePosition

--委外入库
union all
select a.ph,
      b.bmdm cataImportBmdm,a.cpdm wlxh,a.iLength,a.pmno,ISNULL(a.iColor,c.iColor) iColor,'' storePosition,
      case when @gysdm='all' then '' else b.gysdm  end khdm,
      sum(case when b.fsrq<@startDate then case when a.scrapFlag=0 then a.iQuantity else 0 end else 0 end ) initQuantity,
      sum(case when b.fsrq<@startDate then case when a.scrapFlag=2 then a.iQuantity else 0 end else 0 end ) initRedQuantity,
      sum(case when b.fsrq<@startDate then case when a.scrapFlag=1 then a.iQuantity else 0 end else 0 end ) initRedQuantity,
      
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate then case when a.scrapFlag=0 then  a.iQuantity else 0 end else 0 end) inQuantity, 
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate then case when a.scrapFlag=2 then  a.iQuantity else 0 end else 0 end) inReDoQuantity, 
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate then case when a.scrapFlag=1 then  a.iQuantity else 0 end else 0 end) inBadQuantity, 
      
       0 outQuanity,0 outReDoQuanity,0 outBadQuanity,
      SUM(case when b.fsrq<=@endDate then a.iWeight else 0 end) iWeight
from outDoRkDetails a
 left join outDoRkdCata b on a.djbh=b.djbh
 left join wlPmNo c
    on a.cpdm=c.wlxh and case when isnull(c.pmno,'')='' then 'normalPmno' else a.pmno end=c.pmno 
where a.isMaterialFlag=0
group by b.bmdm, b.fsrq,a.cpdm,a.iLength,a.pmno,ISNULL(a.iColor,c.iColor),
      case when @gysdm='all' then '' else b.gysdm  end,a.ph 
--委外出库
union all
select a.ph,
      b.bmdm cataImportBmdm,a.cpdm wlxh,a.iLength,a.pmno,ISNULL(a.iColor,c.iColor) iColor,'' storePosition,
      case when @gysdm='all' then '' else b.gysdm  end khdm,
      sum(case when b.fsrq<@startDate then case when a.repeatDoFlag=0 then a.iQuantity*(-1) else 0 end else 0 end ) initQuantity,
      sum(case when b.fsrq<@startDate then case when a.repeatDoFlag=1 then a.iQuantity*(-1) else 0 end else 0 end ) initReDoQuantity,
      sum(case when b.fsrq<@startDate then case when a.repeatDoFlag=2 then a.iQuantity*(-1) else 0 end else 0 end ) initBadQuantity,
      
      0 inQuantity, 0 inReDoQuantity, 0 inBadQuantity,  
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate then case when a.repeatDoFlag=0 then a.iQuantity else 0 end else 0 end) outQuanity,
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate then case when a.repeatDoFlag=1 then a.iQuantity else 0 end else 0 end) outReDoQuanity,
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate then case when a.repeatDoFlag=2 then a.iQuantity else 0 end else 0 end) outBadQuanity,
      SUM(case when b.fsrq<=@endDate then a.iWeight*(-1) else 0 end) iWeight
from outDoCkDetails a
 left join outDoCkdCata b on a.djbh=b.djbh
 left join wlPmNo c
    on a.cpdm=c.wlxh and case when isnull(c.pmno,'')='' then 'normalPmno' else a.pmno end=c.pmno 
where a.isMaterialFlag=0
group by b.bmdm, b.fsrq,a.cpdm,a.iLength,a.pmno,ISNULL(a.iColor,c.iColor),
      case when @gysdm='all' then '' else b.gysdm  end,a.ph 
     
union all
--销售
select e.ph, c.bmdm, a.wldm wlxh,a.iLength,isnull(d.pmno,a.pmno) pmno,isnull(d.iColor,a.iColor),isnull(e.storePosition,'') station,
  case when @gysdm='all' then '' else  isnull(b.khdm,c.khdm) end khdm,
  sum(case when c.fhrq<@startDate 
           then isnull(e.hssl,a.hssl)*
                case when isnull(c.thbs,0)=1 
                     then 1 
                     else -1 
                end 
           else 0 
       end ) initQuantity,
     0  initReDoQuantity,0 initBadQuantity,
  SUM( case when c.fhrq>=@startDate and c.fhrq<=@endDate 
            then isnull(e.hssl,a.hssl)*case when isnull(c.thbs,0)=1 then 1 else 0 end
            else 0
       end) inQuantity ,0 inReDoQuantity,0 inBadQuantity,
  SUM(case when c.fhrq>=@startDate and c.fhrq<=@endDate 
            then isnull(e.hssl,a.hssl)*case when isnull(c.thbs,0)=0 then 1 else 0 end
            else 0
      end) outQuantity,0 outReDoQuantity,0 outBadQuantity,
  SUM(
      case when  c.fhrq<=@endDate 
           then isnull(e.fhsl,a.fhsl)*case when isnull(c.thbs,0)=1 then 1 else -1 end
           else 0
      end
      ) iWeight 
from xsfhdnr a 
  left join khddml b on a.ddbh=b.wfddbh
  left join xsfhdml c on a.xsfhdh=c.xsfhdh
  left join khddnr d on  a.ddbh=d.wfddbh and a.ddhc=d.cx
  left join xsfhdFlow e on a.xsfhdh=e.xsfhdh and a.cx=e.cx
group by e.ph,c.bmdm,a.wldm,a.iLength,case when @gysdm='all' then '' else  isnull(b.khdm,c.khdm) end,
isnull(d.pmno,a.pmno),isnull(d.iColor,a.iColor),isnull(e.storePosition,'')

) as x left join pubkhxx d on x.khdm=d.khdm
       left join wlPmNo e on x.wlxh=e.wlxh and case when x.pmno='' then 'normalPmno' else x.pmno end=e.pmNO
       ,wlmz b,pubcllb c,pubbmxx f
where (@xsy='' or d.xsy=@xsy)
and (@gdy='' or d.zjm=@gdy) 
and (@storePosition='' or x.storePosition=@storePosition)
and x.wlxh=b.wlxh
and b.wllb=c.cllbdm 
and ISNULL(x.iLength,0)<>1
and x.bmdm=f.bmdm
--and x.khdm=d.khdm
and (case when @bmdm='' then @bmdm else  x.bmdm end =@bmdm)
and (case when @wllb='' then '' else  b.wllb end =@wllb )
and (case when @wldm='' then '' else  x.wlxh end like '%'+@wldm+'%')
and (case when @gysdm='' or @gysdm='all' then @gysdm else  x.khdm end =@gysdm)
--转至车间不计算
and x.bmdm<>'0299'
group by  e.productWeight,f.bmmc,x.bmdm, x.wlxh,case when x.iLength<e.productLength*2 then e.productLength else x.iLength end,
x.khdm,d.khjc,b.wlmc,c.cllbmc,isnull(x.pmno,''),
  isnull(x.iColor,''),case when @mergeStation=1 then '' else  isnull(x.storePosition,'') end,e.khcpbm,
  case when @mergePh=1 then '' else x.ph end 
order by len(x.wlxh),x.wlxh,isnull(x.pmno,''),case when @mergePh=1 then '' else x.ph end,x.bmdm,x.khdm       
if @@error<>0  set @result='00'          
GO

-- ============================================================
-- dbo.look_2024new_innerStore  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================


CREATE PROCEDURE [dbo].[look_2024new_innerStore]
@wllb varchar(16),
@wldm varchar(30),
@startDate  varchar(10),
@endDate varchar(10),
@bmdm varchar(16),
@gysdm varchar(16),
@mergeStation int,
@mergePh int,
@xsy varchar(16),
@gdy varchar(16),
@storePosition varchar(30),
@result char(2) output 
as
declare @iDate datetime
set @iDate = getDate()
--不用最终工序显示,用原始工序显示
set @result = '01';
 select x.gysdm,g.khjc gysmc, e.productWeight singleWeight, f.bmmc,
 case when ISNULL(e.samePmno,'')='' then  e.khcpbm else h.khcpbm end khcpbm,
 x.wlxh wldm,e.productLength  iLength,
 case when ISNULL(e.samePmno,'')='' then  isnull(x.pmno,'') else e.samePmno end pmno,
 case when ISNULL(e.samePmno,'')='' then isnull(x.iColor,'') else e.iColor end iColor,
 case when ISNULL(e.samePmno,'')='' then e.khdm else h.khdm end khdm,
 case when @mergeStation=1 then '' else  isnull(x.storePosition,'') end station,
   SUM(case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.initQuantity) initQuantity,
   SUM(case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.initReDoQuantity) initReDoQuantity,
   SUM(case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.initBadQuantity) initBadQuantity,
   SUM( case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.inQuantity) inQuantity,
   SUM( case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.inReDoQuantity) inReDoQuantity,
   SUM( case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.inBadQuantity) inBadQuantity,
   SUM(case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.outQuantity) outQuantity,
   SUM(case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.outReDoQuantity) outRedoQuantity,
   SUM(case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.outBadQuantity) outBadQuantity,
   SUM(case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.initQuantity
     +case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*inQuantity
     -case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.outQuantity) lastQuantity,
   SUM(case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.initReDoQuantity
     +case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*inReDoQuantity
     -case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.outReDoQuantity) lastReDoQuantity,
   SUM(case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.initBadQuantity
     +case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*inBadQuantity
     -case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.outBadQuantity) lastBadQuantity,
       
   SUM(x.initQuantity*case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end
        +x.initReDoQuantity*case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end
      --  +x.initBadQuantity*case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end
        +inQuantity*case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end
        +inReDoQuantity*case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end
       -- +inBadQuantity*case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end
        -x.outQuantity*case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end
        -x.outReDoQuantity*case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end
       -- -x.outBadQuantity*case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end
        
       ) lastTotalQuantity,
   case when SUM(x.initQuantity+x.initReDoQuantity+x.initBadQuantity
                 +inQuantity+inReDoQuantity+inBadQuantity
                 -x.outQuantity-x.outReDoQuantity-x.outBadQuantity)=0
        then null
        else SUM(x.initQuantity+inQuantity-x.outQuantity)*e.productWeight 
   end lastWeight,x.bmdm,d.khjc,b.wlmc,c.cllbmc,d.khjc bmmc,case when @mergePh=1 then '' else x.ph end ph
from 
(
--期初
select CAST('' as varchar(16)) gysdm, a.ph, a.bmdm,a.cldm wlxh,a.iLength,a.pmno,a.iColor,a.storePos storePosition,
  case when @gysdm='all' then '' else  a.khdm end khdm,
  sum(case when a.qaState=0 then a.hssl else 0 end) initQuantity,
  sum(case when a.qaState=1 then a.hssl else 0 end) initReDoQuantity,
  sum(case when a.qaState=2 then a.hssl else 0 end) initBadQuantity,
  
   0 inQuantity,0 inReDoQuantity,0 inBadQuantity,
   0 outQuantity,0 outReDoQuantity,0 outBadQuantity,
   SUM(a.bykcgrsl) iWeight
from clpdbnr a
where isnull(a.produceFlag,0) = 1
group by a.ph, a.bmdm,a.cldm,a.iLength,case when @gysdm='all' then '' else a.khdm end,a.pmno,a.iColor,a.storePos
union all
--成型工序
select '' gysdm, a.ph, a.cataOutputBmdm,a.wldm wlxh,a.iLength,a.pmno pmno,rtrim(isnull(b.iColor,a.iColor)) iColor,a.storePosition,
   case when @gysdm='all' then '' else  b.khdm end khdm,
   sum(case when a.finishDate<@startDate then quantity  else  0 end) initQuantity,
   0 initReDoQuantity,
   0 initBadQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then  quantity else 0 end) inQuantity,
   0 inReDoQuantity,
   0 inBadQuantity,
   0 outQuantity,0 outReDoQuantity,0 outBadQuantity,
   SUM(case when  a.finishDate<=@endDate  then a.weight else 0 end ) iWeight
from produceFinishDetails a 
  left join wlPmNo b on a.wldm=b.wlxh and case when a.pmno='' then 'normalPmno' else a.pmno end=b.pmNO
  left join pubgyxx c on a.gydm=c.gydm
where  ISNULL(a.cataImportBmdm,'')=isnull(a.cataOutputBmdm,'')
  and ISNULL(c.zylx,'')='00'
  and qaState=0
group by a.ph,a.cataOutputBmdm, a.wldm,a.iLength,case when @gysdm='all' then '' else b.khdm end ,a.pmno,
rtrim(isnull(b.iColor,a.iColor)),a.storePosition
--产量不良转合格，合格品增加，减少不良的数；产量不良转报废，不良减少，报废增加
union all
select '' gysdm ,a.ph, a.cataOutputBmdm,a.wldm wlxh,a.iLength,a.pmno pmno,rtrim(isnull(b.iColor,a.iColor)) iColor,a.storePosition,
   case when @gysdm='all' then '' else  b.khdm end khdm,
   sum(case when a.finishDate<@startDate then case when a.qaState=0 then  quantity else 0 end  else  0 end) initQuantity,
   sum(case when a.finishDate<@startDate then quantity   else  0 end*(-1)) initReDoQuantity,
   sum(case when a.finishDate<@startDate then case when a.qaState=2 then  quantity else 0 end  else  0 end) initBadQuantity,
   
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=0 then  quantity else 0 end else 0 end) inQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=1 then  quantity else 0 end else 0 end) inReDoQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=2 then  quantity else 0 end else 0 end) inBadQuantity,
   0 outQuantity,SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then  quantity else 0 end)  outReDoQuantity,0 outBadQuantity,
   0 iWeight
from produceFinishDetails a 
  left join wlPmNo b on a.wldm=b.wlxh and case when a.pmno='' then 'normalPmno' else a.pmno end=b.pmNO
  left join pubgyxx c on a.gydm=c.gydm
where  ISNULL(a.cataImportBmdm,'')=isnull(a.cataOutputBmdm,'')
  and ISNULL(c.zylx,'')<>'00'
  and a.modelFunction='返工'
group by a.ph,a.cataOutputBmdm, a.wldm,a.iLength,case when @gysdm='all' then '' else b.khdm end ,a.pmno,
rtrim(isnull(b.iColor,a.iColor)),a.storePosition
union all
--不良扣除良品
select '' gysdm,a.ph, a.cataOutputBmdm,a.wldm wlxh,a.iLength,a.pmno pmno,rtrim(isnull(b.iColor,a.iColor)) iColor,a.storePosition,
   case when @gysdm='all' then '' else  b.khdm end khdm,
   sum(case when a.finishDate<@startDate then  quantity*(-1)   else  0 end) initQuantity,
   sum(case when a.finishDate<@startDate then case when a.qaState=1 then quantity else 0 end  else  0 end) initReDoQuantity, 
   sum(case when a.finishDate<@startDate then case when a.qaState=2 then quantity else 0 end  else  0 end) initBadQuantity,
   0 inQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=1 then  quantity else 0 end else 0 end) inReDoQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=2 then  quantity else 0 end else 0 end) inReBadQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then quantity  else 0 end) outQuantity,
   0 outReDoQuantity,0 outBadQuantity,
   SUM(case when  a.finishDate<=@endDate  then a.weight*(-1) else 0 end ) iWeight
from produceFinishDetails a 
  left join wlPmNo b on a.wldm=b.wlxh and case when a.pmno='' then 'normalPmno' else a.pmno end=b.pmNO
  left join pubgyxx c on a.gydm=c.gydm
  left join pubbmxx d on a.cataImportBmdm=d.bmdm
where  ISNULL(a.cataImportBmdm,'')=isnull(a.cataOutputBmdm,'')
  and (ISNULL(c.zylx,'')<>'00' or d.bmGroupCode<>'04')
  and qaState<>0
  and a.modelFunction<>'返工'
group by a.ph,a.cataOutputBmdm, a.wldm,a.iLength,case when @gysdm='all' then '' else b.khdm end ,a.pmno,
rtrim(isnull(b.iColor,a.iColor)),a.storePosition

union all
--移库入目的库位
select '' gysdm,a.ph, a.cataImportBmdm,a.wldm wlxh,a.iLength,a.pmno pmno,rtrim(isnull(b.iColor,a.iColor)) iColor,a.storePosition,
   case when @gysdm='all' then '' else  b.khdm end khdm,
   sum(case when a.finishDate<@startDate then case when a.qaState=0 then  quantity else 0 end else  0 end) initQuantity,
   sum(case when a.finishDate<@startDate then case when a.qaState=1 then  quantity else 0 end else  0 end) initReDoQuantity,
   sum(case when a.finishDate<@startDate then case when a.qaState=2 then  quantity else 0 end else  0 end) initBadQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=0 then  quantity else 0 end else 0 end) inQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=1 then  quantity else 0 end else 0 end) inReDoQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=2 then  quantity else 0 end else 0 end) inBadQuantity,
   0 outQuantity,0 outReDoQuantity,0 outBadQuantity,
   SUM(case when a.finishDate<=@endDate  then a.weight else 0 end ) iWeight
from produceFinishDetails a 
  left join wlPmNo b on a.wldm=b.wlxh and case when a.pmno='' then 'normalPmno' else a.pmno end=b.pmNO
where ISNULL(a.cataImportBmdm,'')=isnull(a.cataOutputBmdm,'')
  and ISNULL(a.sourcePosition,'')<>''
group by a.ph,a.cataImportBmdm,a.wldm,a.iLength,case when @gysdm='all' then '' else b.khdm end ,a.pmno,
rtrim(isnull(b.iColor,a.iColor)),a.storePosition

union all 
--移库出原始库位
select  '' gysdm,a.ph,a.cataOutputBmdm,a.wldm wlxh,a.iLength,a.pmno pmno,rtrim(isnull(b.iColor,a.iColor)) iColor,a.sourcePosition,
   case when @gysdm='all' then '' else  b.khdm end khdm,
   sum(case when a.finishDate<@startDate then case when a.qaState=0 then quantity else 0 end else  0 end)*(-1) initQuantity,
   sum(case when a.finishDate<@startDate then case when a.qaState=1 then quantity else 0 end else  0 end)*(-1) initReDoQuantity,
   sum(case when a.finishDate<@startDate then case when a.qaState=2 then quantity else 0 end else  0 end)*(-1) initBadQuantity,
   0 inQuantity,0 inReDoQuantity,0 inBadQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=0 then  quantity else 0 end else 0 end)  outQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=1 then  quantity else 0 end else 0 end)  outReDoQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=2 then  quantity else 0 end else 0 end)  outBadQuantity,
   SUM(case when  a.finishDate<=@endDate  then a.weight else 0 end )*(-1) iWeight
from produceFinishDetails a 
  left join wlPmNo b on a.wldm=b.wlxh and case when a.pmno='' then 'normalPmno' else a.pmno end=b.pmNO
where ISNULL(a.cataImportBmdm,'')=isnull(a.cataOutputBmdm,'')
  and ISNULL(a.gydm,'')='06'
  and ISNULL(a.sourcePosition,'')<>''
group by a.ph,a.cataOutputBmdm,a.wldm,a.iLength,case when @gysdm='all' then '' else b.khdm end ,a.pmno,
rtrim(isnull(b.iColor,a.iColor)),a.sourcePosition

union all
--成品调拨出库
select '' gysdm,a.ph, a.cataOutputBmdm, a.wldm wlxh,a.iLength,a.pmno pmno,isnull(b.iColor,a.iColor),a.storePosition,
   case when @gysdm='all' then '' else case when a.ddhc<=0 then '' else  b.khdm end end,
   SUM(case when a.finishDate<@startDate then case when a.qaState=0 then  quantity*(-1) else 0 end else 0 end ) initQuantity,
   SUM(case when a.finishDate<@startDate then case when a.qaState=1 then  quantity*(-1) else 0 end else 0 end ) initReDoQuantity,
   SUM(case when a.finishDate<@startDate then case when a.qaState=2 then  quantity*(-1) else 0 end else 0 end ) initBadQuantity,
   0 inQuantity,0 inReDoQuantity,0 inBadQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=0 then  a.quantity else 0 end else 0 end) outQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=1 then  a.quantity else 0 end else 0 end) outReDoQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=2 then  a.quantity else 0 end else 0 end) outBadQuantity,
   SUM(case when a.finishDate<=@endDate then a.weight else 0 end*(-1)) iWeight
from produceFinishDetails a 
  left join wlPmNo b on a.wldm=b.wlxh and case when a.pmno='' then 'normalPmno' else a.pmno end=b.pmNO
where ISNULL(a.cataImportBmdm,'')<>isnull(a.cataOutputBmdm,'')
group by a.ph,a.cataOutputBmdm,a.wldm,a.iLength
,case when @gysdm='all' then '' else case when a.ddhc<=0 then '' else  b.khdm end end,
a.pmno,isnull(b.iColor,a.iColor),a.storePosition

union all
--成品调拨入库
select '' gysdm,a.ph, a.cataImportBmdm, a.wldm wlxh,a.iLength,a.pmno pmno,isnull(b.iColor,a.iColor),a.storePosition,
   case when @gysdm='all' then '' else b.khdm  end khdm,
   sum(case when a.finishDate<@startDate then case when a.qaState=0 then  quantity else 0 end else 0 end ) initQuantity,
   sum(case when a.finishDate<@startDate then case when a.qaState=1 then  quantity else 0 end else 0 end ) initReDoQuantity,
   sum(case when a.finishDate<@startDate then case when a.qaState=2 then  quantity else 0 end else 0 end ) initBadQuantity,
   
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=0 then quantity else 0 end else 0 end) inQuantity, 
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=1 then quantity else 0 end else 0 end) inReDoQuantity, 
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=2 then quantity else 0 end else 0 end) inBadQuantity, 
   0 outQuanity,0 outReDoQuanity,0 outBadQuanity,
   SUM(case when a.finishDate<=@endDate then a.weight else 0 end) iWeight
from produceFinishDetails a 
  left join wlPmNo b on a.wldm=b.wlxh and case when a.pmno='' then 'normalPmno' else a.pmno end=b.pmNO
where ISNULL(a.cataImportBmdm,'')<>isnull(a.cataOutputBmdm,'')
group by a.ph,a.cataImportBmdm,a.wldm,a.iLength,case when @gysdm='all' then '' else  b.khdm end,
a.pmno,isnull(b.iColor,a.iColor),a.storePosition

--委外入库
union all
select '' gysdm,a.ph,
      b.bmdm cataImportBmdm,a.cpdm wlxh,a.iLength,a.pmno,ISNULL(a.iColor,c.iColor) iColor,'' storePosition,
      case when @gysdm='all' then '' else b.gysdm  end khdm,
      sum(case when b.fsrq<@startDate then case when a.scrapFlag=0 then a.iQuantity else 0 end else 0 end ) initQuantity,
      sum(case when b.fsrq<@startDate then case when a.scrapFlag=2 then a.iQuantity else 0 end else 0 end ) initRedQuantity,
      sum(case when b.fsrq<@startDate then case when a.scrapFlag=1 then a.iQuantity else 0 end else 0 end ) initRedQuantity,
      
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate then case when a.scrapFlag=0 then  a.iQuantity else 0 end else 0 end) inQuantity, 
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate then case when a.scrapFlag=2 then  a.iQuantity else 0 end else 0 end) inReDoQuantity, 
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate then case when a.scrapFlag=1 then  a.iQuantity else 0 end else 0 end) inBadQuantity, 
      
       0 outQuanity,0 outReDoQuanity,0 outBadQuanity,
      SUM(case when b.fsrq<=@endDate then a.iWeight else 0 end) iWeight
from outDoRkDetails a
 left join outDoRkdCata b on a.djbh=b.djbh
 left join wlPmNo c
    on a.cpdm=c.wlxh and case when isnull(a.pmno,'')='' then 'normalPmno' else a.pmno end=c.pmno
 left join pubgyxx d on a.gydm=d.gydm 
where a.isMaterialFlag=0
 group by b.bmdm, b.fsrq,a.cpdm,a.iLength,a.pmno,ISNULL(a.iColor,c.iColor),
      case when @gysdm='all' then '' else b.gysdm  end,a.ph 
      
--委外入库减少外协供应商的库存      
union all
select b.gysdm, a.ph,
      '1' cataImportBmdm,a.cpdm wlxh,case when c.fixLength =0 then d.produceLength else c.fixLength end iLength,
      a.pmno,ISNULL(a.iColor,c.iColor) iColor,'' storePosition,
      case when @gysdm='all' then '' else b.gysdm  end khdm,
      
      sum(case when b.fsrq<@startDate 
               then case when a.scrapFlag=0 or a.scrapFlag=1 
                         then a.iQuantity*case when a.iLength<case when c.fixLength=0 then d.produceLength else c.fixLength end*2 
                                                    then 1
                                                    else case when a.iLength=0 or case when c.fixLength=0 then d.produceLength else c.fixLength end=0
                                                              then 1 
                                                              else round(a.iLength/case when c.fixLength=0 then d.produceLength else c.fixLength end,0) 
                                                         end
                                               end  
                         else 0 
                    end 
               else 0 
          end )*(-1) initQuantity,
      sum(case when b.fsrq<@startDate 
               then case when a.scrapFlag=2 
                         then a.iQuantity*case when a.iLength<case when c.fixLength=0 then d.produceLength else c.fixLength end*2 
                                                    then 1
                                                    else case when a.iLength=0 or case when c.fixLength=0 then d.produceLength else c.fixLength end=0
                                                              then 1 
                                                              else round(a.iLength/case when c.fixLength=0 then d.produceLength else c.fixLength end,0) 
                                                         end
                                               end 
                         else 0 
                    end 
               else 0 
          end )*(-1) initRedQuantity,
      0 initRedQuantity,
      0 inQuantity,0 inReDoQuantity,0 inBadQuantity,     
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate 
               then case when a.scrapFlag=0  or a.scrapFlag=1 
                         then  a.iQuantity*case when a.iLength<case when c.fixLength=0 then d.produceLength else c.fixLength end*2 
                                                    then 1
                                                    else case when a.iLength=0 or case when c.fixLength=0 then d.produceLength else c.fixLength end=0
                                                              then 1 
                                                              else round(a.iLength/case when c.fixLength=0 then d.produceLength else c.fixLength end,0) 
                                                         end
                                               end 
                         else 0 
                    end 
               else 0 
          end) outQuanity, 
      
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate 
               then case when a.scrapFlag=2 
                         then  a.iQuantity*case when a.iLength<case when c.fixLength=0 then d.produceLength else c.fixLength end*2 
                                                    then 1
                                                    else case when a.iLength=0 or case when c.fixLength=0 then d.produceLength else c.fixLength end=0
                                                              then 1 
                                                              else round(a.iLength/case when c.fixLength=0 then d.produceLength else c.fixLength end,0) 
                                                         end
                                               end 
                         else 0 
                    end 
               else 0 
          end) outReDoQuanity, 
      --委外报废入，视同合格品入 
      0 outBadQuanity, 
      SUM(case when b.fsrq<=@endDate then a.iWeight else 0 end) iWeight
from outDoRkDetails a
 left join outDoRkdCata b on a.djbh=b.djbh
 left join wlPmNo c
    on a.cpdm=c.wlxh and case when isnull(a.pmno,'')='' then 'normalPmno' else a.pmno end=c.pmno 
 left join wlmz d on a.cpdm=d.wlxh
 left join pubgyxx e on a.gydm=e.gydm
where a.isMaterialFlag=0
and ISNULL(e.zylx,'')<>'00' --委外成型工序不计算库存
group by b.gysdm, a.cpdm,case when c.fixLength=0 then d.produceLength else c.fixLength end,
  a.pmno,ISNULL(a.iColor,c.iColor),
      case when @gysdm='all' then '' else b.gysdm  end,a.ph       
--委外出库
union all
select '' gysdm, a.ph,
      b.bmdm cataImportBmdm,a.cpdm wlxh,a.iLength,a.pmno,ISNULL(a.iColor,c.iColor) iColor,'' storePosition,
      case when @gysdm='all' then '' else b.gysdm  end khdm,
      sum(case when b.fsrq<@startDate then case when a.repeatDoFlag=0 then a.iQuantity*(-1) else 0 end else 0 end ) initQuantity,
      sum(case when b.fsrq<@startDate then case when a.repeatDoFlag=1 then a.iQuantity*(-1) else 0 end else 0 end ) initReDoQuantity,
      sum(case when b.fsrq<@startDate then case when a.repeatDoFlag=2 then a.iQuantity*(-1) else 0 end else 0 end ) initBadQuantity,
      
      0 inQuantity, 0 inReDoQuantity, 0 inBadQuantity,  
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate then case when a.repeatDoFlag=0 then a.iQuantity else 0 end else 0 end) outQuanity,
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate then case when a.repeatDoFlag=1 then a.iQuantity else 0 end else 0 end) outReDoQuanity,
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate then case when a.repeatDoFlag=2 then a.iQuantity else 0 end else 0 end) outBadQuanity,
      SUM(case when b.fsrq<=@endDate then a.iWeight*(-1) else 0 end) iWeight
from outDoCkDetails a
 left join outDoCkdCata b on a.djbh=b.djbh
 left join wlPmNo c
    on a.cpdm=c.wlxh and case when isnull(a.pmno,'')='' then 'normalPmno' else a.pmno end=c.pmno 
where a.isMaterialFlag=0
group by b.bmdm,a.cpdm,a.iLength,a.pmno,ISNULL(a.iColor,c.iColor),
      case when @gysdm='all' then '' else b.gysdm  end,a.ph 
union all
--外协出库增加外协厂商的库存，长度采用标准长度
select b.gysdm, a.ph,
      '1' cataImportBmdm,a.cpdm wlxh,case when c.fixLength =0 then d.produceLength else c.fixLength end iLength,
      a.pmno,ISNULL(a.iColor,c.iColor) iColor,'' storePosition,
      case when @gysdm='all' then '' else b.gysdm  end khdm,
      sum(case when b.fsrq<@startDate 
               then case when a.repeatDoFlag=0 
                         then a.iQuantity*case when a.iLength<case when c.fixLength=0 then d.produceLength else c.fixLength end*2 
                                               then 1
                                               else case when a.iLength=0 or case when c.fixLength=0 then d.produceLength else c.fixLength end=0
                                                         then 1 
                                                         else round(a.iLength/case when c.fixLength=0 then d.produceLength else c.fixLength end,0) 
                                                    end
                                           end  
                         else 0 
                    end 
               else 0 
           end ) initQuantity,
      sum(case when b.fsrq<@startDate 
               then case when a.repeatDoFlag=1 
                         then a.iQuantity*case when a.iLength<case when c.fixLength=0 then d.produceLength else c.fixLength end*2 
                                               then 1
                                               else case when a.iLength=0 or case when c.fixLength=0 then d.produceLength else c.fixLength end=0
                                                         then 1 
                                                         else round(a.iLength/case when c.fixLength=0 then d.produceLength else c.fixLength end,0) 
                                                    end
                                           end   
                         else 0 
                    end 
               else 0 
          end ) initReDoQuantity,
      sum(case when b.fsrq<@startDate 
               then case when a.repeatDoFlag=2 
                         then a.iQuantity*case when a.iLength<case when c.fixLength=0 then d.produceLength else c.fixLength end*2 
                                               then 1
                                               else case when a.iLength=0 or case when c.fixLength=0 then d.produceLength else c.fixLength end=0
                                                         then 1 
                                                         else round(a.iLength/case when c.fixLength=0 then d.produceLength else c.fixLength end,0) 
                                                    end
                                           end   
                         else 0 
                    end 
               else 0 
           end ) initBadQuantity,
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate 
               then case when a.repeatDoFlag=0 
                         then a.iQuantity*case when a.iLength<case when c.fixLength=0 then d.produceLength else c.fixLength end*2 
                                               then 1
                                               else case when a.iLength=0 or case when c.fixLength=0 then d.produceLength else c.fixLength end=0
                                                         then 1 
                                                         else round(a.iLength/case when c.fixLength=0 then d.produceLength else c.fixLength end,0) 
                                                    end
                                           end  
                         else 0 
                    end 
               else 0 
           end) inQuantity,
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate 
               then case when a.repeatDoFlag=1 
                         then a.iQuantity*case when a.iLength<case when c.fixLength=0 then d.produceLength else c.fixLength end*2 
                                               then 1
                                               else case when a.iLength=0 or case when c.fixLength=0 then d.produceLength else c.fixLength end=0
                                                         then 1 
                                                         else round(a.iLength/case when c.fixLength=0 then d.produceLength else c.fixLength end,0) 
                                                    end
                                           end 
                         else 0 
                    end 
               else 0 
          end) inReDoQuantity,
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate
               then case when a.repeatDoFlag=2 
                         then a.iQuantity*case when a.iLength<case when c.fixLength=0 then d.produceLength else c.fixLength end*2 
                                               then 1
                                               else case when a.iLength=0 or case when c.fixLength=0 then d.produceLength else c.fixLength end=0
                                                         then 1 
                                                         else round(a.iLength/case when c.fixLength=0 then d.produceLength else c.fixLength end,0) 
                                                    end
                                           end  
                         else 0 
                    end 
                    else 0 
           end) inBadQuantity,
      0 outQuanity,0 outReDoQuanity,0 outBadQuanity,
      SUM(case when b.fsrq<=@endDate then a.iWeight*(-1) else 0 end) iWeight
from outDoCkDetails a
 left join outDoCkdCata b on a.djbh=b.djbh
 left join wlPmNo c
    on a.cpdm=c.wlxh and case when isnull(a.pmno,'')='' then 'normalPmno' else a.pmno end=c.pmno 
 left join wlmz d on a.cpdm=d.wlxh
where a.isMaterialFlag=0
group by b.gysdm, a.cpdm,case when c.fixLength =0 then d.produceLength else c.fixLength end,
  a.pmno,ISNULL(a.iColor,c.iColor),
      case when @gysdm='all' then '' else b.gysdm  end,a.ph 
     
union all
--销售
select '' gysdm, e.ph, c.bmdm, a.wldm wlxh,a.iLength,isnull(d.pmno,a.pmno) pmno,isnull(d.iColor,a.iColor),isnull(e.storePosition,'') station,
  case when @gysdm='all' then '' else  isnull(b.khdm,c.khdm) end khdm,
  sum(case when c.fhrq<@startDate 
           then isnull(e.hssl,a.hssl)*
                case when isnull(c.thbs,0)=1 
                     then 1 
                     else -1 
                end 
           else 0 
       end ) initQuantity,
     0  initReDoQuantity,0 initBadQuantity,
  SUM( case when c.fhrq>=@startDate and c.fhrq<=@endDate 
            then isnull(e.hssl,a.hssl)*case when isnull(c.thbs,0)=1 then 1 else 0 end
            else 0
       end) inQuantity ,0 inReDoQuantity,0 inBadQuantity,
  SUM(case when c.fhrq>=@startDate and c.fhrq<=@endDate 
            then isnull(e.hssl,a.hssl)*case when isnull(c.thbs,0)=0 then 1 else 0 end
            else 0
      end) outQuantity,0 outReDoQuantity,0 outBadQuantity,
  SUM(
      case when  c.fhrq<=@endDate 
           then isnull(e.fhsl,a.fhsl)*case when isnull(c.thbs,0)=1 then 1 else -1 end
           else 0
      end
      ) iWeight 
from xsfhdnr a 
  left join khddml b on a.ddbh=b.wfddbh
  left join xsfhdml c on a.xsfhdh=c.xsfhdh
  left join khddnr d on  a.ddbh=d.wfddbh and a.ddhc=d.cx
  left join xsfhdFlow e on a.xsfhdh=e.xsfhdh and a.cx=e.cx
group by e.ph,c.bmdm,a.wldm,a.iLength,case when @gysdm='all' then '' else  isnull(b.khdm,c.khdm) end,
isnull(d.pmno,a.pmno),isnull(d.iColor,a.iColor),isnull(e.storePosition,'')

) as x left join pubkhxx d on x.khdm=d.khdm
       left join wlPmNo e on x.wlxh=e.wlxh and case when x.pmno='' then 'normalPmno' else x.pmno end=e.pmNO
       left join wlPmNo h on x.wlxh=h.wlxh and e.samePmno=h.pmNO 
       left join pubkhxx g on x.gysdm =g.khdm
       ,wlmz b,pubcllb c,pubbmxx f
where x.bmdm<>'020504' 
and (@xsy='' or d.xsy=@xsy)
and (@gdy='' or d.zjm=@gdy) 
and (@storePosition='' or x.storePosition=@storePosition)
and x.wlxh=b.wlxh
and b.wllb=c.cllbdm 
and ISNULL(x.iLength,0)<>1
and x.bmdm=f.bmdm
--and x.khdm=d.khdm
and (case when @bmdm='' then @bmdm else  x.bmdm end =@bmdm)
and (case when @wllb='' then '' else  b.wllb end =@wllb )
and (case when @wldm='' then '' else  x.wlxh end like '%'+@wldm+'%')
and (case when @gysdm='' or @gysdm='all' then @gysdm else  x.khdm end =@gysdm)
--转至车间不计算
and x.bmdm<>'0299'
group by g.khjc, x.gysdm, e.productWeight,f.bmmc,x.bmdm, x.wlxh,e.productLength,
 case when ISNULL(e.samePmno,'')='' then e.khdm else h.khdm end ,
 d.khjc,b.wlmc,c.cllbmc,case when ISNULL(e.samePmno,'')='' then  isnull(x.pmno,'') else e.samePmno end,
   case when ISNULL(e.samePmno,'')='' then isnull(x.iColor,'') else e.iColor end,
   case when @mergeStation=1 then '' else  isnull(x.storePosition,'') end,
   case when ISNULL(e.samePmno,'')='' then  e.khcpbm else h.khcpbm end,
  case when @mergePh=1 then '' else x.ph end 
order by len(x.wlxh),x.wlxh,case when ISNULL(e.samePmno,'')='' then  isnull(x.pmno,'') else e.samePmno end,
case when @mergePh=1 then '' else x.ph end,x.bmdm,
case when ISNULL(e.samePmno,'')='' then e.khdm else h.khdm end      
if @@error<>0  set @result='00'          
GO

-- ============================================================
-- dbo.look_2025innerStore  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================

CREATE PROCEDURE [dbo].[look_2025innerStore]
@wllb varchar(16),
@wldm varchar(30),
@startDate  varchar(10),
@endDate varchar(10),
@bmdm varchar(16),
@gysdm varchar(16),
@mergeStation int,
@mergePh int,
@xsy varchar(16),
@gdy varchar(16),
@storePosition varchar(30),
@result char(2) output 
as
declare @iDate datetime
set @iDate = getDate()
--不用最终工序显示,用原始工序显示
set @result = '01';
 select f.bmGroupCode, x.gysdm,g.khjc gysmc, e.productWeight singleWeight, f.bmmc,
 case when ISNULL(e.samePmno,'')='' then  e.khcpbm else h.khcpbm end khcpbm,
 x.wlxh wldm,isnull(h.productLength,e.productLength)  iLength,
 case when ISNULL(e.samePmno,'')='' then  isnull(x.pmno,'') else e.samePmno end pmno,
 case when ISNULL(e.samePmno,'')='' then isnull(x.iColor,'') else e.iColor end iColor,
 case when ISNULL(e.samePmno,'')='' then e.khdm else h.khdm end khdm,
 case when @mergeStation=1 then '' else  isnull(x.storePosition,'') end station,
   SUM(case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.initQuantity) initQuantity,
   SUM(case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.initReDoQuantity) initReDoQuantity,
   SUM(case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.initBadQuantity) initBadQuantity,
   SUM( case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.inQuantity) inQuantity,
   SUM( case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.inReDoQuantity) inReDoQuantity,
   SUM( case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.inBadQuantity) inBadQuantity,
   SUM(case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.outQuantity) outQuantity,
   SUM(case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.outReDoQuantity) outRedoQuantity,
   SUM(case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.outBadQuantity) outBadQuantity,
   SUM(case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.initQuantity
     +case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*inQuantity
     -case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.outQuantity) lastQuantity,
   SUM(case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.initReDoQuantity
     +case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*inReDoQuantity
     -case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.outReDoQuantity) lastReDoQuantity,
   SUM(case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.initBadQuantity
     +case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*inBadQuantity
     -case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.outBadQuantity) lastBadQuantity,
       
   SUM(x.initQuantity*case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end
        +x.initReDoQuantity*case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end
      --  +x.initBadQuantity*case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end
        +inQuantity*case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end
        +inReDoQuantity*case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end
       -- +inBadQuantity*case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end
        -x.outQuantity*case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end
        -x.outReDoQuantity*case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end
       -- -x.outBadQuantity*case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end
        
       ) lastTotalQuantity,
   case when SUM(x.initQuantity+x.initReDoQuantity+x.initBadQuantity
                 +inQuantity+inReDoQuantity+inBadQuantity
                 -x.outQuantity-x.outReDoQuantity-x.outBadQuantity)=0
        then null
        else SUM(x.initQuantity+inQuantity-x.outQuantity)*e.productWeight 
   end lastWeight,x.bmdm,d.khjc,b.wlmc,c.cllbmc,d.khjc bmmc,upper(case when @mergePh=1 then '' else isnull(x.ph,'') end) ph
from 
(
--期初
select CAST('' as varchar(16)) gysdm, a.ph, a.bmdm,a.cldm wlxh,a.iLength,a.pmno,a.iColor,a.storePos storePosition,
  case when @gysdm='all' then '' else  a.khdm end khdm,
  sum(case when a.qaState=0 then a.hssl else 0 end) initQuantity,
  sum(case when a.qaState=1 then a.hssl else 0 end) initReDoQuantity,
  sum(case when a.qaState=2 then a.hssl else 0 end) initBadQuantity,
  
   0 inQuantity,0 inReDoQuantity,0 inBadQuantity,
   0 outQuantity,0 outReDoQuantity,0 outBadQuantity,
   SUM(a.bykcgrsl) iWeight
from clpdbnr a  with(NOLOCK)
where isnull(a.produceFlag,0) = 1
group by a.ph, a.bmdm,a.cldm,a.iLength,case when @gysdm='all' then '' else a.khdm end,a.pmno,a.iColor,a.storePos
union all
--成型工序
select '' gysdm, a.ph, a.cataOutputBmdm,a.wldm wlxh,a.iLength,a.pmno pmno,rtrim(isnull(b.iColor,a.iColor)) iColor,a.storePosition,
   case when @gysdm='all' then '' else  b.khdm end khdm,
   sum(case when a.finishDate<@startDate then quantity  else  0 end) initQuantity,
   0 initReDoQuantity,
   0 initBadQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then  quantity else 0 end) inQuantity,
   0 inReDoQuantity,
   0 inBadQuantity,
   0 outQuantity,0 outReDoQuantity,0 outBadQuantity,
   SUM(case when  a.finishDate<=@endDate  then a.weight else 0 end ) iWeight
from produceFinishDetails a  with(NOLOCK)
  left join wlPmNo b with(nolock) on a.wldm=b.wlxh and case when a.pmno='' then 'normalPmno' else a.pmno end=b.pmNO
  left join pubgyxx c on a.gydm=c.gydm
where  ISNULL(a.cataImportBmdm,'')=isnull(a.cataOutputBmdm,'')
  and ISNULL(c.zylx,'')='00'
  and qaState=0
group by a.ph,a.cataOutputBmdm, a.wldm,a.iLength,case when @gysdm='all' then '' else b.khdm end ,a.pmno,
rtrim(isnull(b.iColor,a.iColor)),a.storePosition
--产量不良转合格，合格品增加，减少不良的数；产量不良转报废，不良减少，报废增加
union all
select '' gysdm ,a.ph, a.cataOutputBmdm,a.wldm wlxh,a.iLength,a.pmno pmno,rtrim(isnull(b.iColor,a.iColor)) iColor,a.storePosition,
   case when @gysdm='all' then '' else  b.khdm end khdm,
   sum(case when a.finishDate<@startDate then case when a.qaState=0 then  quantity else 0 end  else  0 end) initQuantity,
   sum(case when a.finishDate<@startDate then quantity   else  0 end*(-1)) initReDoQuantity,
   sum(case when a.finishDate<@startDate then case when a.qaState=2 then  quantity else 0 end  else  0 end) initBadQuantity,
   
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=0 then  quantity else 0 end else 0 end) inQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=1 then  quantity else 0 end else 0 end) inReDoQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=2 then  quantity else 0 end else 0 end) inBadQuantity,
   0 outQuantity,SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then  quantity else 0 end)  outReDoQuantity,0 outBadQuantity,
   0 iWeight
from produceFinishDetails a  with(NOLOCK)
  left join wlPmNo b with(nolock) on a.wldm=b.wlxh and case when a.pmno='' then 'normalPmno' else a.pmno end=b.pmNO
  left join pubgyxx c on a.gydm=c.gydm
where  ISNULL(a.cataImportBmdm,'')=isnull(a.cataOutputBmdm,'')
  and ISNULL(c.zylx,'')<>'00'
  and a.modelFunction='返工'
group by a.ph,a.cataOutputBmdm, a.wldm,a.iLength,case when @gysdm='all' then '' else b.khdm end ,a.pmno,
rtrim(isnull(b.iColor,a.iColor)),a.storePosition
union all
--不良扣除良品
select '' gysdm,a.ph, a.cataOutputBmdm,a.wldm wlxh,a.iLength,a.pmno pmno,rtrim(isnull(b.iColor,a.iColor)) iColor,a.storePosition,
   case when @gysdm='all' then '' else  b.khdm end khdm,
   sum(case when a.finishDate<@startDate then  quantity*(-1)   else  0 end) initQuantity,
   sum(case when a.finishDate<@startDate then case when a.qaState=1 then quantity else 0 end  else  0 end) initReDoQuantity, 
   sum(case when a.finishDate<@startDate then case when a.qaState=2 then quantity else 0 end  else  0 end) initBadQuantity,
   0 inQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=1 then  quantity else 0 end else 0 end) inReDoQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=2 then  quantity else 0 end else 0 end) inReBadQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then quantity  else 0 end) outQuantity,
   0 outReDoQuantity,0 outBadQuantity,
   SUM(case when  a.finishDate<=@endDate  then a.weight*(-1) else 0 end ) iWeight
from produceFinishDetails a  with(NOLOCK)
  left join wlPmNo b with(nolock) on a.wldm=b.wlxh and case when a.pmno='' then 'normalPmno' else a.pmno end=b.pmNO
  left join pubgyxx c on a.gydm=c.gydm
  left join pubbmxx d on a.cataImportBmdm=d.bmdm
where  ISNULL(a.cataImportBmdm,'')=isnull(a.cataOutputBmdm,'')
  and (ISNULL(c.zylx,'')<>'00' or d.bmGroupCode<>'04')
  and qaState<>0
  and a.modelFunction<>'返工'
group by a.ph,a.cataOutputBmdm, a.wldm,a.iLength,case when @gysdm='all' then '' else b.khdm end ,a.pmno,
rtrim(isnull(b.iColor,a.iColor)),a.storePosition

union all
--移库入目的库位
select '' gysdm,a.ph, a.cataImportBmdm,a.wldm wlxh,a.iLength,a.pmno pmno,rtrim(isnull(b.iColor,a.iColor)) iColor,a.storePosition,
   case when @gysdm='all' then '' else  b.khdm end khdm,
   sum(case when a.finishDate<@startDate then case when a.qaState=0 then  quantity else 0 end else  0 end) initQuantity,
   sum(case when a.finishDate<@startDate then case when a.qaState=1 then  quantity else 0 end else  0 end) initReDoQuantity,
   sum(case when a.finishDate<@startDate then case when a.qaState=2 then  quantity else 0 end else  0 end) initBadQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=0 then  quantity else 0 end else 0 end) inQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=1 then  quantity else 0 end else 0 end) inReDoQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=2 then  quantity else 0 end else 0 end) inBadQuantity,
   0 outQuantity,0 outReDoQuantity,0 outBadQuantity,
   SUM(case when a.finishDate<=@endDate  then a.weight else 0 end ) iWeight
from produceFinishDetails a   with(NOLOCK)
  left join wlPmNo b with(nolock) on a.wldm=b.wlxh and case when a.pmno='' then 'normalPmno' else a.pmno end=b.pmNO
where ISNULL(a.cataImportBmdm,'')=isnull(a.cataOutputBmdm,'')
  and ISNULL(a.sourcePosition,'')<>''
group by a.ph,a.cataImportBmdm,a.wldm,a.iLength,case when @gysdm='all' then '' else b.khdm end ,a.pmno,
rtrim(isnull(b.iColor,a.iColor)),a.storePosition

union all 
--移库出原始库位
select  '' gysdm,a.ph,a.cataOutputBmdm,a.wldm wlxh,a.iLength,a.pmno pmno,rtrim(isnull(b.iColor,a.iColor)) iColor,a.sourcePosition,
   case when @gysdm='all' then '' else  b.khdm end khdm,
   sum(case when a.finishDate<@startDate then case when a.qaState=0 then quantity else 0 end else  0 end)*(-1) initQuantity,
   sum(case when a.finishDate<@startDate then case when a.qaState=1 then quantity else 0 end else  0 end)*(-1) initReDoQuantity,
   sum(case when a.finishDate<@startDate then case when a.qaState=2 then quantity else 0 end else  0 end)*(-1) initBadQuantity,
   0 inQuantity,0 inReDoQuantity,0 inBadQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=0 then  quantity else 0 end else 0 end)  outQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=1 then  quantity else 0 end else 0 end)  outReDoQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=2 then  quantity else 0 end else 0 end)  outBadQuantity,
   SUM(case when  a.finishDate<=@endDate  then a.weight else 0 end )*(-1) iWeight
from produceFinishDetails a  with(NOLOCK)
  left join wlPmNo b with(nolock) on a.wldm=b.wlxh and case when a.pmno='' then 'normalPmno' else a.pmno end=b.pmNO
where ISNULL(a.cataImportBmdm,'')=isnull(a.cataOutputBmdm,'')
  and ISNULL(a.sourcePosition,'')<>''
group by a.ph,a.cataOutputBmdm,a.wldm,a.iLength,case when @gysdm='all' then '' else b.khdm end ,a.pmno,
rtrim(isnull(b.iColor,a.iColor)),a.sourcePosition

union all
--成品调拨出库
select '' gysdm,a.ph, a.cataOutputBmdm, a.wldm wlxh,a.iLength,a.pmno pmno,isnull(b.iColor,a.iColor),a.sourcePosition,
   case when @gysdm='all' then '' else case when a.ddhc<=0 then '' else  b.khdm end end,
   SUM(case when a.finishDate<@startDate then case when a.qaState=0 then  quantity*(-1) else 0 end else 0 end ) initQuantity,
   SUM(case when a.finishDate<@startDate then case when a.qaState=1 then  quantity*(-1) else 0 end else 0 end ) initReDoQuantity,
   SUM(case when a.finishDate<@startDate then case when a.qaState=2 then  quantity*(-1) else 0 end else 0 end ) initBadQuantity,
   0 inQuantity,0 inReDoQuantity,0 inBadQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=0 then  a.quantity else 0 end else 0 end) outQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=1 then  a.quantity else 0 end else 0 end) outReDoQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=2 then  a.quantity else 0 end else 0 end) outBadQuantity,
   SUM(case when a.finishDate<=@endDate then a.weight else 0 end*(-1)) iWeight
from produceFinishDetails a  with(NOLOCK)
  left join wlPmNo b with(nolock) on a.wldm=b.wlxh and case when a.pmno='' then 'normalPmno' else a.pmno end=b.pmNO
where ISNULL(a.cataImportBmdm,'')<>isnull(a.cataOutputBmdm,'')
group by a.ph,a.cataOutputBmdm,a.wldm,a.iLength
,case when @gysdm='all' then '' else case when a.ddhc<=0 then '' else  b.khdm end end,
a.pmno,isnull(b.iColor,a.iColor),a.sourcePosition

union all
--成品调拨入库
select '' gysdm,a.ph, a.cataImportBmdm, a.wldm wlxh,a.iLength,a.pmno pmno,isnull(b.iColor,a.iColor),a.storePosition,
   case when @gysdm='all' then '' else b.khdm  end khdm,
   sum(case when a.finishDate<@startDate then case when a.qaState=0 then  quantity else 0 end else 0 end ) initQuantity,
   sum(case when a.finishDate<@startDate then case when a.qaState=1 then  quantity else 0 end else 0 end ) initReDoQuantity,
   sum(case when a.finishDate<@startDate then case when a.qaState=2 then  quantity else 0 end else 0 end ) initBadQuantity,
   
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=0 then quantity else 0 end else 0 end) inQuantity, 
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=1 then quantity else 0 end else 0 end) inReDoQuantity, 
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=2 then quantity else 0 end else 0 end) inBadQuantity, 
   0 outQuanity,0 outReDoQuanity,0 outBadQuanity,
   SUM(case when a.finishDate<=@endDate then a.weight else 0 end) iWeight
from produceFinishDetails a  with(NOLOCK)
  left join wlPmNo b with(nolock) on a.wldm=b.wlxh and case when a.pmno='' then 'normalPmno' else a.pmno end=b.pmNO
where ISNULL(a.cataImportBmdm,'')<>isnull(a.cataOutputBmdm,'')
group by a.ph,a.cataImportBmdm,a.wldm,a.iLength,case when @gysdm='all' then '' else  b.khdm end,
a.pmno,isnull(b.iColor,a.iColor),a.storePosition

--委外入库
union all
select '' gysdm,a.ph,
      b.bmdm cataImportBmdm,a.cpdm wlxh,a.iLength,a.pmno,ISNULL(a.iColor,c.iColor) iColor,'' storePosition,
      case when @gysdm='all' then '' else b.gysdm  end khdm,
      sum(case when b.fsrq<@startDate then case when a.scrapFlag=0 then a.iQuantity else 0 end else 0 end ) initQuantity,
      sum(case when b.fsrq<@startDate then case when a.scrapFlag=2 then a.iQuantity else 0 end else 0 end ) initRedQuantity,
      sum(case when b.fsrq<@startDate then case when a.scrapFlag=1 then a.iQuantity else 0 end else 0 end ) initRedQuantity,
      
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate then case when a.scrapFlag=0 then  a.iQuantity else 0 end else 0 end) inQuantity, 
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate then case when a.scrapFlag=2 then  a.iQuantity else 0 end else 0 end) inReDoQuantity, 
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate then case when a.scrapFlag=1 then  a.iQuantity else 0 end else 0 end) inBadQuantity, 
      
       0 outQuanity,0 outReDoQuanity,0 outBadQuanity,
      SUM(case when b.fsrq<=@endDate then a.iWeight else 0 end) iWeight
from outDoRkDetails a  with(NOLOCK)
 left join outDoRkdCata b on a.djbh=b.djbh
 left join wlPmNo c with(nolock)
    on a.cpdm=c.wlxh and case when isnull(a.pmno,'')='' then 'normalPmno' else a.pmno end=c.pmno
 left join pubgyxx d on a.gydm=d.gydm 
where a.isMaterialFlag=0
 group by b.bmdm, b.fsrq,a.cpdm,a.iLength,a.pmno,ISNULL(a.iColor,c.iColor),
      case when @gysdm='all' then '' else b.gysdm  end,a.ph 
      
--委外入库减少外协供应商的库存      
union all
select b.gysdm, a.ph,
      '1' cataImportBmdm,a.cpdm wlxh,case when c.fixLength =0 then d.produceLength else c.fixLength end iLength,
      a.pmno,ISNULL(a.iColor,c.iColor) iColor,'' storePosition,
      case when @gysdm='all' then '' else b.gysdm  end khdm,
      
      sum(case when b.fsrq<@startDate 
               then case when a.scrapFlag=0 or a.scrapFlag=1 
                         then a.iQuantity*case when a.iLength<case when c.fixLength=0 then d.produceLength else c.fixLength end*2 
                                                    then 1
                                                    else case when a.iLength=0 or case when c.fixLength=0 then d.produceLength else c.fixLength end=0
                                                              then 1 
                                                              else round(a.iLength/case when c.fixLength=0 then d.produceLength else c.fixLength end,0) 
                                                         end
                                               end  
                         else 0 
                    end 
               else 0 
          end )*(-1) initQuantity,
      sum(case when b.fsrq<@startDate 
               then case when a.scrapFlag=2 
                         then a.iQuantity*case when a.iLength<case when c.fixLength=0 then d.produceLength else c.fixLength end*2 
                                                    then 1
                                                    else case when a.iLength=0 or case when c.fixLength=0 then d.produceLength else c.fixLength end=0
                                                              then 1 
                                                              else round(a.iLength/case when c.fixLength=0 then d.produceLength else c.fixLength end,0) 
                                                         end
                                               end 
                         else 0 
                    end 
               else 0 
          end )*(-1) initRedQuantity,
      0 initRedQuantity,
      0 inQuantity,0 inReDoQuantity,0 inBadQuantity,     
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate 
               then case when a.scrapFlag=0  or a.scrapFlag=1 
                         then  a.iQuantity*case when a.iLength<case when c.fixLength=0 then d.produceLength else c.fixLength end*2 
                                                    then 1
                                                    else case when a.iLength=0 or case when c.fixLength=0 then d.produceLength else c.fixLength end=0
                                                              then 1 
                                                              else round(a.iLength/case when c.fixLength=0 then d.produceLength else c.fixLength end,0) 
                                                         end
                                               end 
                         else 0 
                    end 
               else 0 
          end) outQuanity, 
      
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate 
               then case when a.scrapFlag=2 
                         then  a.iQuantity*case when a.iLength<case when c.fixLength=0 then d.produceLength else c.fixLength end*2 
                                                    then 1
                                                    else case when a.iLength=0 or case when c.fixLength=0 then d.produceLength else c.fixLength end=0
                                                              then 1 
                                                              else round(a.iLength/case when c.fixLength=0 then d.produceLength else c.fixLength end,0) 
                                                         end
                                               end 
                         else 0 
                    end 
               else 0 
          end) outReDoQuanity, 
      --委外报废入，视同合格品入 
      0 outBadQuanity, 
      SUM(case when b.fsrq<=@endDate then a.iWeight else 0 end) iWeight
from outDoRkDetails a with(NOLOCK)
 left join outDoRkdCata b on a.djbh=b.djbh
 left join wlPmNo c with(nolock)
    on a.cpdm=c.wlxh and case when isnull(a.pmno,'')='' then 'normalPmno' else a.pmno end=c.pmno 
 left join wlmz d  with(nolock) on a.cpdm=d.wlxh
 left join pubgyxx e on a.gydm=e.gydm
where a.isMaterialFlag=0
and ISNULL(e.zylx,'')<>'00' --委外成型工序不计算库存
group by b.gysdm, a.cpdm,case when c.fixLength=0 then d.produceLength else c.fixLength end,
  a.pmno,ISNULL(a.iColor,c.iColor),
      case when @gysdm='all' then '' else b.gysdm  end,a.ph       
--委外出库
union all
select '' gysdm, a.ph,
      b.bmdm cataImportBmdm,a.cpdm wlxh,a.iLength,a.pmno,ISNULL(a.iColor,c.iColor) iColor,'' storePosition,
      case when @gysdm='all' then '' else b.gysdm  end khdm,
      sum(case when b.fsrq<@startDate then case when a.repeatDoFlag=0 then a.iQuantity*(-1) else 0 end else 0 end ) initQuantity,
      sum(case when b.fsrq<@startDate then case when a.repeatDoFlag=1 then a.iQuantity*(-1) else 0 end else 0 end ) initReDoQuantity,
      sum(case when b.fsrq<@startDate then case when a.repeatDoFlag=2 then a.iQuantity*(-1) else 0 end else 0 end ) initBadQuantity,
      
      0 inQuantity, 0 inReDoQuantity, 0 inBadQuantity,  
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate then case when a.repeatDoFlag=0 then a.iQuantity else 0 end else 0 end) outQuanity,
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate then case when a.repeatDoFlag=1 then a.iQuantity else 0 end else 0 end) outReDoQuanity,
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate then case when a.repeatDoFlag=2 then a.iQuantity else 0 end else 0 end) outBadQuanity,
      SUM(case when b.fsrq<=@endDate then a.iWeight*(-1) else 0 end) iWeight
from outDoCkDetails a with(NOLOCK)
 left join outDoCkdCata b on a.djbh=b.djbh
 left join wlPmNo c
    on a.cpdm=c.wlxh and case when isnull(a.pmno,'')='' then 'normalPmno' else a.pmno end=c.pmno 
where a.isMaterialFlag=0
group by b.bmdm,a.cpdm,a.iLength,a.pmno,ISNULL(a.iColor,c.iColor),
      case when @gysdm='all' then '' else b.gysdm  end,a.ph 
union all
--外协出库增加外协厂商的库存，长度采用标准长度
select b.gysdm, a.ph,
      '1' cataImportBmdm,a.cpdm wlxh,case when c.fixLength =0 then d.produceLength else c.fixLength end iLength,
      a.pmno,ISNULL(a.iColor,c.iColor) iColor,'' storePosition,
      case when @gysdm='all' then '' else b.gysdm  end khdm,
      sum(case when b.fsrq<@startDate 
               then case when a.repeatDoFlag=0 
                         then a.iQuantity*case when a.iLength<case when c.fixLength=0 then d.produceLength else c.fixLength end*2 
                                               then 1
                                               else case when a.iLength=0 or case when c.fixLength=0 then d.produceLength else c.fixLength end=0
                                                         then 1 
                                                         else round(a.iLength/case when c.fixLength=0 then d.produceLength else c.fixLength end,0) 
                                                    end
                                           end  
                         else 0 
                    end 
               else 0 
           end ) initQuantity,
      sum(case when b.fsrq<@startDate 
               then case when a.repeatDoFlag=1 
                         then a.iQuantity*case when a.iLength<case when c.fixLength=0 then d.produceLength else c.fixLength end*2 
                                               then 1
                                               else case when a.iLength=0 or case when c.fixLength=0 then d.produceLength else c.fixLength end=0
                                                         then 1 
                                                         else round(a.iLength/case when c.fixLength=0 then d.produceLength else c.fixLength end,0) 
                                                    end
                                           end   
                         else 0 
                    end 
               else 0 
          end ) initReDoQuantity,
      sum(case when b.fsrq<@startDate 
               then case when a.repeatDoFlag=2 
                         then a.iQuantity*case when a.iLength<case when c.fixLength=0 then d.produceLength else c.fixLength end*2 
                                               then 1
                                               else case when a.iLength=0 or case when c.fixLength=0 then d.produceLength else c.fixLength end=0
                                                         then 1 
                                                         else round(a.iLength/case when c.fixLength=0 then d.produceLength else c.fixLength end,0) 
                                                    end
                                           end   
                         else 0 
                    end 
               else 0 
           end ) initBadQuantity,
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate 
               then case when a.repeatDoFlag=0 
                         then a.iQuantity*case when a.iLength<case when c.fixLength=0 then d.produceLength else c.fixLength end*2 
                                               then 1
                                               else case when a.iLength=0 or case when c.fixLength=0 then d.produceLength else c.fixLength end=0
                                                         then 1 
                                                         else round(a.iLength/case when c.fixLength=0 then d.produceLength else c.fixLength end,0) 
                                                    end
                                           end  
                         else 0 
                    end 
               else 0 
           end) inQuantity,
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate 
               then case when a.repeatDoFlag=1 
                         then a.iQuantity*case when a.iLength<case when c.fixLength=0 then d.produceLength else c.fixLength end*2 
                                               then 1
                                               else case when a.iLength=0 or case when c.fixLength=0 then d.produceLength else c.fixLength end=0
                                                         then 1 
                                                         else round(a.iLength/case when c.fixLength=0 then d.produceLength else c.fixLength end,0) 
                                                    end
                                           end 
                         else 0 
                    end 
               else 0 
          end) inReDoQuantity,
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate
               then case when a.repeatDoFlag=2 
                         then a.iQuantity*case when a.iLength<case when c.fixLength=0 then d.produceLength else c.fixLength end*2 
                                               then 1
                                               else case when a.iLength=0 or case when c.fixLength=0 then d.produceLength else c.fixLength end=0
                                                         then 1 
                                                         else round(a.iLength/case when c.fixLength=0 then d.produceLength else c.fixLength end,0) 
                                                    end
                                           end  
                         else 0 
                    end 
                    else 0 
           end) inBadQuantity,
      0 outQuanity,0 outReDoQuanity,0 outBadQuanity,
      SUM(case when b.fsrq<=@endDate then a.iWeight*(-1) else 0 end) iWeight
from outDoCkDetails a  with(NOLOCK)
 left join outDoCkdCata b on a.djbh=b.djbh
 left join wlPmNo c with(nolock)
    on a.cpdm=c.wlxh and case when isnull(a.pmno,'')='' then 'normalPmno' else a.pmno end=c.pmno 
 left join wlmz d with(nolock) on a.cpdm=d.wlxh
 left join pubgyxx e on a.gydm=e.gydm
where a.isMaterialFlag=0
 and e.zylx<>'00'
group by b.gysdm, a.cpdm,case when c.fixLength =0 then d.produceLength else c.fixLength end,
  a.pmno,ISNULL(a.iColor,c.iColor),
      case when @gysdm='all' then '' else b.gysdm  end,a.ph 
     
union all
--销售
select '' gysdm, e.ph, c.bmdm, a.wldm wlxh,a.iLength,isnull(d.pmno,a.pmno) pmno,isnull(d.iColor,a.iColor),isnull(e.storePosition,'初始-N') station,
  case when @gysdm='all' then '' else  isnull(b.khdm,c.khdm) end khdm,
  sum(case when c.fhrq<@startDate 
           then isnull(e.hssl,a.hssl)*
                case when isnull(c.thbs,0)=1 
                     then 1 
                     else -1 
                end 
           else 0 
       end ) initQuantity,
     0  initReDoQuantity,0 initBadQuantity,
  SUM( case when c.fhrq>=@startDate and c.fhrq<=@endDate 
            then isnull(e.hssl,a.hssl)*case when isnull(c.thbs,0)=1 then 1 else 0 end
            else 0
       end) inQuantity ,0 inReDoQuantity,0 inBadQuantity,
  SUM(case when c.fhrq>=@startDate and c.fhrq<=@endDate 
            then isnull(e.hssl,a.hssl)*case when isnull(c.thbs,0)=0 then 1 else 0 end
            else 0
      end) outQuantity,0 outReDoQuantity,0 outBadQuantity,
  SUM(
      case when  c.fhrq<=@endDate 
           then isnull(e.fhsl,a.fhsl)*case when isnull(c.thbs,0)=1 then 1 else -1 end
           else 0
      end
      ) iWeight 
from xsfhdnr a  with(NOLOCK)
  left join khddml b with(nolock) on a.ddbh=b.wfddbh
  left join xsfhdml c on a.xsfhdh=c.xsfhdh
  left join khddnr d with(nolock) on   a.ddbh=d.wfddbh and a.ddhc=d.cx
  left join xsfhdFlow e on a.xsfhdh=e.xsfhdh and a.cx=e.cx
group by e.ph,c.bmdm,a.wldm,a.iLength,case when @gysdm='all' then '' else  isnull(b.khdm,c.khdm) end,
isnull(d.pmno,a.pmno),isnull(d.iColor,a.iColor),isnull(e.storePosition,'初始-N')

) as x left join pubkhxx d on x.khdm=d.khdm
       left join wlPmNo e on x.wlxh=e.wlxh and case when x.pmno='' then 'normalPmno' else x.pmno end=e.pmNO
       left join wlPmNo h on x.wlxh=h.wlxh and e.samePmno=h.pmNO 
       left join pubkhxx g on x.gysdm =g.khdm
       ,wlmz b,pubcllb c,pubbmxx f
where x.bmdm<>'020504' 
and (@xsy='' or d.xsy=@xsy)
and (@gdy='' or d.zjm=@gdy) 
and (@storePosition='' or x.storePosition=@storePosition)
and x.wlxh=b.wlxh
and b.wllb=c.cllbdm 
and ISNULL(x.iLength,0)<>1
and x.bmdm=f.bmdm
--and x.khdm=d.khdm
and (case when @bmdm='' then @bmdm else  x.bmdm end =@bmdm)
and (case when @wllb='' then '' else  b.wllb end =@wllb )
and (case when @wldm='' then '' else  x.wlxh end =@wldm)
and (case when @gysdm='' or @gysdm='all' then @gysdm else  x.khdm end =@gysdm)
--转至车间不计算
and x.bmdm<>'0299'
group by f.bmGroupCode, g.khjc, x.gysdm, e.productWeight,f.bmmc,x.bmdm, x.wlxh,isnull(h.productLength,e.productLength),
 case when ISNULL(e.samePmno,'')='' then e.khdm else h.khdm end ,
 d.khjc,b.wlmc,c.cllbmc,case when ISNULL(e.samePmno,'')='' then  isnull(x.pmno,'') else e.samePmno end,
   case when ISNULL(e.samePmno,'')='' then isnull(x.iColor,'') else e.iColor end,
   case when @mergeStation=1 then '' else  isnull(x.storePosition,'') end,
   case when ISNULL(e.samePmno,'')='' then  e.khcpbm else h.khcpbm end,
  case when @mergePh=1 then '' else isnull(x.ph,'') end 
order by len(x.wlxh),x.wlxh,case when ISNULL(e.samePmno,'')='' then  isnull(x.pmno,'') else e.samePmno end,
upper(case when @mergePh=1 then '' else isnull(x.ph,'') end),x.bmdm,
case when ISNULL(e.samePmno,'')='' then e.khdm else h.khdm end      
if @@error<>0  set @result='00'          
GO

-- ============================================================
-- dbo.look_2025khStore  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================
CREATE PROCEDURE [dbo].[look_2025khStore]
@wllb varchar(16),
@wldm varchar(30),
@startDate  varchar(10),
@endDate varchar(10),
@bmdm varchar(16),
@gysdm varchar(16),
@mergeStation int,
@xsy varchar(16),
@gdy varchar(16),
@wfddbh varchar(16),
@storePosition varchar(30),
@mustDelivery int,
@stopStoreFlag int,
@result char(2) output 
as
declare @iDate datetime
set @iDate = getDate();
--不用最终工序显示,用原始工序显示
set @result = '01'
 select 
 x.khdm,SUM(x.initQuantity) initQuantity,
   SUM(x.inQuantity) inQuantity,
   SUM(x.outQuantity) outQuantity,
   SUM(x.initQuantity+inQuantity-x.outQuantity) lastQuantity,
   case when SUM(x.initQuantity+inQuantity-x.outQuantity)=0 
        then null
        else ROUND(SUM(x.iWeight)/SUM(x.initQuantity+inQuantity-x.outQuantity),3)
   end singleWeight,
   case when SUM(x.initQuantity+inQuantity-x.outQuantity)=0
        then null
        else round(SUM(x.iWeight),2) 
   end lastWeight,d.khjc
from 
(
--成品完工等于入库
select a.wldm wlxh,a.iLength,c.pmno pmno,rtrim(isnull(c.iColor,a.iColor)) iColor,a.storePosition,
   case when @gysdm='all' then '' else  b.khdm end khdm,
   sum(case when a.finishDate<@startDate then quantity else  0 end) initQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then  quantity else 0 end) inQuantity,
   0 outQuantity,
   SUM(case when a.finishDate>='2024-04-23' and a.finishDate<=@endDate  then a.weight else 0 end ) iWeight
from produceFinishDetails a 
  left join khddml b on a.wfddbh=b.wfddbh
  left join khddnr c on a.wfddbh= c.wfddbh and a.ddhc=c.cx
where a.finishDate>='2024-04-23'
  and isnull(a.storePosition,'')<>'车间-直发'
  and ISNULL(a.cataImportBmdm,'')=isnull(a.cataOutputBmdm,'')
  and ISNULL(a.gydm,'')='06'
  and ISNULL(a.sourcePosition,'')=''
  and (@wfddbh='' or @wfddbh=a.wfddbh or @wfddbh=a.wfddbh+'R'+CAST(a.ddhc as varchar))
  and ( (@mustDelivery=0 and @stopStoreFlag=0)
        or  exists(select * 
                      from khddml s1,khddnr s2  
                      where s1.wfddbh=s2.wfddbh
                        and s2.wfddbh=a.wfddbh 
                        and s2.cx=a.ddhc
                        --超期
                        and ( (@mustDelivery=0 
                                 or ( s2.jhsj<@iDate and s1.zt<>'04' and s2.zt<>'04' and  case when s2.syjl='01' then s2.dhsl else  s2.hssl end>=isnull(s2.sjfhsl,0) )
                                 )
                              
                            ) 
                        --呆滞     
                        and ( @stopStoreFlag=0
                             or (s1.zt='04' or s2.zt='04' or  case when s2.syjl='01' then s2.dhsl else  s2.hssl end<=isnull(s2.sjfhsl,0) )
                        )
                    )
      ) 
group by a.wldm,a.iLength,case when @gysdm='all' then '' else b.khdm end ,c.pmno,
rtrim(isnull(c.iColor,a.iColor)),a.storePosition
union all
--移库入
select a.wldm wlxh,a.iLength,c.pmno pmno,rtrim(isnull(c.iColor,a.iColor)) iColor,a.storePosition,
   case when @gysdm='all' then '' else  b.khdm end khdm,
   sum(case when a.finishDate<@startDate then quantity else  0 end) initQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then  quantity else 0 end) inQuantity,
   0 outQuantity,
   SUM(case when a.finishDate>='2024-04-23' and a.finishDate<=@endDate  then a.weight else 0 end ) iWeight
from produceFinishDetails a 
  left join khddml b on a.wfddbh=b.wfddbh
  left join khddnr c on a.wfddbh= c.wfddbh and a.ddhc=c.cx
where a.finishDate>='2024-04-23'
  and isnull(a.storePosition,'')<>'车间-直发'
  and ISNULL(a.cataImportBmdm,'')=isnull(a.cataOutputBmdm,'')
  and ISNULL(a.gydm,'')='06'
  and ISNULL(a.sourcePosition,'')<>''
  and (@wfddbh='' or @wfddbh=a.wfddbh or @wfddbh=a.wfddbh+'R'+CAST(a.ddhc as varchar))
  and ( (@mustDelivery=0 and @stopStoreFlag=0)
        or  exists(select * 
                      from khddml s1,khddnr s2  
                      where s1.wfddbh=s2.wfddbh
                        and s2.wfddbh=a.wfddbh 
                        and s2.cx=a.ddhc
                       
                        --超期
                        and ( (@mustDelivery=0 
                                 or (s2.jhsj<@iDate and s1.zt<>'04' and s2.zt<>'04' and  case when s2.syjl='01' then s2.dhsl else  s2.hssl end>=isnull(s2.sjfhsl,0) )
                                 )
                            ) 
                        --呆滞     
                        and ( @stopStoreFlag=0
                             or (s1.zt='04' or s2.zt='04' or  case when s2.syjl='01' then s2.dhsl else  s2.hssl end<=isnull(s2.sjfhsl,0) )
                        )
                    )
      ) 
group by a.wldm,a.iLength,case when @gysdm='all' then '' else b.khdm end ,c.pmno,
rtrim(isnull(c.iColor,a.iColor)),a.storePosition
union all 
--移库出
select a.wldm wlxh,a.iLength,c.pmno pmno,rtrim(isnull(c.iColor,a.iColor)) iColor,a.sourcePosition,
   case when @gysdm='all' then '' else  b.khdm end khdm,
   sum(case when a.finishDate<@startDate then quantity else  0 end)*(-1) initQuantity,
   0 inQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then  quantity else 0 end)  outQuantity,
   SUM(case when a.finishDate>='2024-04-23' and a.finishDate<=@endDate  then a.weight else 0 end )*(-1) iWeight
from produceFinishDetails a 
  left join khddml b on a.wfddbh=b.wfddbh
  left join khddnr c on a.wfddbh= c.wfddbh and a.ddhc=c.cx
where a.finishDate>='2024-04-23'
  and isnull(a.storePosition,'')<>'车间-直发'
  and ISNULL(a.cataImportBmdm,'')=isnull(a.cataOutputBmdm,'')
  and ISNULL(a.gydm,'')='06'
  and ISNULL(a.sourcePosition,'')<>''
  and (@wfddbh='' or @wfddbh=a.wfddbh or @wfddbh=a.wfddbh+'R'+CAST(a.ddhc as varchar))
  and ( (@mustDelivery=0 and @stopStoreFlag=0)
        or  exists(select * 
                      from khddml s1,khddnr s2  
                      where s1.wfddbh=s2.wfddbh
                        and s2.wfddbh=a.wfddbh 
                        and s2.cx=a.ddhc
                        
                        --超期
                        and ( (@mustDelivery=0 
                                 or (s2.jhsj<@iDate and s1.zt<>'04' and s2.zt<>'04' and  case when s2.syjl='01' then s2.dhsl else  s2.hssl end>=isnull(s2.sjfhsl,0) )
                                 )
                            
                            ) 
                        --呆滞     
                        and ( @stopStoreFlag=0
                             or (s1.zt='04' or s2.zt='04' or  case when s2.syjl='01' then s2.dhsl else  s2.hssl end<=isnull(s2.sjfhsl,0) )
                        )
                    )
      ) 
group by a.wldm,a.iLength,case when @gysdm='all' then '' else b.khdm end ,c.pmno,
rtrim(isnull(c.iColor,a.iColor)),a.sourcePosition

union all
--成品调拨出库
select a.wldm wlxh,a.iLength,c.pmno pmno,isnull(c.iColor,a.iColor),a.storePosition,
   case when @gysdm='all' then '' else case when a.ddhc<=0 then '' else  b.khdm end end,
   SUM(case when a.finishDate<@startDate then quantity*(-1) else 0 end ) initQuantity,
   0 inQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then a.quantity else 0 end) outQuantity,
   SUM(case when a.finishDate>='2024-04-23' and a.finishDate<=@endDate then a.weight else 0 end*(-1)) iWeight
from produceFinishDetails a 
  left join khddml b on a.wfddbh=b.wfddbh
  left join khddnr c on a.wfddbh=c.wfddbh and a.ddhc=c.cx
where a.finishDate>='2024-04-23'
   and isnull(a.storePosition,'')<>'车间-直发'
  and ISNULL(a.cataImportBmdm,'')<>isnull(a.cataOutputBmdm,'')
  and (ISNULL(a.gydm,'')='06') 
  and ISNULL(a.cataOutputBmdm,'')='039'
  and (@wfddbh='' or @wfddbh=a.wfddbh or @wfddbh=a.wfddbh+'R'+CAST(a.ddhc as varchar))
  and ( (@mustDelivery=0 and @stopStoreFlag=0)
        or  exists(select * 
                      from khddml s1,khddnr s2  
                      where s1.wfddbh=s2.wfddbh
                        and s2.wfddbh=a.wfddbh 
                        and s2.cx=a.ddhc
                        
                        --超期
                        and ( (@mustDelivery=0 
                                 or (s2.jhsj<@iDate and s1.zt<>'04' and s2.zt<>'04' and  case when s2.syjl='01' then s2.dhsl else  s2.hssl end>=isnull(s2.sjfhsl,0) )
                                 )
                            ) 
                        --呆滞     
                        and ( @stopStoreFlag=0
                             or (s1.zt='04' or s2.zt='04' or  case when s2.syjl='01' then s2.dhsl else  s2.hssl end<=isnull(s2.sjfhsl,0) )
                        )
                    )
      ) 
group by a.wldm,a.iLength
,case when @gysdm='all' then '' else case when a.ddhc<=0 then '' else  b.khdm end end,
c.pmno,isnull(c.iColor,a.iColor),a.storePosition
 
union all
--成品调拨入库
select a.wldm wlxh,a.iLength,c.pmno pmno,isnull(c.iColor,a.iColor),a.storePosition,
   case when @gysdm='all' then '' else b.khdm  end khdm,
   sum(case when a.finishDate<@startDate then quantity else 0 end ) initQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then  quantity else 0 end) inQuantity, 
   0 outQuanity,
   SUM(case when a.finishDate>='2024-04-23' and a.finishDate<=@endDate then a.weight else 0 end) iWeight
from produceFinishDetails a 
  left join khddml b on a.wfddbh=b.wfddbh
  left join khddnr c on a.wfddbh=c.wfddbh and a.ddhc=c.cx
where a.finishDate>='2024-04-23'
  and isnull(a.storePosition,'')<>'车间-直发'
  and ISNULL(a.cataImportBmdm,'')<>isnull(a.cataOutputBmdm,'')
  and (ISNULL(a.cataImportBmdm,'')='039')
  and (@wfddbh='' or @wfddbh=a.wfddbh or @wfddbh=a.wfddbh+'R'+CAST(a.ddhc as varchar))
  and ( (@mustDelivery=0 and @stopStoreFlag=0)
        or  exists(select * 
                      from khddml s1,khddnr s2  
                      where s1.wfddbh=s2.wfddbh
                        and s2.wfddbh=a.wfddbh 
                        and s2.cx=a.ddhc
                        
                        --超期
                        and ( (@mustDelivery=0 
                                 or (s2.jhsj<@iDate and s1.zt<>'04' and s2.zt<>'04' and  case when s2.syjl='01' then s2.dhsl else  s2.hssl end>=isnull(s2.sjfhsl,0) )
                                 )
                            ) 
                        --呆滞     
                        and ( @stopStoreFlag=0
                             or (s1.zt='04' or s2.zt='04' or  case when s2.syjl='01' then s2.dhsl else  s2.hssl end<=isnull(s2.sjfhsl,0) )
                        )
                    )
      ) 
group by a.wldm,a.iLength,case when @gysdm='all' then '' else  b.khdm end,
c.pmno,isnull(c.iColor,a.iColor),a.storePosition
union all
--销售
select a.wldm wlxh,a.iLength,isnull(d.pmno,'') pmno,isnull(d.iColor,a.iColor),isnull(e.storePosition,'') station,
  case when @gysdm='all' then '' else  isnull(b.khdm,c.khdm) end khdm,
  sum(case when c.fhrq<@startDate then isnull(e.hssl,a.hssl)*case when isnull(c.thbs,0)=1 then 1 else -1 end else 0 end ) initQuantity,
  SUM( case when c.fhrq>=@startDate and c.fhrq<=@endDate 
            then isnull(e.hssl,a.hssl)*case when isnull(c.thbs,0)=1 then 1 else 0 end
            else 0
       end) inQuantity ,
  SUM(case when c.fhrq>=@startDate and c.fhrq<=@endDate 
            then isnull(e.hssl,a.hssl)*case when isnull(c.thbs,0)=0 then 1 else 0 end
            else 0
      end) outQuantity,
  SUM(
      case when c.fhrq>='2024-04-23' and c.fhrq<=@endDate 
           then isnull(e.fhsl,a.fhsl)*case when isnull(c.thbs,0)=1 then 1 else -1 end
           else 0
      end
      ) iWeight 
from xsfhdnr a 
  left join khddml b on a.ddbh=b.wfddbh
  left join xsfhdml c on a.xsfhdh=c.xsfhdh
  left join khddnr d on  a.ddbh=d.wfddbh and a.ddhc=d.cx
  left join xsfhdFlow e on a.xsfhdh=e.xsfhdh and a.cx=e.cx
where c.bmdm='039'
  and isnull(e.storePosition,'')<>'车间-直发'
  and c.fhrq>='2024-04-23'
  and ISNULL(e.storePosition,'')<>''
  and (@wfddbh='' or @wfddbh=a.ddbh or @wfddbh=a.ddbh+'R'+CAST(a.ddhc as varchar))
  and ( (@mustDelivery=0 and @stopStoreFlag=0)
        or  exists(select * 
                      from khddml s1,khddnr s2  
                      where s1.wfddbh=s2.wfddbh
                        and s2.wfddbh=a.ddbh 
                        and s2.cx=a.ddhc
                       
                        --超期
                        and ( (@mustDelivery=0 
                                 or (s2.jhsj<@iDate and s1.zt<>'04' and s2.zt<>'04' and  case when s2.syjl='01' then s2.dhsl else  s2.hssl end>=isnull(s2.sjfhsl,0) )
                                 )
                            ) 
                        --呆滞     
                        and ( @stopStoreFlag=0
                             or (s1.zt='04' or s2.zt='04' or  case when s2.syjl='01' then s2.dhsl else  s2.hssl end<=isnull(s2.sjfhsl,0) )
                        )
                    )
      ) 
group by a.wldm,a.iLength,case when @gysdm='all' then '' else  isnull(b.khdm,c.khdm) end,
isnull(d.pmno,''),isnull(d.iColor,a.iColor),isnull(e.storePosition,'')
) as x left join pubkhxx d on x.khdm=d.khdm
       ,wlmz b,pubcllb c
where (@xsy='' or d.xsy=@xsy)
and (@gdy='' or d.zjm=@gdy) 
and (@storePosition='' or x.storePosition=@storePosition)
and x.wlxh=b.wlxh
and b.wllb=c.cllbdm 
and ISNULL(x.iLength,0)<>1
--and x.khdm=d.khdm
and (case when @wllb='' then '' else  b.wllb end =@wllb )
and (case when @wldm='' then '' else  x.wlxh end like '%'+@wldm+'%')
and (case when @gysdm='' or @gysdm='all' then @gysdm else  x.khdm end =@gysdm)
group by x.khdm,d.khjc
order by x.khdm       
if @@error<>0  set @result='00'      
GO

-- ============================================================
-- dbo.look_2026innerStore  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================

CREATE PROCEDURE [dbo].[look_2026innerStore]
@wllb varchar(16),
@wldm varchar(30),
@startDate  varchar(10),
@endDate varchar(10),
@bmdm varchar(16),
@gysdm varchar(16),
@mergeStation int,
@mergePh int,
@xsy varchar(16),
@gdy varchar(16),
@storePosition varchar(30),
@pTestFlag int,
@result char(2) output 
as
declare @iDate datetime
set @iDate = getDate()
--不用最终工序显示,用原始工序显示
set @result = '01';
 select f.bmGroupCode, x.gysdm,g.khjc gysmc, e.productWeight singleWeight, f.bmmc,
 case when ISNULL(e.samePmno,'')='' then  e.khcpbm else h.khcpbm end khcpbm,
 x.wlxh wldm,isnull(h.productLength,e.productLength)  iLength,
 case when ISNULL(e.samePmno,'')='' then  isnull(x.pmno,'') else e.samePmno end pmno,
 case when ISNULL(e.samePmno,'')='' then isnull(x.iColor,'') else isnull(h.iColor,e.iColor) end iColor,
 case when ISNULL(e.samePmno,'')='' then e.khdm else h.khdm end khdm,
 case when @mergeStation=1 then '' else  isnull(x.storePosition,'') end station,
   SUM(case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.initQuantity) initQuantity,
   SUM(case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.initReDoQuantity) initReDoQuantity,
   SUM(case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.initBadQuantity) initBadQuantity,
   SUM( case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.inQuantity) inQuantity,
   SUM( case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.inReDoQuantity) inReDoQuantity,
   SUM( case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.inBadQuantity) inBadQuantity,
   SUM(case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.outQuantity) outQuantity,
   SUM(case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.outReDoQuantity) outRedoQuantity,
   SUM(case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.outBadQuantity) outBadQuantity,
   SUM(case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.initQuantity
     +case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*inQuantity
     -case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.outQuantity) lastQuantity,
   SUM(case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.initReDoQuantity
     +case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*inReDoQuantity
     -case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.outReDoQuantity) lastReDoQuantity,
   SUM(case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.initBadQuantity
     +case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*inBadQuantity
     -case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.outBadQuantity) lastBadQuantity,
       
   SUM(x.initQuantity*case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end
        +x.initReDoQuantity*case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end
      --  +x.initBadQuantity*case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end
        +inQuantity*case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end
        +inReDoQuantity*case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end
       -- +inBadQuantity*case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end
        -x.outQuantity*case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end
        -x.outReDoQuantity*case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end
       -- -x.outBadQuantity*case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end
        
       ) lastTotalQuantity,
   case when SUM(x.initQuantity+x.initReDoQuantity+x.initBadQuantity
                 +inQuantity+inReDoQuantity+inBadQuantity
                 -x.outQuantity-x.outReDoQuantity-x.outBadQuantity)=0
        then null
        else SUM(x.initQuantity+inQuantity-x.outQuantity)*e.productWeight 
   end lastWeight,x.bmdm,d.khjc,b.wlmc,c.cllbmc,d.khjc bmmc,upper(case when @mergePh=1 then '' else isnull(x.ph,'') end) ph
from 
(
--期初
select CAST('' as varchar(16)) gysdm, a.ph, a.bmdm,a.cldm wlxh,a.iLength,a.pmno,a.iColor,a.storePos storePosition,
  case when @gysdm='all' then '' else  a.khdm end khdm,
  sum(case when a.qaState=0 then a.hssl else 0 end) initQuantity,
  sum(case when a.qaState=1 then a.hssl else 0 end) initReDoQuantity,
  sum(case when a.qaState=2 then a.hssl else 0 end) initBadQuantity,
  
   0 inQuantity,0 inReDoQuantity,0 inBadQuantity,
   0 outQuantity,0 outReDoQuantity,0 outBadQuantity,
   SUM(a.bykcgrsl) iWeight
from clpdbnr a  with(NOLOCK)
where isnull(a.produceFlag,0) = 1
group by a.ph, a.bmdm,a.cldm,a.iLength,case when @gysdm='all' then '' else a.khdm end,a.pmno,a.iColor,a.storePos
union all
--成型工序
select '' gysdm, a.ph, a.cataOutputBmdm,a.wldm wlxh,a.iLength,a.pmno pmno,rtrim(isnull(b.iColor,a.iColor)) iColor,a.storePosition,
   case when @gysdm='all' then '' else  b.khdm end khdm,
   sum(case when a.finishDate<@startDate then quantity  else  0 end) initQuantity,
   0 initReDoQuantity,
   0 initBadQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then  quantity else 0 end) inQuantity,
   0 inReDoQuantity,
   0 inBadQuantity,
   0 outQuantity,0 outReDoQuantity,0 outBadQuantity,
   SUM(case when  a.finishDate<=@endDate  then a.weight else 0 end ) iWeight
from produceFinishDetails a  with(NOLOCK)
  left join wlPmNo b with(nolock) on a.wldm=b.wlxh and case when a.pmno='' then 'normalPmno' else a.pmno end=b.pmNO
  left join pubgyxx c on a.gydm=c.gydm
where  ISNULL(a.cataImportBmdm,'')=isnull(a.cataOutputBmdm,'')
  and ISNULL(c.zylx,'')='00'
  and qaState=0
group by a.ph,a.cataOutputBmdm, a.wldm,a.iLength,case when @gysdm='all' then '' else b.khdm end ,a.pmno,
rtrim(isnull(b.iColor,a.iColor)),a.storePosition
--产量不良转合格，合格品增加，减少不良的数；产量不良转报废，不良减少，报废增加
union all
select '' gysdm ,a.ph, a.cataOutputBmdm,a.wldm wlxh,a.iLength,a.pmno pmno,rtrim(isnull(b.iColor,a.iColor)) iColor,a.storePosition,
   case when @gysdm='all' then '' else  b.khdm end khdm,
   sum(case when a.finishDate<@startDate then case when a.qaState=0 then  quantity else 0 end  else  0 end) initQuantity,
   sum(case when a.finishDate<@startDate then quantity   else  0 end*(-1)) initReDoQuantity,
   sum(case when a.finishDate<@startDate then case when a.qaState=2 then  quantity else 0 end  else  0 end) initBadQuantity,
   
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=0 then  quantity else 0 end else 0 end) inQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=1 then  quantity else 0 end else 0 end) inReDoQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=2 then  quantity else 0 end else 0 end) inBadQuantity,
   0 outQuantity,SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then  quantity else 0 end)  outReDoQuantity,0 outBadQuantity,
   0 iWeight
from produceFinishDetails a  with(NOLOCK)
  left join wlPmNo b with(nolock) on a.wldm=b.wlxh and case when a.pmno='' then 'normalPmno' else a.pmno end=b.pmNO
  left join pubgyxx c on a.gydm=c.gydm
where  ISNULL(a.cataImportBmdm,'')=isnull(a.cataOutputBmdm,'')
  and ISNULL(c.zylx,'')<>'00'
  and a.modelFunction='返工'
group by a.ph,a.cataOutputBmdm, a.wldm,a.iLength,case when @gysdm='all' then '' else b.khdm end ,a.pmno,
rtrim(isnull(b.iColor,a.iColor)),a.storePosition
union all
--不良扣除良品
select '' gysdm,a.ph, a.cataOutputBmdm,a.wldm wlxh,a.iLength,a.pmno pmno,rtrim(isnull(b.iColor,a.iColor)) iColor,a.storePosition,
   case when @gysdm='all' then '' else  b.khdm end khdm,
   sum(case when a.finishDate<@startDate then  quantity*(-1)   else  0 end) initQuantity,
   sum(case when a.finishDate<@startDate then case when a.qaState=1 then quantity else 0 end  else  0 end) initReDoQuantity, 
   sum(case when a.finishDate<@startDate then case when a.qaState=2 then quantity else 0 end  else  0 end) initBadQuantity,
   0 inQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=1 then  quantity else 0 end else 0 end) inReDoQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=2 then  quantity else 0 end else 0 end) inReBadQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then quantity  else 0 end) outQuantity,
   0 outReDoQuantity,0 outBadQuantity,
   SUM(case when  a.finishDate<=@endDate  then a.weight*(-1) else 0 end ) iWeight
from produceFinishDetails a  with(NOLOCK)
  left join wlPmNo b with(nolock) on a.wldm=b.wlxh and case when a.pmno='' then 'normalPmno' else a.pmno end=b.pmNO
  left join pubgyxx c on a.gydm=c.gydm
  left join pubbmxx d on a.cataImportBmdm=d.bmdm
where  ISNULL(a.cataImportBmdm,'')=isnull(a.cataOutputBmdm,'')
  and (ISNULL(c.zylx,'')<>'00' or d.bmGroupCode<>'04')
  and qaState<>0
--  and ISNULL(a.sourcePosition,'')=''
  and a.modelFunction<>'返工'
group by a.ph,a.cataOutputBmdm, a.wldm,a.iLength,case when @gysdm='all' then '' else b.khdm end ,a.pmno,
rtrim(isnull(b.iColor,a.iColor)),a.storePosition

union all
--移库入目的库位
select '' gysdm,a.ph, a.cataImportBmdm,a.wldm wlxh,a.iLength,a.pmno pmno,rtrim(isnull(b.iColor,a.iColor)) iColor,a.storePosition,
   case when @gysdm='all' then '' else  b.khdm end khdm,
   sum(case when a.finishDate<@startDate then case when a.qaState=0 then  quantity else 0 end else  0 end) initQuantity,
   sum(case when a.finishDate<@startDate then case when a.qaState=1 then  quantity else 0 end else  0 end) initReDoQuantity,
   sum(case when a.finishDate<@startDate then case when a.qaState=2 then  quantity else 0 end else  0 end) initBadQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=0 then  quantity else 0 end else 0 end) inQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=1 then  quantity else 0 end else 0 end) inReDoQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=2 then  quantity else 0 end else 0 end) inBadQuantity,
   0 outQuantity,0 outReDoQuantity,0 outBadQuantity,
   SUM(case when a.finishDate<=@endDate  then a.weight else 0 end ) iWeight
from produceFinishDetails a   with(NOLOCK)
  left join wlPmNo b with(nolock) on a.wldm=b.wlxh and case when a.pmno='' then 'normalPmno' else a.pmno end=b.pmNO
where ISNULL(a.cataImportBmdm,'')=isnull(a.cataOutputBmdm,'')
  and ISNULL(a.sourcePosition,'')<>''
  and  qaState=0
group by a.ph,a.cataImportBmdm,a.wldm,a.iLength,case when @gysdm='all' then '' else b.khdm end ,a.pmno,
rtrim(isnull(b.iColor,a.iColor)),a.storePosition

union all 
--移库出原始库位
select  '' gysdm,a.ph,a.cataOutputBmdm,a.wldm wlxh,a.iLength,a.pmno pmno,rtrim(isnull(b.iColor,a.iColor)) iColor,a.sourcePosition,
   case when @gysdm='all' then '' else  b.khdm end khdm,
   sum(case when a.finishDate<@startDate then case when a.qaState=0 then quantity else 0 end else  0 end)*(-1) initQuantity,
   sum(case when a.finishDate<@startDate then case when a.qaState=1 then quantity else 0 end else  0 end)*(-1) initReDoQuantity,
   sum(case when a.finishDate<@startDate then case when a.qaState=2 then quantity else 0 end else  0 end)*(-1) initBadQuantity,
   0 inQuantity,0 inReDoQuantity,0 inBadQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=0 then  quantity else 0 end else 0 end)  outQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=1 then  quantity else 0 end else 0 end)  outReDoQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=2 then  quantity else 0 end else 0 end)  outBadQuantity,
   SUM(case when  a.finishDate<=@endDate  then a.weight else 0 end )*(-1) iWeight
from produceFinishDetails a  with(NOLOCK)
  left join wlPmNo b with(nolock) on a.wldm=b.wlxh and case when a.pmno='' then 'normalPmno' else a.pmno end=b.pmNO
where ISNULL(a.cataImportBmdm,'')=isnull(a.cataOutputBmdm,'')
  and ISNULL(a.sourcePosition,'')<>''
group by a.ph,a.cataOutputBmdm,a.wldm,a.iLength,case when @gysdm='all' then '' else b.khdm end ,a.pmno,
rtrim(isnull(b.iColor,a.iColor)),a.sourcePosition

union all
--成品调拨出库
select '' gysdm,a.ph, a.cataOutputBmdm, a.wldm wlxh,a.iLength,a.pmno pmno,isnull(b.iColor,a.iColor),a.sourcePosition,
   case when @gysdm='all' then '' else case when a.ddhc<=0 then '' else  b.khdm end end,
   SUM(case when a.finishDate<@startDate then case when a.qaState=0 then  quantity*(-1) else 0 end else 0 end ) initQuantity,
   SUM(case when a.finishDate<@startDate then case when a.qaState=1 then  quantity*(-1) else 0 end else 0 end ) initReDoQuantity,
   SUM(case when a.finishDate<@startDate then case when a.qaState=2 then  quantity*(-1) else 0 end else 0 end ) initBadQuantity,
   0 inQuantity,0 inReDoQuantity,0 inBadQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=0 then  a.quantity else 0 end else 0 end) outQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=1 then  a.quantity else 0 end else 0 end) outReDoQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=2 then  a.quantity else 0 end else 0 end) outBadQuantity,
   SUM(case when a.finishDate<=@endDate then a.weight else 0 end*(-1)) iWeight
from produceFinishDetails a  with(NOLOCK)
  left join wlPmNo b with(nolock) on a.wldm=b.wlxh and case when a.pmno='' then 'normalPmno' else a.pmno end=b.pmNO
where ISNULL(a.cataImportBmdm,'')<>isnull(a.cataOutputBmdm,'')
group by a.ph,a.cataOutputBmdm,a.wldm,a.iLength
,case when @gysdm='all' then '' else case when a.ddhc<=0 then '' else  b.khdm end end,
a.pmno,isnull(b.iColor,a.iColor),a.sourcePosition

union all
--成品调拨入库
select '' gysdm,a.ph, a.cataImportBmdm, a.wldm wlxh,a.iLength,a.pmno pmno,isnull(b.iColor,a.iColor),a.storePosition,
   case when @gysdm='all' then '' else b.khdm  end khdm,
   sum(case when a.finishDate<@startDate then case when a.qaState=0 then  quantity else 0 end else 0 end ) initQuantity,
   sum(case when a.finishDate<@startDate then case when a.qaState=1 then  quantity else 0 end else 0 end ) initReDoQuantity,
   sum(case when a.finishDate<@startDate then case when a.qaState=2 then  quantity else 0 end else 0 end ) initBadQuantity,
   
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=0 then quantity else 0 end else 0 end) inQuantity, 
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=1 then quantity else 0 end else 0 end) inReDoQuantity, 
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=2 then quantity else 0 end else 0 end) inBadQuantity, 
   0 outQuanity,0 outReDoQuanity,0 outBadQuanity,
   SUM(case when a.finishDate<=@endDate then a.weight else 0 end) iWeight
from produceFinishDetails a  with(NOLOCK)
  left join wlPmNo b with(nolock) on a.wldm=b.wlxh and case when a.pmno='' then 'normalPmno' else a.pmno end=b.pmNO
where ISNULL(a.cataImportBmdm,'')<>isnull(a.cataOutputBmdm,'')
group by a.ph,a.cataImportBmdm,a.wldm,a.iLength,case when @gysdm='all' then '' else  b.khdm end,
a.pmno,isnull(b.iColor,a.iColor),a.storePosition

--委外入库
union all
select '' gysdm,a.ph,
      b.bmdm cataImportBmdm,a.cpdm wlxh,a.iLength,a.pmno,ISNULL(a.iColor,c.iColor) iColor,'' storePosition,
      case when @gysdm='all' then '' else b.gysdm  end khdm,
      sum(case when b.fsrq<@startDate then case when a.scrapFlag=0 then a.iQuantity else 0 end else 0 end ) initQuantity,
      sum(case when b.fsrq<@startDate then case when a.scrapFlag=2 then a.iQuantity else 0 end else 0 end ) initRedQuantity,
      sum(case when b.fsrq<@startDate then case when a.scrapFlag=1 then a.iQuantity else 0 end else 0 end ) initRedQuantity,
      
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate then case when a.scrapFlag=0 then  a.iQuantity else 0 end else 0 end) inQuantity, 
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate then case when a.scrapFlag=2 then  a.iQuantity else 0 end else 0 end) inReDoQuantity, 
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate then case when a.scrapFlag=1 then  a.iQuantity else 0 end else 0 end) inBadQuantity, 
      
       0 outQuanity,0 outReDoQuanity,0 outBadQuanity,
      SUM(case when b.fsrq<=@endDate then a.iWeight else 0 end) iWeight
from outDoRkDetails a  with(NOLOCK)
 left join outDoRkdCata b with(NOLOCK) on a.djbh=b.djbh
 left join wlPmNo c with(nolock)
    on a.cpdm=c.wlxh and case when isnull(a.pmno,'')='' then 'normalPmno' else a.pmno end=c.pmno
 left join pubgyxx d on a.gydm=d.gydm 
where a.isMaterialFlag=0
 group by b.bmdm, b.fsrq,a.cpdm,a.iLength,a.pmno,ISNULL(a.iColor,c.iColor),
      case when @gysdm='all' then '' else b.gysdm  end,a.ph 
      
--委外入库减少外协供应商的库存      
union all
select b.gysdm, a.ph,
      '1' cataImportBmdm,a.cpdm wlxh,case when c.fixLength =0 then d.produceLength else c.fixLength end iLength,
      a.pmno,ISNULL(a.iColor,c.iColor) iColor,'' storePosition,
      case when @gysdm='all' then '' else b.gysdm  end khdm,
      
      sum(case when b.fsrq<@startDate 
               then case when a.scrapFlag=0 or a.scrapFlag=1 
                         then a.iQuantity*case when a.iLength<case when c.fixLength=0 then d.produceLength else c.fixLength end*2 
                                                    then 1
                                                    else case when a.iLength=0 or case when c.fixLength=0 then d.produceLength else c.fixLength end=0
                                                              then 1 
                                                              else round(a.iLength/case when c.fixLength=0 then d.produceLength else c.fixLength end,0) 
                                                         end
                                               end  
                         else 0 
                    end 
               else 0 
          end )*(-1) initQuantity,
      sum(case when b.fsrq<@startDate 
               then case when a.scrapFlag=2 
                         then a.iQuantity*case when a.iLength<case when c.fixLength=0 then d.produceLength else c.fixLength end*2 
                                                    then 1
                                                    else case when a.iLength=0 or case when c.fixLength=0 then d.produceLength else c.fixLength end=0
                                                              then 1 
                                                              else round(a.iLength/case when c.fixLength=0 then d.produceLength else c.fixLength end,0) 
                                                         end
                                               end 
                         else 0 
                    end 
               else 0 
          end )*(-1) initRedQuantity,
      0 initRedQuantity,
      0 inQuantity,0 inReDoQuantity,0 inBadQuantity,     
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate 
               then case when a.scrapFlag=0  or a.scrapFlag=1 
                         then  a.iQuantity*case when a.iLength<case when c.fixLength=0 then d.produceLength else c.fixLength end*2 
                                                    then 1
                                                    else case when a.iLength=0 or case when c.fixLength=0 then d.produceLength else c.fixLength end=0
                                                              then 1 
                                                              else round(a.iLength/case when c.fixLength=0 then d.produceLength else c.fixLength end,0) 
                                                         end
                                               end 
                         else 0 
                    end 
               else 0 
          end) outQuanity, 
      
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate 
               then case when a.scrapFlag=2 
                         then  a.iQuantity*case when a.iLength<case when c.fixLength=0 then d.produceLength else c.fixLength end*2 
                                                    then 1
                                                    else case when a.iLength=0 or case when c.fixLength=0 then d.produceLength else c.fixLength end=0
                                                              then 1 
                                                              else round(a.iLength/case when c.fixLength=0 then d.produceLength else c.fixLength end,0) 
                                                         end
                                               end 
                         else 0 
                    end 
               else 0 
          end) outReDoQuanity, 
      --委外报废入，视同合格品入 
      0 outBadQuanity, 
      SUM(case when b.fsrq<=@endDate then a.iWeight else 0 end) iWeight
from outDoRkDetails a with(NOLOCK)
 left join outDoRkdCata b with(NOLOCK) on a.djbh=b.djbh
 left join wlPmNo c with(nolock)
    on a.cpdm=c.wlxh and case when isnull(a.pmno,'')='' then 'normalPmno' else a.pmno end=c.pmno 
 left join wlmz d  with(nolock) on a.cpdm=d.wlxh
 left join pubgyxx e on a.gydm=e.gydm
where a.isMaterialFlag=0
and ISNULL(e.zylx,'')<>'00' --委外成型工序不计算库存
group by b.gysdm, a.cpdm,case when c.fixLength=0 then d.produceLength else c.fixLength end,
  a.pmno,ISNULL(a.iColor,c.iColor),
      case when @gysdm='all' then '' else b.gysdm  end,a.ph       
--委外出库
union all
select '' gysdm, a.ph,
      b.bmdm cataImportBmdm,a.cpdm wlxh,a.iLength,a.pmno,ISNULL(a.iColor,c.iColor) iColor,'' storePosition,
      case when @gysdm='all' then '' else b.gysdm  end khdm,
      sum(case when b.fsrq<@startDate then case when a.repeatDoFlag=0 then a.iQuantity*(-1) else 0 end else 0 end ) initQuantity,
      sum(case when b.fsrq<@startDate then case when a.repeatDoFlag=1 then a.iQuantity*(-1) else 0 end else 0 end ) initReDoQuantity,
      sum(case when b.fsrq<@startDate then case when a.repeatDoFlag=2 then a.iQuantity*(-1) else 0 end else 0 end ) initBadQuantity,
      
      0 inQuantity, 0 inReDoQuantity, 0 inBadQuantity,  
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate then case when a.repeatDoFlag=0 then a.iQuantity else 0 end else 0 end) outQuanity,
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate then case when a.repeatDoFlag=1 then a.iQuantity else 0 end else 0 end) outReDoQuanity,
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate then case when a.repeatDoFlag=2 then a.iQuantity else 0 end else 0 end) outBadQuanity,
      SUM(case when b.fsrq<=@endDate then a.iWeight*(-1) else 0 end) iWeight
from outDoCkDetails a with(NOLOCK)
 left join outDoCkdCata b on a.djbh=b.djbh
 left join wlPmNo c with(NOLOCK)
    on a.cpdm=c.wlxh and case when isnull(a.pmno,'')='' then 'normalPmno' else a.pmno end=c.pmno 
where a.isMaterialFlag=0
group by b.bmdm,a.cpdm,a.iLength,a.pmno,ISNULL(a.iColor,c.iColor),
      case when @gysdm='all' then '' else b.gysdm  end,a.ph 
union all
--外协出库增加外协厂商的库存，长度采用标准长度
select b.gysdm, a.ph,
      '1' cataImportBmdm,a.cpdm wlxh,case when c.fixLength =0 then d.produceLength else c.fixLength end iLength,
      a.pmno,ISNULL(a.iColor,c.iColor) iColor,'' storePosition,
      case when @gysdm='all' then '' else b.gysdm  end khdm,
      sum(case when b.fsrq<@startDate 
               then case when a.repeatDoFlag=0 
                         then a.iQuantity*case when a.iLength<case when c.fixLength=0 then d.produceLength else c.fixLength end*2 
                                               then 1
                                               else case when a.iLength=0 or case when c.fixLength=0 then d.produceLength else c.fixLength end=0
                                                         then 1 
                                                         else round(a.iLength/case when c.fixLength=0 then d.produceLength else c.fixLength end,0) 
                                                    end
                                           end  
                         else 0 
                    end 
               else 0 
           end ) initQuantity,
      sum(case when b.fsrq<@startDate 
               then case when a.repeatDoFlag=1 
                         then a.iQuantity*case when a.iLength<case when c.fixLength=0 then d.produceLength else c.fixLength end*2 
                                               then 1
                                               else case when a.iLength=0 or case when c.fixLength=0 then d.produceLength else c.fixLength end=0
                                                         then 1 
                                                         else round(a.iLength/case when c.fixLength=0 then d.produceLength else c.fixLength end,0) 
                                                    end
                                           end   
                         else 0 
                    end 
               else 0 
          end ) initReDoQuantity,
      sum(case when b.fsrq<@startDate 
               then case when a.repeatDoFlag=2 
                         then a.iQuantity*case when a.iLength<case when c.fixLength=0 then d.produceLength else c.fixLength end*2 
                                               then 1
                                               else case when a.iLength=0 or case when c.fixLength=0 then d.produceLength else c.fixLength end=0
                                                         then 1 
                                                         else round(a.iLength/case when c.fixLength=0 then d.produceLength else c.fixLength end,0) 
                                                    end
                                           end   
                         else 0 
                    end 
               else 0 
           end ) initBadQuantity,
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate 
               then case when a.repeatDoFlag=0 
                         then a.iQuantity*case when a.iLength<case when c.fixLength=0 then d.produceLength else c.fixLength end*2 
                                               then 1
                                               else case when a.iLength=0 or case when c.fixLength=0 then d.produceLength else c.fixLength end=0
                                                         then 1 
                                                         else round(a.iLength/case when c.fixLength=0 then d.produceLength else c.fixLength end,0) 
                                                    end
                                           end  
                         else 0 
                    end 
               else 0 
           end) inQuantity,
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate 
               then case when a.repeatDoFlag=1 
                         then a.iQuantity*case when a.iLength<case when c.fixLength=0 then d.produceLength else c.fixLength end*2 
                                               then 1
                                               else case when a.iLength=0 or case when c.fixLength=0 then d.produceLength else c.fixLength end=0
                                                         then 1 
                                                         else round(a.iLength/case when c.fixLength=0 then d.produceLength else c.fixLength end,0) 
                                                    end
                                           end 
                         else 0 
                    end 
               else 0 
          end) inReDoQuantity,
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate
               then case when a.repeatDoFlag=2 
                         then a.iQuantity*case when a.iLength<case when c.fixLength=0 then d.produceLength else c.fixLength end*2 
                                               then 1
                                               else case when a.iLength=0 or case when c.fixLength=0 then d.produceLength else c.fixLength end=0
                                                         then 1 
                                                         else round(a.iLength/case when c.fixLength=0 then d.produceLength else c.fixLength end,0) 
                                                    end
                                           end  
                         else 0 
                    end 
                    else 0 
           end) inBadQuantity,
      0 outQuanity,0 outReDoQuanity,0 outBadQuanity,
      SUM(case when b.fsrq<=@endDate then a.iWeight*(-1) else 0 end) iWeight
from outDoCkDetails a  with(NOLOCK)
 left join outDoCkdCata b with(NOLOCK) on a.djbh=b.djbh
 left join wlPmNo c with(nolock)
    on a.cpdm=c.wlxh and case when isnull(a.pmno,'')='' then 'normalPmno' else a.pmno end=c.pmno 
 left join wlmz d with(nolock) on a.cpdm=d.wlxh
 left join pubgyxx e on a.gydm=e.gydm
where a.isMaterialFlag=0
 and e.zylx<>'00'
group by b.gysdm, a.cpdm,case when c.fixLength =0 then d.produceLength else c.fixLength end,
  a.pmno,ISNULL(a.iColor,c.iColor),
      case when @gysdm='all' then '' else b.gysdm  end,a.ph 
     
union all
--销售
select '' gysdm, e.ph, c.bmdm, a.wldm wlxh,a.iLength,isnull(d.pmno,a.pmno) pmno,isnull(d.iColor,a.iColor),isnull(e.storePosition,'初始-N') station,
  case when @gysdm='all' then '' else  isnull(b.khdm,c.khdm) end khdm,
  sum(case when c.fhrq<@startDate 
           then isnull(e.hssl,a.hssl)*
                case when isnull(c.thbs,0)=1 
                     then 1 
                     else -1 
                end 
           else 0 
       end ) initQuantity,
     0  initReDoQuantity,0 initBadQuantity,
  SUM( case when c.fhrq>=@startDate and c.fhrq<=@endDate 
            then isnull(e.hssl,a.hssl)*case when isnull(c.thbs,0)=1 then 1 else 0 end
            else 0
       end) inQuantity ,0 inReDoQuantity,0 inBadQuantity,
  SUM(case when c.fhrq>=@startDate and c.fhrq<=@endDate 
            then isnull(e.hssl,a.hssl)*case when isnull(c.thbs,0)=0 then 1 else 0 end
            else 0
      end) outQuantity,0 outReDoQuantity,0 outBadQuantity,
  SUM(
      case when  c.fhrq<=@endDate 
           then isnull(e.fhsl,a.fhsl)*case when isnull(c.thbs,0)=1 then 1 else -1 end
           else 0
      end
      ) iWeight 
from xsfhdnr a  with(NOLOCK)
  left join khddml b with(nolock) on a.ddbh=b.wfddbh
  left join xsfhdml c with(NOLOCK) on a.xsfhdh=c.xsfhdh
  left join khddnr d with(nolock) on   a.ddbh=d.wfddbh and a.ddhc=d.cx
  left join xsfhdFlow e with(NOLOCK) on a.xsfhdh=e.xsfhdh and a.cx=e.cx
group by e.ph,c.bmdm,a.wldm,a.iLength,case when @gysdm='all' then '' else  isnull(b.khdm,c.khdm) end,
isnull(d.pmno,a.pmno),isnull(d.iColor,a.iColor),isnull(e.storePosition,'初始-N')

) as x left join pubkhxx d on x.khdm=d.khdm
       left join wlPmNo e on x.wlxh=e.wlxh and case when x.pmno='' then 'normalPmno' else x.pmno end=e.pmNO
       left join wlPmNo h on x.wlxh=h.wlxh and e.samePmno=h.pmNO 
       left join pubkhxx g on x.gysdm =g.khdm
       ,wlmz b,pubcllb c,pubbmxx f
where x.bmdm<>'020504' 
and case when @pTestFlag<> 1 then @pTestFlag else isnull(b.pTestFlag,0) end = @pTestFlag 
and (@xsy='' or d.xsy=@xsy)
and (@gdy='' or d.zjm=@gdy) 
and (@storePosition='' or x.storePosition=@storePosition)
and x.wlxh=b.wlxh
and b.wllb=c.cllbdm 
and ISNULL(x.iLength,0)<>1
and x.bmdm=f.bmdm
--and x.khdm=d.khdm
and (case when @bmdm='' then @bmdm else  x.bmdm end =@bmdm)
and (case when @wllb='' then '' else  b.wllb end =@wllb )
and (case when @wldm='' then '' else  x.wlxh end =@wldm)
and (case when @gysdm='' or @gysdm='all' then @gysdm else  x.khdm end =@gysdm)
--转至车间不计算
and x.bmdm<>'0299'
group by f.bmGroupCode, g.khjc, x.gysdm, e.productWeight,f.bmmc,x.bmdm, x.wlxh,isnull(h.productLength,e.productLength),
 case when ISNULL(e.samePmno,'')='' then e.khdm else h.khdm end ,
 d.khjc,b.wlmc,c.cllbmc,case when ISNULL(e.samePmno,'')='' then  isnull(x.pmno,'') else e.samePmno end,
   case when ISNULL(e.samePmno,'')='' then isnull(x.iColor,'') else isnull(h.iColor,e.iColor) end,
   case when @mergeStation=1 then '' else  isnull(x.storePosition,'') end,
   case when ISNULL(e.samePmno,'')='' then  e.khcpbm else h.khcpbm end,
  case when @mergePh=1 then '' else isnull(x.ph,'') end 
order by len(x.wlxh),x.wlxh,case when ISNULL(e.samePmno,'')='' then  isnull(x.pmno,'') else e.samePmno end,
upper(case when @mergePh=1 then '' else isnull(x.ph,'') end),x.bmdm,
case when ISNULL(e.samePmno,'')='' then e.khdm else h.khdm end      
if @@error<>0  set @result='00'          
GO

-- ============================================================
-- dbo.look_2027innerStore  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================
CREATE PROCEDURE [dbo].[look_2027innerStore]
@wllb varchar(16),
@wldm varchar(30),
@startDate  varchar(10),
@endDate varchar(10),
@bmdm varchar(16),
@gysdm varchar(16),
@mergeStation int,
@mergePh int,
@xsy varchar(16),
@gdy varchar(16),
@storePosition varchar(30),
@pTestFlag int,
@result char(2) output 
as
declare @iDate datetime
set @iDate = getDate()
--不用最终工序显示,用原始工序显示
set @result = '01';
 select f.bmGroupCode, x.gysdm,g.khjc gysmc, e.productWeight singleWeight, f.bmmc,
 case when ISNULL(e.samePmno,'')='' then  e.khcpbm else h.khcpbm end khcpbm,
 x.wlxh wldm,isnull(h.productLength,e.productLength)  iLength,
 case when ISNULL(e.samePmno,'')='' then  isnull(x.pmno,'') else e.samePmno end pmno,
 case when ISNULL(e.samePmno,'')='' then isnull(x.iColor,'') else isnull(h.iColor,e.iColor) end iColor,
 case when ISNULL(e.samePmno,'')='' then e.khdm else h.khdm end khdm,
 case when @mergeStation=1 then '' else  isnull(x.storePosition,'') end station,
   SUM(case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.initQuantity) initQuantity,
   SUM(case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.initReDoQuantity) initReDoQuantity,
   SUM(case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.initBadQuantity) initBadQuantity,
   SUM( case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.inQuantity) inQuantity,
   SUM( case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.inReDoQuantity) inReDoQuantity,
   SUM( case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.inBadQuantity) inBadQuantity,
   SUM(case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.outQuantity) outQuantity,
   SUM(case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.outReDoQuantity) outRedoQuantity,
   SUM(case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.outBadQuantity) outBadQuantity,
   SUM(case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.initQuantity
     +case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*inQuantity
     -case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.outQuantity) lastQuantity,
   SUM(case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.initReDoQuantity
     +case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*inReDoQuantity
     -case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.outReDoQuantity) lastReDoQuantity,
   SUM(case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.initBadQuantity
     +case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*inBadQuantity
     -case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end*x.outBadQuantity) lastBadQuantity,
       
   SUM(x.initQuantity*case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end
        +x.initReDoQuantity*case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end
      --  +x.initBadQuantity*case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end
        +inQuantity*case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end
        +inReDoQuantity*case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end
       -- +inBadQuantity*case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end
        -x.outQuantity*case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end
        -x.outReDoQuantity*case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end
       -- -x.outBadQuantity*case when x.iLength<e.productLength*2 or e.productLength=0 then 1 else floor(x.ilength/e.productLength) end
        
       ) lastTotalQuantity,
   case when SUM(x.initQuantity+x.initReDoQuantity+x.initBadQuantity
                 +inQuantity+inReDoQuantity+inBadQuantity
                 -x.outQuantity-x.outReDoQuantity-x.outBadQuantity)=0
        then null
        else SUM(x.initQuantity+inQuantity-x.outQuantity)*e.productWeight 
   end lastWeight,x.bmdm,d.khjc,b.wlmc,c.cllbmc,d.khjc bmmc,upper(case when @mergePh=1 then '' else isnull(x.ph,'') end) ph
from 
(
--期初
/**
select CAST('' as varchar(16)) gysdm, a.ph, a.bmdm,a.cldm wlxh,a.iLength,a.pmno,a.iColor,a.storePos storePosition,
  case when @gysdm='all' then '' else  a.khdm end khdm,
  sum(case when a.qaState=0 then a.hssl else 0 end) initQuantity,
  sum(case when a.qaState=1 then a.hssl else 0 end) initReDoQuantity,
  sum(case when a.qaState=2 then a.hssl else 0 end) initBadQuantity,
  
   0 inQuantity,0 inReDoQuantity,0 inBadQuantity,
   0 outQuantity,0 outReDoQuantity,0 outBadQuantity,
   SUM(a.bykcgrsl) iWeight
from clpdbnr a  with(NOLOCK)
where isnull(a.produceFlag,0) = 1
group by a.ph, a.bmdm,a.cldm,a.iLength,case when @gysdm='all' then '' else a.khdm end,a.pmno,a.iColor,a.storePos
*/
select  gysdm,a.ph,a.bmdm,a.wldm wlxh,a.iLength,a.pmno,a.iColor,a.station storePosition,
   case when @gysdm='all' then '' else  a.khdm end khdm,a.initQuantity,a.initReDoQuantity,a.initBadQuantity,
   a.inQuantity,a.inReDoQuantity,a.inBadQuantity,
   a.outQuantity,a.outRedoQuantity,a.outBadQuantity,
   a.lastWeight
from yearInitStoreForMegerPh a



union all
--成型工序
select '' gysdm, a.ph, a.cataOutputBmdm,a.wldm wlxh,a.iLength,a.pmno pmno,rtrim(isnull(b.iColor,a.iColor)) iColor,a.storePosition,
   case when @gysdm='all' then '' else  b.khdm end khdm,
   sum(case when a.finishDate<@startDate then quantity  else  0 end) initQuantity,
   0 initReDoQuantity,
   0 initBadQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then  quantity else 0 end) inQuantity,
   0 inReDoQuantity,
   0 inBadQuantity,
   0 outQuantity,0 outReDoQuantity,0 outBadQuantity,
   SUM(case when  a.finishDate<=@endDate  then a.weight else 0 end ) iWeight
from produceFinishDetails a  with(NOLOCK)
  left join wlPmNo b with(nolock) on a.wldm=b.wlxh and case when a.pmno='' then 'normalPmno' else a.pmno end=b.pmNO
  left join pubgyxx c on a.gydm=c.gydm
where  ISNULL(a.cataImportBmdm,'')=isnull(a.cataOutputBmdm,'')
  and ISNULL(c.zylx,'')='00'
  and qaState=0
  and a.finishDate>='2025-07-01'
group by a.ph,a.cataOutputBmdm, a.wldm,a.iLength,case when @gysdm='all' then '' else b.khdm end ,a.pmno,
rtrim(isnull(b.iColor,a.iColor)),a.storePosition
--产量不良转合格，合格品增加，减少不良的数；产量不良转报废，不良减少，报废增加
union all
select '' gysdm ,a.ph, a.cataOutputBmdm,a.wldm wlxh,a.iLength,a.pmno pmno,rtrim(isnull(b.iColor,a.iColor)) iColor,a.storePosition,
   case when @gysdm='all' then '' else  b.khdm end khdm,
   sum(case when a.finishDate<@startDate then case when a.qaState=0 then  quantity else 0 end  else  0 end) initQuantity,
   sum(case when a.finishDate<@startDate then quantity   else  0 end*(-1)) initReDoQuantity,
   sum(case when a.finishDate<@startDate then case when a.qaState=2 then  quantity else 0 end  else  0 end) initBadQuantity,
   
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=0 then  quantity else 0 end else 0 end) inQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=1 then  quantity else 0 end else 0 end) inReDoQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=2 then  quantity else 0 end else 0 end) inBadQuantity,
   0 outQuantity,SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then  quantity else 0 end)  outReDoQuantity,0 outBadQuantity,
   0 iWeight
from produceFinishDetails a  with(NOLOCK)
  left join wlPmNo b with(nolock) on a.wldm=b.wlxh and case when a.pmno='' then 'normalPmno' else a.pmno end=b.pmNO
  left join pubgyxx c on a.gydm=c.gydm
where  ISNULL(a.cataImportBmdm,'')=isnull(a.cataOutputBmdm,'')
  and ISNULL(c.zylx,'')<>'00'
  and a.modelFunction='返工'
  and a.finishDate>='2025-07-01'
group by a.ph,a.cataOutputBmdm, a.wldm,a.iLength,case when @gysdm='all' then '' else b.khdm end ,a.pmno,
rtrim(isnull(b.iColor,a.iColor)),a.storePosition
union all
--不良扣除良品
select '' gysdm,a.ph, a.cataOutputBmdm,a.wldm wlxh,a.iLength,a.pmno pmno,rtrim(isnull(b.iColor,a.iColor)) iColor,a.storePosition,
   case when @gysdm='all' then '' else  b.khdm end khdm,
   sum(case when a.finishDate<@startDate then  quantity*(-1)   else  0 end) initQuantity,
   sum(case when a.finishDate<@startDate then case when a.qaState=1 then quantity else 0 end  else  0 end) initReDoQuantity, 
   sum(case when a.finishDate<@startDate then case when a.qaState=2 then quantity else 0 end  else  0 end) initBadQuantity,
   0 inQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=1 then  quantity else 0 end else 0 end) inReDoQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=2 then  quantity else 0 end else 0 end) inReBadQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then quantity  else 0 end) outQuantity,
   0 outReDoQuantity,0 outBadQuantity,
   SUM(case when  a.finishDate<=@endDate  then a.weight*(-1) else 0 end ) iWeight
from produceFinishDetails a  with(NOLOCK)
  left join wlPmNo b with(nolock) on a.wldm=b.wlxh and case when a.pmno='' then 'normalPmno' else a.pmno end=b.pmNO
  left join pubgyxx c on a.gydm=c.gydm
  left join pubbmxx d on a.cataImportBmdm=d.bmdm
where  ISNULL(a.cataImportBmdm,'')=isnull(a.cataOutputBmdm,'')
  and (ISNULL(c.zylx,'')<>'00' or d.bmGroupCode<>'04')
  and qaState<>0
--  and ISNULL(a.sourcePosition,'')=''
  and a.modelFunction<>'返工'
  and a.finishDate>='2025-07-01'
group by a.ph,a.cataOutputBmdm, a.wldm,a.iLength,case when @gysdm='all' then '' else b.khdm end ,a.pmno,
rtrim(isnull(b.iColor,a.iColor)),a.storePosition

union all
--移库入目的库位
select '' gysdm,a.ph, a.cataImportBmdm,a.wldm wlxh,a.iLength,a.pmno pmno,rtrim(isnull(b.iColor,a.iColor)) iColor,a.storePosition,
   case when @gysdm='all' then '' else  b.khdm end khdm,
   sum(case when a.finishDate<@startDate then case when a.qaState=0 then  quantity else 0 end else  0 end) initQuantity,
   sum(case when a.finishDate<@startDate then case when a.qaState=1 then  quantity else 0 end else  0 end) initReDoQuantity,
   sum(case when a.finishDate<@startDate then case when a.qaState=2 then  quantity else 0 end else  0 end) initBadQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=0 then  quantity else 0 end else 0 end) inQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=1 then  quantity else 0 end else 0 end) inReDoQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=2 then  quantity else 0 end else 0 end) inBadQuantity,
   0 outQuantity,0 outReDoQuantity,0 outBadQuantity,
   SUM(case when a.finishDate<=@endDate  then a.weight else 0 end ) iWeight
from produceFinishDetails a   with(NOLOCK)
  left join wlPmNo b with(nolock) on a.wldm=b.wlxh and case when a.pmno='' then 'normalPmno' else a.pmno end=b.pmNO
where ISNULL(a.cataImportBmdm,'')=isnull(a.cataOutputBmdm,'')
  and ISNULL(a.sourcePosition,'')<>''
  and  qaState=0
  and a.finishDate>='2025-07-01'
group by a.ph,a.cataImportBmdm,a.wldm,a.iLength,case when @gysdm='all' then '' else b.khdm end ,a.pmno,
rtrim(isnull(b.iColor,a.iColor)),a.storePosition

union all 
--移库出原始库位
select  '' gysdm,a.ph,a.cataOutputBmdm,a.wldm wlxh,a.iLength,a.pmno pmno,rtrim(isnull(b.iColor,a.iColor)) iColor,a.sourcePosition,
   case when @gysdm='all' then '' else  b.khdm end khdm,
   sum(case when a.finishDate<@startDate then case when a.qaState=0 then quantity else 0 end else  0 end)*(-1) initQuantity,
   sum(case when a.finishDate<@startDate then case when a.qaState=1 then quantity else 0 end else  0 end)*(-1) initReDoQuantity,
   sum(case when a.finishDate<@startDate then case when a.qaState=2 then quantity else 0 end else  0 end)*(-1) initBadQuantity,
   0 inQuantity,0 inReDoQuantity,0 inBadQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=0 then  quantity else 0 end else 0 end)  outQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=1 then  quantity else 0 end else 0 end)  outReDoQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=2 then  quantity else 0 end else 0 end)  outBadQuantity,
   SUM(case when  a.finishDate<=@endDate  then a.weight else 0 end )*(-1) iWeight
from produceFinishDetails a  with(NOLOCK)
  left join wlPmNo b with(nolock) on a.wldm=b.wlxh and case when a.pmno='' then 'normalPmno' else a.pmno end=b.pmNO
where ISNULL(a.cataImportBmdm,'')=isnull(a.cataOutputBmdm,'')
  and ISNULL(a.sourcePosition,'')<>''
  and a.finishDate>='2025-07-01'
group by a.ph,a.cataOutputBmdm,a.wldm,a.iLength,case when @gysdm='all' then '' else b.khdm end ,a.pmno,
rtrim(isnull(b.iColor,a.iColor)),a.sourcePosition

union all
--成品调拨出库
select '' gysdm,a.ph, a.cataOutputBmdm, a.wldm wlxh,a.iLength,a.pmno pmno,isnull(b.iColor,a.iColor),a.sourcePosition,
   case when @gysdm='all' then '' else case when a.ddhc<=0 then '' else  b.khdm end end,
   SUM(case when a.finishDate<@startDate then case when a.qaState=0 then  quantity*(-1) else 0 end else 0 end ) initQuantity,
   SUM(case when a.finishDate<@startDate then case when a.qaState=1 then  quantity*(-1) else 0 end else 0 end ) initReDoQuantity,
   SUM(case when a.finishDate<@startDate then case when a.qaState=2 then  quantity*(-1) else 0 end else 0 end ) initBadQuantity,
   0 inQuantity,0 inReDoQuantity,0 inBadQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=0 then  a.quantity else 0 end else 0 end) outQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=1 then  a.quantity else 0 end else 0 end) outReDoQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=2 then  a.quantity else 0 end else 0 end) outBadQuantity,
   SUM(case when a.finishDate<=@endDate then a.weight else 0 end*(-1)) iWeight
from produceFinishDetails a  with(NOLOCK)
  left join wlPmNo b with(nolock) on a.wldm=b.wlxh and case when a.pmno='' then 'normalPmno' else a.pmno end=b.pmNO
where ISNULL(a.cataImportBmdm,'')<>isnull(a.cataOutputBmdm,'')
and a.finishDate>='2025-07-01'
group by a.ph,a.cataOutputBmdm,a.wldm,a.iLength
,case when @gysdm='all' then '' else case when a.ddhc<=0 then '' else  b.khdm end end,
a.pmno,isnull(b.iColor,a.iColor),a.sourcePosition

union all
--成品调拨入库
select '' gysdm,a.ph, a.cataImportBmdm, a.wldm wlxh,a.iLength,a.pmno pmno,isnull(b.iColor,a.iColor),a.storePosition,
   case when @gysdm='all' then '' else b.khdm  end khdm,
   sum(case when a.finishDate<@startDate then case when a.qaState=0 then  quantity else 0 end else 0 end ) initQuantity,
   sum(case when a.finishDate<@startDate then case when a.qaState=1 then  quantity else 0 end else 0 end ) initReDoQuantity,
   sum(case when a.finishDate<@startDate then case when a.qaState=2 then  quantity else 0 end else 0 end ) initBadQuantity,
   
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=0 then quantity else 0 end else 0 end) inQuantity, 
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=1 then quantity else 0 end else 0 end) inReDoQuantity, 
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then case when a.qaState=2 then quantity else 0 end else 0 end) inBadQuantity, 
   0 outQuanity,0 outReDoQuanity,0 outBadQuanity,
   SUM(case when a.finishDate<=@endDate then a.weight else 0 end) iWeight
from produceFinishDetails a  with(NOLOCK)
  left join wlPmNo b with(nolock) on a.wldm=b.wlxh and case when a.pmno='' then 'normalPmno' else a.pmno end=b.pmNO
where ISNULL(a.cataImportBmdm,'')<>isnull(a.cataOutputBmdm,'')
and a.finishDate>='2025-07-01'
group by a.ph,a.cataImportBmdm,a.wldm,a.iLength,case when @gysdm='all' then '' else  b.khdm end,
a.pmno,isnull(b.iColor,a.iColor),a.storePosition

--委外入库
union all
select '' gysdm,a.ph,
      b.bmdm cataImportBmdm,a.cpdm wlxh,a.iLength,a.pmno,ISNULL(a.iColor,c.iColor) iColor,'' storePosition,
      case when @gysdm='all' then '' else b.gysdm  end khdm,
      sum(case when b.fsrq<@startDate then case when a.scrapFlag=0 then a.iQuantity else 0 end else 0 end ) initQuantity,
      sum(case when b.fsrq<@startDate then case when a.scrapFlag=2 then a.iQuantity else 0 end else 0 end ) initRedQuantity,
      sum(case when b.fsrq<@startDate then case when a.scrapFlag=1 then a.iQuantity else 0 end else 0 end ) initRedQuantity,
      
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate then case when a.scrapFlag=0 then  a.iQuantity else 0 end else 0 end) inQuantity, 
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate then case when a.scrapFlag=2 then  a.iQuantity else 0 end else 0 end) inReDoQuantity, 
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate then case when a.scrapFlag=1 then  a.iQuantity else 0 end else 0 end) inBadQuantity, 
      
       0 outQuanity,0 outReDoQuanity,0 outBadQuanity,
      SUM(case when b.fsrq<=@endDate then a.iWeight else 0 end) iWeight
from outDoRkDetails a  with(NOLOCK)
 left join outDoRkdCata b with(NOLOCK) on a.djbh=b.djbh
 left join wlPmNo c with(nolock)
    on a.cpdm=c.wlxh and case when isnull(a.pmno,'')='' then 'normalPmno' else a.pmno end=c.pmno
 left join pubgyxx d on a.gydm=d.gydm 
where a.isMaterialFlag=0
 and b.fsrq >='2025-07-01'
 group by b.bmdm, b.fsrq,a.cpdm,a.iLength,a.pmno,ISNULL(a.iColor,c.iColor),
      case when @gysdm='all' then '' else b.gysdm  end,a.ph 
      
--委外入库减少外协供应商的库存      
union all
select b.gysdm, a.ph,
      '1' cataImportBmdm,a.cpdm wlxh,case when c.fixLength =0 then d.produceLength else c.fixLength end iLength,
      a.pmno,ISNULL(a.iColor,c.iColor) iColor,'' storePosition,
      case when @gysdm='all' then '' else b.gysdm  end khdm,
      
      sum(case when b.fsrq<@startDate 
               then case when a.scrapFlag=0 or a.scrapFlag=1 
                         then a.iQuantity*case when a.iLength<case when c.fixLength=0 then d.produceLength else c.fixLength end*2 
                                                    then 1
                                                    else case when a.iLength=0 or case when c.fixLength=0 then d.produceLength else c.fixLength end=0
                                                              then 1 
                                                              else round(a.iLength/case when c.fixLength=0 then d.produceLength else c.fixLength end,0) 
                                                         end
                                               end  
                         else 0 
                    end 
               else 0 
          end )*(-1) initQuantity,
      sum(case when b.fsrq<@startDate 
               then case when a.scrapFlag=2 
                         then a.iQuantity*case when a.iLength<case when c.fixLength=0 then d.produceLength else c.fixLength end*2 
                                                    then 1
                                                    else case when a.iLength=0 or case when c.fixLength=0 then d.produceLength else c.fixLength end=0
                                                              then 1 
                                                              else round(a.iLength/case when c.fixLength=0 then d.produceLength else c.fixLength end,0) 
                                                         end
                                               end 
                         else 0 
                    end 
               else 0 
          end )*(-1) initRedQuantity,
      0 initRedQuantity,
      0 inQuantity,0 inReDoQuantity,0 inBadQuantity,     
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate 
               then case when a.scrapFlag=0  or a.scrapFlag=1 
                         then  a.iQuantity*case when a.iLength<case when c.fixLength=0 then d.produceLength else c.fixLength end*2 
                                                    then 1
                                                    else case when a.iLength=0 or case when c.fixLength=0 then d.produceLength else c.fixLength end=0
                                                              then 1 
                                                              else round(a.iLength/case when c.fixLength=0 then d.produceLength else c.fixLength end,0) 
                                                         end
                                               end 
                         else 0 
                    end 
               else 0 
          end) outQuanity, 
      
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate 
               then case when a.scrapFlag=2 
                         then  a.iQuantity*case when a.iLength<case when c.fixLength=0 then d.produceLength else c.fixLength end*2 
                                                    then 1
                                                    else case when a.iLength=0 or case when c.fixLength=0 then d.produceLength else c.fixLength end=0
                                                              then 1 
                                                              else round(a.iLength/case when c.fixLength=0 then d.produceLength else c.fixLength end,0) 
                                                         end
                                               end 
                         else 0 
                    end 
               else 0 
          end) outReDoQuanity, 
      --委外报废入，视同合格品入 
      0 outBadQuanity, 
      SUM(case when b.fsrq<=@endDate then a.iWeight else 0 end) iWeight
from outDoRkDetails a with(NOLOCK)
 left join outDoRkdCata b with(NOLOCK) on a.djbh=b.djbh
 left join wlPmNo c with(nolock)
    on a.cpdm=c.wlxh and case when isnull(a.pmno,'')='' then 'normalPmno' else a.pmno end=c.pmno 
 left join wlmz d  with(nolock) on a.cpdm=d.wlxh
 left join pubgyxx e on a.gydm=e.gydm
where a.isMaterialFlag=0
 and b.fsrq >='2025-07-01'
and ISNULL(e.zylx,'')<>'00' --委外成型工序不计算库存
group by b.gysdm, a.cpdm,case when c.fixLength=0 then d.produceLength else c.fixLength end,
  a.pmno,ISNULL(a.iColor,c.iColor),
      case when @gysdm='all' then '' else b.gysdm  end,a.ph       
--委外出库
union all
select '' gysdm, a.ph,
      b.bmdm cataImportBmdm,a.cpdm wlxh,a.iLength,a.pmno,ISNULL(a.iColor,c.iColor) iColor,'' storePosition,
      case when @gysdm='all' then '' else b.gysdm  end khdm,
      sum(case when b.fsrq<@startDate then case when a.repeatDoFlag=0 then a.iQuantity*(-1) else 0 end else 0 end ) initQuantity,
      sum(case when b.fsrq<@startDate then case when a.repeatDoFlag=1 then a.iQuantity*(-1) else 0 end else 0 end ) initReDoQuantity,
      sum(case when b.fsrq<@startDate then case when a.repeatDoFlag=2 then a.iQuantity*(-1) else 0 end else 0 end ) initBadQuantity,
      
      0 inQuantity, 0 inReDoQuantity, 0 inBadQuantity,  
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate then case when a.repeatDoFlag=0 then a.iQuantity else 0 end else 0 end) outQuanity,
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate then case when a.repeatDoFlag=1 then a.iQuantity else 0 end else 0 end) outReDoQuanity,
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate then case when a.repeatDoFlag=2 then a.iQuantity else 0 end else 0 end) outBadQuanity,
      SUM(case when b.fsrq<=@endDate then a.iWeight*(-1) else 0 end) iWeight
from outDoCkDetails a with(NOLOCK)
 left join outDoCkdCata b on a.djbh=b.djbh
 left join wlPmNo c with(NOLOCK)
    on a.cpdm=c.wlxh and case when isnull(a.pmno,'')='' then 'normalPmno' else a.pmno end=c.pmno 
where a.isMaterialFlag=0
 and b.fsrq >='2025-07-01'
group by b.bmdm,a.cpdm,a.iLength,a.pmno,ISNULL(a.iColor,c.iColor),
      case when @gysdm='all' then '' else b.gysdm  end,a.ph 
union all
--外协出库增加外协厂商的库存，长度采用标准长度
select b.gysdm, a.ph,
      '1' cataImportBmdm,a.cpdm wlxh,case when c.fixLength =0 then d.produceLength else c.fixLength end iLength,
      a.pmno,ISNULL(a.iColor,c.iColor) iColor,'' storePosition,
      case when @gysdm='all' then '' else b.gysdm  end khdm,
      sum(case when b.fsrq<@startDate 
               then case when a.repeatDoFlag=0 
                         then a.iQuantity*case when a.iLength<case when c.fixLength=0 then d.produceLength else c.fixLength end*2 
                                               then 1
                                               else case when a.iLength=0 or case when c.fixLength=0 then d.produceLength else c.fixLength end=0
                                                         then 1 
                                                         else round(a.iLength/case when c.fixLength=0 then d.produceLength else c.fixLength end,0) 
                                                    end
                                           end  
                         else 0 
                    end 
               else 0 
           end ) initQuantity,
      sum(case when b.fsrq<@startDate 
               then case when a.repeatDoFlag=1 
                         then a.iQuantity*case when a.iLength<case when c.fixLength=0 then d.produceLength else c.fixLength end*2 
                                               then 1
                                               else case when a.iLength=0 or case when c.fixLength=0 then d.produceLength else c.fixLength end=0
                                                         then 1 
                                                         else round(a.iLength/case when c.fixLength=0 then d.produceLength else c.fixLength end,0) 
                                                    end
                                           end   
                         else 0 
                    end 
               else 0 
          end ) initReDoQuantity,
      sum(case when b.fsrq<@startDate 
               then case when a.repeatDoFlag=2 
                         then a.iQuantity*case when a.iLength<case when c.fixLength=0 then d.produceLength else c.fixLength end*2 
                                               then 1
                                               else case when a.iLength=0 or case when c.fixLength=0 then d.produceLength else c.fixLength end=0
                                                         then 1 
                                                         else round(a.iLength/case when c.fixLength=0 then d.produceLength else c.fixLength end,0) 
                                                    end
                                           end   
                         else 0 
                    end 
               else 0 
           end ) initBadQuantity,
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate 
               then case when a.repeatDoFlag=0 
                         then a.iQuantity*case when a.iLength<case when c.fixLength=0 then d.produceLength else c.fixLength end*2 
                                               then 1
                                               else case when a.iLength=0 or case when c.fixLength=0 then d.produceLength else c.fixLength end=0
                                                         then 1 
                                                         else round(a.iLength/case when c.fixLength=0 then d.produceLength else c.fixLength end,0) 
                                                    end
                                           end  
                         else 0 
                    end 
               else 0 
           end) inQuantity,
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate 
               then case when a.repeatDoFlag=1 
                         then a.iQuantity*case when a.iLength<case when c.fixLength=0 then d.produceLength else c.fixLength end*2 
                                               then 1
                                               else case when a.iLength=0 or case when c.fixLength=0 then d.produceLength else c.fixLength end=0
                                                         then 1 
                                                         else round(a.iLength/case when c.fixLength=0 then d.produceLength else c.fixLength end,0) 
                                                    end
                                           end 
                         else 0 
                    end 
               else 0 
          end) inReDoQuantity,
      SUM(case when b.fsrq>=@startDate and b.fsrq<=@endDate
               then case when a.repeatDoFlag=2 
                         then a.iQuantity*case when a.iLength<case when c.fixLength=0 then d.produceLength else c.fixLength end*2 
                                               then 1
                                               else case when a.iLength=0 or case when c.fixLength=0 then d.produceLength else c.fixLength end=0
                                                         then 1 
                                                         else round(a.iLength/case when c.fixLength=0 then d.produceLength else c.fixLength end,0) 
                                                    end
                                           end  
                         else 0 
                    end 
                    else 0 
           end) inBadQuantity,
      0 outQuanity,0 outReDoQuanity,0 outBadQuanity,
      SUM(case when b.fsrq<=@endDate then a.iWeight*(-1) else 0 end) iWeight
from outDoCkDetails a  with(NOLOCK)
 left join outDoCkdCata b with(NOLOCK) on a.djbh=b.djbh
 left join wlPmNo c with(nolock)
    on a.cpdm=c.wlxh and case when isnull(a.pmno,'')='' then 'normalPmno' else a.pmno end=c.pmno 
 left join wlmz d with(nolock) on a.cpdm=d.wlxh
 left join pubgyxx e on a.gydm=e.gydm
where a.isMaterialFlag=0
 and e.zylx<>'00'
  and b.fsrq >='2025-07-01'
group by b.gysdm, a.cpdm,case when c.fixLength =0 then d.produceLength else c.fixLength end,
  a.pmno,ISNULL(a.iColor,c.iColor),
      case when @gysdm='all' then '' else b.gysdm  end,a.ph 
     
union all
--销售
select '' gysdm, e.ph, c.bmdm, a.wldm wlxh,a.iLength,isnull(d.pmno,a.pmno) pmno,isnull(d.iColor,a.iColor),isnull(e.storePosition,'初始-N') station,
  case when @gysdm='all' then '' else  isnull(b.khdm,c.khdm) end khdm,
  sum(case when c.fhrq<@startDate 
           then isnull(e.hssl,a.hssl)*
                case when isnull(c.thbs,0)=1 
                     then 1 
                     else -1 
                end 
           else 0 
       end ) initQuantity,
     0  initReDoQuantity,0 initBadQuantity,
  SUM( case when c.fhrq>=@startDate and c.fhrq<=@endDate 
            then isnull(e.hssl,a.hssl)*case when isnull(c.thbs,0)=1 then 1 else 0 end
            else 0
       end) inQuantity ,0 inReDoQuantity,0 inBadQuantity,
  SUM(case when c.fhrq>=@startDate and c.fhrq<=@endDate 
            then isnull(e.hssl,a.hssl)*case when isnull(c.thbs,0)=0 then 1 else 0 end
            else 0
      end) outQuantity,0 outReDoQuantity,0 outBadQuantity,
  SUM(
      case when  c.fhrq<=@endDate 
           then isnull(e.fhsl,a.fhsl)*case when isnull(c.thbs,0)=1 then 1 else -1 end
           else 0
      end
      ) iWeight 
from xsfhdnr a  with(NOLOCK)
  left join khddml b with(nolock) on a.ddbh=b.wfddbh
  left join xsfhdml c with(NOLOCK) on a.xsfhdh=c.xsfhdh
  left join khddnr d with(nolock) on   a.ddbh=d.wfddbh and a.ddhc=d.cx
  left join xsfhdFlow e with(NOLOCK) on a.xsfhdh=e.xsfhdh and a.cx=e.cx
where  c.fhrq >='2025-07-01'
group by e.ph,c.bmdm,a.wldm,a.iLength,case when @gysdm='all' then '' else  isnull(b.khdm,c.khdm) end,
isnull(d.pmno,a.pmno),isnull(d.iColor,a.iColor),isnull(e.storePosition,'初始-N')

) as x left join pubkhxx d on x.khdm=d.khdm
       left join wlPmNo e on x.wlxh=e.wlxh and case when x.pmno='' then 'normalPmno' else x.pmno end=e.pmNO
       left join wlPmNo h on x.wlxh=h.wlxh and e.samePmno=h.pmNO 
       left join pubkhxx g on x.gysdm =g.khdm
       ,wlmz b,pubcllb c,pubbmxx f
where x.bmdm<>'020504' 

and case when @pTestFlag<> 1 then @pTestFlag else isnull(b.pTestFlag,0) end = @pTestFlag 
and (@xsy='' or d.xsy=@xsy)
and (@gdy='' or d.zjm=@gdy) 
and (@storePosition='' or x.storePosition=@storePosition)
and x.wlxh=b.wlxh
and b.wllb=c.cllbdm 
and ISNULL(x.iLength,0)<>1
and x.bmdm=f.bmdm
--and x.khdm=d.khdm
and (case when @bmdm='' then @bmdm else  x.bmdm end =@bmdm)
and (case when @wllb='' then '' else  b.wllb end =@wllb )
and (case when @wldm='' then '' else  x.wlxh end =@wldm)
and (case when @gysdm='' or @gysdm='all' then @gysdm else  x.khdm end =@gysdm)
--转至车间不计算
and x.bmdm<>'0299'
group by f.bmGroupCode, g.khjc, x.gysdm, e.productWeight,f.bmmc,x.bmdm, x.wlxh,isnull(h.productLength,e.productLength),
 case when ISNULL(e.samePmno,'')='' then e.khdm else h.khdm end ,
 d.khjc,b.wlmc,c.cllbmc,case when ISNULL(e.samePmno,'')='' then  isnull(x.pmno,'') else e.samePmno end,
   case when ISNULL(e.samePmno,'')='' then isnull(x.iColor,'') else isnull(h.iColor,e.iColor) end,
   case when @mergeStation=1 then '' else  isnull(x.storePosition,'') end,
   case when ISNULL(e.samePmno,'')='' then  e.khcpbm else h.khcpbm end,
  case when @mergePh=1 then '' else isnull(x.ph,'') end 
order by len(x.wlxh),x.wlxh,case when ISNULL(e.samePmno,'')='' then  isnull(x.pmno,'') else e.samePmno end,
upper(case when @mergePh=1 then '' else isnull(x.ph,'') end),x.bmdm,
case when ISNULL(e.samePmno,'')='' then e.khdm else h.khdm end      
if @@error<>0  set @result='00'          
GO

-- ============================================================
-- dbo.look_all_mjxx  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================






CREATE PROCEDURE [dbo].[look_all_mjxx] 
@rksjStart datetime,
@rksjEnd datetime,
@khdm varchar(16),
@mjxh varchar(16),
@mjzt varchar(2),
@result char(2) output
AS
--mjzt:'01'试模及待试模
--     '02'正常使用
--     '03'报废
--     '08'申请报废
--     '09'模具在外
declare @bfsj datetime
set @bfsj=getdate()
--先搜索待试模数据
if @mjzt = '' 
begin
	select storePosition,rtrim(mjbh) mjbh,gg,khjc,rksj,sum(smcx) as smcx,
		   round(sum(sccl)/1000,4) as cldw,
		   ysqx ,gysdm,rtrim(cldm) cldm ,bz,bfsj,sfbf,sfsq 
	into #ccc
	from 
	(
	select clshdnr.storePosition,clshdnr.cldm,clshdnr.ph as mjbh,clshdml.gysdm,
		   clshdml.rksj,pubkhxx.khjc,clshdnr.wlgg gg ,clshdnr.ysqx as ysqx,clshdnr.bz,
		   case when mjsyjl.mjzt='02' then mjsyjl.produceWeight else 0 end as sccl,
		   case when  mjsyjl.mjzt='01' then 1 else 0 end as smcx,isnull(jl.zdrq,@bfsj) as bfsj,
		   case when  jl.zdrq is null then case when clshdnr.modalState =0 then 'yes' else 'no' end else 'yes' end as sfbf , -- newid() as xxxcx ,
		   case when  ml.zdrq is null then 'no' else 'yes' end as sfsq
		   from ((((( clshdnr left join clshdml on clshdnr.shdh=clshdml.shdh)
					  left join pubkhxx on pubkhxx.khdm=clshdml.gysdm)
					  left join mjsyjl as jl on jl.mjbh=clshdnr.ph and jl.cldm=clshdnr.cldm and jl.mjzt='03' and jl.zdrq>=clshdml.rksj) 
					  left join mjsyjl as ml on ml.mjbh=clshdnr.ph and ml.cldm=clshdnr.cldm and ml.mjzt='08' and ml.zdrq>=clshdml.rksj)                  
					  left join mjsyjl on clshdnr.cldm=mjsyjl.cldm 
					  and clshdnr.ph=mjsyjl.mjbh and mjsyjl.zdrq>=dateadd(day,-3,clshdml.rksj) and mjsyjl.zdrq<isnull(jl.zdrq,@bfsj))
	where clshdnr.modalFlag = 1
		  and clshdml.rksj>=@rksjstart
		  and clshdml.rksj<=@rksjend
		  and (@khdm = 'all' or clshdml.gysdm = @khdm)
		  and (@mjxh = 'all' or clshdnr.ph like '%'+@mjxh+'%')
    union all
    select clshdnr.storePosition,clshdnr.cldm,clshdnr.ph as mjbh,clshdml.gysdm,
		   clshdml.rksj,pubkhxx.khjc,clshdnr.wlgg gg ,clshdnr.ysqx as ysqx,clshdnr.bz,
		   case when  a.modelFunction='生产' then (a.stickQuantity*a.stickLen*a.stickDiameter/2*a.stickDiameter/2*3.1415926)*2.7*0.7/1000/1000  else 0 end as sccl,
		   case when  a.modelFunction ='试模' then 1 else 0 end as smcx,isnull(jl.zdrq,@bfsj) as bfsj,
		   case when  jl.zdrq is null then case when clshdnr.modalState =0 then 'yes' else 'no' end else 'yes' end as sfbf , -- newid() as xxxcx ,
		   case when  ml.zdrq is null then 'no' else 'yes' end as sfsq
		   from ((((( clshdnr left join clshdml on clshdnr.shdh=clshdml.shdh)
					  left join pubkhxx on pubkhxx.khdm=clshdml.gysdm)
					  left join mjsyjl as jl on jl.mjbh=clshdnr.ph and jl.cldm=clshdnr.cldm and jl.mjzt='03' and jl.zdrq>=clshdml.rksj) 
					  left join mjsyjl as ml on ml.mjbh=clshdnr.ph and ml.cldm=clshdnr.cldm and ml.mjzt='08' and ml.zdrq>=clshdml.rksj)                  
					  left join produceFinishDetails a on 
					  clshdnr.ph=a.mjbh and a.finishDate>=dateadd(day,-3,clshdml.rksj) and a.finishDate<isnull(jl.zdrq,@bfsj))
	where clshdnr.modalFlag = 1
		  and clshdml.rksj>=@rksjstart
		  and clshdml.rksj<=@rksjend
		  and (@khdm = 'all' or clshdml.gysdm = @khdm)
		  and (@mjxh = 'all' or clshdnr.ph like '%'+@mjxh+'%')		  
	)
	as c    
	group by storePosition,cldm,mjbh,gysdm, rksj,khjc,gg,ysqx,bz,bfsj,sfbf,sfsq
  select distinct #ccc.*,
    case when sfbf='yes' then '03' 
      else
        case when sfsq ='yes' then '08'
           else  '02'
        end 
      end as tt,#ccc.cldm mjzt ,#ccc.cldm iOut,cldw sjmz,cldw llmz  
  from #ccc 
  order by #ccc.mjbh
  drop table #ccc
end
if @mjzt = '03' 
begin
	select storePosition,rtrim(mjbh) mjbh,gg,khjc,rksj,sum(smcx) as smcx,
		   round(sum(sccl)/1000,4) as cldw,
		   ysqx ,gysdm,rtrim(cldm) cldm ,bz,bfsj,sfbf,sfsq 
	into #ddd
	from 
	(
	select clshdnr.storePosition,clshdnr.cldm,clshdnr.ph as mjbh,clshdml.gysdm,
		   clshdml.rksj,pubkhxx.khjc,clshdnr.wlgg gg ,clshdnr.ysqx as ysqx,clshdnr.bz,
		   case when mjsyjl.mjzt='02' then mjsyjl.produceWeight else 0 end as sccl,
		   case when  mjsyjl.mjzt='01' then 1 else 0 end as smcx,null bfsj,
		   'yes' sfbf , -- newid() as xxxcx ,
		   null sfsq
		   from  clshdnr left join clshdml on clshdnr.shdh=clshdml.shdh
					  left join pubkhxx on pubkhxx.khdm=clshdml.gysdm
					--  left join mjsyjl as jl on jl.mjbh=clshdnr.ph and jl.cldm=clshdnr.cldm and jl.mjzt='03' and jl.zdrq>=clshdml.rksj 
					  left join mjsyjl on clshdnr.cldm=mjsyjl.cldm 
					  and clshdnr.ph=mjsyjl.mjbh and mjsyjl.zdrq>=dateadd(day,-3,clshdml.rksj) --and mjsyjl.zdrq<isnull(jl.zdrq,@bfsj)
	where clshdnr.modalFlag = 1
		  and clshdml.rksj>=@rksjstart
		  and clshdml.rksj<=@rksjend
		  and (@khdm = 'all' or clshdml.gysdm = @khdm)
		  and (@mjxh = 'all' or clshdnr.ph like '%'+@mjxh+'%')
          and (clshdnr.modalState=0 or exists(select * from mjsyjl as jl where jl.mjbh=clshdnr.ph and jl.cldm=clshdnr.cldm and jl.mjzt='03' and jl.zdrq>=clshdml.rksj ))
	union all
	
	select clshdnr.storePosition,clshdnr.cldm,clshdnr.ph as mjbh,clshdml.gysdm,
		   clshdml.rksj,pubkhxx.khjc,clshdnr.wlgg gg ,clshdnr.ysqx as ysqx,clshdnr.bz,
		   case when a.modelFunction ='生产' then 
		     (a.stickQuantity*a.stickLen*a.stickDiameter/2*a.stickDiameter/2*3.1415926)*2.7*0.7/1000/1000 else 0 end as sccl,
		   case when a.modelFunction ='试模' then 1 else 0 end as smcx,null bfsj,
		   'yes' sfbf , -- newid() as xxxcx ,
		   null sfsq
		   from  clshdnr left join clshdml on clshdnr.shdh=clshdml.shdh
					  left join pubkhxx on pubkhxx.khdm=clshdml.gysdm
					--  left join mjsyjl as jl on jl.mjbh=clshdnr.ph and jl.cldm=clshdnr.cldm and jl.mjzt='03' and jl.zdrq>=clshdml.rksj 
					  left join produceFinishDetails  a on  
					   clshdnr.ph=a.mjbh and a.finishDate>=dateadd(day,-3,clshdml.rksj) --and mjsyjl.zdrq<isnull(jl.zdrq,@bfsj)
	where clshdnr.modalFlag = 1
		  and clshdml.rksj>=@rksjstart
		  and clshdml.rksj<=@rksjend
		  and (@khdm = 'all' or clshdml.gysdm = @khdm)
		  and (@mjxh = 'all' or clshdnr.ph like '%'+@mjxh+'%')
          and (clshdnr.modalState=0 or exists(select * from mjsyjl as jl where jl.mjbh=clshdnr.ph and jl.cldm=clshdnr.cldm and jl.mjzt='03' and jl.zdrq>=clshdml.rksj ))
	)
	as c    
	group by storePosition,cldm,mjbh,gysdm, rksj,khjc,gg,ysqx,bz,bfsj,sfbf,sfsq
    select distinct #ddd.*,
    case when sfbf='yes' then '03' 
      else
        case when sfsq ='yes' then '08'
           else  '02'
        end 
      end as tt,#ddd.cldm mjzt ,#ddd.cldm iOut,cldw sjmz,cldw llmz  
  from #ddd 
  order by #ddd.mjbh
  drop table #ddd
end

if @mjzt = '08' 
begin
	select storePosition,rtrim(mjbh) mjbh,gg,khjc,rksj,sum(smcx) as smcx,
		   round(sum(sccl)/1000,4) as cldw,
		   ysqx ,gysdm,rtrim(cldm) cldm ,bz,bfsj,sfbf,sfsq 
	into #eee
	from 
	(
	select clshdnr.storePosition,clshdnr.cldm,clshdnr.ph as mjbh,clshdml.gysdm,
		   clshdml.rksj,pubkhxx.khjc,clshdnr.wlgg gg ,clshdnr.ysqx as ysqx,clshdnr.bz,
		   case when mjsyjl.mjzt='02' then mjsyjl.produceWeight else 0 end as sccl,
		   case when  mjsyjl.mjzt='01' then 1 else 0 end as smcx,null bfsj,
		   'no' sfbf , -- newid() as xxxcx ,
		   'yes' sfsq
		   from  mjsyjl ml,clshdnr left join clshdml on clshdnr.shdh=clshdml.shdh
					  left join pubkhxx on pubkhxx.khdm=clshdml.gysdm
					  left join mjsyjl on clshdnr.cldm=mjsyjl.cldm 
					  and clshdnr.ph=mjsyjl.mjbh and mjsyjl.zdrq>=dateadd(day,-3,clshdml.rksj) --and mjsyjl.zdrq<isnull(jl.zdrq,@bfsj)
	where clshdnr.modalFlag = 1
		  and clshdml.rksj>=@rksjstart
		  and clshdml.rksj<=@rksjend
		  and (@khdm = 'all' or clshdml.gysdm = @khdm)
		  and (@mjxh = 'all' or clshdnr.ph like '%'+@mjxh+'%')
          --and  exists( select * from mjsyjl  ml where ml.mjbh=clshdnr.ph and ml.cldm=clshdnr.cldm and ml.mjzt='08' and ml.zdrq>=clshdml.rksj )
          and ml.mjbh=clshdnr.ph and ml.cldm=clshdnr.cldm and ml.mjzt='08' and ml.zdrq>=clshdml.rksj
    union all
    select clshdnr.storePosition,clshdnr.cldm,clshdnr.ph as mjbh,clshdml.gysdm,
		   clshdml.rksj,pubkhxx.khjc,clshdnr.wlgg gg ,clshdnr.ysqx as ysqx,clshdnr.bz,
		   case when a.modelFunction ='生产' then 
		     (a.stickQuantity*a.stickLen*a.stickDiameter/2*a.stickDiameter/2*3.1415926)*2.7*0.7/1000/1000 else 0 end as sccl,
		   case when a.modelFunction ='试模' then 1 else 0 end as smcx,null bfsj,
		   'no' sfbf , -- newid() as xxxcx ,
		   'yes' sfsq
		   from  mjsyjl ml,clshdnr left join clshdml on clshdnr.shdh=clshdml.shdh
					  left join pubkhxx on pubkhxx.khdm=clshdml.gysdm
					  left join produceFinishDetails a on
					  clshdnr.ph=a.mjbh and a.finishDate>=dateadd(day,-3,clshdml.rksj) --and mjsyjl.zdrq<isnull(jl.zdrq,@bfsj)
	where clshdnr.modalFlag = 1
		  and clshdml.rksj>=@rksjstart
		  and clshdml.rksj<=@rksjend
		  and (@khdm = 'all' or clshdml.gysdm = @khdm)
		  and (@mjxh = 'all' or clshdnr.ph like '%'+@mjxh+'%')
          --and  exists( select * from mjsyjl  ml where ml.mjbh=clshdnr.ph and ml.cldm=clshdnr.cldm and ml.mjzt='08' and ml.zdrq>=clshdml.rksj )
          and ml.mjbh=clshdnr.ph and ml.cldm=clshdnr.cldm and ml.mjzt='08' and ml.zdrq>=clshdml.rksj      
          
	)
	as c    
	group by storePosition,cldm,mjbh,gysdm, rksj,khjc,gg,ysqx,bz,bfsj,sfbf,sfsq
   select distinct #eee.*,
    case when sfbf='yes' then '03' 
      else
        case when sfsq ='yes' then '08'
           else  '02'
        end 
      end as tt,#eee.cldm mjzt ,#eee.cldm iOut,cldw sjmz,cldw llmz  
    from #eee 
    order by #eee.mjbh
    drop table #eee
end

if @mjzt = '02' 
begin
	select storePosition,rtrim(mjbh) mjbh,gg,khjc,rksj,sum(smcx) as smcx,
		   round(sum(sccl)/1000,4) as cldw,
		   ysqx ,gysdm,rtrim(cldm) cldm ,bz,bfsj,sfbf,sfsq 
	into #fff
	from 
	(
	select clshdnr.storePosition,clshdnr.cldm,clshdnr.ph as mjbh,clshdml.gysdm,
		   clshdml.rksj,pubkhxx.khjc,clshdnr.wlgg gg ,clshdnr.ysqx as ysqx,clshdnr.bz,
		   case when mjsyjl.mjzt='02' then mjsyjl.produceWeight else 0 end as sccl,
		   case when  mjsyjl.mjzt='01' then 1 else 0 end as smcx,null bfsj,
		   'no'  sfbf , -- newid() as xxxcx ,
		   'no'  sfsq
		   from  clshdnr left join clshdml on clshdnr.shdh=clshdml.shdh
					  left join pubkhxx on pubkhxx.khdm=clshdml.gysdm
					--  left join mjsyjl as jl on jl.mjbh=clshdnr.ph and jl.cldm=clshdnr.cldm and jl.mjzt='03' and jl.zdrq>=clshdml.rksj) 
					--  left join mjsyjl as ml on ml.mjbh=clshdnr.ph and ml.cldm=clshdnr.cldm and ml.mjzt='08' and ml.zdrq>=clshdml.rksj)                  
					  left join mjsyjl on clshdnr.cldm=mjsyjl.cldm 
					  and clshdnr.ph=mjsyjl.mjbh and mjsyjl.zdrq>=dateadd(day,-3,clshdml.rksj) --and mjsyjl.zdrq<isnull(jl.zdrq,@bfsj)
	where clshdnr.modalFlag = 1
		  and clshdml.rksj>=@rksjstart
		  and clshdml.rksj<=@rksjend
		  and (@khdm = 'all' or clshdml.gysdm = @khdm)
		  and (@mjxh = 'all' or clshdnr.ph like '%'+@mjxh+'%')
          and not exists(select * from  mjsyjl  jl where jl.mjbh=clshdnr.ph and jl.cldm=clshdnr.cldm and jl.mjzt='03' and jl.zdrq>=clshdml.rksj) 
          and not exists( select * from mjsyjl  ml where ml.mjbh=clshdnr.ph and ml.cldm=clshdnr.cldm and ml.mjzt='08' and ml.zdrq>=clshdml.rksj)
    union all
    select clshdnr.storePosition,clshdnr.cldm,clshdnr.ph as mjbh,clshdml.gysdm,
		   clshdml.rksj,pubkhxx.khjc,clshdnr.wlgg gg ,clshdnr.ysqx as ysqx,clshdnr.bz,
		    case when a.modelFunction ='生产' then 
		     (a.stickQuantity*a.stickLen*a.stickDiameter/2*a.stickDiameter/2*3.1415926)*2.7*0.7/1000/1000 else 0 end as sccl,
		   case when a.modelFunction ='试模' then 1 else 0 end as smcx,null bfsj,
		   'no'  sfbf , -- newid() as xxxcx ,
		   'no'  sfsq
		   from  clshdnr left join clshdml on clshdnr.shdh=clshdml.shdh
					  left join pubkhxx on pubkhxx.khdm=clshdml.gysdm
					  left join produceFinishDetails a on  
					   clshdnr.ph=a.mjbh and a.finishDate>=dateadd(day,-3,clshdml.rksj) --and mjsyjl.zdrq<isnull(jl.zdrq,@bfsj)
	where clshdnr.modalFlag = 1
		  and clshdml.rksj>=@rksjstart
		  and clshdml.rksj<=@rksjend
		  and (@khdm = 'all' or clshdml.gysdm = @khdm)
		  and (@mjxh = 'all' or clshdnr.ph like '%'+@mjxh+'%')
          and not exists(select * from  mjsyjl  jl where jl.mjbh=clshdnr.ph and jl.cldm=clshdnr.cldm and jl.mjzt='03' and jl.zdrq>=clshdml.rksj) 
          and not exists( select * from mjsyjl  ml where ml.mjbh=clshdnr.ph and ml.cldm=clshdnr.cldm and ml.mjzt='08' and ml.zdrq>=clshdml.rksj)      
	)
	as c    
	group by storePosition,cldm,mjbh,gysdm, rksj,khjc,gg,ysqx,bz,bfsj,sfbf,sfsq
    select distinct #fff.*,
      case when sfbf='yes' then '03' 
        else
          case when sfsq ='yes' then '08'
             else  '02'
          end 
        end as tt,#fff.cldm mjzt ,#fff.cldm iOut,cldw sjmz,cldw llmz  
    from #fff 
    order by #fff.mjbh
    drop table #fff
end

if @mjzt = '09' 
begin
	select storePosition,rtrim(mjbh) mjbh,gg,khjc,rksj,sum(smcx) as smcx,
		   round(sum(sccl)/1000,4) as cldw,
		   ysqx ,gysdm,rtrim(cldm) cldm ,bz,bfsj,sfbf,sfsq 
	into #gggg
	from 
	(
	select storePosition,clshdnr.cldm,clshdnr.ph as mjbh,clshdml.gysdm,
		   clshdml.rksj,pubkhxx.khjc,clshdnr.wlgg gg ,clshdnr.ysqx as ysqx,clshdnr.bz,
		   case when mjsyjl.mjzt='02' then mjsyjl.produceWeight else 0 end as sccl,
		   case when  mjsyjl.mjzt='01' then 1 else 0 end as smcx,isnull(jl.zdrq,@bfsj) as bfsj,
		   case when  jl.zdrq is null then case when clshdnr.modalState =0 then 'yes' else 'no' end else 'yes' end as sfbf , -- newid() as xxxcx ,
		   case when  ml.zdrq is null then 'no' else 'yes' end as sfsq
		   from ((((( clshdnr left join clshdml on clshdnr.shdh=clshdml.shdh)
					  left join pubkhxx on pubkhxx.khdm=clshdml.gysdm)
					  left join mjsyjl as jl on jl.mjbh=clshdnr.ph and jl.cldm=clshdnr.cldm and jl.mjzt='03' and jl.zdrq>=clshdml.rksj) 
					  left join mjsyjl as ml on ml.mjbh=clshdnr.ph and ml.cldm=clshdnr.cldm and ml.mjzt='08' and ml.zdrq>=clshdml.rksj)                  
					  left join mjsyjl on clshdnr.cldm=mjsyjl.cldm 
					  and clshdnr.ph=mjsyjl.mjbh and mjsyjl.zdrq>=dateadd(day,-3,clshdml.rksj) and mjsyjl.zdrq<isnull(jl.zdrq,@bfsj))
	where clshdnr.modalFlag = 1
		  and clshdml.rksj>=@rksjstart
		  and clshdml.rksj<=@rksjend
		  and (@khdm = 'all' or clshdml.gysdm = @khdm)
		  and (@mjxh = 'all' or clshdnr.ph like '%'+@mjxh+'%')
          and exists(select * from modelInOut x where rtrim(x.mjdm) = rtrim(clshdnr.cldm) and rtrim(x.mjbh) = rtrim(clshdnr.ph) and inorout=0)
    union all
    select storePosition,clshdnr.cldm,clshdnr.ph as mjbh,clshdml.gysdm,
		   clshdml.rksj,pubkhxx.khjc,clshdnr.wlgg gg ,clshdnr.ysqx as ysqx,clshdnr.bz,
		   case when a.modelFunction ='生产' then 
		     (a.stickQuantity*a.stickLen*a.stickDiameter/2*a.stickDiameter/2*3.1415926)*2.7*0.7/1000/1000 else 0 end as sccl,
		   case when a.modelFunction ='试模' then 1 else 0 end as smcx,isnull(jl.zdrq,@bfsj) as bfsj,
		   case when  jl.zdrq is null then case when clshdnr.modalState =0 then 'yes' else 'no' end else 'yes' end as sfbf , -- newid() as xxxcx ,
		   case when  ml.zdrq is null then 'no' else 'yes' end as sfsq
		   from ((((( clshdnr left join clshdml on clshdnr.shdh=clshdml.shdh)
					  left join pubkhxx on pubkhxx.khdm=clshdml.gysdm)
					  left join mjsyjl as jl on jl.mjbh=clshdnr.ph and jl.cldm=clshdnr.cldm and jl.mjzt='03' and jl.zdrq>=clshdml.rksj) 
					  left join mjsyjl as ml on ml.mjbh=clshdnr.ph and ml.cldm=clshdnr.cldm and ml.mjzt='08' and ml.zdrq>=clshdml.rksj)                  
					  left join produceFinishDetails a on 
					  clshdnr.ph=a.mjbh and a.finishDate>=dateadd(day,-3,clshdml.rksj) and a.finishDate<isnull(jl.zdrq,@bfsj))
	where clshdnr.modalFlag = 1
		  and clshdml.rksj>=@rksjstart
		  and clshdml.rksj<=@rksjend
		  and (@khdm = 'all' or clshdml.gysdm = @khdm)
		  and (@mjxh = 'all' or clshdnr.ph like '%'+@mjxh+'%')
          and exists(select * from modelInOut x where rtrim(x.mjdm) = rtrim(clshdnr.cldm) and rtrim(x.mjbh) = rtrim(clshdnr.ph) and inorout=0)      
	)
	as c    
	group by storePosition,cldm,mjbh,gysdm, rksj,khjc,gg,ysqx,bz,bfsj,sfbf,sfsq
  select distinct #gggg.*,
    case when sfbf='yes' then '03' 
      else
        case when sfsq ='yes' then '08'
           else  '02'
        end 
      end as tt,#gggg.cldm mjzt ,#gggg.cldm iOut,cldw sjmz,cldw llmz  
  from #gggg 
  order by #gggg.mjbh
  drop table #gggg
end




if @@error<>0 set @result='00' else set @result='01'
return








GO

-- ============================================================
-- dbo.look_all_mjxx3  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================
CREATE PROCEDURE [dbo].[look_all_mjxx3] 
@rksjStart datetime,
@rksjEnd datetime,
@khdm varchar(16),
@mjxh varchar(16),
@mjzt varchar(2),
@mjgg varchar(60),
@result char(2) output
AS
--mjzt:'01'试模及待试模
--     '02'正常使用
--     '03'报废
--     '08'申请报废
--     '09'模具在外
declare @bfsj datetime
set @bfsj=getdate()
if (@mjxh='all') and (@khdm='all' ) and (@mjzt='') 
begin
	select clshdnr.storePosition,clshdnr.cldm,clshdnr.ph as mjbh,clshdml.gysdm,
		   clshdml.rksj,pubkhxx.khjc,clshdnr.wlgg gg ,clshdnr.ysqx as ysqx,clshdnr.bz,
		    clshdnr.totalWeight cldw,clshdnr.testCount smcx,clshdnr.bz,
		    case when clshdnr.modalState=1 then null else  clshdnr.bfsj end bfsj,
		    ISNULL(clshdnr.mjzt,'02') mjzt,
		     case when clshdnr.modalState=0 
		         then 'yes'
		         else 'no'
		    end sfbf,
		    case when clshdnr.modalState=1 or clshdnr.mjzt<>'08'  
		         then 'no'
		         else 'yes'
		    end  sfsq,
		    pubclxx.clmc   
		   
		   from  clshdnr left join clshdml on clshdnr.shdh=clshdml.shdh
					  left join pubkhxx on pubkhxx.khdm=clshdml.gysdm
					  left join pubclxx on clshdnr.cldm=pubclxx.cldm
		   where clshdml.rksj>=@rksjStart
		        and clshdml.rksj<=@rksjEnd 
		        
end	
else
begin
  select clshdnr.storePosition,clshdnr.cldm,clshdnr.ph as mjbh,clshdml.gysdm,
		   cast(clshdml.rksj as date) rksj,pubkhxx.khjc,clshdnr.wlgg gg ,clshdnr.ysqx as ysqx,clshdnr.bz,
		    isnull(clshdnr.totalWeight,0) cldw,isnull(clshdnr.testCount,0) smcx,clshdnr.bz,
		    case when clshdnr.modalState=1 then null else  clshdnr.bfsj end bfsj,
		    clshdnr.mjzt,
		     case when clshdnr.modalState=0 
		         then 'yes'
		         else 'no'
		    end sfbf,
		    case when clshdnr.modalState=1 or clshdnr.mjzt<>'08'  
		         then 'no'
		         else 'yes'
		    end  sfsq,
		    pubclxx.clmc   
		   
		   from  clshdnr left join clshdml on clshdnr.shdh=clshdml.shdh
					  left join pubkhxx on pubkhxx.khdm=clshdml.gysdm
					  left join pubclxx on clshdnr.cldm=pubclxx.cldm
		   where case when @mjzt='' then @mjzt else clshdnr.mjzt end =@mjzt 
		        and case when @mjxh='all' then @mjxh else clshdnr.cldm end =@mjxh	
		        and case when @khdm='all' then @khdm else clshdml.gysdm end = @khdm	 
		        and clshdml.rksj>=@rksjStart
		        and clshdml.rksj<=@rksjEnd 
		        and case when @mjgg='' then @mjgg else clshdnr.wlgg end like ('%'+@mjgg+'%')

end	        
if @@error<>0 set @result='00' else set @result='01'
return








GO

-- ============================================================
-- dbo.look_all_mjxx4  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================

CREATE PROCEDURE [dbo].[look_all_mjxx4] 
@rksjStart datetime,
@rksjEnd datetime,
@khdm varchar(16),
@mjxh varchar(16),
@mjzt varchar(2),
@mjgg varchar(60),
@wlxhTestFlag int,
@modalFlag int,
@result char(2) output
AS
--mjzt:'01'试模及待试模
--     '02'正常使用
--     '03'报废
--     '08'申请报废
--     '09'模具在外
declare @bfsj datetime
set @bfsj=getdate()
if (@mjxh='all') and (@khdm='all' ) and (@mjzt='') 
begin
	select clshdnr.storePosition,clshdnr.cldm,clshdnr.ph as mjbh,clshdml.gysdm,
		   clshdml.rksj,pubkhxx.khjc,clshdnr.wlgg gg ,clshdnr.ysqx as ysqx,clshdnr.bz,
		    clshdnr.totalWeight cldw,clshdnr.testCount smcx,clshdnr.bz,
		    case when clshdnr.modalState=1 then null else  clshdnr.bfsj end bfsj,
		    ISNULL(clshdnr.mjzt,'02') mjzt,
		     case when clshdnr.modalState=0 
		         then 'yes'
		         else 'no'
		    end sfbf,
		    case when clshdnr.modalState=1 or clshdnr.mjzt<>'08'  
		         then 'no'
		         else 'yes'
		    end  sfsq,
		    pubclxx.clmc ,pubcllb.cllbmc  
		   
		   from  clshdnr with(nolock) left join clshdml on clshdnr.shdh=clshdml.shdh
					  left join pubkhxx with(nolock) on pubkhxx.khdm=clshdml.gysdm
					  left join pubclxx with(nolock) on clshdnr.cldm=pubclxx.cldm
					  left join pubcllb with(nolock) on clshdnr.cllbdm=pubcllb.cllbdm
		   where clshdml.rksj>=@rksjStart
		        and clshdml.rksj<=@rksjEnd 
		        and case when @modalFlag=1 then 1 else isnull(pubcllb.lbModalFlag,0) end=
		            isnull(pubcllb.lbModalFlag,0)
		        and exists(
		           select s1.modalRolCount
		           from wlmz  s1 with(nolock)
		             left join mjOtherWlxhs s2
		               on s1.wlxh=s2.mainWlxh 
		           where @wlxhTestFlag<=0
		             or(
		              s2.shdh=clshdnr.shdh
		             and s2.cx=clshdnr.cx
		             and ISNULL(s1.pTestFlag,0)=1
		             )
		        )
		        
end	
else
begin
  select clshdnr.storePosition,clshdnr.cldm,clshdnr.ph as mjbh,clshdml.gysdm,
		   cast(clshdml.rksj as date) rksj,pubkhxx.khjc,clshdnr.wlgg gg ,clshdnr.ysqx as ysqx,clshdnr.bz,
		    isnull(clshdnr.totalWeight,0) cldw,isnull(clshdnr.testCount,0) smcx,clshdnr.bz,
		    case when clshdnr.modalState=1 then null else  clshdnr.bfsj end bfsj,
		    clshdnr.mjzt,
		     case when clshdnr.modalState=0 
		         then 'yes'
		         else 'no'
		    end sfbf,
		    case when clshdnr.modalState=1 or clshdnr.mjzt<>'08'  
		         then 'no'
		         else 'yes'
		    end  sfsq,
		    pubclxx.clmc,pubcllb.cllbmc   
		   
		   from  clshdnr left join clshdml with(nolock) on clshdnr.shdh=clshdml.shdh
					  left join pubkhxx with(nolock) on pubkhxx.khdm=clshdml.gysdm
					  left join pubclxx with(nolock) on clshdnr.cldm=pubclxx.cldm
					  left join pubcllb with(nolock) on clshdnr.cllbdm=pubcllb.cllbdm
		   where case when @mjzt='' then @mjzt else clshdnr.mjzt end =@mjzt 
		        and (case when @mjxh='all' then @mjxh else clshdnr.cldm end =@mjxh
		            or exists(
		               select *
		               from mjOtherWlxhs s1
		               where s1.shdh=clshdnr.shdh
		                and s1.cx=clshdnr.cx
		                and s1.otherWlxh=@mjxh
		            ))	
		        and case when @khdm='all' then @khdm else clshdml.gysdm end = @khdm	 
		        and clshdml.rksj>=@rksjStart
		        and clshdml.rksj<=@rksjEnd 
		        and case when @modalFlag=1 then 1 else isnull(pubcllb.lbModalFlag,0) end=
		            isnull(pubcllb.lbModalFlag,0)
		        and case when @mjgg='' then @mjgg else clshdnr.wlgg end like ('%'+@mjgg+'%')
		        and exists(
		           select s1.modalRolCount
		           from wlmz s1 with(nolock)
		             left join mjOtherWlxhs s2
		               on s1.wlxh=s2.mainWlxh 
		           where @wlxhTestFlag<=0
		             or(
		              s2.shdh=clshdnr.shdh
		             and s2.cx=clshdnr.cx
		             and ISNULL(s1.pTestFlag,0)=1
		             )
		        )

end	        
if @@error<>0 set @result='00' else set @result='01'
return








GO

-- ============================================================
-- dbo.look_bmxhtj  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================



CREATE PROCEDURE [dbo].[look_bmxhtj] 
@kjqj char(6),
@lx  char(2), 
@sfcx char(2),
@bj float output,@result char(2) output
AS
declare @ksrq datetime
declare @jsrq datetime
select @ksrq=ksrq,@jsrq=jsrq from kjqj where qj=@kjqj
set @bj=0
if @lx='mx'
 begin
  if(len(rtrim(@kjqj))<>0)
     begin
      if @sfcx='no'  --不修整差异 
        begin
          select distinct clckdnr.ckbmdm,pubbmxx.bmdm,pubbmxx.bmmc,clckdnr.ckdh,clckdnr.cx,clckdnr.sl,clckdnr.csj,pubclxx.cllb,pubcllb.cllbmc
          into #clbmxh 
          from 
         (((( clckdnr left join pubclxx on pubclxx.cldm=clckdnr.cldm)
          left join pubcllb on pubclxx.cllb=pubcllb.cllbdm)
          left join clckdml on clckdnr.ckdh=clckdml.ckdh)
          left join pubbmxx on clckdml.lybmdm=pubbmxx.bmdm)
          where clckdnr.lysj>=@ksrq and clckdnr.lysj<=@jsrq and ( rtrim(clckdnr.cklx)='05'  or rtrim(clckdnr.cklx)='01')
          select bmmc,bmdm,slzj=sum(sl),jezj=sum(csj),cllb,cllbmc
          from #clbmxh group by cllb,bmdm,bmmc,cllbmc order by bmdm
        end
      if @sfcx='ye' --修整差异   
        begin
          select distinct clckdnr.ckbmdm,pubbmxx.bmdm,pubbmxx.bmmc,clckdnr.ckdh,clckdnr.cx,clckdnr.sl,clckdnr.csj,
           myclkcpdbml.clcy*clckdnr.sl/
           case when myclkcpdbml.dbsl>=0 then
                        case when  myclkcpdbml.sykcsl+myclkcpdbml.bygrsl-myclkcpdbml.bykcsl=0  then 1
                             when    myclkcpdbml.sykcsl+myclkcpdbml.bygrsl-myclkcpdbml.bykcsl<>0 then  myclkcpdbml.sykcsl+myclkcpdbml.bygrsl-myclkcpdbml.bykcsl
                         end
                   else
                         case when  myclkcpdbml.sykcsl+myclkcpdbml.bygrsl+abs(myclkcpdbml.dbsl)-myclkcpdbml.bykcsl=0  then 1
                              when    myclkcpdbml.sykcsl+myclkcpdbml.bygrsl+abs(myclkcpdbml.dbsl)-myclkcpdbml.bykcsl<>0 then  myclkcpdbml.sykcsl+myclkcpdbml.bygrsl+abs(myclkcpdbml.dbsl)-myclkcpdbml.bykcsl
                          end  
                   end
          as clcy,
          pubclxx.cllb,pubcllb.cllbmc
          into #clbmxh01 
          from 
         ((((( clckdnr left join pubclxx on pubclxx.cldm=clckdnr.cldm)
          left join pubcllb on pubclxx.cllb=pubcllb.cllbdm)
          left join myclkcpdbml on clckdnr.cldm=myclkcpdbml.cldm and myclkcpdbml.kjqj=@kjqj and clckdnr.ckbmdm=myclkcpdbml.bmdm)
          left join clckdml on clckdnr.ckdh=clckdml.ckdh)
          left join pubbmxx on clckdml.lybmdm=pubbmxx.bmdm)
          where clckdnr.lysj>=@ksrq and clckdnr.lysj<=@jsrq  and ( rtrim(clckdnr.cklx)='05'  or rtrim(clckdnr.cklx)='01')
          select @bj=round(sum(csj-clcy),2) from #clbmxh01
          select bmmc,bmdm,slzj=sum(sl),jezj=round(sum(csj-clcy),2),cllb,cllbmc
          from #clbmxh01 group by cllb,bmdm,bmmc,cllbmc order by bmdm
        end
    end--指定会计期间
   else
    begin
      select distinct clckdnr.ckbmdm,pubbmxx.bmdm,pubbmxx.bmmc,clckdnr.ckdh,clckdnr.cx,clckdnr.sl,clckdnr.csj,pubclxx.cllb,pubcllb.cllbmc
      into #clbmxh1
      from 
      (((( clckdnr left join pubclxx on pubclxx.cldm=clckdnr.cldm)
      left join pubcllb on pubclxx.cllb=pubcllb.cllbdm)
      left join clckdml on clckdnr.ckdh=clckdml.ckdh)
      left join pubbmxx on clckdml.lybmdm=pubbmxx.bmdm) 
      where   len(rtrim(clckdnr.pldh))=0 and ( rtrim(clckdnr.cklx)='05'  or rtrim(clckdnr.cklx)='01')
      select bmmc,bmdm,slzj=sum(sl),jezj=sum(csj),cllb,cllbmc
      from #clbmxh1 group by bmmc,bmdm,cllb,cllbmc order by bmdm
   end
 end
if @lx='dl'
 begin
  if(len(rtrim(@kjqj))<>0)
     begin
       if @sfcx='no'--不修整差异
         begin
           select distinct clckdnr.ckbmdm,pubbmxx.bmdm,pubbmxx.bmmc,clckdnr.ckdh,clckdnr.cx,clckdnr.sl,clckdnr.csj,
           isnull(pubcllb.cllbdm,pubclxx.cllb) as cllb,isnull(pubcllb.cllbmc,h.cllbmc) as cllbmc
           into #clbmxh2
           from 
           ((((( clckdnr left join pubclxx on pubclxx.cldm=clckdnr.cldm)
           left join pubcllb on patindex(rtrim(pubcllb.cllbdm)+'%',pubclxx.cllb)=1 and rtrim(pubclxx.cllb)<>rtrim(pubcllb.cllbdm))
           left join clckdml on clckdnr.ckdh=clckdml.ckdh)
           left join pubbmxx on clckdml.lybmdm=pubbmxx.bmdm)
           left join pubcllb as h on pubclxx.cllb=h.cllbdm)
           where clckdnr.lysj>=@ksrq and clckdnr.lysj<=@jsrq  and ( rtrim(clckdnr.cklx)='05'  or rtrim(clckdnr.cklx)='01')
           select bmmc,bmdm,slzj=sum(sl),jezj=sum(csj),cllb,cllbmc
           from #clbmxh2 group by cllb,bmdm,bmmc,cllbmc order by bmdm
        end
      if @sfcx='ye'--修整差异
         begin

           select distinct clckdnr.ckbmdm,pubbmxx.bmdm,pubbmxx.bmmc,clckdnr.ckdh,clckdnr.cx,clckdnr.sl,clckdnr.csj,
            myclkcpdbml.clcy*clckdnr.sl/
           case when myclkcpdbml.dbsl>=0 then
                        case when  myclkcpdbml.sykcsl+myclkcpdbml.bygrsl-myclkcpdbml.bykcsl=0  then 1
                             when    myclkcpdbml.sykcsl+myclkcpdbml.bygrsl-myclkcpdbml.bykcsl<>0 then  myclkcpdbml.sykcsl+myclkcpdbml.bygrsl-myclkcpdbml.bykcsl
                         end
                   else
                         case when  myclkcpdbml.sykcsl+myclkcpdbml.bygrsl+abs(myclkcpdbml.dbsl)-myclkcpdbml.bykcsl=0  then 1
                              when    myclkcpdbml.sykcsl+myclkcpdbml.bygrsl+abs(myclkcpdbml.dbsl)-myclkcpdbml.bykcsl<>0 then  myclkcpdbml.sykcsl+myclkcpdbml.bygrsl+abs(myclkcpdbml.dbsl)-myclkcpdbml.bykcsl
                          end  
                   end
           as clcy,
           isnull(pubcllb.cllbdm,pubclxx.cllb) as cllb,isnull(pubcllb.cllbmc,h.cllbmc) as cllbmc
           into #clbmxh20
           from 
           (((((( clckdnr left join pubclxx on pubclxx.cldm=clckdnr.cldm)
           left join pubcllb on patindex(rtrim(pubcllb.cllbdm)+'%',pubclxx.cllb)=1 and rtrim(pubclxx.cllb)<>rtrim(pubcllb.cllbdm))
           left join clckdml on clckdnr.ckdh=clckdml.ckdh)
           left join pubbmxx on clckdml.lybmdm=pubbmxx.bmdm)
           left join myclkcpdbml on clckdnr.cldm=myclkcpdbml.cldm and myclkcpdbml.kjqj=@kjqj and clckdnr.ckbmdm=myclkcpdbml.bmdm)
           left join pubcllb as h on pubclxx.cllb=h.cllbdm)
           where clckdnr.lysj>=@ksrq and clckdnr.lysj<=@jsrq  and ( rtrim(clckdnr.cklx)='05'  or rtrim(clckdnr.cklx)='01')
           select @bj=round(sum(csj-clcy),2) from #clbmxh20
           select bmmc,bmdm,slzj=sum(sl),jezj=round(sum(csj-clcy),2),cllb,cllbmc
           from #clbmxh20 group by cllb,bmdm,bmmc,cllbmc order by bmdm
         end
    end --指定会计期间
   else
    begin
      select distinct clckdnr.ckbmdm,pubbmxx.bmdm,pubbmxx.bmmc,clckdnr.ckdh,clckdnr.cx,clckdnr.sl,clckdnr.csj,
      isnull(pubcllb.cllbdm,pubclxx.cllb) as cllb,isnull(pubcllb.cllbmc,h.cllbmc) as cllbmc
      into #clbmxh3
      from 
      ((((( clckdnr  left join pubclxx on pubclxx.cldm=clckdnr.cldm)
      left join pubcllb on patindex(rtrim(pubcllb.cllbdm)+'%',pubclxx.cllb)=1 and rtrim(pubclxx.cllb)<>rtrim(pubcllb.cllbdm))
      left join clckdml on clckdnr.ckdh=clckdml.ckdh)
      left join pubbmxx on clckdml.lybmdm=pubbmxx.bmdm)
      left join pubcllb as h on pubclxx.cllb=h.cllbdm)  where    ( rtrim(clckdnr.cklx)='05'  or rtrim(clckdnr.cklx)='01')
      select bmmc,bmdm,slzj=sum(sl),jezj=round(sum(csj),2),cllb,cllbmc
      from #clbmxh3 group by bmmc,bmdm,cllb,cllbmc order by bmdm
   end
 end
if @@error<>0
  set @result='01'
else
  set @result='00'
return


GO

-- ============================================================
-- dbo.look_cjhclxhtj  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================


CREATE PROCEDURE [dbo].[look_cjhclxhtj] 
@kjqj char(6),
@lx   char(2),
@sfcx char(2),
@bj  float output,
@result char(2) output
AS
declare @ksrq datetime
declare @jsrq datetime
select @ksrq=ksrq,@jsrq=jsrq from kjqj where qj=@kjqj
set @bj=0
--物料明细类分类
if @lx='mx'
 begin
   if(len(rtrim(@kjqj))<>0)
     begin
      --不修整差异
      if @sfcx='no' 
       begin
         select distinct clckdnr.ckbmdm,clckdnr.ckdh,clckdnr.cx,clckdnr.pldh,clckdnr.sl,clckdnr.csj,pubclxx.cllb,pubcllb.cllbmc
         into #clxhtj 
         from 
         (( clckdnr left join pubclxx on pubclxx.cldm=clckdnr.cldm)
         left join pubcllb on pubclxx.cllb=pubcllb.cllbdm)
         where clckdnr.lysj>=@ksrq and clckdnr.lysj<=@jsrq and len(rtrim(clckdnr.pldh))<>0 
         select pldh,slzj=sum(sl),jezj=sum(csj),cllb,cllbmc 
         from #clxhtj group by cllb,pldh,cllbmc order by pldh
       end
      --修整差异
      if @sfcx='ye' 
       begin
         select distinct clckdnr.ckbmdm,clckdnr.ckdh,
                         clckdnr.cx,clckdnr.pldh,clckdnr.sl,clckdnr.csj,myclkcpdbml.clcy*clckdnr.sl/
                   case when myclkcpdbml.dbsl>=0 then
                        case when  myclkcpdbml.sykcsl+myclkcpdbml.bygrsl-myclkcpdbml.bykcsl=0  then 1
                             when    myclkcpdbml.sykcsl+myclkcpdbml.bygrsl-myclkcpdbml.bykcsl<>0 then  myclkcpdbml.sykcsl+myclkcpdbml.bygrsl-myclkcpdbml.bykcsl
                         end
                   else
                         case when  myclkcpdbml.sykcsl+myclkcpdbml.bygrsl+abs(myclkcpdbml.dbsl)-myclkcpdbml.bykcsl=0  then 1
                              when    myclkcpdbml.sykcsl+myclkcpdbml.bygrsl+abs(myclkcpdbml.dbsl)-myclkcpdbml.bykcsl<>0 then  myclkcpdbml.sykcsl+myclkcpdbml.bygrsl+abs(myclkcpdbml.dbsl)-myclkcpdbml.bykcsl
                          end  
                   end
           as xclcy
         ,pubclxx.cllb,pubcllb.cllbmc
         into #clxhtj01 
         from 
         ((( clckdnr left join pubclxx on pubclxx.cldm=clckdnr.cldm)
         left join pubcllb on pubclxx.cllb=pubcllb.cllbdm)
         left join myclkcpdbml on clckdnr.cldm=myclkcpdbml.cldm and myclkcpdbml.kjqj=@kjqj and clckdnr.ckbmdm=myclkcpdbml.bmdm)
         where clckdnr.lysj>=@ksrq and clckdnr.lysj<=@jsrq and len(ltrim(rtrim(clckdnr.pldh)))>0 
         select @bj=round(sum(csj-xclcy),2) from #clxhtj01
         select pldh,round(sum(sl),2) as slzj,round(sum(csj-xclcy),2) as jezj,cllb,cllbmc 
         from #clxhtj01 group by cllb,pldh,cllbmc  order by pldh
       end     end --指定会计期间
    else
     begin
       select distinct clckdnr.ckbmdm,clckdnr.ckdh,clckdnr.cx,clckdnr.pldh,clckdnr.sl,clckdnr.csj,pubclxx.cllb,pubcllb.cllbmc
       into #clxhtj1
       from 
       (( clckdnr left join pubclxx on pubclxx.cldm=clckdnr.cldm)
       left join pubcllb on pubclxx.cllb=pubcllb.cllbdm)
       where   len(rtrim(clckdnr.pldh))<>0 
       select pldh,sum(sl) as slzj ,round(sum(csj),2) as jezj,cllb,cllbmc 
       from #clxhtj1 group by cllb,pldh,cllbmc order by pldh  
    end
  end
--物料大类分类
if @lx='dl'
 begin
   if(len(rtrim(@kjqj))<>0)
     begin
       if @sfcx='no' --不修整差异
        begin
          select distinct clckdnr.ckbmdm,clckdnr.pldh,clckdnr.ckdh,clckdnr.cx,clckdnr.sl,clckdnr.csj,
          isnull(pubcllb.cllbdm,pubclxx.cllb) as cllb,isnull(pubcllb.cllbmc,h.cllbmc) as cllbmc
          into #clxhtj2
          from 
          ((( clckdnr left join pubclxx on pubclxx.cldm=clckdnr.cldm)
          left join pubcllb on patindex(rtrim(pubcllb.cllbdm)+'%',pubclxx.cllb)=1 and rtrim(pubclxx.cllb)<>rtrim(pubcllb.cllbdm))
          left join pubcllb as h on pubclxx.cllb=h.cllbdm) where clckdnr.lysj>=@ksrq and clckdnr.lysj<=@jsrq and len(rtrim(clckdnr.pldh))<>0 
          select pldh,sum(sl) as slzj,sum(csj) as jezj ,cllb,cllbmc
          from #clxhtj2 group by cllb,pldh,cllbmc order by pldh
        end
      if @sfcx='ye'
        begin
          select distinct clckdnr.ckbmdm,clckdnr.pldh,clckdnr.ckdh,clckdnr.cx,clckdnr.sl,clckdnr.csj,
          myclkcpdbml.clcy*clckdnr.sl/
           case when myclkcpdbml.dbsl>=0 then
                   case when  myclkcpdbml.sykcsl+myclkcpdbml.bygrsl-myclkcpdbml.bykcsl=0  then 1
                        when    myclkcpdbml.sykcsl+myclkcpdbml.bygrsl-myclkcpdbml.bykcsl<>0 then  myclkcpdbml.sykcsl+myclkcpdbml.bygrsl-myclkcpdbml.bykcsl
                   end
                else
                 case when  myclkcpdbml.sykcsl+myclkcpdbml.bygrsl+abs(myclkcpdbml.dbsl)-myclkcpdbml.bykcsl=0  then 1
                  when    myclkcpdbml.sykcsl+myclkcpdbml.bygrsl+abs(myclkcpdbml.dbsl)-myclkcpdbml.bykcsl<>0 then  myclkcpdbml.sykcsl+myclkcpdbml.bygrsl+abs(myclkcpdbml.dbsl)-myclkcpdbml.bykcsl
                  end  
                end
           as xclcy,
          isnull(pubcllb.cllbdm,pubclxx.cllb) as cllb,isnull(pubcllb.cllbmc,h.cllbmc) as cllbmc
          into #clxhtj20
          from 
          ((((clckdnr left join pubclxx on pubclxx.cldm=clckdnr.cldm)
          left join pubcllb on patindex(rtrim(pubcllb.cllbdm)+'%',pubclxx.cllb)=1 and rtrim(pubclxx.cllb)<>rtrim(pubcllb.cllbdm))
          left join myclkcpdbml on clckdnr.cldm=myclkcpdbml.cldm and myclkcpdbml.kjqj=@kjqj and clckdnr.ckbmdm=myclkcpdbml.bmdm ) 
          left join pubcllb as h on pubclxx.cllb=h.cllbdm) where clckdnr.lysj>=@ksrq and clckdnr.lysj<=@jsrq and len(ltrim(rtrim(clckdnr.pldh)))>0 
          select @bj=round(sum(csj-xclcy),2) from #clxhtj20
          select pldh,round(sum(sl),2) as slzj,round(sum(csj-xclcy),2) as jezj,cllb,cllbmc
          from #clxhtj20 group by cllb,pldh,cllbmc order by pldh
        end 
     end --指定会计期间
    else
     begin
       select distinct clckdnr.ckbmdm,clckdnr.pldh,clckdnr.ckdh,clckdnr.cx,clckdnr.sl,clckdnr.csj,
        isnull(pubcllb.cllbdm,pubclxx.cllb) as cllb,isnull(pubcllb.cllbmc,h.cllbmc) as cllbmc
      into #clxhtj3
      from 
      (((clckdnr left join pubclxx on pubclxx.cldm=clckdnr.cldm)
      left join pubcllb on patindex(rtrim(pubcllb.cllbdm)+'%',pubclxx.cllb )=1 and rtrim(pubclxx.cllb)<>rtrim(pubcllb.cllbdm))
      left join pubcllb as h on pubclxx.cllb=h.cllbdm) where   len(rtrim(clckdnr.pldh))<>0 
      select pldh,slzj=sum(sl),jezj=sum(csj),cllb,cllbmc
      from #clxhtj3 group by cllb,pldh,cllbmc order by pldh
    end
  end

if @@error<>0
  set @result='01'
else
  set @result='00'
return


GO

-- ============================================================
-- dbo.look_clcxfl  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================




CREATE PROCEDURE [dbo].[look_clcxfl] 
@kjqj char(6),
@result char(2) output
AS
declare @ksrq datetime
declare @jsrq datetime
declare @jszcx float
declare @pdbzcx float
declare @tzxh float
select @ksrq=ksrq,@jsrq=jsrq from kjqj where qj=@kjqj
--调整当月发出差异
select clckdnr.ckbmdm,clckdnr.cldm ,clckdnr.csj as csj ,clckdnr.sl as sl
 ,10000*myclkcpdbml.clcy*clckdnr.sl/
  case when myclkcpdbml.dbsl>=0 then
     case when  myclkcpdbml.sykcsl+myclkcpdbml.bygrsl-myclkcpdbml.bykcsl=0  then 1
          when    myclkcpdbml.sykcsl+myclkcpdbml.bygrsl-myclkcpdbml.bykcsl<>0 then  myclkcpdbml.sykcsl+myclkcpdbml.bygrsl-myclkcpdbml.bykcsl
     end
   else
    case when  myclkcpdbml.sykcsl+myclkcpdbml.bygrsl+abs(myclkcpdbml.dbsl)-myclkcpdbml.bykcsl=0  then 1
         when    myclkcpdbml.sykcsl+myclkcpdbml.bygrsl+abs(myclkcpdbml.dbsl)-myclkcpdbml.bykcsl<>0 then  myclkcpdbml.sykcsl+myclkcpdbml.bygrsl+abs(myclkcpdbml.dbsl)-myclkcpdbml.bykcsl
     end  
  end
  as  clcy,
  case when len(rtrim(ltrim(clckdnr.pldh)))=0  and rtrim(clckdnr.cklx)='01' then '05'
       else clckdnr.cklx
  end 
  as cklx
  into #ccc
  from ( clckdnr left  join myclkcpdbml on clckdnr.cldm=myclkcpdbml.cldm and myclkcpdbml.kjqj=@kjqj 
    and ltrim(rtrim(clckdnr.ckbmdm))=ltrim(rtrim(myclkcpdbml.bmdm)))
  where  clckdnr.lysj>=@ksrq and clckdnr.lysj<=@jsrq

--获取分配总差异
 select @jszcx=round(sum(zcx),2) from (
 select pubdmxx.msxx,round(sum(#ccc.csj),2) as zxh,sum(sl) as sl ,round(sum(clcy)/10000,2) as zcx from
  (#ccc left join pubdmxx on pubdmxx.id=#ccc.cklx and pubdmxx.lb='CKLX')
   group by pubdmxx.msxx
  union --调整以前月份价格差异 
 select  '调整以前月份价格差异' as msxx,null as zxh,null as sl,round(sum(clcy),2) as zcx from myclkcpdbml
 where sykcsl+bygrsl-bykcsl=0 and kjqj=@kjqj ) as ccx

--获取盘点表总差异
select @pdbzcx=round(sum(clcy),2) from myclkcpdbml where kjqj=@kjqj
--获取总出库金额
select @tzxh=sum(csj) from clckdnr where lysj>=@ksrq and lysj<=@jsrq
--没有计算误差
if @jszcx=@pdbzcx 
 begin
   select pubdmxx.id,pubdmxx.msxx,round(sum(#ccc.csj),2) as zxh,sum(sl) as sl ,round(sum(clcy)/10000,2) as zcx from
   (#ccc left join pubdmxx on pubdmxx.id=#ccc.cklx and pubdmxx.lb='CKLX')
    group by pubdmxx.msxx,pubdmxx.id
   union    --调整以前月份价格差异
   select '8999'as id, '调整以前月份价格差异' as msxx,null as zxh,null as sl,round(sum(clcy),2) as zcx from myclkcpdbml
   where sykcsl+bygrsl-bykcsl=0 and kjqj=@kjqj 
   union
   select '9999' as id,'差异合计' as msxx,null as zxh,null as sl,round(@pdbzcx,2) as zcx
   order by id
 end

--有计算误差
if @jszcx<>@pdbzcx 
 begin
   select pubdmxx.id,pubdmxx.msxx,round(sum(#ccc.csj),2) as zxh,sum(sl) as sl ,round(sum(clcy)/10000,2) as zcx from
   (#ccc left join pubdmxx on pubdmxx.id=#ccc.cklx and pubdmxx.lb='CKLX')
    group by pubdmxx.msxx,pubdmxx.id
   union    --调整以前月份价格差异
   select '8999' as id, '调整以前月份价格差异' as msxx,null as zxh,null as sl,round(sum(clcy),2) as zcx from myclkcpdbml
   where sykcsl+bygrsl-bykcsl=0 and kjqj=@kjqj 
   union
   select '9999' as id,'计算误差' as msxx ,null as zxh, null as sl ,round(@pdbzcx-@jszcx,2) as zcx
   union
   select '999999' as id,'小计' as msxx,round(@tzxh,2) as zxh,null as sl,round(@pdbzcx,2) as zcx
   order by id
 end

if @@error<>0
 begin
 set @result='00' 
 end
else
 begin
 set @result='01'
 end


















GO

-- ============================================================
-- dbo.look_clfx  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================


CREATE PROCEDURE [dbo].[look_clfx] 
@result char(2) output
AS
declare @sl float
declare @starthc integer
declare @endhc integer
declare @maxjs integer
declare @js integer --中间变量记录级数
declare @maxhc integer
declare @minhc integer
declare @cpdm  char(16)
declare @i integer
declare @t integer
declare @k float
declare @j float
declare @xzh float
declare @xwa float
declare @endsj float
declare @gydm char(16)
declare @pdsj float   --排队时间
declare @pldh char(16)
declare @passzyid integer
declare @nowzyid integer
 --产生指定产品的工序临时表
select pubcpzpgxb.*,isnull(c.zhcl,0) as upzhcl,isnull(c.bzcl,0) as upbzcl,isnull(c.bzgs,0) as upbzgs
 into #b 
from (pubcpzpgxb  left join pubcpzpgxb as c on pubcpzpgxb.hc= 
            (select min(pubcpzpgxb.hc) from pubcpzpgxb where pubcpzpgxb.hc>c.hc) and c.hc>1 and pubcpzpgxb.cpdm=c.cpdm )  
--
 select pldnr.pldh,pldnr.zyid,cp.clmc as cpmc,cp.gg as gg,pldnr.wldm as cpdm,pldnr.tcsl,pldnr.ffsl,pldnr.ylysl,#b.upbzcl,#b.upbzgs,
        #b.zhcl,#b.js ,pldnr.cx as hc,pubgyxx.gymc,#b.bzcl,#b.bzgs,pubclxx.wlsx,pubgyxx.gydm,#b.czgrs,pubbmxx.bmmc, 
   case  when #b.upzhcl>pldnr.tcsl then 
             case when pubclxx.wlsx='01' then pldnr.tcsl else pldnr.ffsl-pldnr.ylysl end
        else #b.upzhcl end
  as upzhcl,
  case  when #b.bzcl>#b.upbzcl and  #b.bzcl<>0 then 
              case when pubclxx.wlsx='01' then pldnr.tcsl else pldnr.ffsl-pldnr.ylysl end 
              *(#b.bzcl-#b.upbzcl)/#b.bzcl
              else 0 
         end
  as waitcl,
  9999999999.9999 as hjsj,99999999999.99 as totzhsj,9999999999.99 as pdgs,9999999999.99 as totwaitsj, 
  9999999999.9999 as waitsj,9999999999.9999 as zhsj,9999999999.9999 as jgsj,0 as xrow
  into #ccc
  from ((((( pldnr left join #b  on pldnr.wldm=#b.cpdm and 
                                         pldnr.cldm=#b.zjcpdm and
                                         pldnr.gydm=#b.gydm )
         left join pubgyxx on #b.gydm=pubgyxx.gydm) 
         left join pubclxx on #b.zjcpdm=pubclxx.cldm)
         left join pubclxx as cp on pldnr.wldm=cp.cldm)
         left join pubbmxx on pubgyxx.bmdm=pubbmxx.bmdm)
         where  #b.hc>1  and #b.sfcljd='01' and pldnr.zyid<>0-- zyid为零标志作业停止，或已完工
         order by pldnr.zyid,pldnr.cx 
  update #ccc set totzhsj=0,totwaitsj=0,pdgs=0,waitsj=0,zhsj=0,jgsj=0,hjsj=0
  update #ccc set waitsj=
          case when bzcl>upbzcl and upbzcl<>0 and bzcl<>0 then round((
           case when wlsx='01' then tcsl else ffsl-ylysl end 
           *(bzcl-upbzcl)/bzcl)--转换待工产量
            /upbzcl*upbzgs,3)                       --转换待工时
          else 0 end,
  zhsj=
   case when upzhcl<>0 and upbzcl<>0 then round( case  when upzhcl>tcsl then 
              case when wlsx='01' then tcsl else ffsl-ylysl end
       else upzhcl end
       /upbzcl*bzgs,3) else 0 end,
  jgsj=
  case when bzcl<>0 then round(
            case when wlsx='01' then tcsl else ffsl-ylysl end
             /bzcl*bzgs,3)
       else 0 end
   set @xzh=0
   set @xwa=0
   select @endhc=count(*) from #ccc 
   print @starthc
   print @endhc
   set @t=0 
   set @i=1
   set @passzyid=0
   set @nowzyid=1
   while (@t <=@endhc)
    begin
         SELECT @t=@t+1  
         set @i=@i+1
         if not exists(select * from #ccc where hc>=@i and @nowzyid=zyid)
          begin
           set @i=2
           set @nowzyid=@nowzyid+1
           set @xzh=0
           set @xwa=0 
          end
         else   --搜索下一个工序     
          begin
             while ( not exists(select * from #ccc where hc=@i and @nowzyid=zyid))
               begin
                set @i=@i+1
               end
          end
         select  @k=zhsj,@j=waitsj from #ccc where #ccc.hc=@i and zyid=@nowzyid
         set @xzh=@xzh+@k
         set @xwa=@xwa+@j
         update #ccc set totzhsj=@xzh,totwaitsj=@xwa where #ccc.hc=@i and zyid=@nowzyid
   end
    update  #ccc set hjsj=totzhsj+totwaitsj+jgsj
     ----以下算排队时间
   select @endhc=count(*) from #ccc 
   set @t=0 
   set @i=1
   set @passzyid=0
   set @nowzyid=1
   while (@t <=@endhc)
    begin
         SELECT @t=@t+1  
         set @i=@i+1
         if not exists(select * from #ccc where hc>=@i and @nowzyid=zyid)
          begin
           update #ccc set xrow=1 where   hc=@i-1 and @nowzyid=zyid     --每个作业的最后一行作上标志         
           set @i=2 --有可能没有2????
           set @nowzyid=@nowzyid+1
          end
         else   --搜索下一个工序     
          begin
             while ( not exists(select * from #ccc where hc=@i and @nowzyid=zyid))
               begin
                set @i=@i+1
               end
          end
         if @t=@endhc 
            update #ccc set xrow=1 where   hc=@i and @nowzyid=zyid
         select @gydm=gydm from #ccc where @i=#ccc.hc and @nowzyid=zyid         
         select  @pdsj=sum(hjsj) from #ccc where  zyid<@nowzyid and gydm=@gydm 
         update #ccc set pdgs=@pdsj where #ccc.hc=@i and zyid=@nowzyid
   end
      --最后重新计算HJSJ
    update  #ccc set hjsj=isnull(totzhsj,0)+isnull(totwaitsj,0)+isnull(jgsj,0)+isnull(pdgs,0)
    select * from #ccc
    if @@error<>0
      set @result='00'
    else
     set @result='01'
    
    return


















GO

-- ============================================================
-- dbo.look_cljrkc  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================




CREATE PROCEDURE [dbo].[look_cljrkc] 
@kjqj char(6),
@lb char(2),
@result char(2) output
AS
declare @onlystorekc char(2) --是否仅计算仓库的物料即时库存
select @onlystorekc=ltrim(pubdmxx.id) from pubdmxx where lb='WLTODAYKC'
if @lb='qc'
 begin
      select * into #tmp from (
      select cldm, sum(bykcgrsl) as sl,sum(hssl) as hssl,newid() as cx from clpdbml group by cldm
      union
      select cldm,sum(hgsl-ykpsl),0 as hssl,newid() as cx from clshdnr group by cldm
      union 
      select cldm,sum(sl) as sl,sum(hssl) as hssl,newid() as cx from clrkdnr where rkdzt<>'02' and jzzt='01'group by cldm
      union 
      select cldm,sum(-sl) as sl,0 as hssl,newid() as cx from clckdnr where jzzt='01' and cklx<>'06' group by cldm
      union
      select wldm as cldm,sum( case when xsfhdml.thbs='1' then xsfhdnr.fhsl else (-1)*xsfhdnr.fhsl end) as sl,sum(case when xsfhdml.thbs='1' then xsfhdnr.hssl else (-1)*xsfhdnr.hssl end) as hssl ,newid() as cx from xsfhdnr left join xsfhdml on xsfhdml.xsfhdh=xsfhdnr.xsfhdh where xsfhdnr.jzzt='01' group by xsfhdnr.wldm  
      )as a 
      select #tmp.cldm as cldm,round(sum(#tmp.sl),2) as sl,round(sum(#tmp.hssl),2) as hssl,
             pubclxx.clmc,pubclxx.gg,pubclxx.scdm,pubclxx.jldw
      from ( #tmp left join pubclxx on #tmp.cldm=pubclxx.cldm)
      group by #tmp.cldm,pubclxx.clmc,pubclxx.gg,pubclxx.scdm,pubclxx.jldw 
      order by #tmp.cldm
 end
 else
  begin
      select * into #tmp1 from (
      select cldm as cldm, sum(bykcsl) as sl,sum(bykchssl) as hssl ,newid() as cx from ( myclkcpdbml
            left join pubbmxx on myclkcpdbml.bmdm=pubbmxx.bmdm )
            where kjqj=@kjqj  and ( pubbmxx.bmxz='03'  or @onlystorekc='NO') 
            group by cldm
      union
      select cldm as cldm,sum(hgsl-ykpsl) as sl,0 as hssl,newid() as cx from clshdnr group by cldm
      union 
      select clrkdnr.cldm as cldm,sum(clrkdnr.sl) as sl,sum(clrkdnr.hssl) as hssl,newid() as cx
      from ((( clrkdnr left join clrkdml on clrkdnr.rkdh=clrkdml.rkdh and clrkdnr.rkly=clrkdml.rkly)
                       left join  pubbmxx on clrkdml.dfck=pubbmxx.bmdm )
                       left join  pubbmxx as dcbmxx on clrkdml.gysdm=dcbmxx.bmdm)
                      where clrkdnr.rkdzt<>'02' and clrkdnr.jzzt='01'
                            and ((pubbmxx.bmxz='03' or @onlystorekc='NO') and (pubbmxx.bmxz<>dcbmxx.bmxz))
      group by clrkdnr.cldm
      union      
      select clrkdnr.cldm as cldm,sum(clrkdnr.sl)*(-1) as sl,sum(clrkdnr.hssl)*(-1) as hssl,newid() as cx
      from ((( clrkdnr left join clrkdml on clrkdnr.rkdh=clrkdml.rkdh and clrkdnr.rkly=clrkdml.rkly)
                       left join  pubbmxx on clrkdml.dfck=pubbmxx.bmdm )
                       left join  pubbmxx as dcbmxx on clrkdml.gysdm=dcbmxx.bmdm)
                      where clrkdnr.rkdzt<>'02' and clrkdnr.jzzt='01'
                            and ((dcbmxx.bmxz='03' or @onlystorekc='NO') and (pubbmxx.bmxz<>dcbmxx.bmxz))
      group by clrkdnr.cldm
      union 
      select cldm as cldm,sum(-sl) as sl,0 as hssl,newid() as cx from clckdnr where jzzt='01' and cklx<>'06' group by cldm
      union  
      select wldm as cldm,sum( case when xsfhdml.thbs='1' then xsfhdnr.fhsl else (-1)*xsfhdnr.fhsl end) as sl,sum(case when xsfhdml.thbs='1' then xsfhdnr.hssl else (-1)*xsfhdnr.hssl end) as hssl ,newid() as cx from xsfhdnr left join xsfhdml on xsfhdml.xsfhdh=xsfhdnr.xsfhdh where xsfhdnr.jzzt='01' group by xsfhdnr.wldm   
      union 
      select cldm as cldm,sum(case when pkpylb='0' then sl*(-1) else sl end) as sl,
                          sum(case when pkpylb='0' then hssl*(-1) else hssl end) as hssl,
                          newid() as cx from wlpdjl where tzkjqj>@kjqj group by cldm

  ) as a  --order by a.cldm
      select #tmp1.cldm as cldm,round(sum(#tmp1.sl),2) as sl,round(sum(#tmp1.hssl),2) as hssl,
      pubclxx.clmc,pubclxx.gg,pubclxx.scdm,pubclxx.jldw
      from ( #tmp1 left join pubclxx on #tmp1.cldm=pubclxx.cldm)
      group by #tmp1.cldm,pubclxx.clmc,pubclxx.gg,pubclxx.scdm,pubclxx.jldw 
      order by #tmp1.cldm
 end
  if @@error<>0 
   begin
    set @result='00'
    return
   end
  else
   begin
    set @result='01'
    return
   end


GO

-- ============================================================
-- dbo.look_clxhtj  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================



CREATE PROCEDURE [dbo].[look_clxhtj] 
@kjqj char(6),
@lx   char(2),
@sfcx char(2),
@bj  float output,
@result char(2) output
AS
declare @ksrq datetime
declare @jsrq datetime
select @ksrq=ksrq,@jsrq=jsrq from kjqj where qj=@kjqj
set @bj=0
--物料明细类分类
if @lx='mx'
 begin
   if(len(rtrim(@kjqj))<>0)
     begin
      --不修整差异
      if @sfcx='no' 
       begin
         select distinct clckdnr.ckbmdm,clckdnr.ckdh,clckdnr.cx,clckdnr.pldh,clckdnr.sl,clckdnr.csj,pubclxx.cllb,pubcllb.cllbmc
         into #clxhtj 
         from 
         (( clckdnr left join pubclxx on pubclxx.cldm=clckdnr.cldm)
         left join pubcllb on pubclxx.cllb=pubcllb.cllbdm)
         where clckdnr.lysj>=@ksrq and clckdnr.lysj<=@jsrq and len(rtrim(clckdnr.pldh))<>0 
         select pldh,slzj=sum(sl),jezj=sum(csj),cllb,cllbmc 
         from #clxhtj group by cllb,pldh,cllbmc order by pldh
       end
      --修整差异
      if @sfcx='ye' 
       begin
         select distinct clckdnr.ckbmdm,clckdnr.ckdh,
                         clckdnr.cx,clckdnr.pldh,clckdnr.sl,clckdnr.csj,myclkcpdbml.clcy*clckdnr.sl/
                   case when myclkcpdbml.dbsl>=0 then
                        case when  myclkcpdbml.sykcsl+myclkcpdbml.bygrsl-myclkcpdbml.bykcsl=0  then 1
                             when    myclkcpdbml.sykcsl+myclkcpdbml.bygrsl-myclkcpdbml.bykcsl<>0 then  myclkcpdbml.sykcsl+myclkcpdbml.bygrsl-myclkcpdbml.bykcsl
                         end
                   else
                         case when  myclkcpdbml.sykcsl+myclkcpdbml.bygrsl+abs(myclkcpdbml.dbsl)-myclkcpdbml.bykcsl=0  then 1
                              when    myclkcpdbml.sykcsl+myclkcpdbml.bygrsl+abs(myclkcpdbml.dbsl)-myclkcpdbml.bykcsl<>0 then  myclkcpdbml.sykcsl+myclkcpdbml.bygrsl+abs(myclkcpdbml.dbsl)-myclkcpdbml.bykcsl
                          end  
                   end
           as xclcy
         ,pubclxx.cllb,pubcllb.cllbmc
         into #clxhtj01 
         from 
         ((( clckdnr left join pubclxx on pubclxx.cldm=clckdnr.cldm)
         left join pubcllb on pubclxx.cllb=pubcllb.cllbdm)
         left join myclkcpdbml on clckdnr.cldm=myclkcpdbml.cldm and myclkcpdbml.kjqj=@kjqj and clckdnr.ckbmdm=myclkcpdbml.bmdm)
         where clckdnr.lysj>=@ksrq and clckdnr.lysj<=@jsrq and len(ltrim(rtrim(clckdnr.pldh)))>0 
         select @bj=round(sum(csj-xclcy),2) from #clxhtj01
         select pldh,round(sum(sl),2) as slzj,round(sum(csj-xclcy),2) as jezj,cllb,cllbmc 
         from #clxhtj01 group by cllb,pldh,cllbmc  order by pldh
       end     end --指定会计期间
    else
     begin
       select distinct clckdnr.ckbmdm,clckdnr.ckdh,clckdnr.cx,clckdnr.pldh,clckdnr.sl,clckdnr.csj,pubclxx.cllb,pubcllb.cllbmc
       into #clxhtj1
       from 
       (( clckdnr left join pubclxx on pubclxx.cldm=clckdnr.cldm)
       left join pubcllb on pubclxx.cllb=pubcllb.cllbdm)
       where   len(rtrim(clckdnr.pldh))<>0 
       select pldh,sum(sl) as slzj ,round(sum(csj),2) as jezj,cllb,cllbmc 
       from #clxhtj1 group by cllb,pldh,cllbmc order by pldh  
    end
  end
--物料大类分类
if @lx='dl'
 begin
   if(len(rtrim(@kjqj))<>0)
     begin
       if @sfcx='no' --不修整差异
        begin
          select distinct clckdnr.ckbmdm,clckdnr.pldh,clckdnr.ckdh,clckdnr.cx,clckdnr.sl,clckdnr.csj,
          isnull(pubcllb.cllbdm,pubclxx.cllb) as cllb,isnull(pubcllb.cllbmc,h.cllbmc) as cllbmc
          into #clxhtj2
          from 
          ((( clckdnr left join pubclxx on pubclxx.cldm=clckdnr.cldm)
          left join pubcllb on patindex(rtrim(pubcllb.cllbdm)+'%',pubclxx.cllb)=1 and rtrim(pubclxx.cllb)<>rtrim(pubcllb.cllbdm))
          left join pubcllb as h on pubclxx.cllb=h.cllbdm) where clckdnr.lysj>=@ksrq and clckdnr.lysj<=@jsrq and len(rtrim(clckdnr.pldh))<>0 
          select pldh,sum(sl) as slzj,sum(csj) as jezj ,cllb,cllbmc
          from #clxhtj2 group by cllb,pldh,cllbmc order by pldh
        end
      if @sfcx='ye'
        begin
          select distinct clckdnr.ckbmdm,clckdnr.pldh,clckdnr.ckdh,clckdnr.cx,clckdnr.sl,clckdnr.csj,
          myclkcpdbml.clcy*clckdnr.sl/
           case when myclkcpdbml.dbsl>=0 then
                   case when  myclkcpdbml.sykcsl+myclkcpdbml.bygrsl-myclkcpdbml.bykcsl=0  then 1
                        when    myclkcpdbml.sykcsl+myclkcpdbml.bygrsl-myclkcpdbml.bykcsl<>0 then  myclkcpdbml.sykcsl+myclkcpdbml.bygrsl-myclkcpdbml.bykcsl
                   end
                else
                 case when  myclkcpdbml.sykcsl+myclkcpdbml.bygrsl+abs(myclkcpdbml.dbsl)-myclkcpdbml.bykcsl=0  then 1
                  when    myclkcpdbml.sykcsl+myclkcpdbml.bygrsl+abs(myclkcpdbml.dbsl)-myclkcpdbml.bykcsl<>0 then  myclkcpdbml.sykcsl+myclkcpdbml.bygrsl+abs(myclkcpdbml.dbsl)-myclkcpdbml.bykcsl
                  end  
                end
           as xclcy,
          isnull(pubcllb.cllbdm,pubclxx.cllb) as cllb,isnull(pubcllb.cllbmc,h.cllbmc) as cllbmc
          into #clxhtj20
          from 
          ((((clckdnr left join pubclxx on pubclxx.cldm=clckdnr.cldm)
          left join pubcllb on patindex(rtrim(pubcllb.cllbdm)+'%',pubclxx.cllb)=1 and rtrim(pubclxx.cllb)<>rtrim(pubcllb.cllbdm))
          left join myclkcpdbml on clckdnr.cldm=myclkcpdbml.cldm and myclkcpdbml.kjqj=@kjqj and clckdnr.ckbmdm=myclkcpdbml.bmdm ) 
          left join pubcllb as h on pubclxx.cllb=h.cllbdm) where clckdnr.lysj>=@ksrq and clckdnr.lysj<=@jsrq and len(ltrim(rtrim(clckdnr.pldh)))>0 
          select @bj=round(sum(csj-xclcy),2) from #clxhtj20
          select pldh,round(sum(sl),2) as slzj,round(sum(csj-xclcy),2) as jezj,cllb,cllbmc
          from #clxhtj20 group by cllb,pldh,cllbmc order by pldh
        end 
     end --指定会计期间
    else
     begin
       select distinct clckdnr.ckbmdm,clckdnr.pldh,clckdnr.ckdh,clckdnr.cx,clckdnr.sl,clckdnr.csj,
        isnull(pubcllb.cllbdm,pubclxx.cllb) as cllb,isnull(pubcllb.cllbmc,h.cllbmc) as cllbmc
      into #clxhtj3
      from 
      (((clckdnr left join pubclxx on pubclxx.cldm=clckdnr.cldm)
      left join pubcllb on patindex(rtrim(pubcllb.cllbdm)+'%',pubclxx.cllb )=1 and rtrim(pubclxx.cllb)<>rtrim(pubcllb.cllbdm))
      left join pubcllb as h on pubclxx.cllb=h.cllbdm) where   len(rtrim(clckdnr.pldh))<>0 
      select pldh,slzj=sum(sl),jezj=sum(csj),cllb,cllbmc
      from #clxhtj3 group by cllb,pldh,cllbmc order by pldh
    end
  end

if @@error<>0
  set @result='01'
else
  set @result='00'
return


















































GO

-- ============================================================
-- dbo.look_clxq  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================


CREATE PROCEDURE [dbo].[look_clxq]
@lb char(2),
@kjqj char(6),
@mbwl char(30),
@wlsx char(2),
@xsms char(2),
@result char(2) output
AS
if @lb='qc' begin
   --产生装配关系最终权数用以计算订单之物料需求	
        select cpdm,zjcpdm,gydm,sum(yz) as qs,hc,wlsx
        into #zpgx  
        from(
               select distinct pubcpzpgxb.gydm,pubcpzpgxb.cpdm,pubcpzpgxb.zjcpdm,pubcpzpgxb.hc,
               pubcpzpgxb.zjcpsl*isnull(a.zjcpsl,1)*isnull(b.zjcpsl,1)*isnull(c.zjcpsl,1)
               *isnull(d.zjcpsl,1)*isnull(e.zjcpsl,1)*isnull(f.zjcpsl,1)  as yz,isnull(g.zjcpdm,'----') as sjcpdm,pubclxx.wlsx
               from
                (((((((( pubcpzpgxb left join pubcpzpgxb as a on pubcpzpgxb.sjcphc=a.hc and pubcpzpgxb.cpdm=a.cpdm) 
                         left join pubcpzpgxb as b on a.sjcphc=b.hc and pubcpzpgxb.cpdm=b.cpdm)
                         left join pubcpzpgxb as c on b.sjcphc=c.hc and pubcpzpgxb.cpdm=c.cpdm) 
                         left join pubcpzpgxb as d on c.sjcphc=d.hc and pubcpzpgxb.cpdm=d.cpdm)
                         left join pubcpzpgxb as e on d.sjcphc=e.hc and pubcpzpgxb.cpdm=e.cpdm)
                         left join pubcpzpgxb as f on e.sjcphc=f.hc and pubcpzpgxb.cpdm=f.cpdm)
                         left join pubcpzpgxb as g on f.sjcphc=g.hc and pubcpzpgxb.cpdm=g.cpdm)
                         left join pubclxx on pubcpzpgxb.zjcpdm=pubclxx.cldm) 
                  ) as xx
       where sjcpdm<>zjcpdm and ( zjcpdm<>cpdm or hc=1 or @xsms='mx')
       group by zjcpdm,cpdm,gydm,hc,wlsx
    --开始拼接
      select  * into #clyq from  (
         --客户订购
         select case when #zpgx.wlsx='01' then null else #zpgx.gydm end as gydm,
                case when #zpgx.wlsx='01' then null else pubgyxx.gymc end  as gymc,
                case when #zpgx.wlsx='01' then null else pubbmxx.bmmc end  as bmmc,
                case when #zpgx.wlsx='01' then null else pubbmxx.bmdm end  as bmdm,
          #zpgx.zjcpdm as cldm,0 as qcsl,
          0 as scyjsl,0 as cgsl,0 as wrksl,0 as rksl,0 as cksl,0 as zdcbl,sum(khddnr.dhsl*#zpgx.qs) as dhsl,
          0 as fhsl, newid() as cx
         from ((( khddnr left join #zpgx on khddnr.cpdm=#zpgx.cpdm)
                left join pubgyxx on #zpgx.gydm=pubgyxx.gydm)
                left join pubbmxx on pubgyxx.bmdm=pubbmxx.bmdm)
         where khddnr.zt='05'
         group by #zpgx.zjcpdm,#zpgx.gydm,#zpgx.wlsx,pubgyxx.gymc,pubbmxx.bmmc,pubbmxx.bmdm  --确认订单，一旦投产就不算在其内！
       --发货数量
        union
	select #zpgx.gydm,pubgyxx.gymc,pubbmxx.bmmc,pubbmxx.bmdm,fhdnr.cpdm as cldm,0 as qcsl,
        0 as scyjsl,0 as cgsl,0 as wrksl,0 as rksl,0 as cksl,0 as zdcbl,0 as dhsl,sum(fhsl) as fhsl, newid() as cx
        from ((( fhdnr left join #zpgx on  fhdnr.cpdm=#zpgx.cpdm and #zpgx.hc=1 ) --客户定义BOM时，如何确认最后一道工序（即树根）？？？？
               left join pubgyxx on #zpgx.gydm=pubgyxx.gydm)
               left join pubbmxx on pubgyxx.bmdm=pubbmxx.bmdm)
        where jzbs='01' group by fhdnr.cpdm,#zpgx.gydm,pubgyxx.gymc,pubbmxx.bmmc,pubbmxx.bmdm       
        --最低储备量
       union
	select case when pubclxx.wlsx='01' then null else #zpgx.gydm  end  as gydm,
               case when pubclxx.wlsx='01' then null else pubgyxx.gymc end  as gymc,
               case when pubclxx.wlsx='01' then null else pubbmxx.bmmc end  as bmmc,
               case when pubclxx.wlsx='01' then null else pubbmxx.bmdm end  as bmdm,
               pubclxx.cldm as cldm,0 as qcsl,
               0 as scyjsl,0 as cgsl,0 as wrksl,0 as rksl,0 as cksl,sum(zdcbl) as zdcbl,0 as dhsl,0 as fhsl, newid() as cx
        from  ((( pubclxx left join #zpgx on pubclxx.cldm=#zpgx.cpdm and #zpgx.hc=1 )
               left join pubgyxx on #zpgx.gydm=pubgyxx.gydm)
               left join pubbmxx on pubgyxx.bmdm=pubbmxx.bmdm)
       where zdcbl<>0 group by pubclxx.cldm,pubclxx.wlsx,#zpgx.gydm,pubgyxx.gymc,pubbmxx.bmmc,pubbmxx.bmdm     
        --期初数据
	union
        select case when pubclxx.wlsx='01' then null else #zpgx.gydm   end as gydm,
               case when pubclxx.wlsx='01' then null else pubgyxx.gymc  end as gymc,
               case when pubclxx.wlsx='01' then null else pubbmxx.bmmc  end as bmmc,
               case when pubclxx.wlsx='01' then null else pubbmxx.bmdm  end as bmdm,
        clpdbnr.cldm as cldm,sum(bykcgrsl) as qcsl,
        0 as scyjsl,0 as cgsl,0 as wrksl,0 as rksl,0 as cksl,0 as zdcbl,0 as dhsl,0 as fhsl,newid() as cx
        from (((( clpdbnr left join pubclxx on clpdbnr.cldm=pubclxx.cldm)
               left join #zpgx on clpdbnr.cldm=#zpgx.cpdm and #zpgx.hc=1 )  --此处需更改为相应的车间工序（通常情况下定义为车间第一道工序）？？？？
               left join pubgyxx on #zpgx.gydm=pubgyxx.gydm)
               left join pubbmxx on pubgyxx.bmdm=pubbmxx.bmdm)
         where kjqj=@kjqj group by clpdbnr.cldm,pubclxx.wlsx,#zpgx.gydm,pubgyxx.gymc,pubbmxx.bmmc,pubbmxx.bmdm     
--物料计划(扣除已领用的计划)
	union
        select case when wlsx='01' then null else gydm   end as gydm,
               case when wlsx='01' then null else gymc  end as gymc,
               case when wlsx='01' then null else bmmc  end as bmmc,
               case when wlsx='01' then null else bmdm  end as bmdm,
       cldm ,0 as qcsl,sum(ffsl-ylysl) as scyjsl,0 as cgsl
      ,0 as wrksl,0 as rksl,0 as  cksl,0 as zdcbl,0 as dhsl,0 as fhsl,newid() as cx
        from 
        ( select pldnr.*,pubgyxx.gymc,pubbmxx.bmmc,pubbmxx.bmdm, #zpgx.gydm as xl,pubclxx.wlsx
           from (((( pldnr left join #zpgx on pldnr.wldm=#zpgx.cpdm and pldnr.gydm=#zpgx.gydm and pldnr.cldm=#zpgx.zjcpdm )
                  left  join pubclxx on pldnr.cldm=pubclxx.cldm)
                  left join pubgyxx on pldnr.gydm=pubgyxx.gydm)
                  left join pubbmxx on pubgyxx.bmdm=pubbmxx.bmdm)     
          ) as hhh where  xl is not null
         group by cldm,wlsx,gydm,gymc,bmdm,bmmc
	--采购数量
	union
	select null as gydm,null gymc,null bmmc,null bmdm,--此处需细化，如果采购的是自制半成品？？？
        cldm as cldm,0 as qcsl,0 as scyjsl,sum(cljhcgdnr.cgsl-cljhcgdnr.sjcgsl) as cgsl,
	0 as wrksl,0 as rksl,0 as  cksl,0 as zdcbl,0 as dhsl,0 as fhsl,newid() as cx
	from cljhcgdnr	group by cldm
	--末开票数量
	union
	select null as gydm, null as gymc,null as bmmc,null as bmdm ,cldm as cldm,0 as qcsl,0 as scyjsl,0 as cgsl,sum(hgsl-ykpsl) as wrksl,
	0 as rksl,0 as cksl,0 as zdcbl,0 as dhsl,0 as fhsl,newid() as cx
	from clshdnr group by cldm
	--入库数量
	union
	select null as gydm,null as gymc,null as bmmc,null as  bmdm,--此处需细化，如果采购的是自制半成品？？？
        cldm as cldm,0 as qcsl,0 as scyjsl,0 as cgsl,0 as wrksl,sum(sl) as rksl,0 as  cksl,0 as zdcbl,0 as dhsl,0 as fhsl,newid() as cx
	from clrkdnr where  rkdzt<>'02' and jzzt='01'	group by cldm
	--出库数量
	union
	select null as gydm,null as gymc,null as bmmc,null as bmdm,
        clckdnr.cldm as cldm,0 as qcsl,0 as scyjsl,0 as cgsl,0 as wrksl,0 as rksl,sum(sl) as  cksl,0 as zdcbl,0 as dhsl,0 as fhsl,newid() as cx
	from (clckdnr left join pubclxx on clckdnr.cldm=pubclxx.cldm)
        where   jzzt='01' group by clckdnr.cldm --,gydm,gymc,bmmc,bmdm
	) as s001
	--拼接结束
       if len(rtrim(ltrim(@mbwl)))=0
         begin
          select #clyq.gydm,#clyq.gymc,#clyq.bmdm,#clyq.bmmc, #clyq.cldm,
          sum(#clyq.scyjsl) as scyjsl,sum(#clyq.qcsl) as qcsl,
            sum(#clyq.cgsl)  as ycgsl,sum(#clyq.wrksl) as wrksl,sum(#clyq.rksl) as rksl,sum(#clyq.cksl) as cksl,
            sum(#clyq.zdcbl) as zdcbl,sum(#clyq.dhsl) as dhsl,sum(#clyq.fhsl) as fhsl,
          sum(#clyq.scyjsl)-sum(#clyq.qcsl)-sum(#clyq.cgsl)-sum(#clyq.wrksl)
          -sum(#clyq.rksl)+sum(#clyq.cksl)+sum(#clyq.zdcbl)+sum(#clyq.dhsl)+sum(#clyq.fhsl) as cgsl,
          pubclxx.jldw,pubclxx.wlsx,pubclxx.clmc,pubclxx.zgcgxj as zgcgxj,pubclxx.scdm from
          ( #clyq left join pubclxx on #clyq.cldm=pubclxx.cldm) where  ( @wlsx=pubclxx.wlsx) or (@wlsx='00')
          group by #clyq.gydm,#clyq.bmdm,#clyq.bmmc,#clyq.gymc,#clyq.cldm,pubclxx.jldw,pubclxx.clmc,pubclxx.scdm,pubclxx.wlsx,pubclxx.zgcgxj order by  #clyq.cldm
         end
        if len(rtrim(ltrim(@mbwl)))>0
         begin
            select #clyq.gydm,#clyq.gymc,#clyq.bmdm,#clyq.bmmc,#clyq.cldm,
             sum(#clyq.scyjsl) as scyjsl,sum(#clyq.qcsl) as qcsl,
             sum(#clyq.cgsl)  as ycgsl,sum(#clyq.wrksl) as wrksl,sum(#clyq.rksl) as rksl,sum(#clyq.cksl) as cksl,
             sum(#clyq.zdcbl) as zdcbl,sum(#clyq.dhsl) as dhsl,sum(#clyq.fhsl) as fhsl,
            sum(#clyq.scyjsl)-sum(#clyq.qcsl)-sum(#clyq.cgsl)-sum(#clyq.wrksl)
            -sum(#clyq.rksl)+sum(#clyq.cksl)+sum(#clyq.zdcbl)+sum(#clyq.dhsl)+sum(#clyq.fhsl) as cgsl,
            pubclxx.jldw,pubclxx.wlsx,pubclxx.clmc,sum(pubclxx.zdcbl) as zdcbl,pubclxx.zgcgxj as zgcgxj,pubclxx.scdm from
            ( #clyq left join pubclxx on #clyq.cldm=pubclxx.cldm)
            where #clyq.cldm in ( select zjcpdm from pubcpzpgxb where cpdm=@mbwl or zjcpdm=@mbwl  ) and (( @wlsx=pubclxx.wlsx) or (@wlsx='00'))
            group by #clyq.gydm,#clyq.bmdm,#clyq.bmmc,#clyq.gymc,#clyq.cldm,pubclxx.jldw,pubclxx.clmc,pubclxx.scdm ,pubclxx.wlsx,pubclxx.zgcgxj order by  #clyq.cldm
         end
 end
if @lb='my' begin
     --产生装配关系最终权数用以计算订单之物料需求	
        select cpdm,zjcpdm,gydm,sum(yz) as qs,hc,wlsx
        into #zpgx1  
        from(
        select distinct pubcpzpgxb.gydm,pubcpzpgxb.cpdm,pubcpzpgxb.zjcpdm,pubcpzpgxb.hc,
        pubcpzpgxb.zjcpsl*isnull(a.zjcpsl,1)*isnull(b.zjcpsl,1)*isnull(c.zjcpsl,1)
        *isnull(d.zjcpsl,1)*isnull(e.zjcpsl,1)*isnull(f.zjcpsl,1)  as yz,isnull(g.zjcpdm,'----') as sjcpdm,pubclxx.wlsx
        from
         (((((((( pubcpzpgxb left join pubcpzpgxb as a on pubcpzpgxb.sjcphc=a.hc and pubcpzpgxb.cpdm=a.cpdm) 
              left join pubcpzpgxb as b on a.sjcphc=b.hc and pubcpzpgxb.cpdm=b.cpdm)
              left join pubcpzpgxb as c on b.sjcphc=c.hc and pubcpzpgxb.cpdm=c.cpdm) 
              left join pubcpzpgxb as d on c.sjcphc=d.hc and pubcpzpgxb.cpdm=d.cpdm)
              left join pubcpzpgxb as e on d.sjcphc=e.hc and pubcpzpgxb.cpdm=e.cpdm)
              left join pubcpzpgxb as f on e.sjcphc=f.hc and pubcpzpgxb.cpdm=f.cpdm)
              left join pubcpzpgxb as g on f.sjcphc=g.hc and pubcpzpgxb.cpdm=g.cpdm) 
              left join pubclxx on pubcpzpgxb.zjcpdm=pubclxx.cldm) 
       ) as xx
      where sjcpdm<>zjcpdm 
      group by zjcpdm,cpdm,gydm,hc,wlsx
     --开始拼接
      select  * into #clyq1 from  (
         --客户订购
                select case when #zpgx1.wlsx='01' then null else #zpgx1.gydm end as gydm,
                case when #zpgx1.wlsx='01' then null else pubgyxx.gymc end  as gymc,
                case when #zpgx1.wlsx='01' then null else pubbmxx.bmmc end  as bmmc,
                case when #zpgx1.wlsx='01' then null else pubbmxx.bmdm end  as bmdm,         
          #zpgx1.zjcpdm as cldm,0 as qcsl,
          0 as scyjsl,0 as cgsl,0 as wrksl,0 as rksl,0 as cksl,0 as zdcbl,sum(khddnr.dhsl*#zpgx1.qs) as dhsl,
          0 as fhsl, newid() as cx
         from ((( khddnr left join #zpgx1 on khddnr.cpdm=#zpgx1.cpdm)
                left join pubgyxx on #zpgx1.gydm=pubgyxx.gydm)
                left join pubbmxx on pubgyxx.bmdm=pubbmxx.bmdm)
         where khddnr.zt='05'
         group by #zpgx1.zjcpdm,#zpgx1.gydm,#zpgx1.wlsx,pubgyxx.gymc,pubbmxx.bmmc,pubbmxx.bmdm  --确认订单，一旦投产就不算在其内！
       --发货数量
        union
	select #zpgx1.gydm,pubgyxx.gymc,pubbmxx.bmmc,pubbmxx.bmdm,fhdnr.cpdm as cldm,0 as qcsl,
        0 as scyjsl,0 as cgsl,0 as wrksl,0 as rksl,0 as cksl,0 as zdcbl,0 as dhsl,sum(fhsl) as fhsl, newid() as cx
        from ((( fhdnr left join #zpgx1 on  fhdnr.cpdm=#zpgx1.cpdm and #zpgx1.hc=1 )
               left join pubgyxx on #zpgx1.gydm=pubgyxx.gydm)
               left join pubbmxx on pubgyxx.bmdm=pubbmxx.bmdm)
        where jzbs='01' group by fhdnr.cpdm,#zpgx1.gydm,pubgyxx.gymc,pubbmxx.bmmc,pubbmxx.bmdm       
        --最低储备量
       union
	select case when pubclxx.wlsx='01' then null else #zpgx1.gydm  end  as gydm,
               case when pubclxx.wlsx='01' then null else pubgyxx.gymc end  as gymc,
               case when pubclxx.wlsx='01' then null else pubbmxx.bmmc end  as bmmc,
               case when pubclxx.wlsx='01' then null else pubbmxx.bmdm end  as bmdm,
               pubclxx.cldm as cldm,0 as qcsl,
               0 as scyjsl,0 as cgsl,0 as wrksl,0 as rksl,0 as cksl,sum(zdcbl) as zdcbl,0 as dhsl,0 as fhsl, newid() as cx
        from  ((( pubclxx left join #zpgx1 on pubclxx.cldm=#zpgx1.cpdm and #zpgx1.hc=1 )
               left join pubgyxx on #zpgx1.gydm=pubgyxx.gydm)
               left join pubbmxx on pubgyxx.bmdm=pubbmxx.bmdm)
       where zdcbl<>0 group by pubclxx.cldm,pubclxx.wlsx,#zpgx1.gydm,pubgyxx.gymc,pubbmxx.bmmc,pubbmxx.bmdm     
        --期初数据
	union
        select case when pubclxx.wlsx='01' then null else #zpgx1.gydm   end as gydm,
               case when pubclxx.wlsx='01' then null else pubgyxx.gymc  end as gymc,
               case when pubclxx.wlsx='01' then null else pubbmxx.bmmc  end as bmmc,
               case when pubclxx.wlsx='01' then null else pubbmxx.bmdm  end as bmdm,
        myclkcpdbml.cldm as cldm,sum(bykcsl) as qcsl,
        0 as scyjsl,0 as cgsl,0 as wrksl,0 as rksl,0 as cksl,0 as zdcbl,0 as dhsl,0 as fhsl,newid() as cx
        from (((( myclkcpdbml left join pubclxx on myclkcpdbml.cldm=pubclxx.cldm)
               left join #zpgx1 on myclkcpdbml.cldm=#zpgx1.cpdm and #zpgx1.hc=1 )
               left join pubgyxx on #zpgx1.gydm=pubgyxx.gydm)
               left join pubbmxx on pubgyxx.bmdm=pubbmxx.bmdm)
         where kjqj=@kjqj group by myclkcpdbml.cldm,pubclxx.wlsx,#zpgx1.gydm,pubgyxx.gymc,pubbmxx.bmmc,pubbmxx.bmdm     
--物料计划(扣除已领用的计划)
	union
        select case when wlsx='01' then null else gydm   end as gydm,
               case when wlsx='01' then null else gymc  end as gymc,
               case when wlsx='01' then null else bmmc  end as bmmc,
               case when wlsx='01' then null else bmdm  end as bmdm,
       cldm ,0 as qcsl,sum(ffsl-ylysl) as scyjsl,0 as cgsl
      ,0 as wrksl,0 as rksl,0 as  cksl,0 as zdcbl,0 as dhsl,0 as fhsl,newid() as cx
        from 
        ( select pldnr.*,pubgyxx.gymc,pubbmxx.bmmc,pubbmxx.bmdm, #zpgx1.gydm as xl,pubclxx.wlsx
           from (((( pldnr left join #zpgx1 on pldnr.wldm=#zpgx1.cpdm and pldnr.gydm=#zpgx1.gydm and pldnr.cldm=#zpgx1.zjcpdm )
                  left  join pubclxx on pldnr.cldm=pubclxx.cldm)
                  left join pubgyxx on pldnr.gydm=pubgyxx.gydm)
                  left join pubbmxx on pubgyxx.bmdm=pubbmxx.bmdm)     
          ) as hhh where  xl is not null
         group by cldm,wlsx,gydm,gymc,bmdm,bmmc
	--采购数量
	union
	select null as gydm,null gymc,null bmmc,null bmdm,--此处需细化，如果采购的是自制半成品？？？
        cldm as cldm,0 as qcsl,0 as scyjsl,sum(cljhcgdnr.cgsl-cljhcgdnr.sjcgsl) as cgsl,
	0 as wrksl,0 as rksl,0 as  cksl,0 as zdcbl,0 as dhsl,0 as fhsl,newid() as cx
	from cljhcgdnr	group by cldm
	--末开票数量
	union
	select null as gydm, null as gymc,null as bmmc,null as bmdm ,cldm as cldm,0 as qcsl,0 as scyjsl,0 as cgsl,sum(hgsl-ykpsl) as wrksl,
	0 as rksl,0 as cksl,0 as zdcbl,0 as dhsl,0 as fhsl,newid() as cx
	from clshdnr group by cldm
	--入库数量
	union
	select null as gydm,null as gymc,null as bmmc,null as  bmdm,--此处需细化，如果采购的是自制半成品？？？
        cldm as cldm,0 as qcsl,0 as scyjsl,0 as cgsl,0 as wrksl,sum(sl) as rksl,0 as  cksl,0 as zdcbl,0 as dhsl,0 as fhsl,newid() as cx
	from clrkdnr where  rkdzt<>'02' and jzzt='01'	group by cldm
	--出库数量
	union
	select null as gydm,null as gymc,null as bmmc,null as bmdm,
        clckdnr.cldm as cldm,0 as qcsl,0 as scyjsl,0 as cgsl,0 as wrksl,0 as rksl,sum(sl) as  cksl,0 as zdcbl,0 as dhsl,0 as fhsl,newid() as cx
	from (clckdnr left join pubclxx on clckdnr.cldm=pubclxx.cldm)
        where   jzzt='01' group by clckdnr.cldm --,gydm,gymc,bmmc,bmdm
	) as s001
	--拼接结束
       if len(rtrim(ltrim(@mbwl)))=0
         begin
          select #clyq1.gydm,#clyq1.gymc,#clyq1.bmdm,#clyq1.bmmc,#clyq1.cldm,
          sum(#clyq1.scyjsl) as scyjsl,sum(#clyq1.qcsl) as qcsl,
            sum(#clyq1.cgsl)  as ycgsl,sum(#clyq1.wrksl) as wrksl,sum(#clyq1.rksl) as rksl,sum(#clyq1.cksl) as cksl,
            sum(#clyq1.zdcbl) as zdcbl,sum(#clyq1.dhsl) as dhsl,sum(#clyq1.fhsl) as fhsl,
          sum(#clyq1.scyjsl)-sum(#clyq1.qcsl)-sum(#clyq1.cgsl)-sum(#clyq1.wrksl)
          -sum(#clyq1.rksl)+sum(#clyq1.cksl)+sum(#clyq1.zdcbl)+sum(#clyq1.dhsl)+sum(#clyq1.fhsl) as cgsl,
          pubclxx.jldw,pubclxx.wlsx,pubclxx.clmc,pubclxx.zgcgxj as zgcgxj,pubclxx.scdm from
          ( #clyq1 left join pubclxx on #clyq1.cldm=pubclxx.cldm) where  ( @wlsx=pubclxx.wlsx) or (@wlsx='00')
          group by #clyq1.gydm,#clyq1.bmdm,#clyq1.bmmc,#clyq1.gymc,#clyq1.cldm,pubclxx.jldw,pubclxx.clmc,pubclxx.scdm,pubclxx.wlsx,pubclxx.zgcgxj order by  #clyq1.cldm
         end
        if len(rtrim(ltrim(@mbwl)))>0
         begin
            select #clyq1.gydm,#clyq1.gymc,#clyq1.bmdm,#clyq1.bmmc,#clyq1.cldm,
             sum(#clyq1.scyjsl) as scyjsl,sum(#clyq1.qcsl) as qcsl,
             sum(#clyq1.cgsl)  as ycgsl,sum(#clyq1.wrksl) as wrksl,sum(#clyq1.rksl) as rksl,sum(#clyq1.cksl) as cksl,
             sum(#clyq1.zdcbl) as zdcbl,sum(#clyq1.dhsl) as dhsl,sum(#clyq1.fhsl) as fhsl,
            sum(#clyq1.scyjsl)-sum(#clyq1.qcsl)-sum(#clyq1.cgsl)-sum(#clyq1.wrksl)
            -sum(#clyq1.rksl)+sum(#clyq1.cksl)+sum(#clyq1.zdcbl)+sum(#clyq1.dhsl)+sum(#clyq1.fhsl) as cgsl,
            pubclxx.jldw,pubclxx.wlsx,pubclxx.clmc,sum(pubclxx.zdcbl) as zdcbl,pubclxx.zgcgxj as zgcgxj,pubclxx.scdm from
            ( #clyq1 left join pubclxx on #clyq1.cldm=pubclxx.cldm)
            where #clyq1.cldm in ( select zjcpdm from pubcpzpgxb where cpdm=@mbwl or zjcpdm=@mbwl ) and (( @wlsx=pubclxx.wlsx) or (@wlsx='00'))
            group by #clyq1.gydm,#clyq1.bmdm,#clyq1.bmmc,#clyq1.gymc,#clyq1.cldm,pubclxx.jldw,pubclxx.clmc,pubclxx.scdm ,pubclxx.wlsx,pubclxx.zgcgxj order by  #clyq1.cldm
         end
 end
 if @@error<>0
  begin
   set @result='00'
  end
 else
  begin
   set @result='01'
  end
  return





















































































GO

-- ============================================================
-- dbo.look_cpgs  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================


CREATE PROCEDURE [dbo].[look_cpgs]
@cpdm char(16),
@sl   float,
@endsj float output,
@result char(2) output
AS
declare @starthc integer
declare @endhc integer
declare @i integer
declare @k float
declare @j float
declare @xzh float
declare @xwa float
  --产生装配关系最终权数用以计算订单之物料需求	
     select cpdm,zjcpdm,hc,gydm,sum(yz) as qs
        into #zpgx  
        from(
        select distinct pubcpzpgxb.gydm,pubcpzpgxb.cpdm,pubcpzpgxb.zjcpdm,pubcpzpgxb.hc,
        pubcpzpgxb.zjcpsl*isnull(a.zjcpsl,1)*isnull(b.zjcpsl,1)*isnull(c.zjcpsl,1)
        *isnull(d.zjcpsl,1)*isnull(e.zjcpsl,1)*isnull(f.zjcpsl,1)  as yz,isnull(g.zjcpdm,'----') as sjcpdm
        from
        ((((((( pubcpzpgxb left join pubcpzpgxb as a on pubcpzpgxb.sjcphc=a.hc) 
              left join pubcpzpgxb as b on a.sjcphc=b.hc)
              left join pubcpzpgxb as c on b.sjcphc=c.hc) 
              left join pubcpzpgxb as d on c.sjcphc=d.hc)
              left join pubcpzpgxb as e on d.sjcphc=e.hc)
              left join pubcpzpgxb as f on e.sjcphc=f.hc)
              left join pubcpzpgxb as g on pubcpzpgxb.sjcphc=g.hc) 
       ) as xx
      where cpdm=@cpdm
      group by zjcpdm,cpdm,gydm,hc
 select @endhc=max(hc) from pubcpzpgxb where cpdm=@cpdm and sfcljd='01'
 --产生指定产品的工序临时表
  select @cpdm as cpdm,pubcpzpgxb.zhcl,pubcpzpgxb.js as js ,pubcpzpgxb.hc,pubgyxx.gymc,pubcpzpgxb.bzcl,pubcpzpgxb.bzgs,
  case  when isnull(c.zhcl,0)>@sl then 
        case when pubclxx.wlsx='01' then @sl else @sl*#zpgx.qs end
        else isnull(c.zhcl,0) end
  as upzhcl,
  case  when pubcpzpgxb.bzcl>c.bzcl and  pubcpzpgxb.bzcl<>0 then 
              case when pubclxx.wlsx='01' then @sl else @sl*#zpgx.qs end 
              *(pubcpzpgxb.bzcl-c.bzcl)/pubcpzpgxb.bzcl
              else 0 
         end
  as waitcl,
  case when pubcpzpgxb.bzcl>c.bzcl and c.bzcl<>0 and pubcpzpgxb.bzcl<>0 then round((
         case when pubclxx.wlsx='01' then @sl else @sl*#zpgx.qs end 
         *(pubcpzpgxb.bzcl-c.bzcl)/pubcpzpgxb.bzcl)--转换待工产量
           /c.bzcl*c.bzgs,3)                       --转换待工时
         else 0 end
  as waitsj,  
  case when c.zhcl<>0 and c.bzcl<>0 then round( case  when isnull(c.zhcl,0)>@sl then 
              case when pubclxx.wlsx='01' then @sl else @sl*#zpgx.qs end
       else c.zhcl end
       /c.bzcl*pubcpzpgxb.bzgs,3) else 0 end
  as zhsj,
  case when pubcpzpgxb.bzcl<>0 then round(
            case when pubclxx.wlsx='01' then @sl else @sl*#zpgx.qs end
             /pubcpzpgxb.bzcl*pubcpzpgxb.bzgs,3)
       else 0 end
  as jgsj,
  null as hjsj,99999999.99 as totzhsj,9999999999.99 as totwaitsj 
  into #ccc
  from ((((pubcpzpgxb  left join pubcpzpgxb as c on pubcpzpgxb.hc= 
            (select min(pubcpzpgxb.hc) from pubcpzpgxb where pubcpzpgxb.hc>c.hc) and c.hc>1 )
         left join pubgyxx on pubcpzpgxb.gydm=pubgyxx.gydm) 
         left join #zpgx on pubcpzpgxb.hc=#zpgx.hc)
         left join pubclxx on pubcpzpgxb.zjcpdm=pubclxx.cldm)
         where pubcpzpgxb.hc>1 and pubcpzpgxb.cpdm=@cpdm and pubcpzpgxb.sfcljd='01'
         order by pubcpzpgxb.hc  
   update #ccc set totzhsj=0,totwaitsj=0
   set @xzh=0
   set @xwa=0
   select @endhc=max(hc) from #ccc 
   set @starthc=2 --起点
   print @starthc
   print @endhc
   set @i=@starthc-1
   while (@i <@endhc)
    begin
         SELECT @i=@i+1  
         select  @k=zhsj,@j=waitsj from #ccc where #ccc.hc=@i
         set @xzh=@xzh+@k
         set @xwa=@xwa+@j
         update #ccc set totzhsj=@xzh,totwaitsj=@xwa where #ccc.hc=@i 
    end
    select @endsj=max(totzhsj+totwaitsj+jgsj)  from #ccc where hc>=@starthc and hc<=@endhc
if @@error<>0
 set @result='00'
 else
 set @result='01'









GO

-- ============================================================
-- dbo.look_interest  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================

CREATE PROCEDURE [dbo].[look_interest] 
@seller char(16),
@khdm char(16),
@kjqj char(6),
@result char(2) output,
@total_interest float output
 AS
declare @starttime datetime
declare @endtime datetime
declare @amount float
declare @account_receivabel float
declare @top_balance float
declare @right_interest_rate float
declare @above_interest_rate float
declare @pass_interest_rate float
declare @passendtime datetime
set @above_interest_rate=5
set @right_interest_rate=5
select  @top_balance=credit from pubygxx where ygdm=@seller
select  @starttime=ksrq,@endtime=jsrq from kjqj where qj=@kjqj
set @passendtime=@starttime
--建立一张临时表
select @starttime as nowdate,@amount as balance,@above_interest_rate as interest_rate
into #interest_rate
delete  #interest_rate 

while 7=7
  begin
    -----------------------
    ---执行应收账款的记算 --
    ----------------------
        
          --1:期初余额
          select @account_receivabel=isnull(sum(qcye+jsje-hlhk),0) from
          (
          select pubkhxx.xsy,pubkhxx.khdm,        
          isnull(wlkqcye.zmye,0) as qcye,0 as hlhk,0 as jsje,newid() as cx
          from ( wlkqcye left join pubkhxx on wlkqcye.khdm=pubkhxx.khdm)
          where wlkqcye.wllx='01' and ( (pubkhxx.xsy=@seller  and  @khdm='all')  or  wlkqcye.khdm=@khdm )
          --2:结算金额
           union
           select pubkhxx.xsy,xsjsdml.khdm,
           0 as qcye,0 as hkhl,
           isnull(case when xsjsdml.thbs='1' then xsjsdml.zje  else (-1)*xsjsdml.zje end,0) as jsje,newid() as cx
           from (xsjsdml left join pubkhxx on xsjsdml.khdm=pubkhxx.khdm)
                     where xsjsdml.jsrq<=@passendtime and ( ( pubkhxx.xsy=@seller  and @khdm='all' ) or xsjsdml.khdm=@khdm )
          --3:回笼金额
           union
           select pubkhxx.xsy,hkhl.khdm,
           0 as qcye,isnull(case when hkhl.yeswlkhl='1' then hkhl.je*hkhl.hl else (-1)*hkhl.je*hkhl.hl end,0) as hlhk,0 as jsje,newid() as cx
           from ( hkhl left join pubkhxx on hkhl.khdm=pubkhxx.khdm)
              where hkhl.wllx='01' and pubkhxx.khjc<>'零星户' and hkhl.fsrq<=@passendtime and ( (pubkhxx.xsy=@seller and @khdm='all') or hkhl.khdm=@khdm )
          --4:往来账调整
          union
           select pubkhxx.xsy, wlztz.khdm ,
           0 as qcye,0 as hkhl,wlztz.je as  jsje,newid() as cx
           from (wlztz    left join pubkhxx on wlztz.khdm=pubkhxx.khdm)
           where wlztz.wllx='1' and wlztz.zdrq<=@passendtime and ( (pubkhxx.xsy=@seller and @khdm='all') or wlztz.khdm=@khdm)
           ) as c 
           if @account_receivabel>@top_balance 
                set @pass_interest_rate=@above_interest_rate 
              else 
               set  @pass_interest_rate=@right_interest_rate
          insert into  #interest_rate(nowdate,balance,interest_rate) values (@passendtime,@account_receivabel,@pass_interest_rate) 
    --------------------------
    --执行应收账款的记算结束 --
    --------------------------
      if  @passendtime=@endtime  break
      set @passendtime=DATEADD(day,1,@passendtime)     

     -- set @passendtime=cast( ltrim(str(year(@passendtime)))+'-'+ltrim(str(month(@passendtime)))+'-'+ltrim(str(day(@passendtime)+1)) as datetime)
  end
  select @total_interest=sum(balance*interest_rate/100000) from #interest_rate
  select nowdate,round(balance,2) as balance ,interest_rate,round(balance*interest_rate/100000,2) as now_interest from #interest_rate 
  drop table #interest_rate
  if @@error<>0  set @result='00'  else set @result='01'
  return

GO

-- ============================================================
-- dbo.look_khddjc  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================


CREATE PROCEDURE [dbo].[look_khddjc]
@result char(2) output
AS
declare @sql varchar(7800) 
declare @gydm char(16)
set @sql=''
declare cpzp_cursor CURSOR FOR
 select distinct ltrim(pubcpzpgxb.gydm) as gydm 
 from pubcpzpgxb left join pubgyxx on pubcpzpgxb.gydm=pubgyxx.gydm
where pubcpzpgxb.sfcljd='02' and pubgyxx.zylx in ('00','01')
 open  cpzp_cursor
   WHILE 7=7
     BEGIN
            FETCH NEXT FROM cpzp_cursor into @gydm
            if @@FETCH_STATUS<>0
               begin
                close cpzp_cursor
                deallocate cpzp_cursor                
                break
               end  
       set @sql=@sql+'sum(case when ' +'gydm='+char(39)+ltrim(rtrim(@gydm))+char(39)+'  then ywgsl else 0 end) as '+ ltrim(rtrim(@gydm))+','
     end
set @sql='select khddcpzpgxb.wfddbh,khddcpzpgxb.ddhc,pubkhxx.khjc,khddnr.jhsj,
khddnr.cpdm,pubclxx.clmc,sum(khddnr.dhsl)/sum(1) as dhsl,
sum(khddnr.hssl)/sum(1) as hssl,sum(khddnr.jhfhsl) as jhfhsl ,
sum(khddnr.sjfhsl) as sjfhsl,sum(khddnr.dosl)/sum(1) dosl,'+substring(@sql,1,len(@sql)-1)+
',pubdmxx.msxx as syjlcn,khddnr.syjl   from khddcpzpgxb 
left join khddnr on khddcpzpgxb.wfddbh=khddnr.wfddbh and khddcpzpgxb.ddhc=khddnr.cx  
left join khddml on khddnr.wfddbh=khddml.wfddbh 
left join pubkhxx on khddml.khdm=pubkhxx.khdm
left join pubdmxx on khddnr.syjl=pubdmxx.id and pubdmxx.lb='+char(39)+'SJLXT'+char(39)+'
left join pubclxx on khddnr.cpdm=pubclxx.cldm
group by khddcpzpgxb.wfddbh,khddcpzpgxb.ddhc,pubkhxx.khjc,
pubdmxx.msxx,khddnr.syjl,khddnr.jhsj,khddnr.cpdm,pubclxx.clmc
 order by khddcpzpgxb.wfddbh,khddcpzpgxb.ddhc'
exec(@sql) 
if @@error<>0 set @result='00' else set @result='01'


GO

-- ============================================================
-- dbo.look_khStore  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================
create PROCEDURE [dbo].[look_khStore]
@wllb varchar(16),
@wldm varchar(30),
@startDate  varchar(10),
@endDate varchar(10),
@bmdm varchar(16),
@gysdm varchar(16),
@mergeStation int,
@result char(2) output 
as
--不用最终工序显示,用原始工序显示
set @result = '01'
 select 
 x.khdm,SUM(x.initQuantity) initQuantity,
   SUM(x.inQuantity) inQuantity,
   SUM(x.outQuantity) outQuantity,
   SUM(x.initQuantity+inQuantity-x.outQuantity) lastQuantity,
   case when SUM(x.initQuantity+inQuantity-x.outQuantity)=0 
        then null
        else ROUND(SUM(x.iWeight)/SUM(x.initQuantity+inQuantity-x.outQuantity),3)
   end singleWeight,
   case when SUM(x.initQuantity+inQuantity-x.outQuantity)=0
        then null
        else round(SUM(x.iWeight),2) 
   end lastWeight,d.khjc
from 
(
--成品完工等于入库
select a.wldm wlxh,a.iLength,c.pmno pmno,rtrim(isnull(c.iColor,a.iColor)) iColor,a.storePosition,
   case when @gysdm='all' then '' else  b.khdm end khdm,
   sum(case when a.finishDate<@startDate then quantity else  0 end) initQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then  quantity else 0 end) inQuantity,
   0 outQuantity,
   SUM(case when a.finishDate>='2024-04-23' and a.finishDate<=@endDate  then a.weight else 0 end ) iWeight
from produceFinishDetails a 
  left join khddml b on a.wfddbh=b.wfddbh
  left join khddnr c on a.wfddbh= c.wfddbh and a.ddhc=c.cx
where a.finishDate>='2024-04-23'
  and ISNULL(a.cataImportBmdm,'')=isnull(a.cataOutputBmdm,'')
  and ISNULL(a.gydm,'')='06'
  and ISNULL(a.sourcePosition,'')=''
group by a.wldm,a.iLength,case when @gysdm='all' then '' else b.khdm end ,c.pmno,
rtrim(isnull(c.iColor,a.iColor)),a.storePosition
union all
--移库入
select a.wldm wlxh,a.iLength,c.pmno pmno,rtrim(isnull(c.iColor,a.iColor)) iColor,a.storePosition,
   case when @gysdm='all' then '' else  b.khdm end khdm,
   sum(case when a.finishDate<@startDate then quantity else  0 end) initQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then  quantity else 0 end) inQuantity,
   0 outQuantity,
   SUM(case when a.finishDate>='2024-04-23' and a.finishDate<=@endDate  then a.weight else 0 end ) iWeight
from produceFinishDetails a 
  left join khddml b on a.wfddbh=b.wfddbh
  left join khddnr c on a.wfddbh= c.wfddbh and a.ddhc=c.cx
where a.finishDate>='2024-04-23'
  and ISNULL(a.cataImportBmdm,'')=isnull(a.cataOutputBmdm,'')
  and ISNULL(a.gydm,'')='06'
  and ISNULL(a.sourcePosition,'')<>''
group by a.wldm,a.iLength,case when @gysdm='all' then '' else b.khdm end ,c.pmno,
rtrim(isnull(c.iColor,a.iColor)),a.storePosition
union all 
--移库出
select a.wldm wlxh,a.iLength,c.pmno pmno,rtrim(isnull(c.iColor,a.iColor)) iColor,a.sourcePosition,
   case when @gysdm='all' then '' else  b.khdm end khdm,
   sum(case when a.finishDate<@startDate then quantity else  0 end)*(-1) initQuantity,
   0 inQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then  quantity else 0 end)  outQuantity,
   SUM(case when a.finishDate>='2024-04-23' and a.finishDate<=@endDate  then a.weight else 0 end )*(-1) iWeight
from produceFinishDetails a 
  left join khddml b on a.wfddbh=b.wfddbh
  left join khddnr c on a.wfddbh= c.wfddbh and a.ddhc=c.cx
where a.finishDate>='2024-04-23'
  and ISNULL(a.cataImportBmdm,'')=isnull(a.cataOutputBmdm,'')
  and ISNULL(a.gydm,'')='06'
  and ISNULL(a.sourcePosition,'')<>''
group by a.wldm,a.iLength,case when @gysdm='all' then '' else b.khdm end ,c.pmno,
rtrim(isnull(c.iColor,a.iColor)),a.sourcePosition

union all
--成品调拨出库
select a.wldm wlxh,a.iLength,c.pmno pmno,isnull(c.iColor,a.iColor),a.storePosition,
   case when @gysdm='all' then '' else case when a.ddhc<=0 then '' else  b.khdm end end,
   SUM(case when a.finishDate<@startDate then quantity*(-1) else 0 end ) initQuantity,
   0 inQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then a.quantity else 0 end) outQuantity,
   SUM(case when a.finishDate>='2024-04-23' and a.finishDate<=@endDate then a.weight else 0 end*(-1)) iWeight
from produceFinishDetails a 
  left join khddml b on a.wfddbh=b.wfddbh
  left join khddnr c on a.wfddbh=c.wfddbh and a.ddhc=c.cx
where a.finishDate>='2024-04-23'
  and ISNULL(a.cataImportBmdm,'')<>isnull(a.cataOutputBmdm,'')
  and (ISNULL(a.gydm,'')='06') 
  and ISNULL(a.cataOutputBmdm,'')='039'
group by a.wldm,a.iLength
,case when @gysdm='all' then '' else case when a.ddhc<=0 then '' else  b.khdm end end,
c.pmno,isnull(c.iColor,a.iColor),a.storePosition
 
union all
--成品调拨入库
select a.wldm wlxh,a.iLength,c.pmno pmno,isnull(c.iColor,a.iColor),a.storePosition,
   case when @gysdm='all' then '' else b.khdm  end khdm,
   sum(case when a.finishDate<@startDate then quantity else 0 end ) initQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then  quantity else 0 end) inQuantity, 
   0 outQuanity,
   SUM(case when a.finishDate>='2024-04-23' and a.finishDate<=@endDate then a.weight else 0 end) iWeight
from produceFinishDetails a 
  left join khddml b on a.wfddbh=b.wfddbh
  left join khddnr c on a.wfddbh=c.wfddbh and a.ddhc=c.cx
where a.finishDate>='2024-04-23'
  and ISNULL(a.cataImportBmdm,'')<>isnull(a.cataOutputBmdm,'')
  and (ISNULL(a.cataImportBmdm,'')='039')
group by a.wldm,a.iLength,case when @gysdm='all' then '' else  b.khdm end,
c.pmno,isnull(c.iColor,a.iColor),a.storePosition
union all
--销售
select a.wldm wlxh,a.iLength,isnull(d.pmno,'') pmno,isnull(d.iColor,a.iColor),isnull(e.storePosition,'') station,
  case when @gysdm='all' then '' else  isnull(b.khdm,c.khdm) end khdm,
  sum(case when c.fhrq<@startDate then isnull(e.hssl,a.hssl)*case when isnull(c.thbs,0)=1 then 1 else -1 end else 0 end ) initQuantity,
  SUM( case when c.fhrq>=@startDate and c.fhrq<=@endDate 
            then isnull(e.hssl,a.hssl)*case when isnull(c.thbs,0)=1 then 1 else 0 end
            else 0
       end) inQuantity ,
  SUM(case when c.fhrq>=@startDate and c.fhrq<=@endDate 
            then isnull(e.hssl,a.hssl)*case when isnull(c.thbs,0)=0 then 1 else 0 end
            else 0
      end) outQuantity,
  SUM(
      case when c.fhrq>='2024-04-23' and c.fhrq<=@endDate 
           then isnull(e.fhsl,a.fhsl)*case when isnull(c.thbs,0)=1 then 1 else -1 end
           else 0
      end
      ) iWeight 
from xsfhdnr a 
  left join khddml b on a.ddbh=b.wfddbh
  left join xsfhdml c on a.xsfhdh=c.xsfhdh
  left join khddnr d on  a.ddbh=d.wfddbh and a.ddhc=d.cx
  left join xsfhdFlow e on a.xsfhdh=e.xsfhdh and a.cx=e.cx
where c.bmdm='039'
  and c.fhrq>='2024-04-23'
  and ISNULL(e.storePosition,'')<>''
group by a.wldm,a.iLength,case when @gysdm='all' then '' else  isnull(b.khdm,c.khdm) end,
isnull(d.pmno,''),isnull(d.iColor,a.iColor),isnull(e.storePosition,'')
) as x left join pubkhxx d on x.khdm=d.khdm
       ,wlmz b,pubcllb c
where x.wlxh=b.wlxh
and b.wllb=c.cllbdm 
and ISNULL(x.iLength,0)<>1
--and x.khdm=d.khdm
and (case when @wllb='' then '' else  b.wllb end =@wllb )
and (case when @wldm='' then '' else  x.wlxh end like '%'+@wldm+'%')
and (case when @gysdm='' or @gysdm='all' then @gysdm else  x.khdm end =@gysdm)
group by x.khdm,d.khjc
order by x.khdm       
if @@error<>0  set @result='00'      
GO

-- ============================================================
-- dbo.look_mjfyjs  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================



CREATE PROCEDURE [dbo].[look_mjfyjs]
@khdm char(16),
@startdate datetime,
@enddate datetime,
@result char (2) output
AS
declare @jssj datetime
set @jssj=getdate()
select cldm,mjbh,sum(smcx) as smcx,
round(isnull(sum(sccl/1000),0),4) as cldw
into #ddd
from 
(
select clshdnr.cldm,clshdnr.ph as mjbh,
       case when mjsyjl.mjzt='02'  then mjsyjl.produceWeight else 0 end  sccl,
       case when  mjsyjl.mjzt='01' then 1 else 0 end as smcx
       from  clshdnr 
             left join clshdml on clshdnr.shdh=clshdml.shdh
             left join mjsyjl as jl on jl.mjbh=clshdnr.ph and jl.cldm=clshdnr.cldm and (jl.mjzt='03' or jl.mjzt='08') 
                               and  jl.zdrq>=clshdml.rksj 
                  left join mjsyjl on clshdnr.cldm=mjsyjl.cldm 
                               and ltrim(rtrim(clshdnr.ph))=ltrim(rtrim(mjsyjl.mjbh)) 
                               and mjsyjl.zdrq>=clshdml.rksj    
                               and mjsyjl.zdrq<=isnull(jl.zdrq,@jssj)
                  left join cljhcgdnr on clshdnr.ph=cljhcgdnr.mjbh and cljhcgdnr.cldm=clshdnr.cldm            
                  where clshdnr.modalFlag = 1 and ( clshdml.gysdm=@khdm or @khdm='all' ) 
                  and clshdml.rksj>=@startdate and  clshdml.rksj<=@enddate 
                  and isnull(clshdnr.sl,0)>0 
      union all	
	select clshdnr.cldm,clshdnr.ph,
		   case when a.modelFunction ='生产' then 
		     (a.stickQuantity*a.stickLen*a.stickDiameter/2*a.stickDiameter/2*3.1415926)*2.7*0.7/1000/1000 else 0 end as sccl,
		   case when a.modelFunction ='试模' then 1 else 0 end as smcx
		   from  clshdnr left join clshdml on clshdnr.shdh=clshdml.shdh
					  left join cljhcgdnr on clshdnr.ph=cljhcgdnr.mjbh and cljhcgdnr.cldm=clshdnr.cldm    
					  left join produceFinishDetails  a on 
					  clshdnr.ph=a.mjbh and a.finishDate>=dateadd(day,-3,clshdml.rksj) 
	where clshdnr.modalFlag = 1 and ( clshdml.gysdm=@khdm or @khdm='all' ) 
		  and clshdml.rksj>=@startdate
		  and clshdml.rksj<=@enddate
)
as c    
group by cldm,mjbh

select  mjbh,gg,khjc,rksj,smcx,cldw,
ysqx,gysdm,cldm,yddw,dhjg,jssj,bfsj,cgqx,jhsmcs
into #ccc
from (
select a.cldm,a.cldw,a.mjbh,a.smcx,b.wlgg gg,d.khjc,c.rksj rksj,
  b.ysqx,c.gysdm,b.ydcl/1000 yddw,
       ltrim(str(b.dj/b.sl,15,2)) dhjg,
       isnull(jl.zdrq,@jssj) as jssj,
       case when jl.zdrq is null 
                then case when b.modalstate = 0 then c.rksj else @jssj end
            else jl.zdrq 
       end  bfsj,e.cgqx,e.smcs jhsmcs     
from #ddd a
  left join clshdnr b on a.mjbh = b.ph and a.cldm=b.cldm
  left join clshdml c on b.shdh=c.shdh
  left join pubkhxx d on c.gysdm=d.khdm
  left join mjsyjl as jl on jl.mjbh=b.ph and jl.cldm=b.cldm and (jl.mjzt='03' or jl.mjzt='08') 
                               and  jl.zdrq>=c.rksj 
  left join cljhcgdnr e on b.ph=e.mjbh and e.cldm=a.cldm 
   where b.modalFlag = 1 and ( c.gysdm=@khdm or @khdm='all' ) 
                  and c.rksj>=@startdate and  c.rksj<=@enddate 
                  and isnull(b.sl,0)>0  
                                         
) as p

select cgqx,jhsmcs,mjbh,cldm,gg,khjc,gysdm,rksj,smcx,ysqx,yddw,cldw,dhjg,
case when (mjzt='03' or mjzt='08') then bfsj else null end bfsj,
case when DATEDIFF(DAY,cgqx,rksj ) <=0 then 0
  else DATEDIFF(DAY,cgqx,rksj ) 
end  delayDays,
case when (mjzt = '03' or mjzt='08') then
          case when  DATEADD(month,6,rksj)<=bfsj  then dhjg else jsmjfy end 
     else  case when  DATEADD(month,6,rksj)<=jssj  then dhjg else jsmjfy end 
end jsmjfy
,jssj as endjsrq,mjzt from
(
select distinct #ccc.mjbh,#ccc.gg,#ccc.khjc,#ccc.rksj,#ccc.smcx,#ccc.jhsmcs,#ccc.cgqx,
#ccc.cldw,#ccc.ysqx ,#ccc.gysdm,#ccc.cldm,#ccc.yddw,#ccc.dhjg,#ccc.jssj,#ccc.bfsj,
 case when  #ccc.yddw=0 then #ccc.dhjg else
       case when   #ccc.dhjg*#ccc.cldw/case when #ccc.yddw=0 then 3 else #ccc.yddw  end>#ccc.dhjg  then round(#ccc.dhjg,2) 
            else round(#ccc.dhjg*#ccc.cldw/case when #ccc.yddw=0 then 3 else #ccc.yddw  end,2) 
       end
 end  as jsmjfy,
 case 
      when exists (select * from mjsyjl where mjsyjl.cldm=#ccc.cldm 
                      and mjsyjl.mjbh=#ccc.mjbh and (mjzt='03' or mjzt='08') ) or
				  exists(select * from clshdnr where clshdnr.cldm=#ccc.cldm 
                      and clshdnr.ph=#ccc.mjbh and modalState=0 )
           then '03' else  '01' end as mjzt
 from #ccc
) as d
 order by rksj
drop table #ccc
drop table #ddd
if @@error<>0 set @result='00' else set @result='01' 
return
GO

-- ============================================================
-- dbo.look_new_innerStore  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================

CREATE PROCEDURE [dbo].[look_new_innerStore]
@wllb varchar(16),
@wldm varchar(30),
@startDate  varchar(10),
@endDate varchar(10),
@bmdm varchar(16),
@gysdm varchar(16),
@mergeStation int,
@result char(2) output 
as
--不用最终工序显示,用原始工序显示
set @result = '01'
 select 
 x.wlxh wldm,x.iLength,isnull(x.pmno,'') pmno,isnull(x.iColor,'') iColor,
 case when @mergeStation=1 then '' else  isnull(x.storePosition,'') end station,
 x.khdm,SUM(x.initQuantity) initQuantity,
   SUM(x.inQuantity) inQuantity,
   SUM(x.outQuantity) outQuantity,
   SUM(x.initQuantity+inQuantity-x.outQuantity) lastQuantity,
   case when SUM(x.initQuantity+inQuantity-x.outQuantity)=0 
        then null
        else ROUND(SUM(x.iWeight)/SUM(x.initQuantity+inQuantity-x.outQuantity),3)
   end singleWeight,
   case when SUM(x.initQuantity+inQuantity-x.outQuantity)=0
        then null
        else round(SUM(x.iWeight),2) 
   end lastWeight,'039' bmdm,d.khjc,b.wlmc,c.cllbmc,khjc bmmc
from 
(
--成品完工等于入库
select a.wldm wlxh,a.iLength,c.pmno pmno,rtrim(isnull(c.iColor,a.iColor)) iColor,a.storePosition,
   case when @gysdm='all' then '' else  b.khdm end khdm,
   sum(case when a.finishDate<@startDate then quantity else  0 end) initQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then  quantity else 0 end) inQuantity,
   0 outQuantity,
   SUM(case when a.finishDate>='2024-04-24' and a.finishDate<=@endDate  then a.weight else 0 end ) iWeight
from produceFinishDetails a 
  left join khddml b on a.wfddbh=b.wfddbh
  left join khddnr c on a.wfddbh= c.wfddbh and a.ddhc=c.cx
where a.finishDate>='2024-04-24'
  and ISNULL(a.cataImportBmdm,'')=isnull(a.cataOutputBmdm,'')
  and ISNULL(a.gydm,'')='06'
  and ISNULL(a.sourcePosition,'')=''
group by a.wldm,a.iLength,case when @gysdm='all' then '' else b.khdm end ,c.pmno,
rtrim(isnull(c.iColor,a.iColor)),a.storePosition
union all
--移库入
select a.wldm wlxh,a.iLength,c.pmno pmno,rtrim(isnull(c.iColor,a.iColor)) iColor,a.storePosition,
   case when @gysdm='all' then '' else  b.khdm end khdm,
   sum(case when a.finishDate<@startDate then quantity else  0 end) initQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then  quantity else 0 end) inQuantity,
   0 outQuantity,
   SUM(case when a.finishDate>='2024-04-24' and a.finishDate<=@endDate  then a.weight else 0 end ) iWeight
from produceFinishDetails a 
  left join khddml b on a.wfddbh=b.wfddbh
  left join khddnr c on a.wfddbh= c.wfddbh and a.ddhc=c.cx
where a.finishDate>='2024-04-24'
  and ISNULL(a.cataImportBmdm,'')=isnull(a.cataOutputBmdm,'')
  and ISNULL(a.gydm,'')='06'
  and ISNULL(a.sourcePosition,'')<>''
group by a.wldm,a.iLength,case when @gysdm='all' then '' else b.khdm end ,c.pmno,
rtrim(isnull(c.iColor,a.iColor)),a.storePosition
union all 
--移库出
select a.wldm wlxh,a.iLength,c.pmno pmno,rtrim(isnull(c.iColor,a.iColor)) iColor,a.sourcePosition,
   case when @gysdm='all' then '' else  b.khdm end khdm,
   sum(case when a.finishDate<@startDate then quantity else  0 end)*(-1) initQuantity,
   0 inQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then  quantity else 0 end)  outQuantity,
   SUM(case when a.finishDate>='2024-04-24' and a.finishDate<=@endDate  then a.weight else 0 end )*(-1) iWeight
from produceFinishDetails a 
  left join khddml b on a.wfddbh=b.wfddbh
  left join khddnr c on a.wfddbh= c.wfddbh and a.ddhc=c.cx
where a.finishDate>='2024-04-24'
  and ISNULL(a.cataImportBmdm,'')=isnull(a.cataOutputBmdm,'')
  and ISNULL(a.gydm,'')='06'
  and ISNULL(a.sourcePosition,'')<>''
group by a.wldm,a.iLength,case when @gysdm='all' then '' else b.khdm end ,c.pmno,
rtrim(isnull(c.iColor,a.iColor)),a.sourcePosition

union all
--成品调拨出库
select a.wldm wlxh,a.iLength,c.pmno pmno,isnull(c.iColor,a.iColor),a.storePosition,
   case when @gysdm='all' then '' else case when a.ddhc<=0 then '' else  b.khdm end end,
   SUM(case when a.finishDate<@startDate then quantity*(-1) else 0 end ) initQuantity,
   0 inQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then a.quantity else 0 end) outQuantity,
   SUM(case when a.finishDate>='2024-04-24' and a.finishDate<=@endDate then a.weight else 0 end*(-1)) iWeight
from produceFinishDetails a 
  left join khddml b on a.wfddbh=b.wfddbh
  left join khddnr c on a.wfddbh=c.wfddbh and a.ddhc=c.cx
where a.finishDate>='2024-04-24'
  and ISNULL(a.cataImportBmdm,'')<>isnull(a.cataOutputBmdm,'')
  and (ISNULL(a.gydm,'')='06') 
  and ISNULL(a.cataOutputBmdm,'')='039'
group by a.wldm,a.iLength
,case when @gysdm='all' then '' else case when a.ddhc<=0 then '' else  b.khdm end end,
c.pmno,isnull(c.iColor,a.iColor),a.storePosition
 
union all
--成品调拨入库
select a.wldm wlxh,a.iLength,c.pmno pmno,isnull(c.iColor,a.iColor),a.storePosition,
   case when @gysdm='all' then '' else b.khdm  end khdm,
   sum(case when a.finishDate<@startDate then quantity else 0 end ) initQuantity,
   SUM(case when a.finishDate>=@startDate and a.finishDate<=@endDate then  quantity else 0 end) inQuantity, 
   0 outQuanity,
   SUM(case when a.finishDate>='2024-04-24' and a.finishDate<=@endDate then a.weight else 0 end) iWeight
from produceFinishDetails a 
  left join khddml b on a.wfddbh=b.wfddbh
  left join khddnr c on a.wfddbh=c.wfddbh and a.ddhc=c.cx
where a.finishDate>='2024-04-24'
  and ISNULL(a.cataImportBmdm,'')<>isnull(a.cataOutputBmdm,'')
  and (ISNULL(a.cataImportBmdm,'')='039')
group by a.wldm,a.iLength,case when @gysdm='all' then '' else  b.khdm end,
c.pmno,isnull(c.iColor,a.iColor),a.storePosition
union all
--销售
select a.wldm wlxh,a.iLength,isnull(d.pmno,'') pmno,isnull(d.iColor,a.iColor),isnull(e.storePosition,'') station,
  case when @gysdm='all' then '' else  isnull(b.khdm,c.khdm) end khdm,
  sum(case when c.fhrq<@startDate then isnull(e.hssl,a.hssl)*case when isnull(c.thbs,0)=1 then 1 else -1 end else 0 end ) initQuantity,
  SUM( case when c.fhrq>=@startDate and c.fhrq<=@endDate 
            then isnull(e.hssl,a.hssl)*case when isnull(c.thbs,0)=1 then 1 else 0 end
            else 0
       end) inQuantity ,
  SUM(case when c.fhrq>=@startDate and c.fhrq<=@endDate 
            then isnull(e.hssl,a.hssl)*case when isnull(c.thbs,0)=0 then 1 else 0 end
            else 0
      end) outQuantity,
  SUM(
      case when c.fhrq>='2024-04-24' and c.fhrq<=@endDate 
           then isnull(e.fhsl,a.fhsl)*case when isnull(c.thbs,0)=1 then 1 else -1 end
           else 0
      end
      ) iWeight 
from xsfhdnr a 
  left join khddml b on a.ddbh=b.wfddbh
  left join xsfhdml c on a.xsfhdh=c.xsfhdh
  left join khddnr d on  a.ddbh=d.wfddbh and a.ddhc=d.cx
  left join xsfhdFlow e on a.xsfhdh=e.xsfhdh and a.cx=e.cx
where c.bmdm='039'
  and c.fhrq>='2024-04-24'
  and ISNULL(e.storePosition,'')<>''
  and isnull(e.storePosition,'')<>'车间-直发'
group by a.wldm,a.iLength,case when @gysdm='all' then '' else  isnull(b.khdm,c.khdm) end,
isnull(d.pmno,''),isnull(d.iColor,a.iColor),isnull(e.storePosition,'')
) as x left join pubkhxx d on x.khdm=d.khdm
       ,wlmz b,pubcllb c
where x.wlxh=b.wlxh
and b.wllb=c.cllbdm 
and ISNULL(x.iLength,0)<>1
--and x.khdm=d.khdm
and (case when @wllb='' then '' else  b.wllb end =@wllb )
and (case when @wldm='' then '' else  x.wlxh end like '%'+@wldm+'%')
and (case when @gysdm='' or @gysdm='all' then @gysdm else  x.khdm end =@gysdm)
group by x.wlxh,x.iLength,x.khdm,d.khjc,b.wlmc,c.cllbmc,isnull(x.pmno,''),
  isnull(x.iColor,''),case when @mergeStation=1 then '' else  isnull(x.storePosition,'') end
order by len(x.wlxh),x.wlxh,isnull(x.pmno,''),x.iLength,x.khdm       
if @@error<>0  set @result='00'      
GO

-- ============================================================
-- dbo.look_new_yfzkmxz  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================
CREATE PROCEDURE [dbo].[look_new_yfzkmxz]
@kjqj varchar(6),
@khdm varchar(16),
@wllx  varchar(2),
@result varchar(2) output
AS
--declare @kjqj char(6)
--declare @khdm char(16)
--declare @wllx char(2)
--set @wllx='02'
--set @khdm='001-106'
--set @kjqj='200403'
declare @startfk datetime
declare @starttime datetime
declare @endtime datetime
select @startfk=msxx from pubdmxx where lb='STARTYFK'
select @starttime=ksrq,@endtime=jsrq from kjqj where qj=@kjqj

--期初余额
select zy,fssj,khdm,khjc,qcye,qcwkpje,cgje,fkje,kpje,feeFlag,PayAmount,paydate,sourceType, docId  from (
--期初余额
select '期初余额' zy,cast('2021-01-31' as datetime) as fssj,yfkqcye.khdm,pubkhxx.khjc  khjc,
       yfkqcye.zmye qcye,yfkqcye.wjsye qcwkpje,
       null cgje,null fkje,
       round(ykpje,2) -
       (select isnull(SUM(ob.Amount),0) 
          from outDoBillDet ob,outDoBillCata cob 
          where ob.billNO=cob.billNO
                and  rtrim(isnull(ob.sourceBillNo,''))=''
               -- and ob.sourceBillRow=clshdnr.cx
                and ob.sourceType=4
                and yfkqcye.khdm= cob.billKhdm
                and cob.bookDate>@endtime) kpje,
       0 feeFlag,
       ISNULL(yfkqcye.payAmount,0) payAmount,'2021-02-01' paydate, 4 sourceType,'' docId 
from yfkqcye
     left join pubkhxx on yfkqcye.khdm=pubkhxx.khdm
where (@startfk<@starttime)
    and (yfkqcye.khdm=@khdm or @khdm='')
--委外开票开票数抵扣
union all
select '费用'+a.docBillNo+','+
  cast(DATEPART(yyyy,a.billDate) as varchar)+'-'+
  cast(DATEPART(mm,a.billDate) as varchar)+'-'+
  cast(DATEPART(dd,a.billDate) as varchar)  zy,
  isnull(a.bookDate,a.billDate) fssj,a.billKhdm,b.khjc,
null  qcye,null qcwkpje,
SUM(case when isnull(c.sourceType,0)=0 then c.Amount else 0 end)  cgje,null fkje, 
sum(c.Amount) kpje,a.feeFlag,
case when GETDATE()>= a.payDate then  sum(c.Amount) else null end PayAmount,
payDate,-1 sourceType,'' docId  
from outDoBillDet c,outDoBillCata a
   left join pubkhxx b on a.billKhdm=b.khdm
where isnull(a.bookDate,a.billDate) > '2021-01-31'
     and  isnull(a.bookDate,a.billDate) <=@endtime 
     and (a.billKhdm=@khdm or @khdm='') 
     and ISNULL(c.sourceType,0)=0   
     and c.billNO=a.billNO
group by a.docBillNo,a.billDate,a.bookDate,a.billKhdm,b.khjc,a.feeFlag,a.payDate     
--委外出库结算金额,非直发
union all
select '委外出:'+a.djbh+','+a.jsNote zy,b.fsrq fssj,
 b.gysdm  khdm,c.khjc,
null  as qcye,null qcwkpje,
sum(a.jssl*a.jsdj) cgje,null fkje,
 null kpje,0 feeFlag,null payAmount,null payDate,6 sourceType,a.djbh docId 
from  outDoCkdCata b,pubkhxx c,outDoCkDetails a
    left join pubgyxx d on a.gydm = d.gydm and a.gydm is not null
    left join pubclxx f on a.cldm=f.cldm and isnull(a.isMaterialFlag,0)=1
where  a.djbh = b.djbh
       and isnull(b.outDeliveryFlag,0)=0
       and b.gysdm  = c.khdm
       and ISNULL(a.jsjl,0)<>0
       and b.fsrq > '2021-01-31'
       and b.fsrq <=@endtime 
       and ( b.gysdm=@khdm or @khdm='')
group by a.djbh,a.jsNote,b.fsrq,b.gysdm,c.khjc       
--委外出库结算金额,直发
union all
select '委外出:'+a.djbh+','+a.jsNote zy,b.fsrq fssj,
case when isnull(a.jsdj,0)<0 then b.gysdm else b.deliveryGysdm end khdm,c.khjc,
null  as qcye,null qcwkpje,
sum(a.jssl*a.jsdj) cgje,null fkje,
null kpje,0 feeFlag,
null payAmount,null payDate,7 sourceType,a.djbh docId 
from  outDoCkdCata b,pubkhxx c,outDoCkDetails a
    left join pubgyxx d on a.gydm = d.gydm and a.gydm is not null
    left join pubclxx f on a.cldm=f.cldm and isnull(a.isMaterialFlag,0)=1
where  a.djbh = b.djbh 
       and isnull(b.outDeliveryFlag,0)=1
       and case when isnull(a.jsdj,0)<0 then b.gysdm else b.deliveryGysdm end = c.khdm
       and ISNULL(a.jsjl,0)<>0
       and b.fsrq > '2021-01-31'
       and b.fsrq <=@endtime 
       and (case when isnull(a.jsdj,0)<0 then b.gysdm else b.deliveryGysdm end=@khdm or @khdm='') 
group by a.djbh,a.jsNote,b.fsrq,case when isnull(a.jsdj,0)<0 then b.gysdm else b.deliveryGysdm end,c.khjc                     
--委外入库
union all
select '委外入:'+b.djbh zy,b.fsrq fssj,
b.gysdm khdm,c.khjc,
null  as qcye,null qcwkpje,
case when ISNULL(b.kpje,0)<>0 then sum(ROUND(a.jssl*a.jsdj,2)) else  sum(a.jssl*a.jsdj) end cgje,null fkje,
b.kpje - (select isnull(SUM(ob.Amount),0) 
          from outDoBillDet ob,outDoBillCata cob 
          where ob.billNO=cob.billNO
                and  ob.sourceBillNo=b.djbh
                and ob.sourceType=1
                and cob.bookDate>@endtime) kpje 

,0 feeFlag,
null payAmount,null payDate,1 sourceType,b.djbh docId 
from outDoRkdCata b,pubkhxx c,outDoRkDetails a
where  a.djbh = b.djbh 
       and b.gysdm = c.khdm
       and ISNULL(a.jsjl,0)<>0
       and b.fsrq > '2021-01-31'
       and (b.gysdm=@khdm or @khdm='')  
       and b.fsrq<=@endtime  
group by b.djbh,b.fsrq,b.gysdm,c.khjc,b.kpje
 
        

      
               
union all
select '材料采购'+case when ISNULL(clrkdml.returnFlag,0)=1 then '[退货]' else ''+':' end+clrkdml.rkdh zy,
clrkdml.rksj fssj,
clrkdml.kpkhdm  khdm, pubkhxx.khjc khjc,
null as qcye,null qcwkpje,
sum(round(clrkdnr.sl*clrkdnr.dj,2)*case when ISNULL(clrkdml.returnFlag,0)=1 then -1 else 1 end) cgje,null fkje,
clrkdml.kpje-
(select isnull(SUM(ob.Amount),0) 
          from outDoBillDet ob,outDoBillCata cob 
          where ob.billNO=cob.billNO
                and  ob.sourceBillNo=clrkdml.rkdh
                and ob.sourceType=2
                and cob.bookDate>@endtime)
 kpje,

0 feeFlag,
null payAmount,null payDate,2 sourceType,clrkdml.rkdh docId 
from clrkdml
      left join clrkdnr on clrkdml.rkdh = clrkdnr.rkdh
      left join pubkhxx on clrkdml.gysdm=pubkhxx.khdm
      left join pubygxx on clrkdml.jsr=pubygxx.ygdm
where clrkdml.rkly='01' 
 and clrkdml.rksj>@startfk 
 and (@startfk<@starttime) 
 and clrkdml.rksj<=@endtime
 and clrkdml.rksj>='2021-02-01'
 and (clrkdml.kpkhdm=@khdm or @khdm='')
 group by '材料采购'+case when ISNULL(clrkdml.returnFlag,0)=1 then '[退货]' else ''+':' end+clrkdml.rkdh ,
 clrkdml.rksj,clrkdml.kpkhdm,pubkhxx.khjc,clrkdml.kpje,clrkdml.rkdh 
--模具 
union all
select '模具采购:'+clshdml.shdh zy,
clshdml.rksj fssj,
clshdml.gysdm  khdm, pubkhxx.khjc khjc,
null as qcye,null qcwkpje,
sum(clshdnr.sl*clshdnr.dj) cgje,null fkje,
sum(clshdnr.ykpje
   )-
-(select isnull(SUM(ob.Amount),0) 
          from outDoBillDet ob,outDoBillCata cob 
          where ob.billNO=cob.billNO
                and  ob.sourceBillNo=clshdml.shdh
               -- and ob.sourceBillRow=clshdnr.cx
                and ob.sourceType=3
                and cob.bookDate>@endtime) kpje,0 feeFlag,
null payAmount,null payDate,2 sourceType,clshdml.shdh docId 
from clshdml
      left join clshdnr on clshdml.shdh = clshdnr.shdh
      left join pubkhxx on clshdml.gysdm=pubkhxx.khdm
      left join pubygxx on clshdml.jsr=pubygxx.ygdm
where  clshdml.rksj>@startfk 
 and clshdml.rksj>='2018-08-01'
 and (@startfk<@starttime) 
 and clshdml.rksj<=@endtime
 and clshdml.rksj>='2021-02-01'
 and (clshdml.gysdm=@khdm or @khdm='')
 group by '模具采购:'+clshdml.shdh ,
 clshdml.rksj,clshdml.gysdm,pubkhxx.khjc,clshdml.shdh  
--付款余额
union all
select case when a.outputBankAccNumber is not null then '付款:' else '来款:' end
  +a.pjid+','+a.detail zy,a.fsrq  fssj,a.khdm,b.khjc,
null as qcye,null qcwkpje,null cgje,
case when a.outputBankAccNumber is not null then a.je else a.je*(-1) end fkje,null kpje,
0 feeFlag,null payAmount,a.fsrq paydate,-2 sourceType,'' docId 
from hkhl a
     left join pubkhxx b on a.khdm=b.khdm and a.khdm is not null
     left join pubygxx c on a.zdr=c.ygdm
where  (@startfk<@starttime) 
       and a.fsrq>@startfk 
       and a.khdm is not null
       and a.fsrq<=@endtime
       and a.fsrq>='2021-02-01'      
    --   and ( b.khlb='02' or  (b.khlb='03' and isnull(b.accType,0)=0))
       and ((a.khdm=@khdm and a.khdm is not null) or @khdm='')
       and ISNULL(b.nonAccFlag,0)<>1
       and ISNULL(a.wllx,'01')='02'
--往来调整
union all
select '调整：('+rtrim(isnull(pubdmxx.msxx,'--'))+')'
       +rtrim(yfwlztz.bz)
    zy,
   yfwlztz.zdrq  fssj, 
   pubkhxx.khdm  khdm,pubkhxx.khjc  khjc,
   null as qcye,null qcwkpje,yfwlztz.je cgje,null fkje,
   yfwlztz.je-
   (select isnull(SUM(ob.Amount),0) 
          from outDoBillDet ob,outDoBillCata cob 
          where ob.billNO=cob.billNO
                and  ob.sourceBillNo=yfwlztz.djid
               -- and ob.sourceBillRow=clshdnr.cx
                and ob.sourceType=5
                and cob.bookDate>@endtime)
   
    kpje,
   0 feeFlag,null payAmount,null payDate,
   5 sourceType,djid docId 
from yfwlztz
     left join pubkhxx on yfwlztz.khdm=pubkhxx.khdm
     left join pubygxx on yfwlztz.khdm=pubygxx.ygdm
     left join pubdmxx on pubdmxx.id=yfwlztz.yy and pubdmxx.lb='YFWLZDZYY'
where yfwlztz.zdrq<=@endtime 
      and yfwlztz.zdrq>@startfk
      and (yfwlztz.khdm=@khdm or @khdm='')
      and ISNULL(pubkhxx.nonAccFlag,0)<>1
      and yfwlztz.zdrq > '2021-01-31'  
) as c order by fssj
if @@error<>0 set @result='00' else set @result='01'
return

GO

-- ============================================================
-- dbo.look_new_yjzy  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================


CREATE PROCEDURE [dbo].[look_new_yjzy]
@mhyes varchar(1),
@cldm  varchar(30),
@ckdm varchar(16),
@startDate datetime,
@endDate datetime,
@result char(2) output 
as
select fssj,bz ,cldm,clmc,
    qcsl,qchssl,qcje,
    fcsl,fchssl,fcje,
    rksl,rkhssl, rkje,
    round(kcsl,2) kcsl,round(kchssl,2) kchssl,
    ROUND(outDokcsl,2) outDokcsl,ROUND(outDokchssl,2) outDokchssl,
    qcje+rkje-fcje kcje,cast(xgdj as varchar(15)) xgdj 
from (
   SELECT @startDate AS FSSJ,'期初库存' as bz,'' cldm,'' clmc,
                   round(sum(isnull(bb.qcsl,0)-isnull(bb.fcsl,0)+isnull(bb.rksl,0)),2) qcsl,
                   round(sum(isnull(bb.qchssl,0)+isnull(bb.rkhssl,0)-isnull(bb.fchssl,0)),2) qchssl,
                   round(sum(isnull(bb.qcje,0)+isnull(bb.rkje,0)-isnull(bb.fcje,0)),2) qcje,
                   null fcsl,null fchssl,null fcje,
                   null rksl,null rkhssl,null rkje,
                   round(sum(isnull(bb.qcsl,0)-isnull(bb.fcsl,0)+isnull(bb.rksl,0)+ISNULL(bb.outDoKcsl,0)),2)  kcsl,
                   round(sum(isnull(bb.qchssl,0)+isnull(bb.rkhssl,0)-isnull(bb.fchssl,0)+ISNULL(bb.outDoKchssl,0)),2) kchssl,
                   ROUND(SUM(bb.outDoKcsl),2) outDokcsl,
                   ROUND(SUM(bb.outDoKchssl),2) outDoKchssl,
                   0.0000000 xgdj
 from (
   --期初数据
   select null as fssj,'期初库存' as bz ,pubclxx1.cldm,pubclxx1.clmc,
    isnull(clpdbml.bykcgrsl,0)   as qcsl,
    isnull(clpdbml.hssl,0) qchssl,isnull(clpdbml.bykcgrje,0) as qcje,
    0 as fcsl,0 as fchssl,0 as fcje,
    0 as rksl,0 as rkhssl,0 as rkje,
    0 outDoKcsl,0 outDoKchssl
    from ( pubclxx as pubclxx1 
      left join  clpdbml 
       on pubclxx1.cldm=clpdbml.cldm and (clpdbml.bmdm=@ckdm or @ckdm=''))
      where pubclxx1.cldm=@cldm or ( @mhyes<>'0' and pubclxx1.cldm like '%'+ltrim(rtrim(@cldm))+'%')
  union all
  --出库数据
  select clckdnr.lysj as fssj,'出库单据号:'+rtrim(clckdnr.ckdh)+'经手人:'+rtrim(pubygxx1.ygxm) as bz,pubclxx.cldm,pubclxx.clmc,
    0 as qcsl,0 as qchssl,0 as qcje,
    case when isnull(clckdml.returnFlag,0)=0 then 1 else -1 end * clckdnr.sl as fcsl,
    case when isnull(clckdml.returnFlag,0)=0 then 1 else -1 end * clckdnr.hssl as fchssl,
    case when isnull(clckdml.returnFlag,0)=0 then 1 else -1 end * clckdnr.csj as fcje,
    0 as rksl,0 as rkhssl,0 as rkje,0 outDoKcsl,0 outDoKchssl
    from ((( pubclxx left join  clckdnr on pubclxx.cldm=clckdnr.cldm and (clckdnr.ckbmdm=@ckdm or @ckdm=''))
          left join clckdml on clckdml.ckdh=clckdnr.ckdh and clckdnr.ckbmdm=clckdml.ckbmdm)  
          left join pubygxx as pubygxx1 on pubygxx1.ygdm=clckdml.lxrdm)
      where ( pubclxx.cldm=@cldm or ( @mhyes<>'0' and pubclxx.cldm like '%'+ltrim(rtrim(@cldm))+'%')) 
      and clckdnr.lysj is not null and clckdnr.lysj<@startDate
      and clckdnr.ckbmdm in ('020502','020503','020506')
  union all
  --入库数据
  select clrkdml.rksj as fssj,'入库单号：'+rtrim(clrkdnr.rkdh)+'经手人:'+rtrim(pubygxx2.ygxm) as bz,pubclxx2.cldm ,pubclxx2.clmc, 
    0 as qcsl,0 as qchssl,0 as qcje,
    0 as fcsl,0 as fchssl,0 as fcje,
    case when ISNULL(clrkdml.returnFlag,0) =0 then 1 else -1 end * clrkdnr.sl as rksl,
    case when ISNULL(clrkdml.returnFlag,0) =0 then 1 else -1 end * clrkdnr.hssl as rkhssl,
    case when ISNULL(clrkdml.returnFlag,0) =0 then 1 else -1 end * clrkdnr.csj as rkje,0 outDoKcsl,0 outDoKchssl
              from ((( pubclxx as pubclxx2 left join  clrkdnr on pubclxx2.cldm=clrkdnr.cldm )
                      left join clrkdml on clrkdml.rkdh=clrkdnr.rkdh and (clrkdnr.dfck=@ckdm or @ckdm='') and clrkdnr.rkly=clrkdml.rkly)
                      left join pubygxx as pubygxx2 on pubygxx2.ygdm=clrkdml.jsr)
      where (pubclxx2.cldm=@cldm or ( @mhyes<>'0' and pubclxx2.cldm like '%'+ltrim(rtrim(@cldm))+'%') )
        and clrkdml.rksj is not null 
        and clrkdml.rksj<@startDate
        and clrkdnr.dfck in ('020502','020503','020506')
  union all
  --入库数据（调进）
  select clckdnr.lysj as fssj,'出库(调拨)单据号:'+rtrim(clckdnr.ckdh)+'经手人:'+rtrim(pubygxx1.ygxm) as bz,pubclxx.cldm,pubclxx.clmc,
    0 as qcsl,0 as qchssl,0 as qcje,
    0 as fcsl,0 as fchssl,0 as fcje,
    case when isnull(clckdml.returnFlag,0)=0 then 1 else -1 end *clckdnr.sl  rksl,
     case when isnull(clckdml.returnFlag,0)=0 then 1 else -1 end *clckdnr.hssl rkhssl, 
     case when isnull(clckdml.returnFlag,0)=0 then 1 else -1 end *clckdnr.csj as rkje,0 outDoKcsl,0 outDoKchssl
    from ((( pubclxx left join  clckdnr on pubclxx.cldm=clckdnr.cldm)
            left join clckdml on clckdml.ckdh=clckdnr.ckdh and clckdnr.ckbmdm=clckdml.ckbmdm )
            left join pubygxx as pubygxx1 on pubygxx1.ygdm=clckdml.lxrdm)
      where  ( clckdml.lybmdm=@ckdm or @ckdm='') 
      and ( pubclxx.cldm=@cldm or ( @mhyes<>'0' and pubclxx.cldm like '%'+ltrim(rtrim(@cldm))+'%') )
      and clckdnr.lysj is not null
      and clckdnr.lysj<@startDate
      and clckdml.lybmdm in ('020502','020503','020506')
  union all
  --销售数据
  select xsfhdml.fhrq as fssj,'发货(发出)单据号:'+rtrim(xsfhdml.xsfhdh)+'经手人:'+rtrim(pubygxx.ygxm) as bz,pubclxx.cldm,pubclxx.clmc,
     0 as qcsl, 0 as qchssl,0 as qcje,
     case when isnull(pubclxx.dfms,0)=0 then  xsfhdnr.fhsl else xsfhdnr.hssl end  as fcsl,
     case when isnull(pubclxx.dfms,0)=0 then xsfhdnr.hssl else xsfhdnr.fhsl end as fchssl,0 as fcje,
     0 as rksl,0 as rkhssl,0 as rkje,0 outDoKcsl,0 outDoKchssl
     from (((xsfhdnr left join xsfhdml on xsfhdnr.xsfhdh=xsfhdml.xsfhdh)
                  left join pubygxx on pubygxx.ygdm=xsfhdml.jsrdm)
                  left join pubclxx on pubclxx.cldm=xsfhdnr.wldm)
     where xsfhdml.thbs='0' 
       and (ltrim(xsfhdml.bmdm)=ltrim(@ckdm) or  @ckdm='')
       and xsfhdml.fhrq<@startDate 
       and ( xsfhdnr.wldm=@cldm or ( @mhyes<>'0' 
       and xsfhdnr.wldm like '%'+ltrim(rtrim(@cldm))+'%'))
       and xsfhdml.bmdm  in ('020502','020503','020506')
  union all
  --销售退货入库数据
  select xsfhdml.fhrq as fssj,'发货(退回)单据号:'+rtrim(xsfhdml.xsfhdh)+'经手人:'+rtrim(pubygxx.ygxm) as bz,pubclxx.cldm,pubclxx.clmc,
     null as qcsl, null as qchssl,null as qcje,
     null as fcsl,null as fchssl,null as fcje,
     xsfhdnr.fhsl  as rksl,xsfhdnr.hssl as rkhssl,null as rkje,0 outDoKcsl,0 outDoKchssl
     from (((xsfhdnr left join xsfhdml on xsfhdnr.xsfhdh=xsfhdml.xsfhdh)
                  left join pubygxx on pubygxx.ygdm=xsfhdml.jsrdm)
                  left join pubclxx on pubclxx.cldm=xsfhdnr.wldm)
     where xsfhdml.thbs='1' and (ltrim(xsfhdml.bmdm)=ltrim(@ckdm) or @ckdm='' ) 
     and xsfhdml.fhrq<@startDate
     and( xsfhdnr.wldm=@cldm or ( @mhyes<>'0' 
     and xsfhdnr.wldm like '%'+ltrim(rtrim(@cldm))+'%'))
     and xsfhdml.bmdm  in ('020502','020503','020506')
  --外协发出
  union all
  select outDoCkdCata.fsrq as fssj,'发:'+pubkhxx.khjc+'，单据号:'+rtrim(outDoCkdCata.djbh)+'经手人:'+rtrim(pubygxx.ygxm) as bz,pubclxx.cldm,pubclxx.clmc,
     null as qcsl, null as qchssl,null as qcje,
     case when ISNULL(pubclxx.dfms,0)=0 then outDoCkDetails.iQuantity else  outDoCkDetails.iWeight end  as fcsl,
     case when ISNULL(pubclxx.dfms,0)=0 then outDoCkDetails.iWeight else outDoCkDetails.iQuantity end  as fchssl,null as fcje,
     null  as rksl, null as rkhssl,null as rkje,
     case when ISNULL(pubclxx.dfms,0)=0 then outDoCkDetails.iQuantity else  outDoCkDetails.iWeight end  as outDokcsl,
     case when ISNULL(pubclxx.dfms,0)=0 then outDoCkDetails.iWeight else outDoCkDetails.iQuantity end  as outDokcHssl
     from outDoCkdCata left join outDoCkDetails on outdockdcata.djbh=outDoCkDetails.djbh
                  left join pubygxx on pubygxx.ygdm=outDoCkdCata.zdrdm
                  left join pubclxx on pubclxx.cldm=outDoCkDetails.cldm
                  left join pubkhxx on outDoCkdCata.gysdm = pubkhxx.khdm
     where outDoCkDetails.isMaterialFlag=1
           and (ltrim(outDoCkdCata.bmdm)=ltrim(@ckdm) or @ckdm='')
           and outDoCkdCata.fsrq<@startDate 
           and( outDoCkDetails.cldm=@cldm or ( @mhyes<>'0'
           and outDoCkDetails.cldm like '%'+ltrim(rtrim(@cldm))+'%'))
           and outDoCkdCata.bmdm in ('020502','020503','020506')
  --外协入库
  union all
  select outDoRkdCata.fsrq as fssj,'发:'+pubkhxx.khjc+'，单据号:'+rtrim(outDoRkdCata.djbh)+'经手人:'+rtrim(pubygxx.ygxm) as bz,pubclxx.cldm,pubclxx.clmc,
     null as qcsl, null as qchssl,null as qcje,
     null as fcsl,null as fchssl,null as fcje,
     case when ISNULL(pubclxx.dfms,0)=0 then outDoRkDetails.iQuantity else outDoRkDetails.iWeight end  as rksl,
     case when ISNULL(pubclxx.dfms,0)=0 then outDoRkDetails.iWeight else outDoRkDetails.iQuantity end as rkhssl,
     case when isnull(outDoRkDetails.jsjl,0)=1 
          then outDoRkDetails.iQuantity 
          else outDoRkDetails.iWeight 
     end*ISNULL(outDoRkDetails.jsdj/1.1300,0)  rkje,
     case when ISNULL(pubclxx.dfms,0)=0 then outDoRkDetails.iQuantity else outDoRkDetails.iWeight end*(-1)  as outDokcsl,
     case when ISNULL(pubclxx.dfms,0)=0 then outDoRkDetails.iWeight else outDoRkDetails.iQuantity end*(-1) as outDokcHssl
     from outDoRkdCata  left join outDoRkDetails on outDoRkdCata.djbh=outDoRkDetails.djbh
                  left join pubygxx on pubygxx.ygdm=outDoRkdCata.zdrdm
                  left join pubclxx on pubclxx.cldm=outDoRkDetails.cldm
                  left join pubkhxx on outDoRkdCata.gysdm = pubkhxx.khdm
     where outDoRkDetails.isMaterialFlag=1
           and ( ltrim(outDoRkdCata.bmdm)=ltrim(@ckdm) or @ckdm='') 
           and outDoRkdCata.fsrq<@startDate
           and( outDoRkDetails.cldm=@cldm or ( @mhyes<>'0' and outDoRkDetails.cldm like '%'+ltrim(rtrim(@cldm))+'%'))
           and outDoRkdCata.bmdm in ('020502','020503','020506')
  ) as bb
--期初结束
union all
--出库数据
select clckdnr.lysj as fssj,
     case when isnull(clckdml.returnFlag,0)=0 then '出库单号:' else '退库,出库单号:' end 
       +rtrim(clckdnr.ckdh)+'经手人:'+rtrim(isnull(pubygxx1.ygxm,'')) as bz,pubclxx.cldm,pubclxx.clmc,
     null as qcsl, null as qchssl,null as qcje,
     case when isnull(clckdml.returnFlag,0)=0 then 1 else -1 end * clckdnr.sl as fcsl,
     case when isnull(clckdml.returnFlag,0)=0 then 1 else -1 end * clckdnr.hssl as fchssl,
     case when isnull(clckdml.returnFlag,0)=0 then 1 else -1 end * clckdnr.csj as fcje,
     null as rksl, null as rkhssl,null as rkje,
     null as kcsl,null as kchssl, 0 outDoKcsl,0 outDoKchssl,
     case when ISNULL(clckdnr.sl,0)=0 then 0 else  cast(clckdnr.csj/clckdnr.sl as decimal(15,8)) end xgdj
    from ((( pubclxx left join  clckdnr on pubclxx.cldm=clckdnr.cldm and( clckdnr.ckbmdm=@ckdm or @ckdm=''))
            left join clckdml on clckdnr.ckdh=clckdml.ckdh and clckdnr.ckbmdm=clckdml.ckbmdm) 
            left join pubygxx as pubygxx1 on pubygxx1.ygdm=clckdml.lxrdm)
      where (pubclxx.cldm=@cldm  or ( @mhyes<>'0'
             and pubclxx.cldm like '%'+ltrim(rtrim(@cldm))+'%') ) 
             and clckdnr.lysj is not null and clckdnr.lysj<=@endDate and clckdnr.lysj>=@startDate
             and  clckdnr.ckbmdm in ('020502','020503','020506')
union all
--入库数据
select clrkdml.rksj as fssj,
     case when isnull(clrkdml.returnFlag,0)=0 then '' else '退货：' end +'入库单号：'+rtrim(clrkdnr.rkdh)+'经手人:'+rtrim(pubygxx2.ygxm) as bz,pubclxx2.cldm ,pubclxx2.clmc, 
     null as qcsl,null as qchssl, null as qcje,
     null as fcsl, null as fchssl,null as fcje,
     case when isnull(clrkdml.returnFlag,0)=0 then 1 else -1 end * clrkdnr.sl as rksl,
     case when isnull(clrkdml.returnFlag,0)=0 then 1 else -1 end * clrkdnr.hssl as rkhssl,
     case when isnull(clrkdml.returnFlag,0)=0 then 1 else -1 end * clrkdnr.csj as rkje, 
     null as kcsl,null as kchssl, 0 outDoKcsl,0 outDoKchssl,
     case when ISNULL(clrkdnr.sl,0)=0 then 0 else  cast(clrkdnr.csj/clrkdnr.sl as decimal(15,8)) end xgdj
              from ((( pubclxx as pubclxx2 left join  clrkdnr on pubclxx2.cldm=clrkdnr.cldm )
                      left join clrkdml on clrkdnr.rkdh=clrkdml.rkdh and ( clrkdnr.dfck=@ckdm or @ckdm='') and clrkdnr.rkly=clrkdml.rkly)
                      left join pubygxx as pubygxx2 on pubygxx2.ygdm=clrkdml.jsr)
      where (pubclxx2.cldm=@cldm or ( @mhyes<>'0' 
            and pubclxx2.cldm like '%'+ltrim(rtrim(@cldm))+'%') )
            and clrkdml.rksj is not null and clrkdml.rksj<=@endDate and clrkdml.rksj>=@startDate
            and  clrkdnr.dfck in ('020502','020503','020506')
union all
--入库数据（产品调拨）
select clckdnr.lysj as fssj,'(调进)来自对方出单据号:'+rtrim(clckdnr.ckdh)+'经手人:'+rtrim(pubygxx1.ygxm) as bz,pubclxx.cldm,pubclxx.clmc,
     null as qcsl, null as qchssl,null as qcje,
     null  as fcsl,null as fchssl,null as fcje,
     case when isnull(clckdml.returnFlag,0)=0 then 1 else -1 end *clckdnr.sl  rksl,
     case when isnull(clckdml.returnFlag,0)=0 then 1 else -1 end *clckdnr.hssl rkhssl, 
     case when isnull(clckdml.returnFlag,0)=0 then 1 else -1 end *clckdnr.csj as rkje,
     null as kcsl,null as kchssl, 0 outDoKcsl,0 outDoKchssl,
     case when ISNULL(clckdnr.sl,0)=0 then 0 else  cast(clckdnr.csj/clckdnr.sl as decimal(15,8)) end xgdj
    from ((( pubclxx left join  clckdnr on pubclxx.cldm=clckdnr.cldm)
             left join clckdml on clckdml.ckdh=clckdnr.ckdh and clckdnr.ckbmdm=clckdml.ckbmdm )
            left join pubygxx as pubygxx1 on pubygxx1.ygdm=clckdml.lxrdm)
      where  (clckdml.lybmdm=@ckdm or @ckdm='' ) and (pubclxx.cldm=@cldm or ( @mhyes<>'0' 
           and pubclxx.cldm like '%'+ltrim(rtrim(@cldm))+'%')) 
           and  clckdnr.lysj is not null  
           and clckdnr.lysj<=@endDate and clckdnr.lysj>=@startDate
           and  clckdml.lybmdm in ('020502','020503','020506')
union all
--销售数据
select xsfhdml.fhrq as fssj,'发货(发出)单据号:'+rtrim(xsfhdml.xsfhdh)+'经手人:'+rtrim(pubygxx.ygxm) as bz,pubclxx.cldm,pubclxx.clmc,
     null as qcsl, null as qchssl,null as qcje,
     case when isnull(pubclxx.dfms,0)=0 then   xsfhdnr.fhsl else xsfhdnr.hssl end as fcsl,
     case when isnull(pubclxx.dfms,0)=0 then   xsfhdnr.hssl else xsfhdnr.fhsl end as fchssl,null as fcje,
     null  as rksl,null as rkhssl,null as rkje,
     null as kcsl,null as kchssl, 0 outDoKcsl,0 outDoKchssl,0 xgdj
     from (((xsfhdnr left join xsfhdml on xsfhdnr.xsfhdh=xsfhdml.xsfhdh)
                  left join pubygxx on pubygxx.ygdm=xsfhdml.jsrdm)
                  left join pubclxx on pubclxx.cldm=xsfhdnr.wldm)
     where xsfhdml.thbs='0' 
        and (ltrim(xsfhdml.bmdm)=ltrim(@ckdm) or @ckdm='') 
        and xsfhdml.fhrq<=@endDate and xsfhdml.fhrq>=@startDate
        and( xsfhdnr.wldm=@cldm or ( @mhyes<>'0' 
        and xsfhdnr.wldm like '%'+ltrim(rtrim(@cldm))+'%'))
        and  xsfhdml.bmdm in ('020502','020503','020506')
union all
--销售退货入库数据
select xsfhdml.fhrq as fssj,'销售退回单据号:'+rtrim(xsfhdml.xsfhdh)+'经手人:'+rtrim(pubygxx.ygxm) as bz,pubclxx.cldm,pubclxx.clmc,
     null as qcsl, null as qchssl,null as qcje,
     null as fcsl,null as fchssl,null as fcje,
     xsfhdnr.fhsl  as rksl,xsfhdnr.hssl as rkhssl,null as rkje,
     null as kcsl,null as kchssl, 0 outDoKcsl,0 outDoKchssl,0 xgdj
     from (((xsfhdnr left join xsfhdml on xsfhdnr.xsfhdh=xsfhdml.xsfhdh)
                  left join pubygxx on pubygxx.ygdm=xsfhdml.jsrdm)
                  left join pubclxx on pubclxx.cldm=xsfhdnr.wldm)
     where xsfhdml.thbs='1' 
           and (ltrim(xsfhdml.bmdm)=ltrim(@ckdm) or @ckdm='') 
           and xsfhdml.fhrq<=@endDate and xsfhdml.fhrq>=@startDate
           and( xsfhdnr.wldm=@cldm or ( @mhyes<>'0' and xsfhdnr.wldm like '%'+ltrim(rtrim(@cldm))+'%'))
           and  xsfhdml.bmdm in ('020502','020503','020506')
--外协发出
union all
select outDoCkdCata.fsrq as fssj,'发外协:'+pubkhxx.khjc+'，单据号:'+rtrim(outDoCkdCata.djbh)+'经手人:'+rtrim(pubygxx.ygxm) as bz,pubclxx.cldm,pubclxx.clmc,
     null as qcsl, null as qchssl,null as qcje,
     case when isnull(pubclxx.dfms,0) =0 then outDoCkDetails.iQuantity else outDoCkDetails.iWeight end as fcsl,
     case when isnull(pubclxx.dfms,0) =0 then outDoCkDetails.iWeight else outDoCkDetails.iQuantity end as fchssl,null as fcje,
     null as rksl,null as rkhssl,null as rkje,
     null as kcsl,null as kchssl,
     case when isnull(pubclxx.dfms,0) =0 then outDoCkDetails.iQuantity else outDoCkDetails.iWeight end as outdokcsl,
     case when isnull(pubclxx.dfms,0) =0 then outDoCkDetails.iWeight else outDoCkDetails.iQuantity end as outdokchssl,0 xgdj
     from outDoCkdCata left join outDoCkDetails on outdockdcata.djbh=outDoCkDetails.djbh
                  left join pubygxx on pubygxx.ygdm=outDoCkdCata.zdrdm
                  left join pubclxx on pubclxx.cldm=outDoCkDetails.cldm
                  left join pubkhxx on outDoCkdCata.gysdm = pubkhxx.khdm
     where outDoCkDetails.isMaterialFlag=1
           and (ltrim(outDoCkdCata.bmdm)=ltrim(@ckdm) or @ckdm='') 
           and outDoCkdCata.fsrq<=@endDate  and outDoCkdCata.fsrq>=@startDate
           and( outDoCkDetails.cldm=@cldm or ( @mhyes<>'0'
           and outDoCkDetails.cldm like '%'+ltrim(rtrim(@cldm))+'%'))
           and  outDoCkdCata.bmdm in ('020502','020503','020506')
--外协入库
union all
select outDoRkdCata.fsrq as fssj,'外协入:'+pubkhxx.khjc+'，单据号:'+rtrim(outDoRkdCata.djbh)+'经手人:'+rtrim(pubygxx.ygxm) as bz,pubclxx.cldm,pubclxx.clmc,
     null as qcsl, null as qchssl,null as qcje,
     null as fcsl,null as fchssl,null as fcje,
     case when isnull(pubclxx.dfms,0) =0 then outDoRkDetails.iQuantity else outDoRkDetails.iWeight end  as rksl,
     case when isnull(pubclxx.dfms,0) =0 then outDoRkDetails.iWeight else outDoRkDetails.iQuantity end  as rkhssl,
     case when isnull(outDoRkDetails.jsjl,0)=1 
          then outDoRkDetails.iQuantity 
          else outDoRkDetails.iWeight 
     end*ISNULL(outDoRkDetails.jsdj/1.1300,0) rkje,
     null as kcsl,null as kchssl,
     case when isnull(pubclxx.dfms,0) =0 then outDoRkDetails.iQuantity else outDoRkDetails.iWeight end*(-1)  as outdokcsl,
     case when isnull(pubclxx.dfms,0) =0 then outDoRkDetails.iWeight else outDoRkDetails.iQuantity end*(-1)  as outDokchssl,CAST(outDoRkDetails.jsdj/1.1300 as decimal(15,8)) xgdj
     from outDoRkdCata  left join outDoRkDetails on outDoRkdCata.djbh=outDoRkDetails.djbh
                  left join pubygxx on pubygxx.ygdm=outDoRkdCata.zdrdm
                  left join pubclxx on pubclxx.cldm=outDoRkDetails.cldm
                  left join pubkhxx on outDoRkdCata.gysdm = pubkhxx.khdm
     where outDoRkDetails.isMaterialFlag=1
           and (ltrim(outDoRkdCata.bmdm)=ltrim(@ckdm) or @ckdm='') 
           and outDoRkdCata.fsrq<=@endDate  and outDoRkdCata.fsrq>=@startDate
           and( outDoRkDetails.cldm=@cldm or ( @mhyes<>'0' 
           and outDoRkDetails.cldm like '%'+ltrim(rtrim(@cldm))+'%'))
           and  outDoRkdCata.bmdm in ('020502','020503','020506')
) as c
order by fssj

if @@error<>0  set @result='00' else set @result='01'
return


GO

-- ============================================================
-- dbo.look_order_store  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================






create PROCEDURE [dbo].[look_order_store] 
@rksjStart datetime,
@rksjEnd datetime,
@khdm varchar(16),
@mjxh varchar(16),
@mjzt varchar(2),
@result char(2) output
AS
--mjzt:'01'试模及待试模
--     '02'正常使用
--     '03'报废
--     '08'申请报废
--     '09'模具在外
declare @bfsj datetime
set @bfsj=getdate()
--先搜索待试模数据
if @mjzt = '' 
begin
	select storePosition,rtrim(mjbh) mjbh,gg,khjc,rksj,sum(smcx) as smcx,
		   round(sum(sccl)/1000,4) as cldw,
		   ysqx ,gysdm,rtrim(cldm) cldm ,bz,bfsj,sfbf,sfsq 
	into #ccc
	from 
	(
	select clshdnr.storePosition,clshdnr.cldm,clshdnr.ph as mjbh,clshdml.gysdm,
		   clshdml.rksj,pubkhxx.khjc,clshdnr.wlgg gg ,clshdnr.ysqx as ysqx,clshdnr.bz,
		   case when mjsyjl.mjzt='02' then mjsyjl.produceWeight else 0 end as sccl,
		   case when  mjsyjl.mjzt='01' then 1 else 0 end as smcx,isnull(jl.zdrq,@bfsj) as bfsj,
		   case when  jl.zdrq is null then case when clshdnr.modalState =0 then 'yes' else 'no' end else 'yes' end as sfbf , -- newid() as xxxcx ,
		   case when  ml.zdrq is null then 'no' else 'yes' end as sfsq
		   from ((((( clshdnr left join clshdml on clshdnr.shdh=clshdml.shdh)
					  left join pubkhxx on pubkhxx.khdm=clshdml.gysdm)
					  left join mjsyjl as jl on jl.mjbh=clshdnr.ph and jl.cldm=clshdnr.cldm and jl.mjzt='03' and jl.zdrq>=clshdml.rksj) 
					  left join mjsyjl as ml on ml.mjbh=clshdnr.ph and ml.cldm=clshdnr.cldm and ml.mjzt='08' and ml.zdrq>=clshdml.rksj)                  
					  left join mjsyjl on clshdnr.cldm=mjsyjl.cldm 
					  and clshdnr.ph=mjsyjl.mjbh and mjsyjl.zdrq>=dateadd(day,-3,clshdml.rksj) and mjsyjl.zdrq<isnull(jl.zdrq,@bfsj))
	where clshdnr.modalFlag = 1
		  and clshdml.rksj>=@rksjstart
		  and clshdml.rksj<=@rksjend
		  and (@khdm = 'all' or clshdml.gysdm = @khdm)
		  and (@mjxh = 'all' or clshdnr.ph like '%'+@mjxh+'%')
    union all
    select clshdnr.storePosition,clshdnr.cldm,clshdnr.ph as mjbh,clshdml.gysdm,
		   clshdml.rksj,pubkhxx.khjc,clshdnr.wlgg gg ,clshdnr.ysqx as ysqx,clshdnr.bz,
		   case when  a.modelFunction='生产' then (a.stickQuantity*a.stickLen*a.stickDiameter/2*a.stickDiameter/2*3.1415926)*2.7*0.7/1000/1000  else 0 end as sccl,
		   case when  a.modelFunction ='试模' then 1 else 0 end as smcx,isnull(jl.zdrq,@bfsj) as bfsj,
		   case when  jl.zdrq is null then case when clshdnr.modalState =0 then 'yes' else 'no' end else 'yes' end as sfbf , -- newid() as xxxcx ,
		   case when  ml.zdrq is null then 'no' else 'yes' end as sfsq
		   from ((((( clshdnr left join clshdml on clshdnr.shdh=clshdml.shdh)
					  left join pubkhxx on pubkhxx.khdm=clshdml.gysdm)
					  left join mjsyjl as jl on jl.mjbh=clshdnr.ph and jl.cldm=clshdnr.cldm and jl.mjzt='03' and jl.zdrq>=clshdml.rksj) 
					  left join mjsyjl as ml on ml.mjbh=clshdnr.ph and ml.cldm=clshdnr.cldm and ml.mjzt='08' and ml.zdrq>=clshdml.rksj)                  
					  left join produceFinishDetails a on 
					  clshdnr.ph=a.mjbh and a.finishDate>=dateadd(day,-3,clshdml.rksj) and a.finishDate<isnull(jl.zdrq,@bfsj))
	where clshdnr.modalFlag = 1
		  and clshdml.rksj>=@rksjstart
		  and clshdml.rksj<=@rksjend
		  and (@khdm = 'all' or clshdml.gysdm = @khdm)
		  and (@mjxh = 'all' or clshdnr.ph like '%'+@mjxh+'%')		  
	)
	as c    
	group by storePosition,cldm,mjbh,gysdm, rksj,khjc,gg,ysqx,bz,bfsj,sfbf,sfsq
  select distinct #ccc.*,
    case when sfbf='yes' then '03' 
      else
        case when sfsq ='yes' then '08'
           else  '02'
        end 
      end as tt,#ccc.cldm mjzt ,#ccc.cldm iOut,cldw sjmz,cldw llmz  
  from #ccc 
  order by #ccc.mjbh
  drop table #ccc
end
if @mjzt = '03' 
begin
	select storePosition,rtrim(mjbh) mjbh,gg,khjc,rksj,sum(smcx) as smcx,
		   round(sum(sccl)/1000,4) as cldw,
		   ysqx ,gysdm,rtrim(cldm) cldm ,bz,bfsj,sfbf,sfsq 
	into #ddd
	from 
	(
	select clshdnr.storePosition,clshdnr.cldm,clshdnr.ph as mjbh,clshdml.gysdm,
		   clshdml.rksj,pubkhxx.khjc,clshdnr.wlgg gg ,clshdnr.ysqx as ysqx,clshdnr.bz,
		   case when mjsyjl.mjzt='02' then mjsyjl.produceWeight else 0 end as sccl,
		   case when  mjsyjl.mjzt='01' then 1 else 0 end as smcx,null bfsj,
		   'yes' sfbf , -- newid() as xxxcx ,
		   null sfsq
		   from  clshdnr left join clshdml on clshdnr.shdh=clshdml.shdh
					  left join pubkhxx on pubkhxx.khdm=clshdml.gysdm
					--  left join mjsyjl as jl on jl.mjbh=clshdnr.ph and jl.cldm=clshdnr.cldm and jl.mjzt='03' and jl.zdrq>=clshdml.rksj 
					  left join mjsyjl on clshdnr.cldm=mjsyjl.cldm 
					  and clshdnr.ph=mjsyjl.mjbh and mjsyjl.zdrq>=dateadd(day,-3,clshdml.rksj) --and mjsyjl.zdrq<isnull(jl.zdrq,@bfsj)
	where clshdnr.modalFlag = 1
		  and clshdml.rksj>=@rksjstart
		  and clshdml.rksj<=@rksjend
		  and (@khdm = 'all' or clshdml.gysdm = @khdm)
		  and (@mjxh = 'all' or clshdnr.ph like '%'+@mjxh+'%')
          and (clshdnr.modalState=0 or exists(select * from mjsyjl as jl where jl.mjbh=clshdnr.ph and jl.cldm=clshdnr.cldm and jl.mjzt='03' and jl.zdrq>=clshdml.rksj ))
	union all
	
	select clshdnr.storePosition,clshdnr.cldm,clshdnr.ph as mjbh,clshdml.gysdm,
		   clshdml.rksj,pubkhxx.khjc,clshdnr.wlgg gg ,clshdnr.ysqx as ysqx,clshdnr.bz,
		   case when a.modelFunction ='生产' then 
		     (a.stickQuantity*a.stickLen*a.stickDiameter/2*a.stickDiameter/2*3.1415926)*2.7*0.7/1000/1000 else 0 end as sccl,
		   case when a.modelFunction ='试模' then 1 else 0 end as smcx,null bfsj,
		   'yes' sfbf , -- newid() as xxxcx ,
		   null sfsq
		   from  clshdnr left join clshdml on clshdnr.shdh=clshdml.shdh
					  left join pubkhxx on pubkhxx.khdm=clshdml.gysdm
					--  left join mjsyjl as jl on jl.mjbh=clshdnr.ph and jl.cldm=clshdnr.cldm and jl.mjzt='03' and jl.zdrq>=clshdml.rksj 
					  left join produceFinishDetails  a on  
					   clshdnr.ph=a.mjbh and a.finishDate>=dateadd(day,-3,clshdml.rksj) --and mjsyjl.zdrq<isnull(jl.zdrq,@bfsj)
	where clshdnr.modalFlag = 1
		  and clshdml.rksj>=@rksjstart
		  and clshdml.rksj<=@rksjend
		  and (@khdm = 'all' or clshdml.gysdm = @khdm)
		  and (@mjxh = 'all' or clshdnr.ph like '%'+@mjxh+'%')
          and (clshdnr.modalState=0 or exists(select * from mjsyjl as jl where jl.mjbh=clshdnr.ph and jl.cldm=clshdnr.cldm and jl.mjzt='03' and jl.zdrq>=clshdml.rksj ))
	)
	as c    
	group by storePosition,cldm,mjbh,gysdm, rksj,khjc,gg,ysqx,bz,bfsj,sfbf,sfsq
    select distinct #ddd.*,
    case when sfbf='yes' then '03' 
      else
        case when sfsq ='yes' then '08'
           else  '02'
        end 
      end as tt,#ddd.cldm mjzt ,#ddd.cldm iOut,cldw sjmz,cldw llmz  
  from #ddd 
  order by #ddd.mjbh
  drop table #ddd
end

if @mjzt = '08' 
begin
	select storePosition,rtrim(mjbh) mjbh,gg,khjc,rksj,sum(smcx) as smcx,
		   round(sum(sccl)/1000,4) as cldw,
		   ysqx ,gysdm,rtrim(cldm) cldm ,bz,bfsj,sfbf,sfsq 
	into #eee
	from 
	(
	select clshdnr.storePosition,clshdnr.cldm,clshdnr.ph as mjbh,clshdml.gysdm,
		   clshdml.rksj,pubkhxx.khjc,clshdnr.wlgg gg ,clshdnr.ysqx as ysqx,clshdnr.bz,
		   case when mjsyjl.mjzt='02' then mjsyjl.produceWeight else 0 end as sccl,
		   case when  mjsyjl.mjzt='01' then 1 else 0 end as smcx,null bfsj,
		   'no' sfbf , -- newid() as xxxcx ,
		   'yes' sfsq
		   from  mjsyjl ml,clshdnr left join clshdml on clshdnr.shdh=clshdml.shdh
					  left join pubkhxx on pubkhxx.khdm=clshdml.gysdm
					  left join mjsyjl on clshdnr.cldm=mjsyjl.cldm 
					  and clshdnr.ph=mjsyjl.mjbh and mjsyjl.zdrq>=dateadd(day,-3,clshdml.rksj) --and mjsyjl.zdrq<isnull(jl.zdrq,@bfsj)
	where clshdnr.modalFlag = 1
		  and clshdml.rksj>=@rksjstart
		  and clshdml.rksj<=@rksjend
		  and (@khdm = 'all' or clshdml.gysdm = @khdm)
		  and (@mjxh = 'all' or clshdnr.ph like '%'+@mjxh+'%')
          --and  exists( select * from mjsyjl  ml where ml.mjbh=clshdnr.ph and ml.cldm=clshdnr.cldm and ml.mjzt='08' and ml.zdrq>=clshdml.rksj )
          and ml.mjbh=clshdnr.ph and ml.cldm=clshdnr.cldm and ml.mjzt='08' and ml.zdrq>=clshdml.rksj
    union all
    select clshdnr.storePosition,clshdnr.cldm,clshdnr.ph as mjbh,clshdml.gysdm,
		   clshdml.rksj,pubkhxx.khjc,clshdnr.wlgg gg ,clshdnr.ysqx as ysqx,clshdnr.bz,
		   case when a.modelFunction ='生产' then 
		     (a.stickQuantity*a.stickLen*a.stickDiameter/2*a.stickDiameter/2*3.1415926)*2.7*0.7/1000/1000 else 0 end as sccl,
		   case when a.modelFunction ='试模' then 1 else 0 end as smcx,null bfsj,
		   'no' sfbf , -- newid() as xxxcx ,
		   'yes' sfsq
		   from  mjsyjl ml,clshdnr left join clshdml on clshdnr.shdh=clshdml.shdh
					  left join pubkhxx on pubkhxx.khdm=clshdml.gysdm
					  left join produceFinishDetails a on
					  clshdnr.ph=a.mjbh and a.finishDate>=dateadd(day,-3,clshdml.rksj) --and mjsyjl.zdrq<isnull(jl.zdrq,@bfsj)
	where clshdnr.modalFlag = 1
		  and clshdml.rksj>=@rksjstart
		  and clshdml.rksj<=@rksjend
		  and (@khdm = 'all' or clshdml.gysdm = @khdm)
		  and (@mjxh = 'all' or clshdnr.ph like '%'+@mjxh+'%')
          --and  exists( select * from mjsyjl  ml where ml.mjbh=clshdnr.ph and ml.cldm=clshdnr.cldm and ml.mjzt='08' and ml.zdrq>=clshdml.rksj )
          and ml.mjbh=clshdnr.ph and ml.cldm=clshdnr.cldm and ml.mjzt='08' and ml.zdrq>=clshdml.rksj      
          
	)
	as c    
	group by storePosition,cldm,mjbh,gysdm, rksj,khjc,gg,ysqx,bz,bfsj,sfbf,sfsq
   select distinct #eee.*,
    case when sfbf='yes' then '03' 
      else
        case when sfsq ='yes' then '08'
           else  '02'
        end 
      end as tt,#eee.cldm mjzt ,#eee.cldm iOut,cldw sjmz,cldw llmz  
    from #eee 
    order by #eee.mjbh
    drop table #eee
end

if @mjzt = '02' 
begin
	select storePosition,rtrim(mjbh) mjbh,gg,khjc,rksj,sum(smcx) as smcx,
		   round(sum(sccl)/1000,4) as cldw,
		   ysqx ,gysdm,rtrim(cldm) cldm ,bz,bfsj,sfbf,sfsq 
	into #fff
	from 
	(
	select clshdnr.storePosition,clshdnr.cldm,clshdnr.ph as mjbh,clshdml.gysdm,
		   clshdml.rksj,pubkhxx.khjc,clshdnr.wlgg gg ,clshdnr.ysqx as ysqx,clshdnr.bz,
		   case when mjsyjl.mjzt='02' then mjsyjl.produceWeight else 0 end as sccl,
		   case when  mjsyjl.mjzt='01' then 1 else 0 end as smcx,null bfsj,
		   'no'  sfbf , -- newid() as xxxcx ,
		   'no'  sfsq
		   from  clshdnr left join clshdml on clshdnr.shdh=clshdml.shdh
					  left join pubkhxx on pubkhxx.khdm=clshdml.gysdm
					--  left join mjsyjl as jl on jl.mjbh=clshdnr.ph and jl.cldm=clshdnr.cldm and jl.mjzt='03' and jl.zdrq>=clshdml.rksj) 
					--  left join mjsyjl as ml on ml.mjbh=clshdnr.ph and ml.cldm=clshdnr.cldm and ml.mjzt='08' and ml.zdrq>=clshdml.rksj)                  
					  left join mjsyjl on clshdnr.cldm=mjsyjl.cldm 
					  and clshdnr.ph=mjsyjl.mjbh and mjsyjl.zdrq>=dateadd(day,-3,clshdml.rksj) --and mjsyjl.zdrq<isnull(jl.zdrq,@bfsj)
	where clshdnr.modalFlag = 1
		  and clshdml.rksj>=@rksjstart
		  and clshdml.rksj<=@rksjend
		  and (@khdm = 'all' or clshdml.gysdm = @khdm)
		  and (@mjxh = 'all' or clshdnr.ph like '%'+@mjxh+'%')
          and not exists(select * from  mjsyjl  jl where jl.mjbh=clshdnr.ph and jl.cldm=clshdnr.cldm and jl.mjzt='03' and jl.zdrq>=clshdml.rksj) 
          and not exists( select * from mjsyjl  ml where ml.mjbh=clshdnr.ph and ml.cldm=clshdnr.cldm and ml.mjzt='08' and ml.zdrq>=clshdml.rksj)
    union all
    select clshdnr.storePosition,clshdnr.cldm,clshdnr.ph as mjbh,clshdml.gysdm,
		   clshdml.rksj,pubkhxx.khjc,clshdnr.wlgg gg ,clshdnr.ysqx as ysqx,clshdnr.bz,
		    case when a.modelFunction ='生产' then 
		     (a.stickQuantity*a.stickLen*a.stickDiameter/2*a.stickDiameter/2*3.1415926)*2.7*0.7/1000/1000 else 0 end as sccl,
		   case when a.modelFunction ='试模' then 1 else 0 end as smcx,null bfsj,
		   'no'  sfbf , -- newid() as xxxcx ,
		   'no'  sfsq
		   from  clshdnr left join clshdml on clshdnr.shdh=clshdml.shdh
					  left join pubkhxx on pubkhxx.khdm=clshdml.gysdm
					  left join produceFinishDetails a on  
					   clshdnr.ph=a.mjbh and a.finishDate>=dateadd(day,-3,clshdml.rksj) --and mjsyjl.zdrq<isnull(jl.zdrq,@bfsj)
	where clshdnr.modalFlag = 1
		  and clshdml.rksj>=@rksjstart
		  and clshdml.rksj<=@rksjend
		  and (@khdm = 'all' or clshdml.gysdm = @khdm)
		  and (@mjxh = 'all' or clshdnr.ph like '%'+@mjxh+'%')
          and not exists(select * from  mjsyjl  jl where jl.mjbh=clshdnr.ph and jl.cldm=clshdnr.cldm and jl.mjzt='03' and jl.zdrq>=clshdml.rksj) 
          and not exists( select * from mjsyjl  ml where ml.mjbh=clshdnr.ph and ml.cldm=clshdnr.cldm and ml.mjzt='08' and ml.zdrq>=clshdml.rksj)      
	)
	as c    
	group by storePosition,cldm,mjbh,gysdm, rksj,khjc,gg,ysqx,bz,bfsj,sfbf,sfsq
    select distinct #fff.*,
      case when sfbf='yes' then '03' 
        else
          case when sfsq ='yes' then '08'
             else  '02'
          end 
        end as tt,#fff.cldm mjzt ,#fff.cldm iOut,cldw sjmz,cldw llmz  
    from #fff 
    order by #fff.mjbh
    drop table #fff
end

if @mjzt = '09' 
begin
	select storePosition,rtrim(mjbh) mjbh,gg,khjc,rksj,sum(smcx) as smcx,
		   round(sum(sccl)/1000,4) as cldw,
		   ysqx ,gysdm,rtrim(cldm) cldm ,bz,bfsj,sfbf,sfsq 
	into #gggg
	from 
	(
	select storePosition,clshdnr.cldm,clshdnr.ph as mjbh,clshdml.gysdm,
		   clshdml.rksj,pubkhxx.khjc,clshdnr.wlgg gg ,clshdnr.ysqx as ysqx,clshdnr.bz,
		   case when mjsyjl.mjzt='02' then mjsyjl.produceWeight else 0 end as sccl,
		   case when  mjsyjl.mjzt='01' then 1 else 0 end as smcx,isnull(jl.zdrq,@bfsj) as bfsj,
		   case when  jl.zdrq is null then case when clshdnr.modalState =0 then 'yes' else 'no' end else 'yes' end as sfbf , -- newid() as xxxcx ,
		   case when  ml.zdrq is null then 'no' else 'yes' end as sfsq
		   from ((((( clshdnr left join clshdml on clshdnr.shdh=clshdml.shdh)
					  left join pubkhxx on pubkhxx.khdm=clshdml.gysdm)
					  left join mjsyjl as jl on jl.mjbh=clshdnr.ph and jl.cldm=clshdnr.cldm and jl.mjzt='03' and jl.zdrq>=clshdml.rksj) 
					  left join mjsyjl as ml on ml.mjbh=clshdnr.ph and ml.cldm=clshdnr.cldm and ml.mjzt='08' and ml.zdrq>=clshdml.rksj)                  
					  left join mjsyjl on clshdnr.cldm=mjsyjl.cldm 
					  and clshdnr.ph=mjsyjl.mjbh and mjsyjl.zdrq>=dateadd(day,-3,clshdml.rksj) and mjsyjl.zdrq<isnull(jl.zdrq,@bfsj))
	where clshdnr.modalFlag = 1
		  and clshdml.rksj>=@rksjstart
		  and clshdml.rksj<=@rksjend
		  and (@khdm = 'all' or clshdml.gysdm = @khdm)
		  and (@mjxh = 'all' or clshdnr.ph like '%'+@mjxh+'%')
          and exists(select * from modelInOut x where rtrim(x.mjdm) = rtrim(clshdnr.cldm) and rtrim(x.mjbh) = rtrim(clshdnr.ph) and inorout=0)
    union all
    select storePosition,clshdnr.cldm,clshdnr.ph as mjbh,clshdml.gysdm,
		   clshdml.rksj,pubkhxx.khjc,clshdnr.wlgg gg ,clshdnr.ysqx as ysqx,clshdnr.bz,
		   case when a.modelFunction ='生产' then 
		     (a.stickQuantity*a.stickLen*a.stickDiameter/2*a.stickDiameter/2*3.1415926)*2.7*0.7/1000/1000 else 0 end as sccl,
		   case when a.modelFunction ='试模' then 1 else 0 end as smcx,isnull(jl.zdrq,@bfsj) as bfsj,
		   case when  jl.zdrq is null then case when clshdnr.modalState =0 then 'yes' else 'no' end else 'yes' end as sfbf , -- newid() as xxxcx ,
		   case when  ml.zdrq is null then 'no' else 'yes' end as sfsq
		   from ((((( clshdnr left join clshdml on clshdnr.shdh=clshdml.shdh)
					  left join pubkhxx on pubkhxx.khdm=clshdml.gysdm)
					  left join mjsyjl as jl on jl.mjbh=clshdnr.ph and jl.cldm=clshdnr.cldm and jl.mjzt='03' and jl.zdrq>=clshdml.rksj) 
					  left join mjsyjl as ml on ml.mjbh=clshdnr.ph and ml.cldm=clshdnr.cldm and ml.mjzt='08' and ml.zdrq>=clshdml.rksj)                  
					  left join produceFinishDetails a on 
					  clshdnr.ph=a.mjbh and a.finishDate>=dateadd(day,-3,clshdml.rksj) and a.finishDate<isnull(jl.zdrq,@bfsj))
	where clshdnr.modalFlag = 1
		  and clshdml.rksj>=@rksjstart
		  and clshdml.rksj<=@rksjend
		  and (@khdm = 'all' or clshdml.gysdm = @khdm)
		  and (@mjxh = 'all' or clshdnr.ph like '%'+@mjxh+'%')
          and exists(select * from modelInOut x where rtrim(x.mjdm) = rtrim(clshdnr.cldm) and rtrim(x.mjbh) = rtrim(clshdnr.ph) and inorout=0)      
	)
	as c    
	group by storePosition,cldm,mjbh,gysdm, rksj,khjc,gg,ysqx,bz,bfsj,sfbf,sfsq
  select distinct #gggg.*,
    case when sfbf='yes' then '03' 
      else
        case when sfsq ='yes' then '08'
           else  '02'
        end 
      end as tt,#gggg.cldm mjzt ,#gggg.cldm iOut,cldw sjmz,cldw llmz  
  from #gggg 
  order by #gggg.mjbh
  drop table #gggg
end




if @@error<>0 set @result='00' else set @result='01'
return








GO

-- ============================================================
-- dbo.look_overMjfyjs  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================



CREATE PROCEDURE [dbo].[look_overMjfyjs]
@khdm char(16),
@startdate datetime,
@enddate datetime,
@cludeFlag char(2),
@result char (2) output
AS
declare @jssj datetime
set @jssj=getdate()
declare @mjbmbs varchar(16)
select @mjbmbs=ltrim(rtrim(msxx)) from pubdmxx where lb='MJBMBS'
select mjbh ,zdrq
into #overModal
from mjsyjl 
where zdrq >=@startdate 
	and zdrq <= @enddate
	and mjzt = '03' 
select cldm,bfsj,khjc,gysdm,clmc,gg,mjbh,rksj,dhjg,jsDate jssj,ysqx,
	isnull(jhcldw, substring(rtrim(c.bz),1,CHARINDEX('/',rtrim(c.bz))-1) ) as yddw,
	isnull(jhsmcs,substring(rtrim(c.bz),CHARINDEX('/',rtrim(c.bz))+1,len(rtrim(c.bz))-CHARINDEX('/',rtrim(c.bz)))) as ydsmcx,
	sum(smcx) smcx,
	round(isnull(sum(sccl*xlen*xr/2*xr/2*3.1415926),0)*2.7*0.7/1000/1000/1000,3) as cldw,
	ycsj*50 ycfy
into #ccc
from (
	select c.cldm,#overModal.zdrq bfsj,j.khjc,c.wlgg  gg,f.clmc,c.gysdm ,a.mjbh,d.rksj,getdate() jsDate,
		DATEADD (month,5,d.rksj) as ysqx ,
		c.bz ,e.cldw jhcldw, e.smcs jhsmcs,
		case when a.mjzt='02' then a.cs5sccl else 0 end sccl,
		case when  a.mjzt='01' then 1 else 0 end smcx,
		a.cs3sbcd xlen,
		a.cs4jccd as xr,
		ltrim(str(c.dj/case when isnull(c.sl,0) = 0 then 1 else c.sl end,15,2)) dhjg,
		case when  DATEDIFF(day,e.cgqx,d.rksj)>0 and len(ltrim(rtrim(e.mjbh)))>4 then  str(DATEDIFF(day,e.cgqx,d.rksj)) else '0' end as ycsj
        
	from clshdnr  c 
        left join #overModal
             on c.ph = #overModal.mjbh 
		left join mjsyjl a
			on ltrim(rtrim(c.ph))=ltrim(rtrim(a.mjbh))
		left join clshdml d
			on  c.shdh=d.shdh
		left join cljhcgdnr e
			on c.ph=e.mjbh and c.cldm=e.cldm 
        left join pubclxx f
		    on c.cldm = f.cldm   
        left join pubkhxx j
            on c.gysdm = j.khdm  
	where a.zdrq>=d.rksj 
		 and  charindex(@mjbmbs,c.cldm)=1 and ( d.gysdm=@khdm or @khdm='all' )      
		 and #overModal.mjbh is not null
) as c
group by  cldm,mjbh,rksj,dhjg,jsDate,ysqx,bz,jhcldw,jhsmcs,gg,clmc,khjc,ycsj,gysdm,bfsj
if(@cludeFlag = 'ys')
begin
	select 
		cldm,bfsj,khjc,gysdm,clmc,gg,mjbh,rksj,dhjg, jssj endjsrq,ysqx,yddw,ydsmcx,smcx,cldw,ycfy,
		case when  smcx-ydsmcx>0 then  (smcx-ydsmcx)*50 else   0 end as smfy,
		case when  yddw=0 then dhjg else
		case when   dhjg*cldw/ case when yddw=0 then 4 else yddw  end>dhjg  then round(dhjg,2) 
            else round(dhjg*cldw/case when yddw=0 then 4 else yddw  end,2) end
       end  as jsmjfy,'03' mjzt
	from #ccc
end
else
begin
	select 
		cldm,bfsj,khjc,gysdm,clmc,gg,mjbh,rksj,dhjg, jssj endjsrq,ysqx,yddw,ydsmcx,smcx,cldw,ycfy,
		case when  smcx-ydsmcx>0 then  (smcx-ydsmcx)*50 else   0 end as smfy,
		case when  yddw=0 then dhjg else
		case when   dhjg*cldw/ case when yddw=0 then 4 else yddw  end>dhjg  then round(dhjg,2) 
            else round(dhjg*cldw/case when yddw=0 then 4 else yddw  end,2) end
       end  as jsmjfy,'03' mjzt
	from #ccc
    where ysqx>=bfsj
end



drop table #ccc
drop table #overModal
if @@error<>0 set @result='00' else set @result='01' 
return
GO

-- ============================================================
-- dbo.look_percoustomer_income  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================



CREATE PROCEDURE [dbo].[look_percoustomer_income]
@khdm char(16),
@seller char(16),
@kjqj  char(6) ,
@total_interest float,
@nostandardcostcount integer  output,
@result  char(2)  output
AS
declare  @passxsjsdh char(16)
declare @least_draw float   ----最小保底数
declare @totalfee float
--declare @seller char(16) --销售员代码
declare @passkhdm char(16)
declare @passseller char(16)
declare @starttime datetime
declare @endtime datetime
declare @xtype varchar(16)
declare @xsort varchar(16)
declare @xcolor varchar(16)
declare @feetype char(2)
declare @amount float
declare @simplyoutput float   --同规格产品的产量
declare @carriage float
declare @decreaseincome float
declare @errorcount int
declare @maxdatetime datetime
declare @bzfa char(2)
declare @jsrq datetime
declare @bzbl char(6)
declare @bzprice float(8)
declare @bzcost float(8)
declare @baseobjectgoods char(30)
declare @goodsperprice float(8)
declare @totalzje float
declare @totalztw float
declare @type char(16)
declare @color char(16)
declare @passtype char(16)
declare @passcolor char(16)
declare @cldm char(30)
declare @cpdm char(30)
declare @newdm char(30)
declare @forejs varchar(30)
declare @lb char(1)
declare @endp integer
declare @startp integer
declare @i integer
declare @mz float
declare @passsl integer
declare @passcx integer
declare @nowddh varchar(360)
declare @passddh char(360)
declare @k integer
declare @mjbs varchar(16)
declare @consecration float  --保底数
declare @passsellsl float
declare @passprice_draw  float
declare @passprofit_draw  float
set @result='91'
select @mjbs=msxx from pubdmxx where lb='MJBMBS'
set @nostandardcostcount=0 
set @errorcount=0
select  @starttime=ksrq,@endtime=jsrq from kjqj where qj=@kjqj
-----------------------------------
--铝锭成本,标准加工费用--
-----------------------------------
--获取原材料平均单价
   select @goodsperprice=0.3+sum(sl*(dj-ywfjscs.xparameter))/sum(sl) from clrkdnr left join clrkdml on clrkdnr.rkdh=clrkdml.rkdh and clrkdnr.rkly=clrkdml.rkly
                                                                                     left join ywfjscs on ywfitem='baseobjectgoods' and clrkdnr.cldm=itemvalues
    where ywfjscs.itemvalues is not null  and clrkdml.rksj>=@starttime and clrkdml.rksj<=@endtime
 
--获取销售记录
   set @amount=0
   select  bzfa,jsrq,khdm,ygdm,cldm,wllb cllb ,cldm as ctype,iColor as ccolor,sl,je,zje,ltrim(rtrim(str(dj,8,2))) as dj,
         @amount as bzbl,@bzprice as bzprice,@bzcost as bzcost,jsdh,cx
   into #xsjl
   from
     (
       select wlmz.wllb,xsjsdml.khdm,pubkhxx.khjc,glkhxx.khjc as glqy,
       case when glkhxx.khjc is null then pubygxx.ygxm else glygxx.ygxm end as ygxm,
       case when glkhxx.khjc is null then pubygxx.ygdm else glygxx.ygdm end as ygdm,
       xsjsdnr.cldm,case when xsjsdnr.thbs='1' then xsjsdnr.sl else xsjsdnr.sl*(-1) end as sl,
       case when xsjsdnr.thbs='1' then
           case when jsjl='01' then xsjsdnr.sl*xsjsdnr.dj/xsjsdnr.jsxs else xsjsdnr.hssl*xsjsdnr.dj/xsjsdnr.jsxs end 
       else
           case when jsjl='01' then xsjsdnr.sl*xsjsdnr.dj/xsjsdnr.jsxs else xsjsdnr.hssl*xsjsdnr.dj/xsjsdnr.jsxs end *(-1)
       end as je,
       case when xsjsdml.thbs='1' then 
            case when xsjsdnr.cx=1 then xsjsdml.zje else 0 end 
       else
            case when xsjsdnr.cx=1 then xsjsdml.zje else 0 end*(-1) 
       end as zje,
       case when xsjsdnr.jsjl='01' then xsjsdnr.dj 
       else round( case when xsjsdnr.sl=0 then 0 else xsjsdnr.dj*xsjsdnr.hssl/xsjsdnr.jsxs/xsjsdnr.sl end,2 ) end as dj,
        xsjsdnr.jsjl,xsjsdnr.jsxs,xsjsdnr.thbs ,xsjsdml.jsrq as jsrq,@bzfa as bzfa,xsjsdnr.jsdh,xsjsdnr.cx,xsjsdnr.iColor
        from xsjsdnr 
        left join xsjsdml on xsjsdnr.jsdh=xsjsdml.jsdh
        left join pubkhxx on xsjsdml.khdm=pubkhxx.khdm
        left join pubkhxx as glkhxx on pubkhxx.glqy=glkhxx.khdm
        left join pubygxx on pubkhxx.xsy=pubygxx.ygdm
        left join pubygxx as glygxx  on glkhxx.xsy=glygxx.ygdm
        left join wlmz on ltrim(rtrim(xsjsdnr.cldm)) = ltrim(rtrim(wlmz.wlxh))
        where xsjsdml.jsrq>=@starttime and  xsjsdml.jsrq<=@endtime 
       ) as c
    if @@error<>0  set @errorcount=1
---获取出货时的包装比例(以截止出货时最近一次订单为准)
  declare cpxx_cursor CURSOR FOR
   select   cldm,jsrq,khdm,jsdh,cx 
   from #xsjl

  open  cpxx_cursor
   WHILE 7=7
     BEGIN
            FETCH NEXT FROM cpxx_cursor into @cldm,@jsrq,@passkhdm,@passxsjsdh,@passcx
            if @@FETCH_STATUS<>0
               begin
                close cpxx_cursor
                deallocate cpxx_cursor                
                break
               end       
            set @endp=0
            set @i=1
            set @startp=1
            set @k=0
/*
            while @i<=len(rtrim(ltrim(@cldm)))
                  begin
                         set @i=@i+1
                         if SUBSTRING(@cldm,@i,1)='-'
                               begin
                                   set @endp=@i
                                   set @nowddh=SUBSTRING(@cldm,@startp+1,@endp-@startp-1)
                                   set @startp=@endp
                                   set @k=@k+1
                                   if @k=2 
                                     set @passtype=@nowddh 
                                   if @k=4
                                     set @passcolor=SUBSTRING(@cldm,@i+1,len(ltrim(rtrim(@cldm)))-@i)
                               end
                 end
 */         
           set @maxdatetime='2100-12-31'
           select @maxdatetime=max(khddml.dhsj) from khddnr left join khddml on khddnr.wfddbh=khddml.wfddbh
                                   where khddml.khdm=@passkhdm and khddml.dhsj<=@jsrq and khddnr.cpdm=@cldm 
                                         and khddml.zt<>'01' and  khddml.zt<>'02'
          if @@error<>0  set @errorcount=2
           set @bzbl=''
           set @bzfa=''
           select @bzbl=ltrim(rtrim(isnull(khddnr.bzyq,''))),@bzfa=khddnr.bzfa from khddnr left join khddml on khddnr.wfddbh=khddml.wfddbh
                                   where khddml.khdm=@passkhdm and khddml.dhsj=@maxdatetime and khddnr.cpdm=@cldm 
                                         and khddml.zt<>'01' and  khddml.zt<>'02' and khddml.dhsj=@maxdatetime
          if @@error<>0  set @errorcount=3

           --update #xsjl set ctype=@passtype,ccolor=@passcolor where cldm=@cldm and @passkhdm=khdm
          --if @@error<>0  set @errorcount=4
           update #xsjl set bzbl=case when len(rtrim(ltrim(@bzbl)))>2 then substring(@bzbl,1,len(@bzbl)-1) else '0' end,bzfa=@bzfa where cldm=@cldm and jsrq=@jsrq and khdm=@passkhdm and jsdh=@passxsjsdh and cx=@passcx
          if @@error<>0  set @errorcount=5
    end


--获取综合销售记录
set @amount=0
select  #xsjl.jsrq,pubkhxx.khjc,
case when ltrim(isnull(wlmz.scxlb,''))<>'L' and  ltrim(isnull(wlmz.scxlb,''))<>'B' then 'L' else wlmz.scxlb end as scxlb,
pubkhxx.khdm,pubdmxx.msxx,#xsjl.ygdm,#xsjl.cllb,#xsjl.ctype,#xsjl.ccolor,#xsjl.sl,
#xsjl.je,#xsjl.zje,#xsjl.dj,@goodsperprice as goodsperprice,ywfjscs.itemvalues as standardcost,isnull(productionrate.rate,0) as prate,@amount as prate_cost,
isnull(bzywfjscs.itemvalues,0) as bzcost,#xsjl.bzbl,@amount as  complexsellfee ,@amount as simplysellfee ,@amount as perfee,@amount as carriage,@amount as decreaseincome
 into #basesellrecored
 from #xsjl
      left join pubkhxx on #xsjl.khdm=pubkhxx.khdm
      left join pubygxx on #xsjl.ygdm=pubygxx.ygdm
      left join pubdmxx on #xsjl.ccolor=pubdmxx.id and pubdmxx.lb='CPDMSZFA'
      left join ywfjscs as bzywfjscs on 'BZ'+ltrim(rtrim(isnull(#xsjl.bzfa,'')))=bzywfjscs.ywfitem
      left join wlmz on #xsjl.ctype=wlmz.wlxh and #xsjl.cllb=wlmz.wllb
      left join ywfjscs on ltrim(rtrim(#xsjl.ccolor))+'/'+case when ltrim(isnull(wlmz.scxlb,''))<>'L' and  ltrim(isnull(wlmz.scxlb,''))<>'B' then 'L' else wlmz.scxlb end =ywfjscs.ywfitem
      left join productionrate on rtrim(ltrim(#xsjl.cllb))+'-'+ltrim(rtrim(#xsjl.ctype))=productionrate.goodscode and   year(cast(ltrim(occurdate)+'-01' as datetime))=year(@starttime) --- cast(ltrim(occurdate)+'-01' as datetime)>=@starttime and cast(ltrim(occurdate)+'-01' as datetime)<=@endtime
      order by #xsjl.khdm,#xsjl.ctype,#xsjl.ccolor,#xsjl.dj
if @@error<>0  set @errorcount=6
drop table #xsjl
--获取销售冲价
  declare decreaseincome_cursor CURSOR FOR
  select wlztz.khdm,sum(isnull(wlztz.je,0)) as je,pubkhxx.xsy  from wlztz left join pubkhxx on wlztz.khdm=pubkhxx.khdm
     where zdrq>=@starttime and zdrq<=@endtime and yy='01'
  group by wlztz.khdm,pubkhxx.xsy
  open  decreaseincome_cursor
   WHILE 7=7
     BEGIN
            FETCH NEXT FROM decreaseincome_cursor into @passkhdm,@amount,@passseller
            if @@FETCH_STATUS<>0
               begin
                close decreaseincome_cursor
                deallocate decreaseincome_cursor               
                break
               end 
            if exists( select khdm from #basesellrecored where khdm=@passkhdm and sl>0) 
              begin           
                 select @totalztw=sum(abs(sl)) from #basesellrecored where khdm=@passkhdm and sl>0--获取总吨位 
                 update #basesellrecored set decreaseincome=decreaseincome+case when @totalztw=0 then 0 else @amount/@totalztw*sl end 
                   where khdm=@passkhdm and sl>0
              end
              else
              begin
                  select @totalztw=sum(abs(sl)) from #basesellrecored where ygdm=@passseller and sl>0--获取总吨位 
                 if @@error<>0  set @errorcount=7
                  update #basesellrecored set decreaseincome=decreaseincome+case when @totalztw=0 then 0 else @amount/@totalztw*sl end 
                    where ygdm=@passseller and sl>0
                 if @@error<>0  set @errorcount=8

              end

     end

--获取运费
  
  declare carriage_cursor CURSOR FOR
  select objectcustomer,sum(freightage) as freightage from carriage_details where makeoutdate>=@starttime and  makeoutdate<=@endtime 
  group by objectcustomer
  open  carriage_cursor
   WHILE 7=7
     BEGIN
            FETCH NEXT FROM carriage_cursor into @passkhdm,@amount
            if @@FETCH_STATUS<>0
               begin
                close carriage_cursor
                deallocate carriage_cursor               
                break
               end 
             select @totalztw=sum(abs(sl)) from #basesellrecored where khdm=@passkhdm and sl>0 --获取总吨位 
             if @@error<>0  set @errorcount=9
            update #basesellrecored set carriage=case when @totalztw=0 then 0 else @amount/@totalztw*sl end where khdm=@passkhdm and sl>0
            if @@error<>0  set @errorcount=10

     end


--获取其它销售费用(成本类)
  select other_sellfee_details.objectcustomer,other_sellfee_catalog.seller,
  other_sellfee_details.goodssort,other_sellfee_details.goodstype,other_sellfee_details.goodscolor,
  other_sellfee_details.feetype ,sum(case when other_sellfee_details.feeperiod='1' then  other_sellfee_details.feeamount*other_sellfee_details.sellerscale/100 else other_sellfee_details.feeamount*other_sellfee_details.sellerscale/100/12 end  ) as amount 
  into #othersellfee
  from other_sellfee_details left join other_sellfee_catalog on other_sellfee_details.billid=other_sellfee_catalog.billid
  where other_sellfee_details.occurdate>=@starttime and  (other_sellfee_details.occurdate<=@endtime or (other_sellfee_details.feeperiod='2' and year(other_sellfee_details.occurdate)=year(@endtime) )) and other_sellfee_details.feetype='01'
  group by other_sellfee_catalog.seller,other_sellfee_details.goodssort,other_sellfee_details.goodstype,
         other_sellfee_details.goodscolor,other_sellfee_details.feetype,other_sellfee_details.objectcustomer 
if @@error<>0  set @errorcount=11
--获取其它销售费用(费用类1:当月，2：当年，0：每吨)
select @totalfee=round(isnull(sum(case when other_sellfee_details.feeperiod='1' then  other_sellfee_details.feeamount*other_sellfee_details.sellerscale/100 
                                       when other_sellfee_details.feeperiod='0' then 0
                                       when other_sellfee_details.feeperiod='2' then  other_sellfee_details.feeamount*other_sellfee_details.sellerscale/100/12 end  ),0),2) 
from other_sellfee_details
 left join other_sellfee_catalog on other_sellfee_details.billid=other_sellfee_catalog.billid
 where other_sellfee_catalog.seller=@seller and other_sellfee_details.feetype<>'01'  and other_sellfee_details.occurdate>=@starttime and  (other_sellfee_details.occurdate<=@endtime or (other_sellfee_details.feeperiod='2' and year(other_sellfee_details.occurdate)=year(@endtime) )) 
if @@error<>0  set @errorcount=12
declare othersellfee_cursor CURSOR FOR select objectcustomer,seller,goodssort,goodstype,goodscolor,feetype ,amount  from #othersellfee

-----------------------
--处理其它销售费用(成本类)------
-----------------------

open  othersellfee_cursor
   WHILE 7=7
     BEGIN
            FETCH NEXT FROM othersellfee_cursor into @passkhdm,@passseller,@xsort,@xtype,@xcolor,@feetype,@amount
            if @@FETCH_STATUS<>0
               begin
                close othersellfee_cursor
                deallocate othersellfee_cursor               
                break
               end 
       if (@feetype='01') 
             begin
                 if len(ltrim(rtrim(@passkhdm)))=0 --没有指向的客户,将平均分摊至该销售下的其它客户
                     begin
                         if  ( len(ltrim(rtrim(@xtype)))=0 and  len(rtrim(ltrim(@xcolor)))=0 and len(rtrim(ltrim(@xsort)))=0 ) or (@xtype is null) --没有指向产品(或有指向但当月没有出货),将分配至所有规格
                             or ( not exists( select sl from #basesellrecored where  ygdm=@passseller
                                                 and ( ltrim(rtrim(ctype))=rtrim(ltrim(@xtype)) or len(rtrim(ltrim(@xtype)))=0 ) 
                                                 and ( rtrim(ltrim(@xcolor))=rtrim(ltrim(ccolor)) or len(rtrim(ltrim(@xcolor)))=0 ) 
                                                 and (rtrim(ltrim(@xsort))=rtrim(ltrim(cllb))or len(rtrim(ltrim(@xsort)))=0 ) )) --and sl>0     ))          --complex sell fee
                              begin
                                  select @totalztw=sum(abs(sl)) from #basesellrecored where ygdm=@passseller --and sl>0 --获取总吨位  
                                  if @@error<>0  set @errorcount=13
                                  update #basesellrecored set complexsellfee=isnull(complexsellfee,0)+case when @totalztw=0 then 0 else @amount end /case when @totalztw=0 then 1 else @totalztw end *sl 
                                         where ygdm=@passseller --and sl>0
                                if @@error<>0  set @errorcount=14
                              end
                              else
                              begin
                                    select @simplyoutput=sum(abs(sl)) from #basesellrecored where  ltrim(rtrim(ctype))=rtrim(ltrim(@xtype)) 
                                           and rtrim(ltrim(@xcolor))=rtrim(ltrim(ccolor)) and rtrim(ltrim(@xsort))=rtrim(ltrim(cllb)) 
                                           and ygdm=@passseller  --and sl>0             
                                    if @@error<>0  set @errorcount=15
                                    update #basesellrecored set simplysellfee=isnull(simplysellfee,0)+case when @simplyoutput=0 then 0 else @amount end/case when @simplyoutput=0 then 1 else @simplyoutput end*sl where ltrim(rtrim(ctype))=rtrim(ltrim(@xtype)) 
                                           and rtrim(ltrim(@xcolor))=rtrim(ltrim(ccolor)) and rtrim(ltrim(@xsort))=rtrim(ltrim(cllb)) 
                                           and  ygdm=@passseller --and sl>0
                                    if @@error<>0  set @errorcount=16
                              end

                     end
                     else
                     begin 
                       if  ( len(ltrim(rtrim(@xtype)))=0 and  len(rtrim(ltrim(@xcolor)))=0 and len(rtrim(ltrim(@xsort)))=0 ) or (@xtype is null) --没有指向产品(或有指向但当月没有出货),将分配至所有规格
                             or ( not exists( select sl from #basesellrecored where  khdm=@passkhdm
                                                 and ( ltrim(rtrim(ctype))=rtrim(ltrim(@xtype)) or len(rtrim(ltrim(@xtype)))=0 ) 
                                                 and ( rtrim(ltrim(@xcolor))=rtrim(ltrim(ccolor)) or len(rtrim(ltrim(@xcolor)))=0 ) 
                                                 and (rtrim(ltrim(@xsort))=rtrim(ltrim(cllb))or len(rtrim(ltrim(@xsort)))=0 ) )) --and sl>0    ))        
                              begin
                                    
                                    select @totalztw=sum(abs(sl)) from #basesellrecored where ygdm=@passseller  --and sl>0
                                    --select @totalztw,case when @totalztw=0 then 0 else @amount end/case when @totalztw=0 then 1 else @totalztw end
                                    if @@error<>0  set @errorcount=17
                                    update #basesellrecored set complexsellfee=isnull(complexsellfee,0)+case when @totalztw=0 then 0 else @amount end/case when @totalztw=0 then 1 else @totalztw end*abs(sl)
                                           where ygdm=@passseller --and sl>0
                                    if @@error<>0  set @errorcount=18
                              end
                              else
                              begin
                                    select @simplyoutput=sum(abs(sl)) from #basesellrecored 
                                       where   ( ltrim(rtrim(ctype))=rtrim(ltrim(@xtype)) or len(rtrim(ltrim(@xtype)))=0 ) 
                                               and ( rtrim(ltrim(@xcolor))=rtrim(ltrim(ccolor)) or len(rtrim(ltrim(@xcolor)))=0 ) 
                                               and (rtrim(ltrim(@xsort))=rtrim(ltrim(cllb))or len(rtrim(ltrim(@xsort)))=0 )
                                               and khdm=@passkhdm  --and sl>0            
                                     if @@error<>0  set @errorcount=19
                                    update #basesellrecored set simplysellfee=isnull(simplysellfee,0)+case when @simplyoutput=0 then 0 else @amount end/case when @simplyoutput=0 then 1 else @simplyoutput end*abs(sl)
                                           where  ( ltrim(rtrim(ctype))=rtrim(ltrim(@xtype)) or len(rtrim(ltrim(@xtype)))=0 ) 
                                                 and ( rtrim(ltrim(@xcolor))=rtrim(ltrim(ccolor)) or len(rtrim(ltrim(@xcolor)))=0 ) 
                                                 and (rtrim(ltrim(@xsort))=rtrim(ltrim(cllb))or len(rtrim(ltrim(@xsort)))=0 ) 
                                                 and khdm=@passkhdm  --and sl>0
                                   if @@error<>0  set @errorcount=20
                              end
                    end 
             end
    end

-----------------------
-----------------------

-----------------------
/*处理每吨perfee     
  每吨费用不存在周期的限止，即任何输入的数据在一年的每月中都计算
 */
declare perfee_cursor CURSOR FOR  
  select other_sellfee_details.objectcustomer,other_sellfee_catalog.seller,
  other_sellfee_details.goodssort,other_sellfee_details.goodstype,other_sellfee_details.goodscolor,
  other_sellfee_details.feetype ,sum(other_sellfee_details.feeamount*other_sellfee_details.sellerscale/100) as amount 
  from other_sellfee_details left join other_sellfee_catalog on other_sellfee_details.billid=other_sellfee_catalog.billid
  where year(other_sellfee_details.occurdate)=year(@endtime)  and other_sellfee_details.feeperiod='0'
  group by other_sellfee_catalog.seller,other_sellfee_details.goodssort,other_sellfee_details.goodstype,
         other_sellfee_details.goodscolor,other_sellfee_details.feetype,other_sellfee_details.objectcustomer 
if @@error<>0  set @errorcount=21
open  perfee_cursor
   WHILE 7=7     BEGIN
            FETCH NEXT FROM perfee_cursor into @passkhdm,@passseller,@xsort,@xtype,@xcolor,@feetype,@amount
            if @@FETCH_STATUS<>0
               begin
                close perfee_cursor
                deallocate perfee_cursor               
                break
               end 
            if len(ltrim(rtrim(@passkhdm)))=0 --没有指向的客户,将平均分摊至该销售下的其它客户
                     begin
                         if  ( len(ltrim(rtrim(@xtype)))=0 and  len(rtrim(ltrim(@xcolor)))=0 and len(rtrim(ltrim(@xsort)))=0 ) or (@xtype is null) --没有指向产品(或有指向但当月没有出货),将分配至所有规格
                             or ( not exists( select sl from #basesellrecored where  ygdm=@passseller
                                                 and ( ltrim(rtrim(ctype))=rtrim(ltrim(@xtype)) or len(rtrim(ltrim(@xtype)))=0 ) 
                                                 and ( rtrim(ltrim(@xcolor))=rtrim(ltrim(ccolor)) or len(rtrim(ltrim(@xcolor)))=0 ) 
                                                 and (rtrim(ltrim(@xsort))=rtrim(ltrim(cllb))or len(rtrim(ltrim(@xsort)))=0 ) )) --and sl>0     ))          --complex sell fee
                              begin
                                 update #basesellrecored set perfee=isnull(perfee,0)+@amount*sl/1000
                                        where ygdm=@passseller --and sl>0
                                 if @@error<>0  set @errorcount=22
                              end
                              else
                              begin
                                 update #basesellrecored set perfee=isnull(perfee,0)+@amount*sl/1000
                                   where  ( ltrim(rtrim(ctype))=rtrim(ltrim(@xtype)) or len(rtrim(ltrim(@xtype)))=0 ) 
                                                 and ( rtrim(ltrim(@xcolor))=rtrim(ltrim(ccolor)) or len(rtrim(ltrim(@xcolor)))=0 ) 
                                                 and (rtrim(ltrim(@xsort))=rtrim(ltrim(cllb))or len(rtrim(ltrim(@xsort)))=0 )
                                           and  ygdm=@passseller --and sl>0
                                 if @@error<>0  set @errorcount=23
                              end

                     end
                     else
                     begin 
                       if  ( len(ltrim(rtrim(@xtype)))=0 and  len(rtrim(ltrim(@xcolor)))=0 and len(rtrim(ltrim(@xsort)))=0 ) or (@xtype is null) --没有指向产品(或有指向但当月没有出货),将分配至所有规格
                             or ( not exists( select sl from #basesellrecored where  khdm=@passkhdm
                                                 and ( ltrim(rtrim(ctype))=rtrim(ltrim(@xtype)) or len(rtrim(ltrim(@xtype)))=0 ) 
                                                 and ( rtrim(ltrim(@xcolor))=rtrim(ltrim(ccolor)) or len(rtrim(ltrim(@xcolor)))=0 ) 
                                                 and (rtrim(ltrim(@xsort))=rtrim(ltrim(cllb))or len(rtrim(ltrim(@xsort)))=0 )  ))--and sl>0    ))        
                              begin
                                    update #basesellrecored set perfee=isnull(perfee,0)+@amount*sl/1000
                                           where khdm=@passkhdm --and sl>0
                                    if @@error<>0  set @errorcount=24
                              end
                              else
                              begin
                                   update #basesellrecored set perfee=isnull(perfee,0)+@amount*sl/1000
                                   where  ( ltrim(rtrim(ctype))=rtrim(ltrim(@xtype)) or len(rtrim(ltrim(@xtype)))=0 ) 
                                                 and ( rtrim(ltrim(@xcolor))=rtrim(ltrim(ccolor)) or len(rtrim(ltrim(@xcolor)))=0 ) 
                                                 and (rtrim(ltrim(@xsort))=rtrim(ltrim(cllb))or len(rtrim(ltrim(@xsort)))=0 )
                                                 and khdm=@passkhdm  --and sl>0
                                   if @@error<>0  set @errorcount=25
                              end
                    end 
    end

if @@error<>0  set @errorcount=26




----------------------
----------------------


--计算成品率成本
update #basesellrecored set prate_cost=case when prate=0 then 0
                                           else
                                              case  when scxlb='L' then standardcost*((80/prate)-1)
                                                   else standardcost*((75/prate)-1)
                                              end
                                           end
if @@error<>0  set @errorcount=27
--计算提成 
select #basesellrecored.*,case when #basesellrecored.sl>0 then
 #basesellrecored.je-#basesellrecored.goodsperprice*#basesellrecored.sl+decreaseincome-carriage-#basesellrecored.complexsellfee-
 #basesellrecored.simplysellfee-(cast(#basesellrecored.standardcost as float)+prate_cost)*sl+
 (cast(#basesellrecored.dj as float)-cast(#basesellrecored.bzcost as float))*#basesellrecored.sl*#basesellrecored.bzbl/100-perfee 
 else  
  (
  abs(#basesellrecored.je)-#basesellrecored.goodsperprice*abs(#basesellrecored.sl)+decreaseincome-carriage-#basesellrecored.complexsellfee-
   #basesellrecored.simplysellfee-(cast(#basesellrecored.standardcost as float)+prate_cost)*abs(sl)+
    (cast(#basesellrecored.dj as float)-cast(#basesellrecored.bzcost as float))*abs(#basesellrecored.sl)*#basesellrecored.bzbl/100-perfee  )*(-1)

            end as sellprofit
, #basesellrecored.je*4/1000   as sellprice_draw
into #sellrecored
from #basesellrecored
if @@error<>0  set @errorcount=28

select  IDENTITY(int, 1,1) AS roworder ,* 
into #baserecored
from
(
select  jsrq,khjc,scxlb,khdm,msxx,ygdm,cllb,ctype,ccolor,sl,round(je,2) as je,zje,round(dj,2) as dj,
round(goodsperprice,2) as goodsperprice,standardcost,prate,round(prate_cost,2) as prate_cost,bzcost,bzbl,
round(complexsellfee,2) as complexsellfee,round(simplysellfee,2) as simplysellfee,perfee,round(carriage,2) as carriage,
round(decreaseincome,2) as decreaseincome,round(sellprofit,2) as sellprofit,round(sellprice_draw,2) as sellprice_draw,
round(
        case when  sl>0  then
                 case     when abs(sellprofit/sl*1000)>=500 then   
                          case when (10+(abs(sellprofit)/sl*1000-500)/100)/100<=0.3 then sellprofit*(10+(abs(sellprofit)/sl*1000-500)/100)/100 else sellprofit*0.3 end 
                else
                          0
               end
        else
                case     when abs(sellprofit/ case when sl=0 then 1 else sl end)*1000>=500 and  sl<>0  then
                          case when (10+(abs(sellprofit)/abs(sl)*1000-500)/100)/100<=0.3 then abs(sellprofit)*(10+(abs(sellprofit)/abs(sl)*1000-500)/100)/100 else abs(sellprofit)*0.3 end 
                else
                          0
               end *(-1)

       end
    ,2) as profit_draw,null as consecration ,null as totalfee,null as total_interest  from #sellrecored
      where (khdm=@khdm) or ( @khdm='all' and ygdm=@seller )
)  as passc
order by khdm,jsrq
if @@error<>0  set @errorcount=29
-----------------------------------
-------除理保底------------
-----------------------------------
set  @consecration=0   ---保底
--declare @passprice_draw  float
--declare @passprofit_draw  float
set  @least_draw=120  --------可以调整此120以便调整提成政策
------------------------------------------------------------------
----  1) -退货不参加保底
------------------------------------------------------------------
declare leastprofit_cursor CURSOR FOR
select  khdm,sum(sl) as p_sl,sum(isnull(sellprice_draw,0)) as p_price_draw,sum(isnull(profit_draw,0))   as p_profit_draw  from #baserecored  where sl>0
group by khdm 
if @@error<>0  set @errorcount=30
open leastprofit_cursor
 while 7=7
  BEGIN
            FETCH NEXT FROM leastprofit_cursor into @passkhdm,@passsellsl,@passprice_draw,@passprofit_draw
            if @@FETCH_STATUS<>0
               begin
                  close  leastprofit_cursor
                  deallocate  leastprofit_cursor          
                  break
               end 
             update  #baserecored set  consecration=@least_draw*@passsellsl/1000-@passprice_draw-@passprofit_draw  where @least_draw*@passsellsl/1000-@passprice_draw-@passprofit_draw>0
                                 and  khdm=@passkhdm  and roworder=(select max(roworder) from  #baserecored where khdm=@passkhdm)
           if @@error<>0  set @errorcount=31
              
  end
--处理个人与厂部业务
update #baserecored set #baserecored.profit_draw=#baserecored.profit_draw*0.85,
                                       #baserecored.sellprice_draw=#baserecored.sellprice_draw*0.85
            where exists(select *  from pubkhxx where pubkhxx.khdm=#baserecored.khdm and pubkhxx.ywlb='01')
if @@error<>0  set @errorcount=32
select * from
(
select  jsrq,khjc,scxlb,khdm,msxx,ygdm,cllb,ctype,ccolor,sl,round(je,2) as je,zje,round(dj,2) as dj,
round(goodsperprice,2) as goodsperprice,standardcost,prate,round(prate_cost,2) as prate_cost,bzcost,bzbl,
round(complexsellfee,2) as complexsellfee,round(simplysellfee,2) as simplysellfee,round(perfee,2) as perfee,round(carriage,2) as carriage,
round(decreaseincome,2) as decreaseincome,round(sellprofit,2) as sellprofit,round(sellprice_draw,2) as sellprice_draw,
round(profit_draw,2) as profit_draw, round(consecration,2) as consecration,null as totalfee,null as total_interest  from #baserecored
      where (khdm=@khdm) or ( @khdm='all' and ygdm=@seller )

union --小计
select  null,'小计','','总小计','','','','','',sum(sl),sum(round(je,2)) as je,sum(zje),null as dj,null as goodsperprice,null,null,null as prate_cost,null,null,
sum(round(abs(complexsellfee),2)) as complexsellfee,sum(round(abs(simplysellfee),2)) as simplysellfee,sum(round(abs(perfee),2)) as perfee,sum(round(carriage,2)) as carriage,
sum(round(decreaseincome,2)) as decreaseincome,sum(round(sellprofit,2)) as sellprofit,round(sum(round(sellprice_draw,2)) ,2) as sellprice_draw,
sum(round(profit_draw ,2)) as profit_draw,sum(round(consecration,2))  as consecration,round(@totalfee,2),round(@total_interest,2) from #baserecored
      where (khdm=@khdm) or ( @khdm='all' and ygdm=@seller )
) as d
order by khdm,jsrq
if @@error<>0  set @errorcount=33
drop table #sellrecored
drop table #basesellrecored
drop table #othersellfee
drop table  #baserecored
if @@error<>0  set @errorcount=34
if @errorcount<>0 set @result=ltrim(rtrim(@errorcount))  else set @result='01'
return

GO

-- ============================================================
-- dbo.look_pldxx  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================


CREATE PROCEDURE  [dbo].[look_pldxx]
@cldm char(30),
@bmdm char(16),
@result char(2) output
AS
--用于物料流转时打开相关物料作业计划及相关订单信息
declare @zyid integer
declare @tccd char(16)
declare @tcbs integer
declare @pcjl char(2)
declare @ddyfssl float
declare @xpldh char(30)
declare @xbmdm char(16)
declare @xgymc char(16)
declare @xffsl float
declare @xylysl float
declare @xgydm char(16)
declare @pldcx integer
declare @xxgddh varchar(360)
declare @hzddh varchar(360)
declare @endp integer
declare @startp integer
declare @i integer
declare @passsl float
declare @passcx integer
declare @nowddh varchar(360)
declare @passddh varchar(360)
declare @k integer
declare @j integer
declare @passgydm char(16)

declare @sclzid varchar(60)
declare @sclzddh varchar(360)
declare @sczylh varchar(360)
declare @sclzcx integer
declare @nowsclzid varchar(60)
declare @nowsclzddh varchar(16)
declare @nowsczylh varchar(16)

--declare @bmdm char(16)
--set @bmdm='009'

set @j=0
set @k=0
select distinct pldnr.*  into #dopld  from ((pldnr left join pldml on pldnr.pldh=pldml.pldh ) 
                                             left join pubgyxx on pubgyxx.gydm=pldnr.gydm)
                                            where pldnr.finishyesornot='0' and pldml.zyzt='02' and ltrim(rtrim(pubgyxx.bmdm))=ltrim(rtrim(@bmdm))
select ltrim(rtrim(case when clrkdnr.syjl='01' then clrkdnr.cgdh else clrkdnr.cgdhhssl end)) as nowsczylh,ltrim(rtrim(clrkdnr.ddh))  as ddh
 into #rkpass
 from ( clrkdnr left join clrkdml on clrkdnr.rkdh=clrkdml.rkdh and clrkdnr.rkly=clrkdml.rkly )
 where clrkdnr.rkly='02' and  len(ltrim(rtrim(case when clrkdnr.syjl='01' then clrkdnr.cgdh else clrkdnr.cgdhhssl end)))<24 and len(ltrim(rtrim(case when clrkdnr.syjl='01' then clrkdnr.cgdh else clrkdnr.cgdhhssl end)))>15
       and ltrim(rtrim(clrkdml.gysdm))=ltrim(rtrim(@bmdm))
--首先构造生产流转数据(按订单与作业令展开) 
select  newid() as nowsclzid,
substring(#rkpass.nowsczylh,CHARINDEX('#',#rkpass.nowsczylh)+1,CHARINDEX('=',#rkpass.nowsczylh)-CHARINDEX('#',#rkpass.nowsczylh)-1)  as sl ,
substring(#rkpass.ddh,2,CHARINDEX('#',#rkpass.ddh)-2) as nowsclzddh,
substring(#rkpass.nowsczylh,2,CHARINDEX('#',#rkpass.nowsczylh)-2) as nowsczylh,
substring(#rkpass.nowsczylh,CHARINDEX('=',#rkpass.nowsczylh)+1,len(#rkpass.nowsczylh)-1-CHARINDEX('=',#rkpass.nowsczylh)) as cx,  
substring(#rkpass.ddh,CHARINDEX('=',#rkpass.ddh)+1,CHARINDEX('|',#rkpass.ddh)-CHARINDEX('=',#rkpass.ddh)-1)  as ddcx,
substring(#rkpass.ddh,CHARINDEX('|',#rkpass.ddh)+1,len(#rkpass.ddh)-CHARINDEX('|',#rkpass.ddh)-1)  as gydm 
into #sclztemp2 from  #rkpass
where  exists( select pldh from 
#dopld where #dopld.pldh=substring(#rkpass.nowsczylh,2,CHARINDEX('#',#rkpass.nowsczylh)-2)
         and #dopld.cx=substring(#rkpass.nowsczylh,CHARINDEX('=',#rkpass.nowsczylh)+1,len(#rkpass.nowsczylh)-1-CHARINDEX('=',#rkpass.nowsczylh))
         --and #dopld.gydm=substring(#rkpass.ddh,CHARINDEX('|',#rkpass.ddh)+1,len(#rkpass.ddh)-CHARINDEX('|',#rkpass.ddh)-1) 
    
)

  --drop table #dopld
  --drop table #temp1
  --drop table #sclztemp2
  --drop table #rkpass 

--return
select ltrim(rtrim(case when clrkdnr.syjl='01' then clrkdnr.cgdh else clrkdnr.cgdhhssl end)) as nowsczylh,ltrim(rtrim(clrkdnr.ddh))  as ddh
 into #rkpass2
 from ( clrkdnr left join clrkdml on clrkdnr.rkdh=clrkdml.rkdh and clrkdnr.rkly=clrkdml.rkly )
 where clrkdnr.rkly='02' and len(ltrim(rtrim(case when clrkdnr.syjl='01' then clrkdnr.cgdh else clrkdnr.cgdhhssl end)))>32
       and ltrim(rtrim(clrkdml.gysdm))=ltrim(rtrim(@bmdm))
declare sclz_cursor CURSOR fast_forward

 FOR
   select newid() as rkdid,#rkpass2.ddh,
   #rkpass2.nowsczylh
    from #rkpass2 where  exists( select #dopld.pldh from #dopld where
          charindex('<'+ltrim(rtrim(#dopld.pldh))+'#',ltrim(rtrim(#rkpass2.nowsczylh)) )>0

          )


open  sclz_cursor
   WHILE 7=7
     BEGIN
            FETCH NEXT FROM sclz_cursor into @sclzid,@sclzddh,@sczylh
            if @@FETCH_STATUS<>0
               begin
                close sclz_cursor
                deallocate sclz_cursor
                break
               end       
            --select @hzddh
          
                             --格式为'[0001#90_1][0002#80=2][0003#3=3]' #前面表示订单号，后面表示数量,_表示次序
                       -- 处理生产计划数据 
                        set @endp=0
                         set @i=1
                         set @j=0
                         while @i<=len(rtrim(ltrim(@sczylh)))
                              begin
                                    set @i=@i+1
                                    if SUBSTRING(@sczylh,@i,1)='>' --发现END
                                        begin
                                                set @j=@j+1
                                                set @startp=@endp+1         --获取点信息:订单号，数量，行次序
                                                set @endp=@i
                                                set @nowddh=SUBSTRING(@sczylh,@startp+1,@endp-@startp-1)
                                                set @passddh=substring(@nowddh,1,CHARINDEX('#',@nowddh)-1)
                                                set @passsl=substring(@nowddh,CHARINDEX('#',@nowddh)+1,CHARINDEX('=',@nowddh)-CHARINDEX('#',@nowddh)-1)  
                                                set @passcx=substring(@nowddh,CHARINDEX('=',@nowddh)+1,len(@nowddh)-CHARINDEX('=',@nowddh))  
                                                --开始动作
                                                if exists( select pldh from #dopld where pldh=@passddh and cx=@passcx  )       
                                                   insert #sclztemp2 (nowsclzid,sl,nowsclzddh, nowsczylh ,cx,ddcx,gydm) values (@sclzid,@passsl,null,@passddh,@j,null,null)
                                        end
                              end

                        -- 处理订单数据 
                        --格式为'<0001#90=1|qy01><0002#80=2|qy01><0003#3=3|qy01>' #前面表示物定单号，后面表示数量,=表示次序,|后为工序
                        set @endp=0
                         set @i=1
                         set @j=0
                         while @i<=len(rtrim(ltrim(@sclzddh)))
                              begin
                                    set @i=@i+1
                                    if SUBSTRING(@sclzddh,@i,1)='>' --发现END
                                        begin
                                                set @j=@j+1
                                                set @startp=@endp+1         --获取点信息:订单号，数量，行次序
                                                set @endp=@i
                                                set @nowddh=SUBSTRING(@sclzddh,@startp+1,@endp-@startp-1)
                                                set @passddh=substring(@nowddh,1,CHARINDEX('#',@nowddh)-1)
                                                set @passsl=substring(@nowddh,CHARINDEX('#',@nowddh)+1,CHARINDEX('=',@nowddh)-CHARINDEX('#',@nowddh)-1)  
                                                set @passcx=substring(@nowddh,CHARINDEX('=',@nowddh)+1,CHARINDEX('|',@nowddh)-CHARINDEX('=',@nowddh)-1) 
                                                set @passgydm=substring(@nowddh,CHARINDEX('|',@nowddh)+1,len(@nowddh)-CHARINDEX('|',@nowddh))  

                                                --开始动作
                                                  --if exists( select wfddbh from khddnr where wfddbh=@passddh and cx=@passcx and (zt='03' or zt='05' ))
                                                  --    begin
                                                      --获取订单信息       
                                                 update #sclztemp2 set nowsclzddh=@passddh,ddcx=@passcx,gydm=@passgydm where nowsclzid=@sclzid and cx=@j

                                                   --  end
                                        end
                              end
                            

     end

if  cursor_status('global','sclz_cursor')<>-3 and cursor_status('local','sclz_cursor')<>-3
 begin
   close sclz_cursor
   deallocate sclz_cursor
 end

declare pldnxx_cursor CURSOR fast_forward
 FOR
 select distinct pldml.zyid,#dopld.pldh,pubgyxx.bmdm,pubgyxx.gymc,
 case when #dopld.pcjl='01' then #dopld.ffsl else #dopld.hssl end as ffsl,
  #dopld.ylysl,pubgyxx.gydm,
 case when #dopld.pcjl='01' then #dopld.xgddh else #dopld.xgddhhs end as xgddh,#dopld.cx as pldcx,#dopld.pcjl,
 #dopld.tccd,#dopld.tcbs 
 from((#dopld left join pubgyxx on pubgyxx.gydm=#dopld.gydm)
      left join pldml on #dopld.pldh=pldml.pldh) 
where   (pubgyxx.bmdm=@bmdm  or #dopld.cldm='system01')  and pldml.zyzt='02' -- and rtrim(pldnr.cldm)=@cldm 
 order by pldml.zyid 
select @zyid as zyid, @xpldh as pldh,@passddh as ddh,@xbmdm  as bmdm,@xgymc as gymc
            ,@ddyfssl as ylysl ,@xgydm as gydm,
            @passddh as wfddbh,@passcx as cx,@passsl as ffsl,@pldcx as pldcx,@pcjl as pcjl,@tccd as tccd,@tcbs as tcbs into #temp1  
 open  pldnxx_cursor
   WHILE 7=7
     BEGIN
            FETCH NEXT FROM pldnxx_cursor into @zyid,@xpldh,@xbmdm,@xgymc,@xffsl,@xylysl,@xgydm,@xxgddh,@pldcx,@pcjl,@tccd,@tcbs
            if @@FETCH_STATUS<>0
               begin
                close pldnxx_cursor
                deallocate pldnxx_cursor
                break
               end       
            set @hzddh=@xxgddh
            --select @hzddh
            if len(@hzddh)>0 or @xxgddh is null  
               begin
                             --格式为'[0001#90_1][0002#80_2][0003#3_3][0004#64_2][0005#550_3]' #前面表示订单号，后面表示数量,_表示次序
                         set @endp=0
                         set @i=1
                         while @i<=len(rtrim(ltrim(@hzddh)))
                              begin
                                    set @i=@i+1
                                    if SUBSTRING(@hzddh,@i,1)='>' --发现END
                                        begin
                                                set @startp=@endp+1         --获取点信息:订单号，数量，行次序
                                                set @endp=@i
                                                set @nowddh=SUBSTRING(@hzddh,@startp+1,@endp-@startp-1)
                                                set @passddh=substring(@nowddh,1,CHARINDEX('#',@nowddh)-1)
                                                set @passsl=substring(@nowddh,CHARINDEX('#',@nowddh)+1,CHARINDEX('=',@nowddh)-CHARINDEX('#',@nowddh)-1)  
                                                set @passcx=substring(@nowddh,CHARINDEX('=',@nowddh)+1,len(@nowddh)-CHARINDEX('=',@nowddh))  
                                                --开始动作
                                                    --获取本行次的订单实际已发生数（仅本张配料单）                                                
                                                         set @ddyfssl=0
                                                         select  @ddyfssl=isnull(sum(cast(isnull(sl,0) as float)),0) from #sclztemp2 
                                                         where nowsclzddh=@passddh and ddcx=@passcx and gydm=@xgydm and nowsczylh=@xpldh 
                                                         insert #temp1 (zyid,pldh,ddh,bmdm,gymc,ylysl,gydm,wfddbh,cx,ffsl,pldcx,pcjl,tccd,tcbs) values
                                                                 (@zyid,@xpldh,@passddh,@xbmdm,@xgymc,@ddyfssl,@xgydm,@passddh ,@passcx,@passsl,@pldcx,@pcjl,@tccd,@tcbs)
                                       end
                              end
                            
             end
             else
             begin
                select  @ddyfssl=isnull(sum(sl),0) from clrkdnr 
                                                       where ddh=@passddh and ddcx=@passcx and rkly='02' and charindex(rtrim(ltrim(@xpldh))+'{'+rtrim(ltrim(@xgydm)),cgdh)=1
                                                   insert #temp1 (zyid,pldh,ddh,bmdm,gymc,ylysl,gydm,wfddbh,cx,ffsl,pldcx,pcjl,tccd,tcbs) values
                                                                 (@zyid,@xpldh,@passddh,@xbmdm,@xgymc,@ddyfssl,@xgydm,@passddh ,@passcx,@passsl,@pldcx,@pcjl,@tccd,@tcbs)

             end

   end
   select #temp1.*,#temp1.zyid,#temp1.pldh,#temp1.ddh,#temp1.bmdm,#temp1.gymc,
#temp1.ylysl,#temp1.gydm,#temp1.wfddbh,#temp1.cx,#temp1.ffsl,#temp1.pldcx,#temp1.pcjl,#temp1.tccd,#temp1.tcbs,
   pubclxx.jldw,pubclxx.clmc,pubclxx.gg,pubclxx.cldm as cpdm,pubkhxx.khjc,pubkhxx.khdm,
                            khddnr.dhsl,khddnr.dosl,khddnr.jhsj,pubclxx.hsxs,pubclxx.hsdw 
                           from 
                           ((((#temp1 left join khddnr on #temp1.wfddbh=khddnr.wfddbh and #temp1.cx=khddnr.cx)
                                      left join pubclxx on khddnr.cpdm=pubclxx.cldm)
                                      left join khddml on khddnr.wfddbh=khddml.wfddbh)
                                      left join pubkhxx on khddml.khdm=pubkhxx.khdm)
                             where #temp1.bmdm=@bmdm   --and (khddnr.zt='03' or khddnr.zt='05')
                             order by #temp1.zyid
  drop table #dopld
  drop table #temp1
  drop table #sclztemp2
  drop table #rkpass
  drop table #rkpass2
if @@error<>0 set @result='00' else set @result='01'
return


GO

-- ============================================================
-- dbo.look_wjgxx  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================


CREATE PROCEDURE [dbo].[look_wjgxx]
@objectkhdm char(16),
@result char(2) output
AS
  declare @jgdh char(16)
  declare @ddh char(16)
  declare @cx integer
  declare @wldm char(30)
  declare @ffsl  float(8)
  declare @yjgsl float(8)
  declare @xgzylh varchar(360)
  declare @syjl char(2)
  declare @endp integer
  declare @startp integer
  declare @i integer
  declare @passsl integer
  declare @passcx integer
  declare @nowddh varchar(360)
  declare @passddh varchar(360)
  declare @k integer
  declare @passddhc integer
  declare @passddzphc integer
  declare @wjggy char(16)
  declare @hzddh varchar(360)
  declare @passyjgsl float(8)
  set @k=0
  declare wjgxx_cursor CURSOR FOR
   select distinct wjgdnr.jgdh,wjgdnr.cx,wjgdnr.wldm,wjgdnr.yjgsl,wjgdnr.xgzylh,wjgdnr.syjl,
   case when wjgdnr.syjl='01' then wjgdnr.jhsl else wjgdnr.hssl end as ffsl,wjgdnr.wjggy
  from(wjgdnr left join wjgdml  on wjgdnr.jgdh=wjgdml.jgdh)
  where wjgdml.jgzt='02'  and ( @objectkhdm=wjgdml.khdm or @objectkhdm='all' )
 order by wjgdnr.jgdh,wjgdnr.cx
 select @jgdh as jgdh,@cx as cx,@wldm as wldm,@ffsl as sl,@yjgsl as yjgsl ,@ddh as ddh ,@passddhc as ddhc,
        @passddzphc as ddzphc,@wjggy as wjggy,@syjl as syjl into #temp1  
 open  wjgxx_cursor
   WHILE 7=7
     BEGIN
            FETCH NEXT FROM wjgxx_cursor into @jgdh,@cx,@wldm,@yjgsl,@xgzylh,@syjl,@ffsl,@wjggy
            if @@FETCH_STATUS<>0
               begin
                deallocate wjgxx_cursor
                break
               end       
            set @hzddh=@xgzylh
            if len(@hzddh)>0 or @xgzylh is null  
               begin
                           --格式为'   <2003090006=20#2|1>   2003090006为订单号，20为数量 2为订单号行次，1为装配行次    
                         set @endp=0
                         set @i=1
                         while @i<=len(rtrim(ltrim(@hzddh)))
                              begin
                                    set @i=@i+1
                                    if SUBSTRING(@hzddh,@i,1)='>' --发现END
                                        begin
                                                set @startp=@endp+1         --获取点信息:订单号，数量，行次序
                                                set @endp=@i
                                                set @nowddh=SUBSTRING(@hzddh,@startp+1,@endp-@startp-1)
                                             set @passddh=substring(@nowddh,1,charindex('=',@nowddh)-1)
                                             set @passsl=substring(@nowddh,CHARINDEX('=',@nowddh)+1,CHARINDEX('#',@nowddh)-CHARINDEX('=',@nowddh)-1) 
                                             set @passddhc=substring(@nowddh,CHARINDEX('#',@nowddh)+1,CHARINDEX('|',@nowddh)-CHARINDEX('#',@nowddh)-1)
                                             set @passddzphc=substring(@nowddh,CHARINDEX('|',@nowddh)+1,len(@nowddh)-CHARINDEX('|',@nowddh))
                                                --开始动作
                                                  --if exists( select wfddbh from khddnr where wfddbh=@passddh and cx=@passcx and (zt='03' or zt='05' ))
                                                  --    begin
                                                         --获取本行次的委外加工实际已发生数（仅本张配料单）                                                
                                                        -- select  @passyjgsl=case when syjl='01' then sl else hssl end  from wjglznr
                                                        -- where substring() 
                                                         insert #temp1 (jgdh ,cx ,wldm ,sl,yjgsl,ddh,ddhc,ddzphc,wjggy,syjl) values
                                                                 (@passddh ,@cx ,@wldm ,@passsl,@passyjgsl,@passddh,@passddhc,@passddzphc,@wjggy,@syjl)
                                                   --  end
                                        end
                              end
                            
             end
             else
             begin
               -- select  @ddyfssl=isnull(sum(sl),0) from clrkdnr 
                                                     --  where ddh=@passddh and ddcx=@passcx and rkly='02' and charindex(rtrim(ltrim(@xpldh))+'{'+rtrim(ltrim(@xgydm)),cgdh)=1
                                                   insert #temp1 (jgdh ,cx ,wldm ,sl,yjgsl,ddh,ddhc,ddzphc,wjggy,syjl) values
                                                                 (@jgdh,@cx,@wldm,@ffsl,@yjgsl,'',0,0,@wjggy,@syjl)
             end

   end
   select #temp1.* ,pubclxx.clmc,pubclxx.hsxs,pubclxx.hsdw,pubkhxx.khjc,pubgyxx.gymc,pubdmxx.msxx as csyjl from ((((((#temp1 left join pubclxx on #temp1.wldm=pubclxx.cldm)
                               left join khddml  on #temp1.ddh=khddml.wfddbh)
                               left join pubkhxx on khddml.khdm=pubkhxx.khdm )
                               left join khddcpzpgxb on #temp1.ddh=khddcpzpgxb.wfddbh and #temp1.ddhc=khddcpzpgxb.ddhc and #temp1.ddzphc=khddcpzpgxb.hc)
                               left join pubgyxx on khddcpzpgxb.gydm=pubgyxx.gydm)
                               left join pubdmxx on #temp1.syjl=pubdmxx.id and pubdmxx.lb='SJLXT')
   where #temp1.wldm is not null

if @@error<>0 set @result='00' else set @result='01'
return


GO

-- ============================================================
-- dbo.look_xgkhddnr  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================


CREATE PROCEDURE [dbo].[look_xgkhddnr]
@hzddh char(400),
@result char(2) output
AS
--此存储用于物料生产计划打开时,展开相关订单信息
declare @endp integer
declare @startp integer
declare @i integer
declare @passsl integer
declare @passcx integer
declare @nowddh char(30)
declare @passddh char(30)
declare @k integer
set @k=0
if len(@hzddh)>0  
             begin
                             --格式为'[0001#90_1][0002#80_2][0003#3_3][0004#64_2][0005#550_3]' #前面表示订单号，后面表示数量,_表示次序
                         set @endp=0
                         set @i=1
                         while @i<=len(rtrim(ltrim(@hzddh)))
                              begin
                                    set @i=@i+1
                                    if SUBSTRING(@hzddh,@i,1)='>' --发现END
                                        begin
                                             set @startp=@endp+1         --获取点信息:订单号，数量，行次序
                                             set @endp=@i
                                             set @nowddh=SUBSTRING(@hzddh,@startp+1,@endp-@startp-1)
                                             set @passddh=substring(@nowddh,1,CHARINDEX('#',@nowddh)-1)
                                             set @passsl=substring(@nowddh,CHARINDEX('#',@nowddh)+1,CHARINDEX('=',@nowddh)-CHARINDEX('#',@nowddh)-1)  
                                             set @passcx=substring(@nowddh,CHARINDEX('=',@nowddh)+1,len(@nowddh)-CHARINDEX('=',@nowddh))  
                                             --开始动作
                                              set @k=@k+1
                                              if @k=1  
                                                 select @passddh as wfddbh,@passcx as cx,@passsl as ffsl into #temp1                                           
                                              else 
                                                 insert #temp1 (wfddbh,cx,ffsl) values(@passddh ,@passcx,@passsl)
                                        end
                              end
                           select #temp1.*,pubclxx.clmc,pubclxx.gg,pubclxx.cldm as cpdm,pubkhxx.khjc,pubkhxx.khdm,
                            khddnr.dhsl,khddnr.dosl,khddnr.jhsj   from 
                           ((((#temp1 left join khddnr on #temp1.wfddbh=khddnr.wfddbh and #temp1.cx=khddnr.cx)
                                      left join pubclxx on khddnr.cpdm=pubclxx.cldm)
                                      left join khddml on khddnr.wfddbh=khddml.wfddbh)
                                      left join pubkhxx on khddml.khdm=pubkhxx.khdm)
            end
if @@error<>0 
 set @result='00'
 else
 set @result='01'


GO

-- ============================================================
-- dbo.look_yfkye  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================
CREATE PROCEDURE [dbo].[look_yfkye]
@kjqj char(6),
@endDate varchar(10),
@khdm varchar(16),
@result char(2) output
AS
--declare @kjqj char(6)
--set @kjqj='200403'
declare @startfk datetime
declare @starttime datetime
declare @endtime datetime
select @startfk=msxx from pubdmxx where lb='STARTYFK'
select @starttime=ksrq,@endtime=jsrq from kjqj where qj=@kjqj
if LEN(rtrim(@endDate))>0 
  set @endtime = @endDate
select row_number()over(order by round(sum(qcye-fkje+wjsye+bykp),2) desc ) rowNo, c.khdm,
c.khjc,w.xyed,w.buyLeader,w.buyDoc,
case when isnull(w.xyed,0)<>0 then '铺底:'+cast(w.xyed as varchar) else '' end
	+ isnull(case 
		   when isnull(w.jsfs,'') = '02' then '日结'
  		   when isnull(w.jsfs,'') = '03' then '月结'
           when isnull(w.jsfs,'') <> '01' and isnull(w.jsfs,'') <> '02' and isnull(w.jsfs,'') <> '03'  then ''
      end
    + case when isnull(w.jsfs,'') = '03' then  case when isnull(w.monthBookDay,0) = 0 then '月底' else cast ( isnull(w.monthBookDay,0) as varchar) +'号' end else '' end,'')
	+ case when isnull(w.jstcts,0)<>0  then cast(w.jstcts as varchar)+'天' else '' end jsfs,
c.dqdm,
round(sum(qcye),2) as qcye,round(sum(wjsye),2) as wjsye,
round(sum(fkje),2) as fkje,
round(sum(cgje),2) as cgje,round(sum(qcye-fkje+bykp),2) as zmye,
round(sum(payAmount-case when paydate<=GETDATE() then  fkje else 0 end),2) payAmount,
round(sum(qcye-fkje+wjsye+bykp),2) as zmyehj ,
round(sum(byfk),2) as byfk,round(sum(bycg),2) as bycg,
round(sum(monthKp),2) as monthKp

 from  (
--期初余额
select @startfk as fssj,yfkqcye.khdm,
       pubkhxx.khjc khjc,pubkhxx.dqdm,
       yfkqcye.zmye as qcye,ISNULL(yfkqcye.payAmount,0) payAmount,
       yfkqcye.wjsye,0.00 bykp,0 as fkje,0 as cgje ,0 as bycg,0 as byfk,0.00 monthKp,@starttime payDate 
from yfkqcye
     left join pubkhxx on yfkqcye.khdm=pubkhxx.khdm
where (@startfk<@starttime)
    and (yfkqcye.khdm=@khdm or @khdm='')
    and isnull(pubkhxx.nonAccFlag,0)<>1
--委外开票开票数抵扣
union all
select a.createDate fssj,a.billKhdm,b.khjc,b.dqdm,
0.00  as qcye,
case when GETDATE()>=a.payDate then round(c.Amount,2) else 0 end payAmount,
--case when isnull(c.sourceType,0)=0 or c.busiKhdm<>a.billKhdm then 0.00 else  round(c.Amount*(-1),2) end wjsye,
--改成业务数据的未开票
case when isnull(c.sourceType,0)=0 or c.busiKhdm<>a.billKhdm then 0.00 else  0 end wjsye,
round(c.Amount,2)  bykp,
0 as fkje,0 as cgje ,
case when isnull(c.sourceType,0)=0 and isnull(a.bookDate,a.billDate)<@endtime and isnull(a.bookDate,a.billDate)>=@starttime 
     then round(c.Amount,2)  
     else null 
end  bycg,0 as byfk,
case when isnull(a.bookDate,a.billDate)>@starttime then ROUND(c.Amount,2) else 0.00 end monthKp,@starttime payDate 
from outDoBillCata a
   left join pubkhxx b on a.billKhdm=b.khdm
   left join outDoBillDet c on a.billNO=c.billNO
where isnull(a.bookDate,a.billDate) > ISNULL(b.accYfkStartDate,'2017-01-01') 
     and  isnull(a.bookDate,a.billDate) <=@endtime 
     and isnull(b.nonAccFlag,0)<>1
     and (a.billKhdm=@khdm or @khdm='') 
   --  and ( b.khlb='02' or  (b.khlb='03' and isnull(b.accType,0)=0))
--委外出库结算金额,非直发
union all
select b.fsrq fssj,
case when isnull(b.outDeliveryFlag,0)=0 then b.gysdm else b.deliveryGysdm end khdm,c.khjc,
c.dqdm,
0.00  as qcye,0.00 payAmount,
a.jssl*a.jsdj wjsye,
0.00 bykp,0 as fkje,0 as cgje ,
case when b.fsrq>=@starttime then a.jssl*a.jsdj else null end bycg,0 as byfk,0.00 monthKp,@starttime payDate  
from outDoCkDetails a,outDoCkdCata b,pubkhxx c
where  a.djbh = b.djbh
       and isnull(b.outDeliveryFlag,0)=0
       and ISNULL(a.jsjl,0)<>0
       and b.gysdm=c.khdm
       and isnull(c.nonAccFlag,0)<>1
       and b.fsrq > ISNULL(c.accYfkStartDate,'2017-01-01') 
       and b.fsrq <=@endtime 
       and (b.gysdm=@khdm or @khdm='')
    --   and ( c.khlb='02' or  (c.khlb='03' and isnull(c.accType,0)=0))
--委外出库结算金额,直发，
union all
select b.fsrq fssj,
case when  isnull(a.jsdj,0)<0 then b.gysdm else b.deliveryGysdm end khdm,c.khjc,
c.dqdm,
0.00  as qcye,0.00 payAmount,
a.jssl*a.jsdj wjsye,
0.00 bykp,0 as fkje,0 as cgje ,
case when b.fsrq>=@starttime then a.jssl*a.jsdj else null end bycg,0 as byfk,0.00 monthKp,@starttime payDate  
from outDoCkDetails a,outDoCkdCata b,pubkhxx c
where  a.djbh = b.djbh
       and isnull(b.outDeliveryFlag,0)=1
       and case when isnull(a.jsdj,0)<0 then b.gysdm else b.deliveryGysdm end = c.khdm
       and ISNULL(a.jsjl,0)<>0
       and b.fsrq > ISNULL(c.accYfkStartDate,'2017-01-01') 
       and b.fsrq <=@endtime 
       and isnull(c.nonAccFlag,0)<>1
       and (case when  isnull(a.jsdj,0)<0 then b.gysdm else b.deliveryGysdm end=@khdm or @khdm='')   
   --    and ( c.khlb='02' or  (c.khlb='03' and isnull(c.accType,0)=0))    
       
--委外入库
union all
select b.fsrq fssj,
b.gysdm khdm,c.khjc,
c.dqdm,
0.00  as qcye,0.00 payAmount,
a.jssl*a.jsdj-case when a.cx=1 then ISNULL(b.kpje,0) else 0 end wjsye,
0.00 bykp,0 as fkje,0 as cgje ,
case when b.fsrq>=@starttime then a.jssl*a.jsdj else null end   bycg,0 as byfk,0.00 monthKp,@starttime payDate  
from outDoRkDetails a,outDoRkdCata b,pubkhxx c
where  a.djbh = b.djbh
       and b.gysdm = c.khdm
       and ISNULL(a.jsjl,0)<>0
       and b.fsrq > ISNULL(c.accYfkStartDate,'2017-01-01')
       and (b.gysdm=@khdm or @khdm='')  
       and b.fsrq<=@endtime  
       and isnull(c.nonAccFlag,0)<>1
   --    and ( c.khlb='02' or  (c.khlb='03' and isnull(c.accType,0)=0))
--采购金额            
union all
select clrkdml.rksj as fssj,
clrkdml.kpkhdm  khdm,
pubkhxx.khjc  khjc,
pubkhxx.dqdm,
0 as qcye,0.00 payAmount,
sum((clrkdnr.je-ISNULL(clrkdnr.ykpje,0))*case when ISNULL(clrkdml.returnFlag,0)=1 then -1 else 1 end) wjsye,
0.00 byke,0 as fkje,
sum(clrkdnr.je*case when ISNULL(clrkdml.returnFlag,0)=1 then -1 else 1 end)  cgje ,
case when clrkdml.rksj>=@starttime then sum(clrkdnr.je) else 0 end bycg,
0 as  fkje,0.00 monthKp,@starttime payDate 
  from clrkdml
      left join clrkdnr on clrkdml.rkdh=clrkdnr.rkdh
      left join pubkhxx on clrkdml.gysdm=pubkhxx.khdm
      left join pubygxx on clrkdml.jsr=pubygxx.ygdm
where clrkdml.rkly='01' 
 and clrkdml.rksj>@startfk 
 --and ( pubkhxx.khlb='02' or  (pubkhxx.khlb='03' and isnull(pubkhxx.accType,0)=0))
 and (@startfk<@starttime) 
 and clrkdml.rksj<=@endtime
 and clrkdml.rksj>=isnull(pubkhxx.accYfkStartDate,'2017-01-01')
 and (clrkdml.kpkhdm=@khdm or @khdm='')
 and isnull(pubkhxx.nonAccFlag,0)<>1
 group by clrkdml.rksj ,
clrkdml.kpkhdm,pubkhxx.dqdm,
pubkhxx.khjc
-- 模具费

union all
select clshdml.rksj as fssj,
clshdml.gysdm  khdm,
pubkhxx.khjc  khjc,
pubkhxx.dqdm,
0 as qcye,0.00 payAmount,
sum(case when ISNULL(clshdnr.ykpsl,0)=0 then  clshdnr.sl*clshdnr.dj else 0 end ) wjsye,
0.00 byke,0 as fkje,
sum(case when ISNULL(clshdnr.ykpsl,0)=0 then  clshdnr.sl*clshdnr.dj else clshdnr.ykpje end )  cgje ,
case when clshdml.rksj>=@starttime then 
   sum(case when ISNULL(clshdnr.ykpsl,0)=0 then  clshdnr.sl*clshdnr.dj else clshdnr.ykpje end) 
   else 0 end bycg,
0 as  fkje,0.00 monthKp,@starttime payDate 
  from clshdml
      left join clshdnr on clshdml.shdh=clshdnr.shdh
      left join pubkhxx on clshdml.gysdm=pubkhxx.khdm
      left join pubygxx on clshdml.jsr=pubygxx.ygdm
where clshdml.rksj>='2018-08-01' 
 and clshdml.rksj>@startfk 
 --and ( pubkhxx.khlb='02' or  (pubkhxx.khlb='03' and isnull(pubkhxx.accType,0)=0))
 and (@startfk<@starttime) 
 and clshdml.rksj<=@endtime
 and clshdml.rksj>=isnull(pubkhxx.accYfkStartDate,'2017-01-01')
 and (clshdml.gysdm=@khdm or @khdm='')
 and isnull(pubkhxx.nonAccFlag,0)<>1
 group by clshdml.rksj ,
clshdml.gysdm,pubkhxx.dqdm,
pubkhxx.khjc

--车辆运费
union all
select b.busiDate fssj,
b.carCompany khdm,c.khjc,
c.dqdm,
0.00  as qcye,0.00 payAmount,
ISNULL(a.jsFeeAmount,0)-ISNULL(a.kpAmount,0) wjsye,
0.00 bykp,0 as fkje,0 as cgje ,
case when b.busiDate>=@starttime then a.jsFeeAmount else null end   bycg,0 as byfk,0.00 monthKp,@starttime payDate  
from carManageDet a,carManageCata b,pubkhxx c
where  a.djid = b.djid
  --     and ( c.khlb='02' or  (c.khlb='03' and isnull(c.accType,0)=0))
       and b.carCompany = c.khdm
       and a.jsFeeAmount is not null
       and b.busiDate > ISNULL(c.accYfkStartDate,'2017-01-01')
       and (b.carCompany=@khdm or @khdm='')  
       and b.busiDate<=@endtime 
       and isnull(c.nonAccFlag,0)<>1


--付款余额
union all
select a.fsrq as fssj,
a.khdm,
b.khjc,
b.dqdm,
0 as qcye,0.00 payAmount,
case when  isnull(nonGoodsFlag,0)=1 then 
     case when a.outputBankAccNumber is not null then a.je else a.je*(-1) end
     else 0
end wjsye,0.00 byke,
case when a.outputBankAccNumber is not null then a.je else a.je*(-1) end fkje,0 as cgje, 
0 as bycg,   
case when a.fsrq>=@starttime and a.fsrq<=@endtime then 
  case when a.outputBankAccNumber is not null then  a.je else a.je*(-1) end 
else 0 end as byfk,0.00 monthKp,isnull(a.payDate,@starttime) payDate  
from hkhl a
     left join pubkhxx b on a.khdm=b.khdm and a.khdm is not null
     left join pubygxx c on a.zdr=c.ygdm
where  (@startfk<@starttime) 
       and a.fsrq>@startfk 
       and a.khdm is not null
       and a.fsrq<=@endtime
       and a.fsrq>=isnull(b.accYfkStartDate,'2017-01-01')
    --   and ( b.khlb='02' or  (b.khlb='03' and isnull(b.accType,0)=0))
       and ISNULL(a.accType,0)=1
       and ((a.khdm=@khdm and a.khdm is not null) or @khdm='')
       and ISNULL(b.nonAccFlag,0)<>1
       and isnull(a.nonAcc,0)<>1
--往来调整
union all
select yfwlztz.zdrq as fssj,
   pubkhxx.khdm  khdm,
   pubkhxx.khjc  khjc,pubkhxx.dqdm,
   0 as qcye,0.00 payAmount,
   yfwlztz.je-isnull(yfwlztz.kpje,0) wjsye,
  -- case when yfwlztz.zdrq>=isnull(pubkhxx.accYfkStartDate,'2017-01-01') and yfwlztz.zdrq<=@endtime then yfwlztz.je else 0 end as wjsye,
   0.00 byke,0 as fkje,
   case when yfwlztz.zdrq>=@starttime and yfwlztz.zdrq<=@endtime then yfwlztz.je else 0 end cgje,
   case when yfwlztz.zdrq>=@starttime and yfwlztz.zdrq<=@endtime then yfwlztz.je else 0 end bycg,
   0.00 byfk,0.00 monthKp,@starttime payDate 
from yfwlztz
     left join pubkhxx on yfwlztz.khdm=pubkhxx.khdm
where yfwlztz.zdrq<=@endtime 
      and yfwlztz.zdrq>@startfk
      and (yfwlztz.khdm=@khdm or @khdm='')
   --   and ( pubkhxx.khlb='02' or  (pubkhxx.khlb='03' and isnull(pubkhxx.accType,0)=0))
      and ISNULL(pubkhxx.nonAccFlag,0)<>1
) as c,pubkhxx w 
where c.khdm=w.khdm 
 group by c.khdm,c.khjc,c.dqdm,w.xyed,w.jsfs,w.monthBookDay,w.jstcts,w.buyLeader,w.buyDoc
 order by c.dqdm,round(sum(qcye+cgje+bykp-fkje+wjsye),2) desc
if @@error<>0 set @result='00' else set @result='01'return

GO

-- ============================================================
-- dbo.look_yfzkmxz  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================
CREATE PROCEDURE [dbo].[look_yfzkmxz]
@kjqj char(6),
@khdm char(16),
@wllx  char(2),
@result char(2) output
AS
--declare @kjqj char(6)
--declare @khdm char(16)
--declare @wllx char(2)
--set @wllx='02'
--set @khdm='001-106'
--set @kjqj='200403'
declare @startfk datetime
declare @starttime datetime
declare @endtime datetime
select @startfk=msxx from pubdmxx where lb='STARTYFK'
select @starttime=ksrq,@endtime=jsrq from kjqj where qj=@kjqj

--期初余额
select zy,fssj,khdm,khjc,qcye,qcwkpje,cgje,fkje,kpje,feeFlag,PayAmount,paydate,sourceType, docId  from (
--期初余额
select '期初余额' zy,initAccDate as fssj,yfkqcye.khdm,pubkhxx.khjc  khjc,
       yfkqcye.zmye qcye,yfkqcye.wjsye qcwkpje,
       null cgje,null fkje,round(ykpje,2) kpje,0 feeFlag,
       ISNULL(yfkqcye.payAmount,0) payAmount,initAccDate paydate, 4 sourceType,'' docId 
from yfkqcye
     left join pubkhxx on yfkqcye.khdm=pubkhxx.khdm
where (@startfk<@starttime)
    and (yfkqcye.khdm=@khdm or @khdm='')
--委外开票开票数抵扣
/**
union all
select '费用'+a.docBillNo+','+
  cast(DATEPART(yyyy,a.billDate) as varchar)+'-'+
  cast(DATEPART(mm,a.billDate) as varchar)+'-'+
  cast(DATEPART(dd,a.billDate) as varchar)  zy,
  isnull(a.bookDate,a.billDate) fssj,a.billKhdm,b.khjc,
null  qcye,null qcwkpje,
null  cgje,null fkje, 
sum(c.Amount) kpje,a.feeFlag,
case when GETDATE()>= a.payDate then  sum(c.Amount) else null end PayAmount,
payDate,0 sourceType,'' docId  
from outDoBillDet c,outDoBillCata a
   left join pubkhxx b on a.billKhdm=b.khdm
where isnull(a.bookDate,a.billDate) > ISNULL(b.accYfkStartDate,'2017-01-01') 
     and  isnull(a.bookDate,a.billDate) <=@endtime 
     and (a.billKhdm=@khdm or @khdm='') 
     and ISNULL(c.sourceType,0)=0   
     and c.billNO=a.billNO
group by a.docBillNo,a.billDate,a.bookDate,a.billKhdm,b.khjc,a.feeFlag,a.payDate     
*/
--委外出库结算金额,非直发
union all
select '委外出:'+a.djbh+','+a.jsNote zy,b.fsrq fssj,
 b.gysdm  khdm,c.khjc,
null  as qcye,null qcwkpje,
sum(a.jssl*a.jsdj) cgje,null fkje,
 null kpje,0 feeFlag,null payAmount,null payDate,6 sourceType,a.djbh docId 
from  outDoCkdCata b,pubkhxx c,outDoCkDetails a
    left join pubgyxx d on a.gydm = d.gydm and a.gydm is not null
    left join pubclxx f on a.cldm=f.cldm and isnull(a.isMaterialFlag,0)=1
where  a.djbh = b.djbh
       and isnull(b.outDeliveryFlag,0)=0
       and b.gysdm  = c.khdm
       and ISNULL(a.jsjl,0)<>0
       and b.fsrq > ISNULL(c.accYfkStartDate,'2017-01-01') 
       and b.fsrq <=@endtime 
       and ( b.gysdm=@khdm or @khdm='')
group by a.djbh,a.jsNote,b.fsrq,b.gysdm,c.khjc       
--委外出库结算金额,直发
union all
select '委外出:'+a.djbh+','+a.jsNote zy,b.fsrq fssj,
case when isnull(a.jsdj,0)<0 then b.gysdm else b.deliveryGysdm end khdm,c.khjc,
null  as qcye,null qcwkpje,
sum(a.jssl*a.jsdj) cgje,null fkje,
null kpje,0 feeFlag,
null payAmount,null payDate,7 sourceType,a.djbh docId 
from  outDoCkdCata b,pubkhxx c,outDoCkDetails a
    left join pubgyxx d on a.gydm = d.gydm and a.gydm is not null
    left join pubclxx f on a.cldm=f.cldm and isnull(a.isMaterialFlag,0)=1
where  a.djbh = b.djbh 
       and isnull(b.outDeliveryFlag,0)=1
       and case when isnull(a.jsdj,0)<0 then b.gysdm else b.deliveryGysdm end = c.khdm
       and ISNULL(a.jsjl,0)<>0
       and b.fsrq > ISNULL(c.accYfkStartDate,'2017-01-01') 
       and b.fsrq <=@endtime 
       and (case when isnull(a.jsdj,0)<0 then b.gysdm else b.deliveryGysdm end=@khdm or @khdm='') 
group by a.djbh,a.jsNote,b.fsrq,case when isnull(a.jsdj,0)<0 then b.gysdm else b.deliveryGysdm end,c.khjc                     
--委外入库
union all
select '委外入:'+a.djbh zy,b.fsrq fssj,
b.gysdm khdm,c.khjc,
null  as qcye,null qcwkpje,
sum(a.jssl*a.jsdj) cgje,null fkje,
b.kpje kpje ,0 feeFlag,
null payAmount,null payDate,1 sourceType,a.djbh docId 
from outDoRkdCata b,pubkhxx c,outDoRkDetails a
where  a.djbh = b.djbh 
       and b.gysdm = c.khdm
       and ISNULL(a.jsjl,0)<>0
       and b.fsrq > ISNULL(c.accYfkStartDate,'2017-01-01')
       and (b.gysdm=@khdm or @khdm='')  
       and b.fsrq<=@endtime  
group by a.djbh,b.fsrq,b.gysdm,c.khjc,b.kpje          
--运费
union all
select '派车单:'+a.djid+','+ISNULL(a.endPositon,'') zy,b.busiDate fssj,
b.carCompany khdm,c.khjc,
null  as qcye,null qcwkpje,
a.jsFeeAmount cgje,null fkje,
a.kpAmount kpje ,0 feeFlag,
null payAmount,null payDate,8 sourceType,'' docId 
from carManageCata b,pubkhxx c,carManageDet a
where  a.djid = b.djid
       and b.carCompany = c.khdm
       and a.jsFeeAmount is not null
       and b.busiDate > ISNULL(c.accYfkStartDate,'2017-01-01')
       and (b.carCompany=@khdm or @khdm='')  
       and b.busiDate<=@endtime 
       and ISNULL(a.jsFeeAmount,0)-ISNULL(a.kpAmount,0)>1         
union all
select '材料采购'+case when ISNULL(clrkdml.returnFlag,0)=1 then '[退货]' else ''+':' end+clrkdml.rkdh zy,
clrkdml.rksj fssj,
clrkdml.kpkhdm  khdm, pubkhxx.khjc khjc,
null as qcye,null qcwkpje,
sum(clrkdnr.je*case when ISNULL(clrkdml.returnFlag,0)=1 then -1 else 1 end) cgje,null fkje,
clrkdml.kpje kpje,0 feeFlag,
null payAmount,null payDate,2 sourceType,clrkdml.rkdh docId 
from clrkdml
      left join clrkdnr on clrkdml.rkdh = clrkdnr.rkdh
      left join pubkhxx on clrkdml.gysdm=pubkhxx.khdm
      left join pubygxx on clrkdml.jsr=pubygxx.ygdm
where clrkdml.rkly='01' 
 and clrkdml.rksj>@startfk 
 and (@startfk<@starttime) 
 and clrkdml.rksj<=@endtime
 and clrkdml.rksj>=isnull(pubkhxx.accYfkStartDate,'2017-01-01')
 and (clrkdml.kpkhdm=@khdm or @khdm='')
 group by '材料采购'+case when ISNULL(clrkdml.returnFlag,0)=1 then '[退货]' else ''+':' end+clrkdml.rkdh ,
 clrkdml.rksj,clrkdml.kpkhdm,pubkhxx.khjc,clrkdml.kpje,clrkdml.rkdh 
--模具 
union all
select '模具采购:'+clshdml.shdh zy,
clshdml.rksj fssj,
clshdml.gysdm  khdm, pubkhxx.khjc khjc,
null as qcye,null qcwkpje,
sum(clshdnr.sl*clshdnr.dj) cgje,null fkje,
sum(clshdnr.ykpje) kpje,0 feeFlag,
null payAmount,null payDate,2 sourceType,clshdml.shdh docId 
from clshdml
      left join clshdnr on clshdml.shdh = clshdnr.shdh
      left join pubkhxx on clshdml.gysdm=pubkhxx.khdm
      left join pubygxx on clshdml.jsr=pubygxx.ygdm
where  clshdml.rksj>@startfk 
 and clshdml.rksj>='2018-08-01'
 and (@startfk<@starttime) 
 and clshdml.rksj<=@endtime
 and clshdml.rksj>=isnull(pubkhxx.accYfkStartDate,'2017-01-01')
 and (clshdml.gysdm=@khdm or @khdm='')
 group by '模具采购:'+clshdml.shdh ,
 clshdml.rksj,clshdml.gysdm,pubkhxx.khjc,clshdml.shdh  
--付款余额
union all
select case when a.outputBankAccNumber is not null then '付款:' else '来款:' end
  +a.pjid+','+a.detail zy,a.fsrq  fssj,a.khdm,b.khjc,
null as qcye,null qcwkpje,null cgje,
case when a.outputBankAccNumber is not null then a.je else a.je*(-1) end fkje,null kpje,
0 feeFlag,null payAmount,a.payDate paydate,-2 sourceType,'' docId 
from hkhl a
     left join pubkhxx b on a.khdm=b.khdm and a.khdm is not null
     left join pubygxx c on a.zdr=c.ygdm
where  (@startfk<@starttime) 
       and a.fsrq>@startfk 
       and a.khdm is not null
       and a.fsrq<=@endtime
       and a.fsrq>=isnull(b.accYfkStartDate,'2017-01-01')       
    --   and ( b.khlb='02' or  (b.khlb='03' and isnull(b.accType,0)=0))
       and ((a.khdm=@khdm and a.khdm is not null) or @khdm='')
       and ISNULL(b.nonAccFlag,0)<>1
       and ISNULL(a.nonAcc,0)<>1
       and ISNULL(a.accType,0)=1
--往来调整
union all
select '调整：('+rtrim(isnull(pubdmxx.msxx,'--'))+')'+yfwlztz.bz zy,yfwlztz.zdrq  fssj, pubkhxx.khdm  khdm,pubkhxx.khjc  khjc,
   null as qcye,null qcwkpje,yfwlztz.je cgje,null fkje,yfwlztz.kpje kpje,0 feeFlag,null payAmount,null payDate,
   5 sourceType,djid docId 
from yfwlztz
     left join pubkhxx on yfwlztz.khdm=pubkhxx.khdm
     left join pubygxx on yfwlztz.khdm=pubygxx.ygdm
     left join pubdmxx on pubdmxx.id=yfwlztz.yy and pubdmxx.lb='YFWLZDZYY'
where yfwlztz.zdrq<=@endtime 
      and yfwlztz.zdrq>@startfk
      and (yfwlztz.khdm=@khdm or @khdm='')
      and ISNULL(pubkhxx.nonAccFlag,0)<>1
      and yfwlztz.zdrq > ISNULL(pubkhxx.accYfkStartDate,'2017-01-01')  
) as c order by fssj
if @@error<>0 set @result='00' else set @result='01'
return

GO

-- ============================================================
-- dbo.look_yjzy  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================


CREATE PROCEDURE [dbo].[look_yjzy]
@mhyes varchar(1),
@cldm  varchar(30),
@ckdm varchar(16),
@startDate datetime,
@endDate datetime,
@result char(2) output 
as
select fssj,bz ,cldm,clmc,
    qcsl,qchssl,qcje,
    fcsl,fchssl,fcje,
    rksl,rkhssl, rkje,
    round(kcsl,2) kcsl,round(kchssl,2) kchssl from (
   SELECT @startDate AS FSSJ,'期初库存' as bz,'' cldm,'' clmc,
                   round(sum(isnull(bb.qcsl,0)-isnull(bb.fcsl,0)+isnull(bb.rksl,0)),2) qcsl,
                   round(sum(isnull(bb.qchssl,0)+isnull(bb.rkhssl,0)-isnull(bb.fchssl,0)),2) qchssl,
                   round(sum(isnull(bb.qcje,0)+isnull(bb.rkje,0)-isnull(bb.fcje,0)),2) qcje,
                   null fcsl,null fchssl,null fcje,
                   null rksl,null rkhssl,null rkje,
                   round(sum(isnull(bb.qcsl,0)-isnull(bb.fcsl,0)+isnull(bb.rksl,0)),2)  kcsl,
                   round(sum(isnull(bb.qchssl,0)+isnull(bb.rkhssl,0)-isnull(bb.fchssl,0)),2) kchssl
 from (
   --期初数据
   select null as fssj,'期初库存' as bz ,pubclxx1.cldm,pubclxx1.clmc,
    isnull(clpdbml.bykcgrsl,0)   as qcsl,
    isnull(clpdbml.hssl,0) qchssl,isnull(clpdbml.bykcgrje,0) as qcje,
    0 as fcsl,0 as fchssl,0 as fcje,
    0 as rksl,0 as rkhssl,0 as rkje
    from ( pubclxx as pubclxx1 
      left join  clpdbml 
       on pubclxx1.cldm=clpdbml.cldm and (clpdbml.bmdm=@ckdm or @ckdm=''))
      where pubclxx1.cldm=@cldm or ( @mhyes<>'0' and pubclxx1.cldm like '%'+ltrim(rtrim(@cldm))+'%')
  union all
  --出库数据
  select clckdnr.lysj as fssj,'出库单据号:'+rtrim(clckdnr.ckdh)+'经手人:'+rtrim(pubygxx1.ygxm) as bz,pubclxx.cldm,pubclxx.clmc,
    0 as qcsl,0 as qchssl,0 as qcje,
    case when isnull(clckdml.returnFlag,0)=0 then 1 else -1 end * clckdnr.sl as fcsl,
    case when isnull(clckdml.returnFlag,0)=0 then 1 else -1 end * clckdnr.hssl as fchssl,
    case when isnull(clckdml.returnFlag,0)=0 then 1 else -1 end * clckdnr.csj as fcje,
    0 as rksl,0 as rkhssl,0 as rkje
    from ((( pubclxx left join  clckdnr on pubclxx.cldm=clckdnr.cldm and (clckdnr.ckbmdm=@ckdm or @ckdm=''))
          left join clckdml on clckdml.ckdh=clckdnr.ckdh and clckdnr.ckbmdm=clckdml.ckbmdm)  
          left join pubygxx as pubygxx1 on pubygxx1.ygdm=clckdml.lxrdm)
      where ( pubclxx.cldm=@cldm or ( @mhyes<>'0' and pubclxx.cldm like '%'+ltrim(rtrim(@cldm))+'%')) 
      and clckdnr.lysj is not null and clckdnr.lysj<@startDate
      and clckdnr.ckbmdm in ('020502','020503','020506')
  union all
  --入库数据
  select clrkdml.rksj as fssj,'入库单号：'+rtrim(clrkdnr.rkdh)+'经手人:'+rtrim(pubygxx2.ygxm) as bz,pubclxx2.cldm ,pubclxx2.clmc, 
    0 as qcsl,0 as qchssl,0 as qcje,
    0 as fcsl,0 as fchssl,0 as fcje,
    case when ISNULL(clrkdml.returnFlag,0) =0 then 1 else -1 end * clrkdnr.sl as rksl,
    case when ISNULL(clrkdml.returnFlag,0) =0 then 1 else -1 end * clrkdnr.hssl as rkhssl,
    case when ISNULL(clrkdml.returnFlag,0) =0 then 1 else -1 end * clrkdnr.csj as rkje
              from ((( pubclxx as pubclxx2 left join  clrkdnr on pubclxx2.cldm=clrkdnr.cldm )
                      left join clrkdml on clrkdml.rkdh=clrkdnr.rkdh and (clrkdnr.dfck=@ckdm or @ckdm='') and clrkdnr.rkly=clrkdml.rkly)
                      left join pubygxx as pubygxx2 on pubygxx2.ygdm=clrkdml.jsr)
      where (pubclxx2.cldm=@cldm or ( @mhyes<>'0' and pubclxx2.cldm like '%'+ltrim(rtrim(@cldm))+'%') )
        and clrkdml.rksj is not null 
        and clrkdml.rksj<@startDate
        and clrkdnr.dfck in ('020502','020503','020506')
  union all
  --入库数据（调进）
  select clckdnr.lysj as fssj,'出库(调拨)单据号:'+rtrim(clckdnr.ckdh)+'经手人:'+rtrim(pubygxx1.ygxm) as bz,pubclxx.cldm,pubclxx.clmc,
    0 as qcsl,0 as qchssl,0 as qcje,
    0 as fcsl,0 as fchssl,0 as fcje,
    case when isnull(clckdml.returnFlag,0)=0 then 1 else -1 end *clckdnr.sl  rksl,
     case when isnull(clckdml.returnFlag,0)=0 then 1 else -1 end *clckdnr.hssl rkhssl, 
     case when isnull(clckdml.returnFlag,0)=0 then 1 else -1 end *clckdnr.csj as rkje
    from ((( pubclxx left join  clckdnr on pubclxx.cldm=clckdnr.cldm)
            left join clckdml on clckdml.ckdh=clckdnr.ckdh and clckdnr.ckbmdm=clckdml.ckbmdm )
            left join pubygxx as pubygxx1 on pubygxx1.ygdm=clckdml.lxrdm)
      where  ( clckdml.lybmdm=@ckdm or @ckdm='') 
      and ( pubclxx.cldm=@cldm or ( @mhyes<>'0' and pubclxx.cldm like '%'+ltrim(rtrim(@cldm))+'%') )
      and clckdnr.lysj is not null
      and clckdnr.lysj<@startDate
      and clckdml.lybmdm in ('020502','020503','020506')
  union all
  --销售数据
  select xsfhdml.fhrq as fssj,'发货(发出)单据号:'+rtrim(xsfhdml.xsfhdh)+'经手人:'+rtrim(pubygxx.ygxm) as bz,pubclxx.cldm,pubclxx.clmc,
     0 as qcsl, 0 as qchssl,0 as qcje,
     case when isnull(pubclxx.dfms,0)=0 then  xsfhdnr.fhsl else xsfhdnr.hssl end  as fcsl,
     case when isnull(pubclxx.dfms,0)=0 then xsfhdnr.hssl else xsfhdnr.fhsl end as fchssl,0 as fcje,
     0 as rksl,0 as rkhssl,0 as rkje
     from (((xsfhdnr left join xsfhdml on xsfhdnr.xsfhdh=xsfhdml.xsfhdh)
                  left join pubygxx on pubygxx.ygdm=xsfhdml.jsrdm)
                  left join pubclxx on pubclxx.cldm=xsfhdnr.wldm)
     where xsfhdml.thbs='0' 
       and (ltrim(xsfhdml.bmdm)=ltrim(@ckdm) or  @ckdm='')
       and xsfhdml.fhrq<@startDate 
       and ( xsfhdnr.wldm=@cldm or ( @mhyes<>'0' 
       and xsfhdnr.wldm like '%'+ltrim(rtrim(@cldm))+'%'))
       and xsfhdml.bmdm  in ('020502','020503','020506')
  union all
  --销售退货入库数据
  select xsfhdml.fhrq as fssj,'发货(退回)单据号:'+rtrim(xsfhdml.xsfhdh)+'经手人:'+rtrim(pubygxx.ygxm) as bz,pubclxx.cldm,pubclxx.clmc,
     null as qcsl, null as qchssl,null as qcje,
     null as fcsl,null as fchssl,null as fcje,
     xsfhdnr.fhsl  as rksl,xsfhdnr.hssl as rkhssl,null as rkje
     from (((xsfhdnr left join xsfhdml on xsfhdnr.xsfhdh=xsfhdml.xsfhdh)
                  left join pubygxx on pubygxx.ygdm=xsfhdml.jsrdm)
                  left join pubclxx on pubclxx.cldm=xsfhdnr.wldm)
     where xsfhdml.thbs='1' and (ltrim(xsfhdml.bmdm)=ltrim(@ckdm) or @ckdm='' ) 
     and xsfhdml.fhrq<@startDate
     and( xsfhdnr.wldm=@cldm or ( @mhyes<>'0' 
     and xsfhdnr.wldm like '%'+ltrim(rtrim(@cldm))+'%'))
     and xsfhdml.bmdm  in ('020502','020503','020506')
  --外协发出
  union all
  select outDoCkdCata.fsrq as fssj,'发:'+pubkhxx.khjc+'，单据号:'+rtrim(outDoCkdCata.djbh)+'经手人:'+rtrim(pubygxx.ygxm) as bz,pubclxx.cldm,pubclxx.clmc,
     null as qcsl, null as qchssl,null as qcje,
     case when ISNULL(pubclxx.dfms,0)=0 then outDoCkDetails.iQuantity else  outDoCkDetails.iWeight end  as fcsl,
     case when ISNULL(pubclxx.dfms,0)=0 then outDoCkDetails.iWeight else outDoCkDetails.iQuantity end  as fchssl,null as fcje,
     null  as rksl, null as rkhssl,null as rkje
     from outDoCkdCata left join outDoCkDetails on outdockdcata.djbh=outDoCkDetails.djbh
                  left join pubygxx on pubygxx.ygdm=outDoCkdCata.zdrdm
                  left join pubclxx on pubclxx.cldm=outDoCkDetails.cldm
                  left join pubkhxx on outDoCkdCata.gysdm = pubkhxx.khdm
     where outDoCkDetails.isMaterialFlag=1
           and (ltrim(outDoCkdCata.bmdm)=ltrim(@ckdm) or @ckdm='')
           and outDoCkdCata.fsrq<@startDate 
           and( outDoCkDetails.cldm=@cldm or ( @mhyes<>'0'
           and outDoCkDetails.cldm like '%'+ltrim(rtrim(@cldm))+'%'))
           and outDoCkdCata.bmdm in ('020502','020503','020506')
  --外协入库
  union all
  select outDoRkdCata.fsrq as fssj,'发:'+pubkhxx.khjc+'，单据号:'+rtrim(outDoRkdCata.djbh)+'经手人:'+rtrim(pubygxx.ygxm) as bz,pubclxx.cldm,pubclxx.clmc,
     null as qcsl, null as qchssl,null as qcje,
     null as fcsl,null as fchssl,null as fcje,
     case when ISNULL(pubclxx.dfms,0)=0 then outDoRkDetails.iQuantity else outDoRkDetails.iWeight end  as rksl,
     case when ISNULL(pubclxx.dfms,0)=0 then outDoRkDetails.iWeight else outDoRkDetails.iQuantity end as rkhssl,
     case when isnull(outDoRkDetails.jsjl,0)=1 
          then outDoRkDetails.iQuantity 
          else outDoRkDetails.iWeight 
     end*ISNULL(outDoRkDetails.jsdj,0)  rkje
     from outDoRkdCata  left join outDoRkDetails on outDoRkdCata.djbh=outDoRkDetails.djbh
                  left join pubygxx on pubygxx.ygdm=outDoRkdCata.zdrdm
                  left join pubclxx on pubclxx.cldm=outDoRkDetails.cldm
                  left join pubkhxx on outDoRkdCata.gysdm = pubkhxx.khdm
     where outDoRkDetails.isMaterialFlag=1
           and ( ltrim(outDoRkdCata.bmdm)=ltrim(@ckdm) or @ckdm='') 
           and outDoRkdCata.fsrq<@startDate
           and( outDoRkDetails.cldm=@cldm or ( @mhyes<>'0' and outDoRkDetails.cldm like '%'+ltrim(rtrim(@cldm))+'%'))
           and outDoRkdCata.bmdm in ('020502','020503','020506')
  ) as bb
--期初结束
union all
--出库数据
select clckdnr.lysj as fssj,
     case when isnull(clckdml.returnFlag,0)=0 then '出库单号:' else '退库,出库单号:' end 
       +rtrim(clckdnr.ckdh)+'经手人:'+rtrim(isnull(pubygxx1.ygxm,'')) as bz,pubclxx.cldm,pubclxx.clmc,
     null as qcsl, null as qchssl,null as qcje,
     case when isnull(clckdml.returnFlag,0)=0 then 1 else -1 end * clckdnr.sl as fcsl,
     case when isnull(clckdml.returnFlag,0)=0 then 1 else -1 end * clckdnr.hssl as fchssl,
     case when isnull(clckdml.returnFlag,0)=0 then 1 else -1 end * clckdnr.csj as fcje,
     null as rksl, null as rkhssl,null as rkje,
     null as kcsl,null as kchssl
    from ((( pubclxx left join  clckdnr on pubclxx.cldm=clckdnr.cldm and( clckdnr.ckbmdm=@ckdm or @ckdm=''))
            left join clckdml on clckdnr.ckdh=clckdml.ckdh and clckdnr.ckbmdm=clckdml.ckbmdm) 
            left join pubygxx as pubygxx1 on pubygxx1.ygdm=clckdml.lxrdm)
      where (pubclxx.cldm=@cldm  or ( @mhyes<>'0'
             and pubclxx.cldm like '%'+ltrim(rtrim(@cldm))+'%') ) 
             and clckdnr.lysj is not null and clckdnr.lysj<=@endDate and clckdnr.lysj>=@startDate
             and  clckdnr.ckbmdm in ('020502','020503','020506')
union all
--入库数据
select clrkdml.rksj as fssj,
     case when isnull(clrkdml.returnFlag,0)=0 then '' else '退货：' end +'入库单号：'+rtrim(clrkdnr.rkdh)+'经手人:'+rtrim(pubygxx2.ygxm) as bz,pubclxx2.cldm ,pubclxx2.clmc, 
     null as qcsl,null as qchssl, null as qcje,
     null as fcsl, null as fchssl,null as fcje,
     case when isnull(clrkdml.returnFlag,0)=0 then 1 else -1 end * clrkdnr.sl as rksl,
     case when isnull(clrkdml.returnFlag,0)=0 then 1 else -1 end * clrkdnr.hssl as rkhssl,
     case when isnull(clrkdml.returnFlag,0)=0 then 1 else -1 end * clrkdnr.csj as rkje, 
     null as kcsl,null as kchssl
              from ((( pubclxx as pubclxx2 left join  clrkdnr on pubclxx2.cldm=clrkdnr.cldm )
                      left join clrkdml on clrkdnr.rkdh=clrkdml.rkdh and ( clrkdnr.dfck=@ckdm or @ckdm='') and clrkdnr.rkly=clrkdml.rkly)
                      left join pubygxx as pubygxx2 on pubygxx2.ygdm=clrkdml.jsr)
      where (pubclxx2.cldm=@cldm or ( @mhyes<>'0' 
            and pubclxx2.cldm like '%'+ltrim(rtrim(@cldm))+'%') )
            and clrkdml.rksj is not null and clrkdml.rksj<=@endDate and clrkdml.rksj>=@startDate
            and  clrkdnr.dfck in ('020502','020503','020506')
union all
--入库数据（产品调拨）
select clckdnr.lysj as fssj,'(调进)来自对方出单据号:'+rtrim(clckdnr.ckdh)+'经手人:'+rtrim(pubygxx1.ygxm) as bz,pubclxx.cldm,pubclxx.clmc,
     null as qcsl, null as qchssl,null as qcje,
     null  as fcsl,null as fchssl,null as fcje,
     case when isnull(clckdml.returnFlag,0)=0 then 1 else -1 end *clckdnr.sl  rksl,
     case when isnull(clckdml.returnFlag,0)=0 then 1 else -1 end *clckdnr.hssl rkhssl, 
     case when isnull(clckdml.returnFlag,0)=0 then 1 else -1 end *clckdnr.csj as rkje,
     null as kcsl,null as kchssl
    from ((( pubclxx left join  clckdnr on pubclxx.cldm=clckdnr.cldm)
             left join clckdml on clckdml.ckdh=clckdnr.ckdh and clckdnr.ckbmdm=clckdml.ckbmdm )
            left join pubygxx as pubygxx1 on pubygxx1.ygdm=clckdml.lxrdm)
      where  (clckdml.lybmdm=@ckdm or @ckdm='' ) and (pubclxx.cldm=@cldm or ( @mhyes<>'0' 
           and pubclxx.cldm like '%'+ltrim(rtrim(@cldm))+'%')) 
           and  clckdnr.lysj is not null  
           and clckdnr.lysj<=@endDate and clckdnr.lysj>=@startDate
           and  clckdml.lybmdm in ('020502','020503','020506')
union all
--销售数据
select xsfhdml.fhrq as fssj,'发货(发出)单据号:'+rtrim(xsfhdml.xsfhdh)+'经手人:'+rtrim(pubygxx.ygxm) as bz,pubclxx.cldm,pubclxx.clmc,
     null as qcsl, null as qchssl,null as qcje,
     case when isnull(pubclxx.dfms,0)=0 then   xsfhdnr.fhsl else xsfhdnr.hssl end as fcsl,
     case when isnull(pubclxx.dfms,0)=0 then   xsfhdnr.hssl else xsfhdnr.fhsl end as fchssl,null as fcje,
     null  as rksl,null as rkhssl,null as rkje,
     null as kcsl,null as kchssl
     from (((xsfhdnr left join xsfhdml on xsfhdnr.xsfhdh=xsfhdml.xsfhdh)
                  left join pubygxx on pubygxx.ygdm=xsfhdml.jsrdm)
                  left join pubclxx on pubclxx.cldm=xsfhdnr.wldm)
     where xsfhdml.thbs='0' 
        and (ltrim(xsfhdml.bmdm)=ltrim(@ckdm) or @ckdm='') 
        and xsfhdml.fhrq<=@endDate and xsfhdml.fhrq>=@startDate
        and( xsfhdnr.wldm=@cldm or ( @mhyes<>'0' 
        and xsfhdnr.wldm like '%'+ltrim(rtrim(@cldm))+'%'))
        and  xsfhdml.bmdm in ('020502','020503','020506')
union all
--销售退货入库数据
select xsfhdml.fhrq as fssj,'销售退回单据号:'+rtrim(xsfhdml.xsfhdh)+'经手人:'+rtrim(pubygxx.ygxm) as bz,pubclxx.cldm,pubclxx.clmc,
     null as qcsl, null as qchssl,null as qcje,
     null as fcsl,null as fchssl,null as fcje,
     xsfhdnr.fhsl  as rksl,xsfhdnr.hssl as rkhssl,null as rkje,
     null as kcsl,null as kchssl
     from (((xsfhdnr left join xsfhdml on xsfhdnr.xsfhdh=xsfhdml.xsfhdh)
                  left join pubygxx on pubygxx.ygdm=xsfhdml.jsrdm)
                  left join pubclxx on pubclxx.cldm=xsfhdnr.wldm)
     where xsfhdml.thbs='1' 
           and (ltrim(xsfhdml.bmdm)=ltrim(@ckdm) or @ckdm='') 
           and xsfhdml.fhrq<=@endDate and xsfhdml.fhrq>=@startDate
           and( xsfhdnr.wldm=@cldm or ( @mhyes<>'0' and xsfhdnr.wldm like '%'+ltrim(rtrim(@cldm))+'%'))
           and  xsfhdml.bmdm in ('020502','020503','020506')
--外协发出
union all
select outDoCkdCata.fsrq as fssj,'发外协:'+pubkhxx.khjc+'，单据号:'+rtrim(outDoCkdCata.djbh)+'经手人:'+rtrim(pubygxx.ygxm) as bz,pubclxx.cldm,pubclxx.clmc,
     null as qcsl, null as qchssl,null as qcje,
     case when isnull(pubclxx.dfms,0) =0 then outDoCkDetails.iQuantity else outDoCkDetails.iWeight end as fcsl,
     case when isnull(pubclxx.dfms,0) =0 then outDoCkDetails.iWeight else outDoCkDetails.iQuantity end as fchssl,null as fcje,
     null as rksl,null as rkhssl,null as rkje,
     null as kcsl,null as kchssl
     from outDoCkdCata left join outDoCkDetails on outdockdcata.djbh=outDoCkDetails.djbh
                  left join pubygxx on pubygxx.ygdm=outDoCkdCata.zdrdm
                  left join pubclxx on pubclxx.cldm=outDoCkDetails.cldm
                  left join pubkhxx on outDoCkdCata.gysdm = pubkhxx.khdm
     where outDoCkDetails.isMaterialFlag=1
           and (ltrim(outDoCkdCata.bmdm)=ltrim(@ckdm) or @ckdm='') 
           and outDoCkdCata.fsrq<=@endDate  and outDoCkdCata.fsrq>=@startDate
           and( outDoCkDetails.cldm=@cldm or ( @mhyes<>'0'
           and outDoCkDetails.cldm like '%'+ltrim(rtrim(@cldm))+'%'))
           and  outDoCkdCata.bmdm in ('020502','020503','020506')
--外协入库
union all
select outDoRkdCata.fsrq as fssj,'外协入:'+pubkhxx.khjc+'，单据号:'+rtrim(outDoRkdCata.djbh)+'经手人:'+rtrim(pubygxx.ygxm) as bz,pubclxx.cldm,pubclxx.clmc,
     null as qcsl, null as qchssl,null as qcje,
     null as fcsl,null as fchssl,null as fcje,
     case when isnull(pubclxx.dfms,0) =0 then outDoRkDetails.iQuantity else outDoRkDetails.iWeight end  as rksl,
     case when isnull(pubclxx.dfms,0) =0 then outDoRkDetails.iWeight else outDoRkDetails.iQuantity end  as rkhssl,
     case when isnull(outDoRkDetails.jsjl,0)=1 
          then outDoRkDetails.iQuantity 
          else outDoRkDetails.iWeight 
     end*ISNULL(outDoRkDetails.jsdj,0) rkje,
     null as kcsl,null as kchssl
     from outDoRkdCata  left join outDoRkDetails on outDoRkdCata.djbh=outDoRkDetails.djbh
                  left join pubygxx on pubygxx.ygdm=outDoRkdCata.zdrdm
                  left join pubclxx on pubclxx.cldm=outDoRkDetails.cldm
                  left join pubkhxx on outDoRkdCata.gysdm = pubkhxx.khdm
     where outDoRkDetails.isMaterialFlag=1
           and (ltrim(outDoRkdCata.bmdm)=ltrim(@ckdm) or @ckdm='') 
           and outDoRkdCata.fsrq<=@endDate  and outDoRkdCata.fsrq>=@startDate
           and( outDoRkDetails.cldm=@cldm or ( @mhyes<>'0' 
           and outDoRkDetails.cldm like '%'+ltrim(rtrim(@cldm))+'%'))
           and  outDoRkdCata.bmdm in ('020502','020503','020506')
union all
SELECT @endDate AS FSSJ,'小计' as bz,'','' ,round(sum(b.qcsl),2),round(sum(b.qchssl),2),round(sum(b.qcje),2),
                   round(sum(b.fcsl),2),round(sum(b.fchssl),2),round(sum(b.fcje),2),
                   round(sum(b.rksl),2),round(sum(b.rkhssl),2),round(sum(b.rkje),2),
                   round(sum(b.qcsl)+sum(b.rksl)-sum(b.fcsl),2) as kcsl,
                   round(sum(b.qchssl)+sum(b.rkhssl)-sum(b.fchssl),2) as kchssl
 FROM 
(

  SELECT @startDate AS FSSJ,'期初库存' as bz,'' cldm,'' clmc,
                   sum(isnull(cc.qcsl,0)-isnull(cc.fcsl,0)+isnull(cc.rksl,0)) qcsl,
                   sum(isnull(cc.qchssl,0)+isnull(cc.rkhssl,0)-isnull(cc.fchssl,0)) qchssl,
                   sum(isnull(cc.qcje,0)+isnull(cc.rkje,0)-isnull(cc.fcje,0)) qcje,
                   0 fcsl,0 fchssl,0 fcje,
                   0 rksl,0 rkhssl,0 rkje
 from (
   --期初数据
   select null as fssj,'期初库存' as bz ,pubclxx1.cldm,pubclxx1.clmc,
    isnull(clpdbml.bykcgrsl,0)  qcsl,
    isnull(clpdbml.hssl,0) qchssl,isnull(clpdbml.bykcgrje,0) as qcje,
    0 as fcsl,0 as fchssl,0 as fcje,
    0 as rksl,0 as rkhssl,0 as rkje
    from ( pubclxx as pubclxx1 left join  clpdbml on pubclxx1.cldm=clpdbml.cldm and (clpdbml.bmdm=@ckdm or  @ckdm=''))
      where pubclxx1.cldm=@cldm or ( @mhyes<>'0' and pubclxx1.cldm like '%'+ltrim(rtrim(@cldm))+'%')
  union all
  --出库数据
  select clckdnr.lysj as fssj,'出库单据号:'+rtrim(clckdnr.ckdh)+'经手人:'+rtrim(pubygxx1.ygxm) as bz,pubclxx.cldm,pubclxx.clmc,
    0 as qcsl,0 as qchssl,0 as qcje,
    case when isnull(clckdml.returnFlag,0)=0 then 1 else -1 end * clckdnr.sl as fcsl,
    case when isnull(clckdml.returnFlag,0)=0 then 1 else -1 end * clckdnr.hssl as fchssl,
    case when isnull(clckdml.returnFlag,0)=0 then 1 else -1 end * clckdnr.csj as fcje,
    0 as rksl,0 as rkhssl,0 as rkje
    from ((( pubclxx left join  clckdnr on pubclxx.cldm=clckdnr.cldm and (clckdnr.ckbmdm=@ckdm or @ckdm=''))
          left join clckdml on clckdml.ckdh=clckdnr.ckdh and clckdnr.ckbmdm=clckdml.ckbmdm)  
          left join pubygxx as pubygxx1 on pubygxx1.ygdm=clckdml.lxrdm)
      where ( pubclxx.cldm=@cldm or ( @mhyes<>'0' and pubclxx.cldm like '%'+ltrim(rtrim(@cldm))+'%')) 
      and clckdnr.lysj is not null and clckdnr.lysj<@startDate
       and  clckdnr.ckbmdm in ('020502','020503','020506')
  union all
  --入库数据
  select clrkdml.rksj as fssj,'入库单号：'+rtrim(clrkdnr.rkdh)+'经手人:'+rtrim(pubygxx2.ygxm) as bz,pubclxx2.cldm ,pubclxx2.clmc, 
    0 as qcsl,0 as qchssl,0 as qcje,
    0 as fcsl,0 as fchssl,0 as fcje,
    case when ISNULL(clrkdml.returnFlag,0) =0 then 1 else -1 end * clrkdnr.sl as rksl,
    case when ISNULL(clrkdml.returnFlag,0) =0 then 1 else -1 end * clrkdnr.hssl as rkhssl,
    case when ISNULL(clrkdml.returnFlag,0) =0 then 1 else -1 end * clrkdnr.csj as rkje
              from ((( pubclxx as pubclxx2 left join  clrkdnr on pubclxx2.cldm=clrkdnr.cldm )
                      left join clrkdml on clrkdml.rkdh=clrkdnr.rkdh and (clrkdnr.dfck=@ckdm or @ckdm='') and clrkdnr.rkly=clrkdml.rkly)
                      left join pubygxx as pubygxx2 on pubygxx2.ygdm=clrkdml.jsr)
      where (pubclxx2.cldm=@cldm or ( @mhyes<>'0' and pubclxx2.cldm like '%'+ltrim(rtrim(@cldm))+'%') )
        and clrkdml.rksj is not null 
        and clrkdml.rksj<@startDate
        and  clrkdnr.dfck in ('020502','020503','020506')
  union all
  --入库数据（调进）
  select clckdnr.lysj as fssj,'出库(调拨)单据号:'+rtrim(clckdnr.ckdh)+'经手人:'+rtrim(pubygxx1.ygxm) as bz,pubclxx.cldm,pubclxx.clmc,
    0 as qcsl,0 as qchssl,0 as qcje,
    0 as fcsl,0 as fchssl,0 as fcje,
    case when isnull(clckdml.returnFlag,0)=0 then 1 else -1 end *clckdnr.sl  rksl,
     case when isnull(clckdml.returnFlag,0)=0 then 1 else -1 end *clckdnr.hssl rkhssl, 
     case when isnull(clckdml.returnFlag,0)=0 then 1 else -1 end *clckdnr.csj as rkje
    from ((( pubclxx left join  clckdnr on pubclxx.cldm=clckdnr.cldm)
            left join clckdml on clckdml.ckdh=clckdnr.ckdh and clckdnr.ckbmdm=clckdml.ckbmdm )
            left join pubygxx as pubygxx1 on pubygxx1.ygdm=clckdml.lxrdm)
      where  (clckdml.lybmdm=@ckdm or @ckdm='') and ( pubclxx.cldm=@cldm or ( @mhyes<>'0' 
             and pubclxx.cldm like '%'+ltrim(rtrim(@cldm))+'%') )and clckdnr.lysj is not null 
             and clckdnr.lysj<@startDate
              and  clckdml.lybmdm in ('020502','020503','020506')
  union all
  --销售数据
  select xsfhdml.fhrq as fssj,'发货(发出)单据号:'+rtrim(xsfhdml.xsfhdh)+'经手人:'+rtrim(pubygxx.ygxm) as bz,pubclxx.cldm,pubclxx.clmc,
     0 as qcsl, 0 as qchssl,0 as qcje,
     case when isnull(pubclxx.dfms,0)=0 then  xsfhdnr.fhsl else xsfhdnr.hssl end  as fcsl,
     case when isnull(pubclxx.dfms,0)=0 then xsfhdnr.hssl else xsfhdnr.fhsl end as fchssl,0 as fcje,
     0 as rksl,0 as rkhssl,0 as rkje
     from (((xsfhdnr left join xsfhdml on xsfhdnr.xsfhdh=xsfhdml.xsfhdh)
                  left join pubygxx on pubygxx.ygdm=xsfhdml.jsrdm)
                  left join pubclxx on pubclxx.cldm=xsfhdnr.wldm)
     where xsfhdml.thbs='0' 
       and (ltrim(xsfhdml.bmdm)=ltrim(@ckdm) or @ckdm='') 
       and xsfhdml.fhrq<@startDate 
       and ( xsfhdnr.wldm=@cldm or ( @mhyes<>'0' 
       and xsfhdnr.wldm like '%'+ltrim(rtrim(@cldm))+'%'))
       and  xsfhdml.bmdm in ('020502','020503','020506')
  union all
  --销售退货入库数据
  select xsfhdml.fhrq as fssj,'发货(退回)单据号:'+rtrim(xsfhdml.xsfhdh)+'经手人:'+rtrim(pubygxx.ygxm) as bz,pubclxx.cldm,pubclxx.clmc,
     null as qcsl, null as qchssl,null as qcje,
     null as fcsl,null as fchssl,null as fcje,
     xsfhdnr.fhsl  as rksl,xsfhdnr.hssl as rkhssl,null as rkje
     from (((xsfhdnr left join xsfhdml on xsfhdnr.xsfhdh=xsfhdml.xsfhdh)
                  left join pubygxx on pubygxx.ygdm=xsfhdml.jsrdm)
                  left join pubclxx on pubclxx.cldm=xsfhdnr.wldm)
     where xsfhdml.thbs='1' and (ltrim(xsfhdml.bmdm)=ltrim(@ckdm) or @ckdm='')
     and xsfhdml.fhrq<@startDate
     and( xsfhdnr.wldm=@cldm or ( @mhyes<>'0' 
     and xsfhdnr.wldm like '%'+ltrim(rtrim(@cldm))+'%'))
     and  xsfhdml.bmdm in ('020502','020503','020506')
  --外协发出
  union all
  select outDoCkdCata.fsrq as fssj,'发:'+pubkhxx.khjc+'，单据号:'+rtrim(outDoCkdCata.djbh)+'经手人:'+rtrim(pubygxx.ygxm) as bz,pubclxx.cldm,pubclxx.clmc,
     null as qcsl, null as qchssl,null as qcje,
     case when ISNULL(pubclxx.dfms,0)=0 then outDoCkDetails.iQuantity else  outDoCkDetails.iWeight end  as fcsl,
     case when ISNULL(pubclxx.dfms,0)=0 then outDoCkDetails.iWeight else outDoCkDetails.iQuantity end  as fchssl,null as fcje,
     null  as rksl, null as rkhssl,null as rkje
     from outDoCkdCata left join outDoCkDetails on outdockdcata.djbh=outDoCkDetails.djbh
                  left join pubygxx on pubygxx.ygdm=outDoCkdCata.zdrdm
                  left join pubclxx on pubclxx.cldm=outDoCkDetails.cldm
                  left join pubkhxx on outDoCkdCata.gysdm = pubkhxx.khdm
     where outDoCkDetails.isMaterialFlag=1
           and (ltrim(outDoCkdCata.bmdm)=ltrim(@ckdm) or @ckdm='')
           and outDoCkdCata.fsrq<@startDate 
           and( outDoCkDetails.cldm=@cldm or ( @mhyes<>'0'
           and outDoCkDetails.cldm like '%'+ltrim(rtrim(@cldm))+'%'))
           and  outDoCkdCata.bmdm in ('020502','020503','020506')
  --外协入库
  union all
  select outDoRkdCata.fsrq as fssj,'发:'+pubkhxx.khjc+'，单据号:'+rtrim(outDoRkdCata.djbh)+'经手人:'+rtrim(pubygxx.ygxm) as bz,pubclxx.cldm,pubclxx.clmc,
     null as qcsl, null as qchssl,null as qcje,
     null as fcsl,null as fchssl,null as fcje,
     case when ISNULL(pubclxx.dfms,0)=0 then outDoRkDetails.iQuantity else outDoRkDetails.iWeight end  as rksl,
     case when ISNULL(pubclxx.dfms,0)=0 then outDoRkDetails.iWeight else outDoRkDetails.iQuantity end as rkhssl,
     case when isnull(outDoRkDetails.jsjl,0)=1 
          then outDoRkDetails.iQuantity 
          else outDoRkDetails.iWeight 
     end*ISNULL(outDoRkDetails.jsdj,0)  rkje
     from outDoRkdCata  left join outDoRkDetails on outDoRkdCata.djbh=outDoRkDetails.djbh
                  left join pubygxx on pubygxx.ygdm=outDoRkdCata.zdrdm
                  left join pubclxx on pubclxx.cldm=outDoRkDetails.cldm
                  left join pubkhxx on outDoRkdCata.gysdm = pubkhxx.khdm
     where outDoRkDetails.isMaterialFlag=1
           and (ltrim(outDoRkdCata.bmdm)=ltrim(@ckdm) or @ckdm='')
           and outDoRkdCata.fsrq<@startDate
           and( outDoRkDetails.cldm=@cldm or ( @mhyes<>'0' and outDoRkDetails.cldm like '%'+ltrim(rtrim(@cldm))+'%'))
           and  outDoRkdCata.bmdm in ('020502','020503','020506')
  ) as cc
----
union all
--出库数据
select clckdnr.lysj as fssj,'出库单据号:'+rtrim(clckdnr.ckdh)+'经手人:'+rtrim(pubygxx1.ygxm) as bz,pubclxx.cldm,pubclxx.clmc,
    0 as qcsl,0 as qchssl,0 as qcje,
    case when isnull(clckdml.returnFlag,0)=0 then 1 else -1 end * clckdnr.sl as fcsl,
    case when isnull(clckdml.returnFlag,0)=0 then 1 else -1 end * clckdnr.hssl as fchssl,
    case when isnull(clckdml.returnFlag,0)=0 then 1 else -1 end * clckdnr.csj as fcje,
    0 as rksl,0 as rkhssl,0 as rkje
    from ((( pubclxx left join  clckdnr on pubclxx.cldm=clckdnr.cldm and (clckdnr.ckbmdm=@ckdm or @ckdm=''))
          left join clckdml on clckdml.ckdh=clckdnr.ckdh and clckdnr.ckbmdm=clckdml.ckbmdm)  
          left join pubygxx as pubygxx1 on pubygxx1.ygdm=clckdml.lxrdm)
      where ( pubclxx.cldm=@cldm or ( @mhyes<>'0' and pubclxx.cldm like '%'+ltrim(rtrim(@cldm))+'%')) and clckdnr.lysj is not null 
      and clckdnr.lysj<=@endDate and clckdnr.lysj>=@startDate
      and  clckdnr.ckbmdm in ('020502','020503','020506')
union all
--入库数据
select clrkdml.rksj as fssj,'入库单号：'+rtrim(clrkdnr.rkdh)+'经手人:'+rtrim(pubygxx2.ygxm) as bz,pubclxx2.cldm ,pubclxx2.clmc, 
    0 as qcsl,0 as qchssl,0 as qcje,
    0 as fcsl,0 as fchssl,0 as fcje,
    case when ISNULL(clrkdml.returnFlag,0) =0 then 1 else -1 end * clrkdnr.sl as rksl,
    case when ISNULL(clrkdml.returnFlag,0) =0 then 1 else -1 end * clrkdnr.hssl as rkhssl,
    case when ISNULL(clrkdml.returnFlag,0) =0 then 1 else -1 end * clrkdnr.csj as rkje
              from  pubclxx as pubclxx2 left join  clrkdnr on pubclxx2.cldm=clrkdnr.cldm 
                      left join clrkdml on clrkdml.rkdh=clrkdnr.rkdh and ( clrkdnr.dfck=@ckdm or @ckdm='') and clrkdnr.rkly=clrkdml.rkly
                      left join pubygxx as pubygxx2 on pubygxx2.ygdm=clrkdml.jsr
      where (pubclxx2.cldm=@cldm or ( @mhyes<>'0' and pubclxx2.cldm like '%'+ltrim(rtrim(@cldm))+'%') )
        and clrkdml.rksj is not null 
        and clrkdml.rksj<=@endDate and clrkdml.rksj>=@startDate
        and  clrkdnr.dfck in ('020502','020503','020506')
union all
--入库数据（调进）
select clckdnr.lysj as fssj,'出库(调拨)单据号:'+rtrim(clckdnr.ckdh)+'经手人:'+rtrim(pubygxx1.ygxm) as bz,pubclxx.cldm,pubclxx.clmc,
    0 as qcsl,0 as qchssl,0 as qcje,
    0 as fcsl,0 as fchssl,0 as fcje,
    case when isnull(clckdml.returnFlag,0)=0 then 1 else -1 end *clckdnr.sl  rksl,
     case when isnull(clckdml.returnFlag,0)=0 then 1 else -1 end *clckdnr.hssl rkhssl, 
     case when isnull(clckdml.returnFlag,0)=0 then 1 else -1 end *clckdnr.csj as rkje
    from ((( pubclxx left join  clckdnr on pubclxx.cldm=clckdnr.cldm)
            left join clckdml on clckdml.ckdh=clckdnr.ckdh and clckdnr.ckbmdm=clckdml.ckbmdm )
            left join pubygxx as pubygxx1 on pubygxx1.ygdm=clckdml.lxrdm)
      where (clckdml.lybmdm=@ckdm or @ckdm='') and ( pubclxx.cldm=@cldm or ( @mhyes<>'0' and pubclxx.cldm like '%'+ltrim(rtrim(@cldm))+'%') )
      and clckdnr.lysj is not null
      and clckdnr.lysj<=@endDate and clckdnr.lysj>=@startDate
      and  clckdml.lybmdm in ('020502','020503','020506')
union all
--销售数据
select xsfhdml.fhrq as fssj,'发货(发出)单据号:'+rtrim(xsfhdml.xsfhdh)+'经手人:'+rtrim(pubygxx.ygxm) as bz,pubclxx.cldm,pubclxx.clmc,
     0 as qcsl, 0 as qchssl,0 as qcje,
     case when isnull(pubclxx.dfms,0)=0 then  xsfhdnr.fhsl else xsfhdnr.hssl end  as fcsl,
     case when isnull(pubclxx.dfms,0)=0 then xsfhdnr.hssl else xsfhdnr.fhsl end as fchssl,0 as fcje,
     0 as rksl,0 as rkhssl,0 as rkje
     from (((xsfhdnr left join xsfhdml on xsfhdnr.xsfhdh=xsfhdml.xsfhdh)
                  left join pubygxx on pubygxx.ygdm=xsfhdml.jsrdm)
                  left join pubclxx on pubclxx.cldm=xsfhdnr.wldm)
     where xsfhdml.thbs='0' and (ltrim(xsfhdml.bmdm)=ltrim(@ckdm)or @ckdm='') 
           and xsfhdml.fhrq<=@endDate and( xsfhdnr.wldm=@cldm or ( @mhyes<>'0' 
           and xsfhdnr.wldm like '%'+ltrim(rtrim(@cldm))+'%'))
           and xsfhdml.fhrq>=@startDate
           and  xsfhdml.bmdm in ('020502','020503','020506')
union all
--销售退货入库数据
select xsfhdml.fhrq as fssj,'发货(退回)单据号:'+rtrim(xsfhdml.xsfhdh)+'经手人:'+rtrim(pubygxx.ygxm) as bz,pubclxx.cldm,pubclxx.clmc,
     null as qcsl, null as qchssl,null as qcje,
     null as fcsl,null as fchssl,null as fcje,
     xsfhdnr.fhsl  as rksl,xsfhdnr.hssl as rkhssl,null as rkje
     from (((xsfhdnr left join xsfhdml on xsfhdnr.xsfhdh=xsfhdml.xsfhdh)
                  left join pubygxx on pubygxx.ygdm=xsfhdml.jsrdm)
                  left join pubclxx on pubclxx.cldm=xsfhdnr.wldm)
     where xsfhdml.thbs='1' and ( ltrim(xsfhdml.bmdm)=ltrim(@ckdm) or @ckdm='') 
           and xsfhdml.fhrq<=@endDate and( xsfhdnr.wldm=@cldm or ( @mhyes<>'0' 
           and xsfhdnr.wldm like '%'+ltrim(rtrim(@cldm))+'%'))
           and xsfhdml.fhrq>=@startDate
           and  xsfhdml.bmdm in ('020502','020503','020506')
--外协发出
union all
select outDoCkdCata.fsrq as fssj,'发:'+pubkhxx.khjc+'，单据号:'+rtrim(outDoCkdCata.djbh)+'经手人:'+rtrim(pubygxx.ygxm) as bz,pubclxx.cldm,pubclxx.clmc,
     null as qcsl, null as qchssl,null as qcje,
     case when ISNULL(pubclxx.dfms,0)=0 then outDoCkDetails.iQuantity else  outDoCkDetails.iWeight end  as fcsl,
     case when ISNULL(pubclxx.dfms,0)=0 then outDoCkDetails.iWeight else outDoCkDetails.iQuantity end  as fchssl,null as fcje,
     null  as rksl, null as rkhssl,null as rkje
     from outDoCkdCata left join outDoCkDetails on outdockdcata.djbh=outDoCkDetails.djbh
                  left join pubygxx on pubygxx.ygdm=outDoCkdCata.zdrdm
                  left join pubclxx on pubclxx.cldm=outDoCkDetails.cldm
                  left join pubkhxx on outDoCkdCata.gysdm = pubkhxx.khdm
     where outDoCkDetails.isMaterialFlag=1
           and (ltrim(outDoCkdCata.bmdm)=ltrim(@ckdm) or @ckdm='')
           and outDoCkdCata.fsrq<=@endDate 
           and( outDoCkDetails.cldm=@cldm or ( @mhyes<>'0' 
           and outDoCkDetails.cldm like '%'+ltrim(rtrim(@cldm))+'%'))
           and outDoCkdCata.fsrq>=@startDate
           and  outDoCkdCata.bmdm in ('020502','020503','020506')
--外协入库
union all
select outDoRkdCata.fsrq as fssj,'发:'+pubkhxx.khjc+'，单据号:'+rtrim(outDoRkdCata.djbh)+'经手人:'+rtrim(pubygxx.ygxm) as bz,pubclxx.cldm,pubclxx.clmc,
     null as qcsl, null as qchssl,null as qcje,
     null as fcsl,null as fchssl,null as fcje,
     case when ISNULL(pubclxx.dfms,0)=0 then outDoRkDetails.iQuantity else outDoRkDetails.iWeight end  as rksl,
     case when ISNULL(pubclxx.dfms,0)=0 then outDoRkDetails.iWeight else outDoRkDetails.iQuantity end as rkhssl,
     case when isnull(outDoRkDetails.jsjl,0)=1 
          then outDoRkDetails.iQuantity 
          else outDoRkDetails.iWeight 
     end*ISNULL(outDoRkDetails.jsdj,0)  rkje 
     from outDoRkdCata  left join outDoRkDetails on outDoRkdCata.djbh=outDoRkDetails.djbh
                  left join pubygxx on pubygxx.ygdm=outDoRkdCata.zdrdm
                  left join pubclxx on pubclxx.cldm=outDoRkDetails.cldm
                  left join pubkhxx on outDoRkdCata.gysdm = pubkhxx.khdm
     where outDoRkDetails.isMaterialFlag=1
           and (ltrim(outDoRkdCata.bmdm)=ltrim(@ckdm) or @ckdm='')
           and outDoRkdCata.fsrq<=@endDate 
           and outDoRkdCata.fsrq>=@startDate
           and( outDoRkDetails.cldm=@cldm or ( @mhyes<>'0' and outDoRkDetails.cldm like '%'+ltrim(rtrim(@cldm))+'%'))
           and  outDoRkdCata.bmdm in ('020502','020503','020506')
) as b

) as c
order by fssj

if @@error<>0  set @result='00' else set @result='01'
return


GO

-- ============================================================
-- dbo.look_yszk_2025mx  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================
CREATE PROCEDURE [dbo].[look_yszk_2025mx]
@khdm char(16),
@qmye float,
@jffsehj float,
@dffsehj float,
@dx char(2),
@result char (2) output 
AS
declare @startBookDate datetime
--获取记帐开始日期
select @startBookDate = dl 
from pubdmxx
where msxx = '开始记帐' and lb = 'book'
select s.khqc, khddbh,xsfhdh,wlgg,syjl,jsPrice,jsQuantity,ykpje,fsrq,zy,jffse,dffse,jsr,iQuantity,iWeight from(

select khdm,  CAST('' as varchar(30)) khddbh,CAST('' as varchar(30) ) xsfhdh,CAST('' as varchar(100)) wlgg,CAST('' as varchar(16)) syjl,CAST(null as decimal(9,4)) jsPrice,CAST(null as decimal(8,2)) jsquantity, 
  null as fsrq,'期初余额' as zy,
cast(wlkqcye.zmye+wlkqcye.wjsye as decimal(12,2) )jffse,null as dffse,null as jsr,cast(wlkqcye.zmye as decimal(12,2)) ykpje, 
cast(null as decimal(10,2)) iQuantity,cast(null as decimal(10,2)) iWeight
from wlkqcye  
where  wlkqcye.khdm=@khdm
  
--回笼数据
union all
select hkhl.khdm, CAST('' as varchar(30)) khddbh,CAST('' as varchar(30) ) xsfhdh,CAST('' as varchar(30)) wlgg,CAST('' as varchar(16)) syjl,
 CAST(null as decimal(9,4)) jsPrice,CAST(null as decimal(8,2)) jsquantity, 
 hkhl.fsrq ,case when yeswlkhl='0' then '[退款]' else '' end +'票据流水号：'+rtrim(pjid)+'；'+'原始号码：'+rtrim(pjhm)+
+'('+rtrim(pubdmxx.msxx)+')' zy ,null as jffse,  
  je*hl*case when  hkhl.importBankAccNumber is not null then 1 else -1 end  as  dffse,pubygxx.ygxm as jsr ,null ykpje, null iQuantity,null iWeight
from (((hkhl left join pubdmxx on hkhl.pjzl=pubdmxx.id and pubdmxx.lb='PJZL')
       left join pubygxx on pubygxx.ygdm=hkhl.jsr)
       left join pubkhxx on  hkhl.khdm=pubkhxx.khdm) 
       left join pubBankAccount g
         on  case when  hkhl.importBankAccNumber is not null then hkhl.importBankAccNumber else hkhl.outputBankAccNumber end=g.bankAccNumber
where hkhl.wllx='01' and ( hkhl.khdm=@khdm or @khdm=pubkhxx.glqy )
      and ISNULL(hkhl.accType,0)=0
      and ISNULL(hkhl.nonAcc,0)<>1
      and hkhl.fsrq>='2026-01-01'
      and ( isnull(hkhl.abcFlag,0)<>1 or 
            hkhl.khdm not in ('szaln','gqjs','zjghxly','qt')
          ) 
           
--结算数据
union all
select xsjsdml.khdm, case when h.khddbh='' then f.wfddbh+'R'+CAST(f.cx as varchar) else h.khddbh end khddbh, 
       case when d.xsfhdh is null then c.jsdh else d.xsfhdh end xsfhdh, 
       case when  ISNULL(f.khcpmc,'')='' then i.khcpmc else f.khcpmc end+' '+c.cldm+c.iColor+cast(c.iLength as varchar)+'mm'+' '+ISNULL(f.bjcz,'')
        +case when ISNULL(f.heatTreat,'')<>'' then '-'+ISNULL(f.heatTreat,'') else '' end wlgg,
  case when c.jsjl='01' then 'kg'
       when c.jsjl='02' then '支'
       when c.jsjl='03' then '米'
  end syjl,
  c.dj jsPrice ,
  case when c.jsjl='01' then c.sl
       when c.jsjl='02' then c.hssl
       when c.jsjl='03' then c.hssl*c.ilength/1000.00
  end*case when @dx='03' and xsjsdml.thbs='0' then -1 else 1 end jsquantity,
 isnull(e.fhrq, xsjsdml.jsrq) as fsrq,
 case when xsjsdml.thbs='1' 
      then ISNULL(d.bz,xsjsdml.bz) 
      else '(退货),'+ISNULL(d.bz,xsjsdml.bz) 
 end zy,
  cast(case when c.jsjl='01' then c.sl
       when c.jsjl='02' then c.hssl
       when c.jsjl='03' then c.hssl*c.ilength/1000.00
      end*case when @dx='03' and xsjsdml.thbs='0' then -1 else 1 end*c.dj AS decimal(12,2) ) jffse ,null as dffse,pubygxx.ygxm as jsr,
  c.ykpje ,c.hssl*case when @dx='03' and xsjsdml.thbs='0' then -1 else 1 end ,c.sl*case when @dx='03' and xsjsdml.thbs='0' then -1 else 1 end 
from  xsjsdml 
       left join pubygxx on pubygxx.ygdm=xsjsdml.zdrdm
       left join pubkhxx on  xsjsdml.khdm=pubkhxx.khdm  
       left join xsjsdnr c
         on xsjsdml.jsdh=c.jsdh
       left join xsfhdnr d
        on c.xsfhdh=d.xsfhdh
          and c.fhdhc=d.cx 
       left join xsfhdml e
          on d.xsfhdh=e.xsfhdh
       left join khddnr f
         on d.ddbh=f.wfddbh
          and d.ddhc=f.cx
       left join khddml h 
         on f.wfddbh=h.wfddbh
       left join wlPmNo i 
         on d.wldm=i.wlxh
           and d.pmno=i.pmNO
where (xsjsdml.khdm=@khdm or @khdm=pubkhxx.glqy) 
   and xsjsdml.jsrq>@startBookDate
   
   
	--  and ISNULL(xsjsdml.nocacu,0)=0

--往来调帐
UNION all
select wlztz.khdm, 
  CAST('' as varchar(30)) khddbh,wlztz.djid xsfhdh,CAST('' as varchar(30)) wlgg,CAST('' as varchar(16)) syjl,CAST(null as decimal(9,4)) jsPrice,CAST(null as decimal(8,2)) jsquantity,
  wlztz.zdrq as fsrq,
  case  when wlztz.je<0  then '[冲减]：' else '增加：' end +
  '往来调整('+rtrim(pubdmxx.msxx)+rtrim(wlztz.bz)+')'+'//调整单据号'+rtrim(wlztz.djid)  as zy,
  case when @dx<>'03' then  abs(wlztz.je) else wlztz.je end  as  jffse,null as dffse,
  pubygxx.ygxm as jsr,wlztz.ykpje, null iQuantity,null iWeight
from ((( wlztz left join pubygxx on wlztz.zdr=pubygxx.ygdm)
                     left join pubdmxx on wlztz.yy=pubdmxx.id and pubdmxx.lb='WLZDZYY') 
                     left join pubkhxx on wlztz.khdm=pubkhxx.khdm)   
where wlztz.khdm=@khdm or @khdm=glqy
 
                
) as x
 left join pubkhxx s
  on x.khdm=s.khdm
 
order by x.fsrq
if @@error<>0 set @result='00' else set @result='01'
return






GO

-- ============================================================
-- dbo.look_yszk_acc_mx  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================

CREATE PROCEDURE [dbo].[look_yszk_acc_mx]
@period varchar(6),
@khdm varchar(16),
@qmye float,
@jffsehj float,
@dffsehj float,
@dx varchar(2),
@result varchar (2) output 
AS
declare @startBookDate datetime
declare @startDate datetime
declare @endDate datetime
select @startDate=a.ksrq,@endDate=a.jsrq
from kjqj a
where a.qj=@period
if @startDate=null 
   set @startDate='2016-01-01'
if @endDate=null 
  set @endDate = '2080-12-31'   
--获取记帐开始日期
select @startBookDate = dl 
from pubdmxx
where msxx = '开始记帐' and lb = 'book'



select fsrq,billId,pjid,zy,round(jffse,2) jffse,round(dffse,2) dffse,jsr,noCancelAmt,
  initNoCancelAmt from(
select '2025-12-31' as fsrq,'' billId,'' pjid,'期初余额' as zy,
round(wlkqcye.zmye+wlkqcye.wjsye,2) jffse,null as dffse,null as jsr,newid() as cx,
null noCancelAmt,null initNoCancelAmt 
from wlkqcye  
where wllx='01' 
      and wlkqcye.khdm=@khdm
     
--回笼数据
union all
select hkhl.fsrq ,'' billId,hkhl.pjid,
       '收款流水号：'+rtrim(isnull(pjid,''))+'；'+'原始单号：'+hkhl.pjhm+';'+isnull(hkhl.detail,'') zy,
       null as jffse,  
       case when hkhl.importBankAccNumber is not null then 1 else -1 end * je dffse,pubygxx.ygxm as jsr ,newid() as cx,
       case when hkhl.importBankAccNumber is null then -1 else 1 end * 
       case when ISNULL(hkhl.changeSourcePjid,'')<>'' 
            then 0
            else ISNULL(hkhl.initNoCancelAmt,0)-ISNULL(hkhl.hasCancelAmt,0)-ISNULL(hkhl.changedAmt,0)
       end noCancelAmt,
       case when ISNULL(hkhl.changeSourcePjid,'')<>'' 
            then 0 
            else hkhl.initNoCancelAmt-ISNULL(hkhl.changedAmt,0)
       end initNoCancelAmt    
from hkhl 
       left join pubygxx on pubygxx.ygdm=hkhl.jsr
       left join pubkhxx on  hkhl.khdm=pubkhxx.khdm   
       left join pubBankAccount a on hkhl.importBankAccNumber = a.bankAccNumber and hkhl.importBankAccNumber is not null
       left join pubBankAccount b on hkhl.outputBankAccNumber = a.bankAccNumber and hkhl.outputBankAccNumber is not null    
where  ( hkhl.khdm=@khdm or @khdm=pubkhxx.glqy )
      and isnull(hkhl.accType,0)=0
      and hkhl.fsrq>@startBookDate
      and hkhl.fsrq>='2026-01-01'
     -- and hkhl.fsrq>=@startDate 
      and hkhl.fsrq<=@endDate
      and isnull(hkhl.abcFlag,0)<>1

--模具压金
--union
--select clcgsqdml.zdrq as fsrq,'模具预收款：'+rtrim(clcgsqdml.sqdh)+'(采购申请单号)' as zy,
--sum(clcgsqdnr.pfsl*clcgsqdnr.pfdj) as jffse,null as dffse,null as jsr,newid() as cx
--      from ((clcgsqdnr left join clcgsqdml on clcgsqdnr.sqdh=clcgsqdml.sqdh)    
--               left join pubkhxx on clcgsqdnr.mbkh=pubkhxx.khdm)
--               where ltrim(rtrim(clcgsqdnr.mbkh))=ltrim(rtrim(@khdm)) and clcgsqdnr.yesornotsf='1'          
--               group by clcgsqdml.zdrq,'模具预收款：'+rtrim(clcgsqdml.sqdh)+'(采购申请单号)'
--发票
UNION all
select a.makeDate as fsrq,a.billId billId,'' pjid,'发票号：'+a.billNo  zy,
       a.amount  jffse,null as dffse,b.ygxm as jsr, newid() as cx,
       ISNULL(a.initNoCancelAmt,0)-ISNULL(a.hasCancelAmt,0) noCancelAmt,a.initNoCancelAmt
from  sailBillCat a left join pubygxx b on a.makePerson=b.ygdm                     
                     left join pubkhxx c on a.cusCode = c.khdm   
where  (a.cusCode=@khdm or @khdm=isnull(c.glqy,''))
      and a.makeDate>@startBookDate
   --   and a.makeDate>=@startDate 
      and a.makeDate<=@endDate
      and isnull(a.cancelFlag,0)<>1
    --  and a.makeDate>='2025-11-01'
      
) as c 
if @@error<>0 set @result='00' else set @result='01'
return







GO

-- ============================================================
-- dbo.look_yszk_mx  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================


CREATE PROCEDURE [dbo].[look_yszk_mx]
@khdm char(16),
@qmye float,
@jffsehj float,
@dffsehj float,
@dx char(2),
@result char (2) output 
AS
declare @startBookDate datetime
--获取记帐开始日期
select @startBookDate = dl 
from pubdmxx
where msxx = '开始记帐' and lb = 'book'
select fsrq,zy,jffse,dffse,jsr from(
select null as fsrq,'期初余额' as zy,
wlkqcye.zmye+wlkqcye.wjsye as jffse,null as dffse,null as jsr,newid() as cx
from wlkqcye  where wllx='01' and wlkqcye.khdm=@khdm
--回笼数据
union all
select hkhl.fsrq ,case when yeswlkhl='0' then '[退款]' else '' end +'票据流水号：'+rtrim(pjid)+'；'+'原始号码：'+rtrim(pjhm)+
+'('+rtrim(pubdmxx.msxx)+')',null as jffse,  
  je*hl*case when  hkhl.importBankAccNumber is not null then 1 else -1 end  as  dffse,pubygxx.ygxm as jsr ,newid() as cx
from (((hkhl left join pubdmxx on hkhl.pjzl=pubdmxx.id and pubdmxx.lb='PJZL')
       left join pubygxx on pubygxx.ygdm=hkhl.jsr)
       left join pubkhxx on  hkhl.khdm=pubkhxx.khdm)   
where hkhl.wllx='01' and ( hkhl.khdm=@khdm or @khdm=pubkhxx.glqy )
      and ISNULL(hkhl.accType,0)=0
      and ISNULL(hkhl.nonAcc,0)<>1
      and ( isnull(hkhl.abcFlag,0)<>1 or 
            hkhl.khdm not in ('szaln','gqjs','zjghxly','qt')
          )
--结算数据
union all
select xsjsdml.jsrq as fsrq,
case when xsjsdml.thbs='1' then '结算单号：'+rtrim(xsjsdml.jsdh)+'；'+rtrim(xsjsdml.bz) else
 '(退货)结算单号：'+rtrim(xsjsdml.jsdh)+'；'+rtrim(xsjsdml.bz) end
 as zy,
case when @dx='03' and xsjsdml.thbs='0' then xsjsdml.zje*(-1.00) else xsjsdml.zje end   as jffse,null as dffse,pubygxx.ygxm as jsr,newid() as cx
from (( xsjsdml left join pubygxx on pubygxx.ygdm=xsjsdml.zdrdm)
        left join pubkhxx on  xsjsdml.khdm=pubkhxx.khdm)   
where (xsjsdml.khdm=@khdm or @khdm=pubkhxx.glqy) 
   and xsjsdml.jsrq>@startBookDate
--模具压金
--union
--select clcgsqdml.zdrq as fsrq,'模具预收款：'+rtrim(clcgsqdml.sqdh)+'(采购申请单号)' as zy,
--sum(clcgsqdnr.pfsl*clcgsqdnr.pfdj) as jffse,null as dffse,null as jsr,newid() as cx
--      from ((clcgsqdnr left join clcgsqdml on clcgsqdnr.sqdh=clcgsqdml.sqdh)    
--               left join pubkhxx on clcgsqdnr.mbkh=pubkhxx.khdm)
--               where ltrim(rtrim(clcgsqdnr.mbkh))=ltrim(rtrim(@khdm)) and clcgsqdnr.yesornotsf='1'          
--               group by clcgsqdml.zdrq,'模具预收款：'+rtrim(clcgsqdml.sqdh)+'(采购申请单号)'
--往来调帐
UNION all
select wlztz.zdrq as fsrq,case  when wlztz.je<0  then '[冲减]：' else '增加：' end +
       '往来调整('+rtrim(pubdmxx.msxx)+rtrim(wlztz.bz)+')'+'//调整单据号'+rtrim(wlztz.djid)  as zy,
       case when @dx<>'03' then  abs(wlztz.je) else wlztz.je end  as  jffse,null as dffse,pubygxx.ygxm as jsr, newid() as cx
       from ((( wlztz left join pubygxx on wlztz.zdr=pubygxx.ygdm)
                     left join pubdmxx on wlztz.yy=pubdmxx.id and pubdmxx.lb='WLZDZYY') 
                     left join pubkhxx on wlztz.khdm=pubkhxx.khdm)   
where wlztz.khdm=@khdm or @khdm=glqy
                 
) as c 
union all
select CONVERT(varchar(100), GETDATE()+1, 23),'(小计)期末余额:'+str(@qmye,15,2),@jffsehj,@dffsehj,null
order by fsrq
if @@error<>0 set @result='00' else set @result='01'
return






GO

-- ============================================================
-- dbo.look_yszk_zz  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================




CREATE PROCEDURE  [dbo].[look_yszk_zz]
@kjqj char(6),
@dqdm char(16),
@xsy  char(16),
@result char(2) output
AS
declare @startBookDate datetime
declare @startdate datetime
declare @enddate datetime
declare @endBillDate varchar(10)
select @startdate=ksrq,@enddate=jsrq from kjqj where @kjqj=qj
--获取记帐开始日期
select @startBookDate = dl 
from pubdmxx
where msxx = '开始记帐' and lb = 'book'
--获取开票截止日期
select @endBillDate = dl 
from pubdmxx
where msxx = '开票截止' and lb = 'bill'

--select xsy,khjc,khdm,qcye,hlhk,byjsje,byhlhk,wjsye,jsje,zfhje,ljmjyj,bymjyj,zmye
--from 
--(
select w.initCancelFlag,c.xsy,c.khjc+'..'+case when isnull(w.xyed,0)<>0 then '铺底:'+cast(w.xyed as varchar)+';' else '' end
	+ isnull(case 
		   when isnull(w.jsfs,'') = '02' then '日结'
  		   when isnull(w.jsfs,'') = '03' then '月结'
           when isnull(w.jsfs,'') <> '01' and isnull(w.jsfs,'') <> '02' and isnull(w.jsfs,'') <> '03'  then ''
      end
    + case when isnull(w.jsfs,'') = '03' then  case when isnull(w.monthBookDay,0) = 0 then '月底' else cast ( isnull(w.monthBookDay,0) as varchar) +'号' end else '' end,'')
	+ case when isnull(w.jstcts,0)<>0  then cast(w.jstcts as varchar)+'天' else '' end
+' ' khjc,
c.khdm ,round(sum(qcye),2) as qcye,round(sum(hlhk),2)as hlhk,
round(sum(byjsje),2) as byjsje,round(sum(byhlhk),2) as byhlhk,
round(sum(wjsye),2) as wjsye ,round(sum(jsje),2) as jsje,
round(sum(zfhje),2) as zfhje ,sum(ljmjyj) as ljmjyj,sum(bymjyj) as bymjyj,
round(sum(qcye+ljmjyj+round(jsje,2)-hlhk),2) as zmye,
round(  case when (sum(qcye+ljmjyj+jsje-hlhk-noPayDate) > sum(qcye+ljmjyj+jsje-hlhk-pt) or sum(pt) = 0 ) and w.jsfs <>'01'
             then case when sum(qcye+ljmjyj+jsje-hlhk-noPayDate) >0 
			           then sum(qcye+ljmjyj+jsje-hlhk-noPayDate) 
                       else 0 
                  end
             else case when sum(qcye+ljmjyj+jsje-hlhk-pt) >0 
			           then sum(qcye+ljmjyj+jsje-hlhk-pt) 
                       else 0 
                  end   
         end
 ,2) 
  as outDateBalance,
round(sum(case when abs(round(isnull(wkpje,0)+0.00001,2))>=0.01 then round(isnull(wkpje,0)+0.00001,2) else 0 end ),2) as wkpje,
round(sum(nowMonth),2) as nowMonth,
ROUND(SUM(totalBillAmount),2) totalBillAmount,SUM(totalKpje) totalKpje
from
(
--期初数据
select pubkhxx.xsy, case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then  pubkhxx.khjc else glkh.khjc end as khjc ,
       case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then pubkhxx.dqdm else glkh.dqdm end as dqdm,
       case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then wlkqcye.khdm else pubkhxx.glqy  end as khdm , --有关联企业取关联企业
       wlkqcye.zmye as qcye,0 as hlhk,0 as byjsje,0 as byhlhk, 0 as wjsye,
       cast(wlkqcye.wjsye as decimal(9,2)) as jsje,0 as zfhje,  ---wlkqcye.wjsye
       0 as ljmjyj,0 as bymjyj,newid() as cx,wlkqcye.wjsye as wkpje,0.00 as nowMonth,0.00 noPayDate,0.00 pt,
       0.00 totalBillAmount,0.00 totalKpje
from (( wlkqcye left join pubkhxx on wlkqcye.khdm=pubkhxx.khdm)
       left join pubkhxx as glkh on pubkhxx.glqy=glkh.khdm)
 where wlkqcye.wllx='01' 
 and pubkhxx.khjc<>'零星户' 
 
  
--铺底数
  union all
   select pubkhxx.xsy, case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then  pubkhxx.khjc else glkh.khjc end as khjc ,
       case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then pubkhxx.dqdm else glkh.dqdm end as dqdm,
       case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then pubkhxx.khdm else pubkhxx.glqy  end as khdm , --有关联企业取关联企业
       0.00 as qcye,0 as hlhk,0 as byjsje,0 as byhlhk, 0 as wjsye,0 as jsje,0 as zfhje,  ---wlkqcye.wjsye
       0 as ljmjyj,0 as bymjyj,newid() as cx,0.00 as wkpje,0.00 as nowMonth,0.00 noPayDate, isnull(pubkhxx.xyed,0) pt,
       0.00 totalBillAmount,0.00 totalKpje
 from pubkhxx left join pubkhxx as glkh on pubkhxx.glqy=glkh.khdm
         where  isnull(pubkhxx.khlb,'')<> '02' and ( pubkhxx.dqdm=@dqdm or rtrim(ltrim(@dqdm))='0' ) 
         and  (pubkhxx.xsy=@xsy or rtrim(ltrim(@xsy))='0' ) 
         and pubkhxx.khjc<>'零星户' 
 
--回笼数据
union all
 select pubkhxx.xsy, case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then pubkhxx.khjc else glkh.khjc end as khjc,
        case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then pubkhxx.dqdm else glkh.dqdm end as dqdm, 
        case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then hkhl.khdm else pubkhxx.glqy  end as khdm ,
        0 as qcye,case when hkhl.importBankAccNumber is not null then round(hkhl.je*hkhl.hl+0.00001,2) 
                       else round((-1)*hkhl.je*hkhl.hl+0.00001,2) end as hlhk,0 as byjsje,0 as byhlhk,0 as wjsye,0 as jsje,0 as zfhje,
        0 as ljmjyj,0 as bymjyj,newid() as cx,0.00 as wkpje,0.00 as nowMonth,0.00 noPayDate,0.00 pt,
        0.00 totalBillAmount,0.00 totalKpje
        from (( hkhl left join pubkhxx on hkhl.khdm=pubkhxx.khdm)
                     left join pubkhxx as glkh on pubkhxx.glqy=glkh.khdm) 
              where hkhl.wllx='01'
                    and pubkhxx.khjc<>'零星户' 
					and hkhl.fsrq>='2026-01-01'
                    and hkhl.fsrq<=@enddate
                    and  ISNULL(hkhl.nonAcc,0)<>1
                    and ISNULL(hkhl.accType,0)=0
                    and  ( isnull(hkhl.abcFlag,0)<>1 or 
                           hkhl.khdm not in ('szaln','gqjs','zjghxly','qt')
                         )

--本月回笼
union all
 select pubkhxx.xsy, case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then pubkhxx.khjc else glkh.khjc end as khjc,
        case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then pubkhxx.dqdm else glkh.dqdm end as dqdm, 
        case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then hkhl.khdm else pubkhxx.glqy  end as khdm ,
        0 as qcye,0 as hlhk,0 as byjsje,case when hkhl.importBankAccNumber is not null then round(hkhl.je*hkhl.hl,2) else round((-1)*hkhl.je*hkhl.hl,2) end as  byhlhk,0 as wjsye,0 as jsje,0 as zfhje,
        0 as ljmjyj,0 as bymjyj,newid() as cx,0.00 as wkpje,0.00 as nowMonth,0.00 noPayDate,0.00 pt,
        0.00 totalBillAmount,0.00 totalKpje
        from (( hkhl left join pubkhxx on hkhl.khdm=pubkhxx.khdm)
                     left join pubkhxx as glkh on pubkhxx.glqy=glkh.khdm) 
              where hkhl.wllx='01' and fsrq>=@startdate 
                     and fsrq<=@enddate 
                     and  ltrim(pubkhxx.khjc)<>'零星户'
                     and  ISNULL(hkhl.nonAcc,0)<>1
                     and  ISNULL(hkhl.accType,0)=0
					 and hkhl.fsrq>='2026-01-01'
                     and ( isnull(hkhl.abcFlag,0)<>1 or 
                            hkhl.khdm not in ('szaln','gqjs','zjghxly','qt')
                         )
--结算数据
union all
select pubkhxx.xsy,case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then pubkhxx.khjc else glkh.khjc end as khjc,
       case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then pubkhxx.dqdm else glkh.dqdm end as dqdm, 
       case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then xsjsdml.khdm else pubkhxx.glqy  end as khdm ,
0 as qcye,0 as hkhl,0 as byjsje,0 as byhlhk,0 as wjsye,
    --case when xsjsdml.thbs='1' then xsjsdml.zje  else (-1)*xsjsdml.zje end as jsje,
    case when xsjsdml.thbs='1' then 1  else (-1) end*
    round(case when xsjsdnr.jsjl= '01' then xsjsdnr.sl 
               when xsjsdnr.jsjl= '02' then xsjsdnr.hssl 
               when xsjsdnr.jsjl= '03' then cast(xsjsdnr.iLength*1.00/1000.00*xsjsdnr.hssl as decimal(9,2))
               end*xsjsdnr.dj,2) jsje,              
    0 as zfhje,
    0 as ljmjyj,0 as bymjyj,newid() as cx,
case when xsjsdml.jsrq<=@endBillDate then 0.00 else 
	   case when xsjsdml.thbs='1' then 1.00  else (-1.00) end*
	   round(
	         case when xsjsdnr.jsjl= '01' then xsjsdnr.sl 
                  when xsjsdnr.jsjl= '02' then xsjsdnr.hssl 
                  when xsjsdnr.jsjl= '03' then cast(xsjsdnr.iLength*1.00/1000.00*xsjsdnr.hssl as decimal(9,2))
	          end    *xsjsdnr.dj     
                 - isnull(xsjsdnr.ykpje,0)+0.00001,2)  
      end     wkpje,
	--case when xsjsdml.thbs='1' then xsjsdml.zje - isnull(xsjsdml.ykpje,0)  else (-1)*(xsjsdml.zje  - isnull(xsjsdml.ykpje,0))  end
    -- end  wkpje,
     0.00 as nowMonth,0.00 noPayDate,0.00 pt,
     case when xsjsdml.thbs='1' then 1 else (-1) end *round(isnull(xsjsdnr.ykpje,0),2) totalBillAmount,
     0.00 totalKpje
      from ((xsjsdml left join pubkhxx on xsjsdml.khdm=pubkhxx.khdm)
                     left join xsjsdnr on xsjsdml.jsdh=xsjsdnr.jsdh
                      left join pubkhxx as glkh on pubkhxx.glqy=glkh.khdm) 
where xsjsdml.jsrq<=@enddate and xsjsdml.jsrq>@startBookDate
      and pubkhxx.khjc<>'零星户'  



--未到期结算金额
union all
select pubkhxx.xsy,case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then pubkhxx.khjc else glkh.khjc end as khjc,
       case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then pubkhxx.dqdm else glkh.dqdm end as dqdm, 
       case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then xsjsdml.khdm else pubkhxx.glqy  end as khdm ,
0 as qcye,0 as hkhl,0 as byjsje,0 as byhlhk,0 as wjsye,
   0.00 jsje,0 as zfhje,
    0 as ljmjyj,0 as bymjyj,newid() as cx,
    0.00 wkpje,0.00 as nowMonth,
   case when xsjsdml.thbs='1' then xsjsdml.zje  else (-1)*xsjsdml.zje end  noPayDate,0.00 pt,
   0.00 totalBillAmount,0.00 totalKpje
      from ((xsjsdml left join pubkhxx on xsjsdml.khdm=pubkhxx.khdm)
                      left join pubkhxx as glkh on pubkhxx.glqy=glkh.khdm) 
     where xsjsdml.jsrq<=@enddate
           and xsjsdml.jsrq>@startBookDate
			and isnull(xsjsdml.payDate,'')>= getDATE()
			and pubkhxx.khjc<>'零星户' 

--本月结算数据
union all
select pubkhxx.xsy,case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then pubkhxx.khjc else glkh.khjc end as khjc,
       case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then pubkhxx.dqdm else glkh.dqdm end as dqdm,
       case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then xsjsdml.khdm else pubkhxx.glqy end  as khdm,
       0 as qcye,0 as hkhl,
      case when xsjsdml.thbs='1' then xsjsdml.zje  else (-1)*xsjsdml.zje end as byjsje,0 as byhlhk,0 as wjsye,0 as jsje,
      0 as zfhje,0 as ljmjyj,0 as bymjyj,newid() as cx,0.00 wkpje,0.00 as nowMonth,0.00 noPayDate,0.00 pt,
      0.00 totalBillAmount,0.00 totalKpje
      from (( xsjsdml  left join pubkhxx on xsjsdml.khdm=pubkhxx.khdm)
                       left join pubkhxx as glkh on pubkhxx.glqy=glkh.khdm)
      where xsjsdml.jsrq>=@startdate and xsjsdml.jsrq<=@enddate and xsjsdml.jsrq>@startBookDate 
      and pubkhxx.khjc<>'零星户' 
   
--往来账调整
union all
select pubkhxx.xsy, case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then pubkhxx.khjc else glkh.khjc end as khjc,
       case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then pubkhxx.dqdm else glkh.dqdm end as dqdm, 
       case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then wlztz.khdm else pubkhxx.glqy  end as khdm ,
       0 as qcye,0 as hkhl,0 as byjsje,0 as byhlhk,0 as wjsye,
       wlztz.je as  jsje,0 as zfhje,
       0 as ljmjyj,0 as bymjyj,newid() as cx,
	case when wlztz.zdrq<=@endBillDate then 0.00 else 
	  round(wlztz.je,2) - round(isnull(wlztz.ykpje,0),2)
     end wkpje,0.00 as nowMonth,0.00 noPayDate,0.00 pt,
     round(isnull(wlztz.ykpje,0),2) totalBillAmount,0.00 totalKpje
       from ((wlztz    left join pubkhxx on wlztz.khdm=pubkhxx.khdm)
                      left join pubkhxx as glkh on pubkhxx.glqy=glkh.khdm)
       where wlztz.wllx='1' and wlztz.zdrq<=@enddate
       and pubkhxx.khjc<>'零星户' 
      

--未到期往来账调整
union all
select pubkhxx.xsy, case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then pubkhxx.khjc else glkh.khjc end as khjc,
       case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then pubkhxx.dqdm else glkh.dqdm end as dqdm, 
       case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then wlztz.khdm else pubkhxx.glqy  end as khdm ,
       0 as qcye,0 as hkhl,0 as byjsje,0 as byhlhk,0 as wjsye,
       0.00  jsje,0 as zfhje,
       0 as ljmjyj,0 as bymjyj,newid() as cx,
	   0.00 wkpje,0.00 as nowMonth,wlztz.je noPayDate,0.00 pt,0.00 totalBillAmount,
	   0.00 totalKpje
       from ((wlztz    left join pubkhxx on wlztz.khdm=pubkhxx.khdm)
                      left join pubkhxx as glkh on pubkhxx.glqy=glkh.khdm)
       where wlztz.wllx='1' 
			and wlztz.zdrq<=@enddate
			and isnull(wlztz.payDate,
                case when pubkhxx.jsfs = '03' then 
							DATEADD(day, isnull(pubkhxx.jstcts,0),
								cast(str(year(DATEADD(month, 1,wlztz.zdrq)))+'-'+ltrim(str(month(DATEADD(month, 1,wlztz.zdrq))))+'-01' as datetime))
						else DATEADD(day, isnull(pubkhxx.jstcts,0), wlztz.zdrq) end
            ) >= getDATE()
            and pubkhxx.khjc<>'零星户' 

--本月往来账调整
union all
select pubkhxx.xsy, case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then pubkhxx.khjc else glkh.khjc end as khjc,
       case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then pubkhxx.dqdm else glkh.dqdm end as dqdm,
       case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then wlztz.khdm else pubkhxx.glqy end  as khdm,
       0 as qcye,0 as hkhl,
       wlztz.je as byjsje,0 as byhlhk,0 as wjsye,0 as jsje,
      0 as zfhje,0 as ljmjyj,0 as bymjyj,newid() as cx,
      0.00  wkpje,0.00 as nowMonth,0.00 noPayDate,0.00 pt,0.00 totalBillAmount,
      0.00 totalKpje
      from (( wlztz    left join pubkhxx on wlztz.khdm=pubkhxx.khdm)
                       left join pubkhxx as glkh on pubkhxx.glqy=glkh.khdm)
      where wlztz.zdrq>=@startdate and wlztz.zdrq<=@enddate
      and pubkhxx.khjc<>'零星户' 
 
--发货数据
union all
select pubkhxx.xsy, case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then pubkhxx.khjc else glkh.khjc end as khjc,
       case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then pubkhxx.dqdm else glkh.dqdm end as dqdm,
       case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then xsfhdml.khdm else pubkhxx.glqy end as khdm ,
       0 as qcye,0 as hklh,0 as byjsje,0 as byhkhk,
       (xsfhdnr.fhsl-xsfhdnr.yjssl)*xsfhdnr.fhjg as wjsye,0 as jsje,xsfhdnr.fhsl*fhjg as zfhje,
       0 as ljmjyj,0 as bymjyj,newid() as cx,0.00 wkpje,0.00 as nowMonth,0.00 noPayDate,0.00 pt,0.00 totalBillAmount,
       0.00 totalKpje
      from (((xsfhdnr left join xsfhdml on xsfhdnr.xsfhdh=xsfhdml.xsfhdh )
                     left join pubkhxx on xsfhdml.khdm=pubkhxx.khdm)  
                     left join pubkhxx as glkh on pubkhxx.glqy=glkh.khdm) 
where xsfhdml.fhrq<=@enddate
	and xsfhdml.fhrq>@startBookDate
	and pubkhxx.khjc<>'零星户' 
  
--本月开票数据
union all
select pubkhxx.xsy, case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then pubkhxx.khjc else glkh.khjc end as khjc,
       case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then pubkhxx.dqdm else glkh.dqdm end as dqdm,
       case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then sailBillCat.cusCode else pubkhxx.glqy end as khdm ,
       0 as qcye,0 as hklh,0 as byjsje,0 as byhkhk,
      0 as wjsye,0 as jsje,0 as zfhje,
       0 as ljmjyj,0 as bymjyj,newid() as cx,0.00 wkpje,amount as nowMonth,0.00 noPayDate,0.00 pt,0.00 totalBillAmount,
       0.00 totalKpje
      from ((sailBillCat  left join pubkhxx on sailBillCat.cusCode=pubkhxx.khdm)  
                     left join pubkhxx as glkh on pubkhxx.glqy=glkh.khdm) 
 where sailBillCat.makeDate<=@enddate and sailBillCat.makeDate >= @startDate and isnull(sailBillCat.cancelFlag,0)<>1
 and pubkhxx.khjc<>'零星户' 
--本月前的所有开票
union all
select pubkhxx.xsy, case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then pubkhxx.khjc else glkh.khjc end as khjc,
       case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then pubkhxx.dqdm else glkh.dqdm end as dqdm,
       case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then sailBillCat.cusCode else pubkhxx.glqy end as khdm ,
       0 as qcye,0 as hklh,0 as byjsje,0 as byhkhk,
      0 as wjsye,0 as jsje,0 as zfhje,
       0 as ljmjyj,0 as bymjyj,newid() as cx,0.00 wkpje,0.00 nowMonth,0.00 noPayDate,0.00 pt,0.00 totalBillAmount,
      amount totalKpje 
      from ((sailBillCat  left join pubkhxx on sailBillCat.cusCode=pubkhxx.khdm)  
                     left join pubkhxx as glkh on pubkhxx.glqy=glkh.khdm) 
 where sailBillCat.makeDate<=@enddate  and isnull(sailBillCat.cancelFlag,0)<>1
 and pubkhxx.khjc<>'零星户' 
 
--大于本月开的是本月的数据开票数
union all
select pubkhxx.xsy, case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then pubkhxx.khjc else glkh.khjc end as khjc,
       case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then pubkhxx.dqdm else glkh.dqdm end as dqdm,
       case when len(ltrim(rtrim(isnull(pubkhxx.glqy,''))))=0 then sailBillCat.cusCode else pubkhxx.glqy end as khdm ,
       0 as qcye,0 as hklh,0 as byjsje,0 as byhkhk,
      0 as wjsye,0 as jsje,0 as zfhje,
       0 as ljmjyj,0 as bymjyj,newid() as cx,
       --后期开的本题的发票，要作为本期未开票数
       case when isnull(a.sourceType,'')<>'Y' 
            then
			 case when  isnull(f.fhrq,b.jsrq)<=@enddate then a.amount else 0 end 
            else
             case when  c.zdrq<=@enddate then a.amount else 0 end 
       end     wkpje,
       0.00 nowMonth,0.00 noPayDate,0.00 pt, 
       a.amount*(-1) totalBillAmount,0.00 totalKpje
      from sailBillCat left join pubkhxx on sailBillCat.cusCode=pubkhxx.khdm  
                     left join pubkhxx as glkh on pubkhxx.glqy=glkh.khdm
                     left join sailBillDet a on sailBillCat.billId = a.billId
                     left join xsjsdml b on a.sourceBillId = b.jsdh and isnull(a.sourceType,'')<>'Y'
                     left join wlztz c on a.sourceBillId = c.djid and isnull(a.sourceType,'')='Y' 
                     left join xsjsdnr d on b.jsdh=d.jsdh and a.sourceBillRowOrder = d.cx
                     left join xsfhdnr e on d.xsfhdh =e.xsfhdh and d.fhdhc=e.cx
                     left join xsfhdml f on e.xsfhdh=f.xsfhdh
 where (sailBillCat.makeDate>@enddate) 
       and isnull(sailBillCat.cancelFlag,0)<>1
       and (  
             ((isnull(a.sourceType,'')<>'Y' and isnull(f.fhrq,b.jsrq)<=@enddate)
              or (isnull(a.sourceType,'')='Y' and c.zdrq<=@enddate ) 
              )
       )   
       and (  
             
             ((isnull(a.sourceType,'')<>'Y' )
              or (isnull(a.sourceType,'')='Y' ) 
              )
       ) and pubkhxx.khjc<>'零星户'                   


) as c left join pubkhxx w on c.khdm = w.khdm
where( c.dqdm=@dqdm or rtrim(ltrim(@dqdm))='0' )
 and len(rtrim(ltrim(c.khdm)))>0  and (c.xsy=@xsy or rtrim(ltrim(@xsy))='0' )
-- and (w.khlb='01' or (khlb='03' 
and ISNULL(w.nonaccFlag,0)=0
group by  c.xsy,c.khdm,c.khjc,w.xyed ,w.jsfs,w.jstcts,w.monthBookDay,w.initCancelFlag
order by  sum(qcye+ljmjyj+jsje-hlhk)   


if @@error<>0 set @result='00' else set @result='01' 
return






GO

-- ============================================================
-- dbo.now_clkc  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================


CREATE PROCEDURE [dbo].[now_clkc]
@cldm char(30),
@result char(2) output
AS
declare @ckdm char(16)
select @ckdm=cfck from pubclxx where cldm=@cldm
SELECT  sum(b.qcsl)+sum(b.rksl)-sum(b.fcsl) as kcsl,sum(b.qchssl)+sum(b.rkhssl)-sum(b.fchssl) as kchssl
 FROM 
(
--期初数据
select null as fssj,'期初库存' as bz ,pubclxx1.cldm,pubclxx1.clmc,
    isnull(clpdbml.bykcgrsl,0) as qcsl,isnull(clpdbml.hssl,0) as qchssl,isnull(clpdbml.bykcgrje,0) as qcje,
    0 as fcsl,0 as fchssl,0 as fcje,
    0 as rksl,0 as rkhssl,0 as rkje,newid() as cx
    from ( pubclxx as pubclxx1 left join  clpdbml on pubclxx1.cldm=clpdbml.cldm and clpdbml.bmdm=@ckdm)
      where pubclxx1.cldm=@cldm 
union
--出库数据
select clckdnr.lysj as fssj,'出库单据号:'+rtrim(clckdnr.ckdh)+'经手人:'+rtrim(pubygxx1.ygxm) as bz,pubclxx.cldm,pubclxx.clmc,
    0 as qcsl,0 as qchssl,0 as qcje,
    clckdnr.sl as fcsl,0 as fchssl,clckdnr.csj as fcje,
    0 as rksl,0 as rkhssl,0 as rkje,newid() as cx
    from ((( pubclxx left join  clckdnr on pubclxx.cldm=clckdnr.cldm and clckdnr.ckbmdm=@ckdm)
          left join clckdml on clckdml.ckdh=clckdnr.ckdh )  
          left join pubygxx as pubygxx1 on pubygxx1.ygdm=clckdml.lxrdm)
      where  pubclxx.cldm=@cldm 
union
--出库数据（调出）
select clrkdml.rksj as fssj,'入库单号：'+rtrim(clrkdnr.rkdh)+'经手人:'+rtrim(pubygxx2.ygxm) as bz,pubclxx2.cldm ,pubclxx2.clmc, 
    0 as qcsl,0 as qchssl,0 as qcje,
    clrkdnr.sl as fcsl,clrkdnr.hssl as fchssl,clrkdnr.csj as fcje,
    0 as rksl,0 as rkhssl,0 as rkje,newid() as cx
              from ((( pubclxx as pubclxx2 left join  clrkdnr on pubclxx2.cldm=clrkdnr.cldm )
                      left join clrkdml on clrkdml.rkdh=clrkdnr.rkdh )
                      left join pubygxx as pubygxx2 on pubygxx2.ygdm=clrkdml.jsr)
      where  clrkdml.gysdm=@ckdm and clrkdml.rkly='02' and pubclxx2.cldm=@cldm
union
--入库数据
select clrkdml.rksj as fssj,'入库单号：'+rtrim(clrkdnr.rkdh)+'经手人:'+rtrim(pubygxx2.ygxm) as bz,pubclxx2.cldm ,pubclxx2.clmc, 
    0 as qcsl,0 as qchssl,0 as qcje,
    0 as fcsl,0 as fchssl,0 as fcje,
    clrkdnr.sl as rksl,clrkdnr.hssl as rkhssl,clrkdnr.csj as rkje,newid() as cx
              from ((( pubclxx as pubclxx2 left join  clrkdnr on pubclxx2.cldm=clrkdnr.cldm )
                      left join clrkdml on clrkdml.rkdh=clrkdnr.rkdh and clrkdnr.dfck=@ckdm and clrkdnr.rkly=clrkdml.rkly)
                      left join pubygxx as pubygxx2 on pubygxx2.ygdm=clrkdml.jsr)
      where pubclxx2.cldm=@cldm 
--暂收数据
   union
   select clshdml.rksj as fssj,'暂收单号：'+rtrim(clshdml.shdh)+'经手人:'+rtrim(pubygxx2.ygxm) as bz,pubclxx2.cldm ,pubclxx2.clmc, 
     null as qcsl,null as qchssl, null as qcje,
     null as fcsl, null as fchssl,null as fcje,
     clshdnr.sl-clshdnr.ykpsl as rksl,0 as rkhssl,round(clshdnr.csj,2) as rkje,newid() as cx
              from ((( pubclxx as pubclxx2 left join  clshdnr on pubclxx2.cldm=clshdnr.cldm )
                      left join clshdml on clshdnr.shdh=clshdml.shdh and clshdnr.dfck=@ckdm )
                      left join pubygxx as pubygxx2 on pubygxx2.ygdm=clshdml.jsr)
      where pubclxx2.cldm=@cldm 
union
--入库数据（调进）
select clckdnr.lysj as fssj,'出库(调拨)单据号:'+rtrim(clckdnr.ckdh)+'经手人:'+rtrim(pubygxx1.ygxm) as bz,pubclxx.cldm,pubclxx.clmc,
    0 as qcsl,0 as qchssl,0 as qcje,
    0 as fcsl,0 as fchssl,0 as fcje,
    clckdnr.sl as rksl,0 as rkhssl,clckdnr.csj as rkje,newid() as cx
    from ((( pubclxx left join  clckdnr on pubclxx.cldm=clckdnr.cldm )
            left join clckdml on clckdml.ckdh=clckdnr.ckdh )
            left join pubygxx as pubygxx1 on pubygxx1.ygdm=clckdml.lxrdm)
      where pubygxx1.bmdm=@ckdm and  pubclxx.cldm=@cldm
union
--销售数据
select xsfhdml.fhrq as fssj,'发货(发出)单据号:'+rtrim(xsfhdml.xsfhdh)+'经手人:'+rtrim(pubygxx.ygxm) as bz,pubclxx.cldm,pubclxx.clmc,
     0 as qcsl,0 as qchssl, 0 as qcje,
     xsfhdnr.fhsl as fcsl,xsfhdnr.hssl as fchssl,  0 as fcje,
     0  as rksl, 0 as rkhssl,0 as rkje, newid() as cx
     from (((xsfhdnr left join xsfhdml on xsfhdnr.xsfhdh=xsfhdml.xsfhdh)
                  left join pubygxx on pubygxx.ygdm=xsfhdml.jsrdm)
                  left join pubclxx on pubclxx.cldm=xsfhdnr.wldm)
     where ltrim(xsfhdml.bmdm)=ltrim(@ckdm) and xsfhdnr.wldm=@cldm 
) as b
if @@error<>0  set @result='00' else set @result='01'
return


GO

-- ============================================================
-- dbo.pld_statu  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================


CREATE PROCEDURE [dbo].[pld_statu]
@pldh char(16),
@pldcx integer,
@statu char(1),
@lx char(1),
@result char(2) output
AS
if @lx='1' --整张模式
  begin
       update pldml set finishyesornot=@statu where pldh=@pldh
       update pldnr set finishyesornot=@statu where pldh=@pldh
  end
if @lx='0' --行级模式
  begin
       update pldnr set finishyesornot=@statu where pldh=@pldh and cx=@pldcx
       if @statu='0' 
             update pldml set finishyesornot='0' where pldh=@pldh
       if @statu='1'
          begin
              if not exists( select * from pldnr where pldh=@pldh and finishyesornot='0' )
                   update pldml set finishyesornot='1' where pldh=@pldh

          end 
  end
if @@error<>0 set @result='00' else set @result='01'


GO

-- ============================================================
-- dbo.repareFinsh  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================

CREATE PROCEDURE [dbo].[repareFinsh]
@result char(2) output
AS
----------------------------------------------------------------
--    本脚本功能： 修复计划完工数
--    执行要求！： WLGL必须联机
--    备注      ： 可以反复执行
--     
--    提示！！  ： 执行完毕后，看是否有错误发生（点 网络 页签 ）
-----------------------------------------------------------------
if exists (select * from dbo.sysobjects where id = object_id(N'[dbo].[cpxx_cursor]') and OBJECTPROPERTY(id, N'IsCURSOR') = 1)
 DEALLOCATE  cpxx_cursor
if exists (select * from dbo.sysobjects where id = object_id(N'[dbo].[finish_cursor]') and OBJECTPROPERTY(id, N'IsCURSOR') = 1)
 DEALLOCATE  finish_cursor
--定义一组变量
declare @wfddbh varchar(16)  --订单编号
declare @ddhc integer        --订单行次 
declare @gydm varchar(16)    --工序代码  
declare @quantity float(8)   --支数
declare @weigth float(8)     --重量
declare @orderLen float(8)
declare @doLen    float(8)
--清空所有发生数量
---1 清空生产的发生数理
set @result = '01'
update king2007.dbo.khddcpzpgxb 
  set passFiniQuan = 0 
if @@error <> 0 
  set @result = '02'
--读入wlgl的历史数据,因为历史数据中支数已经全部换算的订单长度
declare cpxx_cursor CURSOR for
select rtrim(a.wfddbh)wfddbh ,ddhc,rtrim(a.gydm) gydm ,
       sum( case when  b.syjl = '01'                                               --如果计量是KG,需换算，如果是支数，直接取支数 
                 then  case when (isnull(c.mz,0) = 0) or (isnull(b.iLength,0) = 0)   --如果没有找开MZ,或产品长度是0 直接取重量
                            then isnull(a.ywgsl,0)
                            else round(a.ywgsl/(c.mz*b.iLength/1000),0)            --换算公式：取整（ 重量/（米重*订单长度/1000））
                       end 
                 else isnull(a.ywgsl,0)
             end            
           ) ywgsl   
from wlgl.dbo.khddcpzpgxb a 
     left join king2007.dbo.khddnr b on a.wfddbh = b.wfddbh and a.ddhc =b.cx 
     left join king2007.dbo.wlmz c on rtrim(b.cpdm) = rtrim(c.wlxh)  
where substring(rtrim(a.wfddbh),1,4) = '2007'
group by rtrim(a.wfddbh),a.ddhc,rtrim(a.gydm) 
order by rtrim(a.wfddbh),a.ddhc,rtrim(a.gydm) 
if @@error <> 0 
  set @result = '03'

--导入WLGL的历史数据
open cpxx_cursor
while 7=7
begin
  FETCH NEXT FROM cpxx_cursor INTO @wfddbh,@ddhc,@gydm,@quantity
  IF @@FETCH_STATUS<>0
  BEGIN
    CLOSE cpxx_cursor
    DEALLOCATE cpxx_cursor                
    BREAK
  END  
  --更新
  update king2007.dbo.khddcpzpgxb 
    set passFiniQuan = isnull(passFiniQuan,0) + @quantity
  where wfddbh = rtrim(@wfddbh)
        and ddhc = @ddhc
        and gydm = rtrim(gydm)
  if @@error <> 0 
    set @result = '03'
end
--开始导入KING2007 的数据
declare finish_cursor CURSOR for
select rtrim(a.wfddbh) wfddbh,a.ddhc ,rtrim(a.gydm) gydm,a.iLength dolen,b.iLength orderLen
       ,isnull(quantity,0) quantity
from king2007.dbo.produceFinishDetails a
     left join king2007.dbo.khddnr b on rtrim(a.wfddbh) = rtrim(b.wfddbh) and a.ddhc =b.cx
if @@error <> 0 
  set @result = '04'

open finish_cursor
while 7=7
begin
  FETCH NEXT FROM finish_cursor INTO @wfddbh,@ddhc,@gydm,@doLen,@orderLen,@quantity
  IF @@FETCH_STATUS<>0
  BEGIN
    CLOSE finish_cursor
    DEALLOCATE finish_cursor                
    BREAK
  END  
  --更新
  update king2007.dbo.khddcpzpgxb 
    set passFiniQuan = isnull(passFiniQuan,0) +
        case when @orderLen<>0 and  @doLen <> 0
             then case when  round(@orderLen+0.001,2) = round(@doLen+0.001,2) then @quantity*round((@doLen)/@orderLen,0) 
                       when  round(@orderLen+0.001,2) < round(@doLen+0.001,2) then @quantity*round((@doLen-80)/(@orderLen+4),0) 
                       when  round(@orderLen+0.001,2) > round(@doLen+0.001,2) then round(@quantity*@doLen/@orderLen,2)                       
                  end
             else @quantity
        end 

  where rtrim(wfddbh) = rtrim(@wfddbh)
        and rtrim(ddhc) = @ddhc
        and rtrim(gydm) = rtrim(@gydm)
  if @@error <> 0 
   set @result = '05'

end
 return

GO

-- ============================================================
-- dbo.sp_alterdiagram  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================

	CREATE PROCEDURE dbo.sp_alterdiagram
	(
		@diagramname 	sysname,
		@owner_id	int	= null,
		@version 	int,
		@definition 	varbinary(max)
	)
	WITH EXECUTE AS 'dbo'
	AS
	BEGIN
		set nocount on
	
		declare @theId 			int
		declare @retval 		int
		declare @IsDbo 			int
		
		declare @UIDFound 		int
		declare @DiagId			int
		declare @ShouldChangeUID	int
	
		if(@diagramname is null)
		begin
			RAISERROR ('Invalid ARG', 16, 1)
			return -1
		end
	
		execute as caller;
		select @theId = DATABASE_PRINCIPAL_ID();	 
		select @IsDbo = IS_MEMBER(N'db_owner'); 
		if(@owner_id is null)
			select @owner_id = @theId;
		revert;
	
		select @ShouldChangeUID = 0
		select @DiagId = diagram_id, @UIDFound = principal_id from dbo.sysdiagrams where principal_id = @owner_id and name = @diagramname 
		
		if(@DiagId IS NULL or (@IsDbo = 0 and @theId <> @UIDFound))
		begin
			RAISERROR ('Diagram does not exist or you do not have permission.', 16, 1);
			return -3
		end
	
		if(@IsDbo <> 0)
		begin
			if(@UIDFound is null or USER_NAME(@UIDFound) is null) -- invalid principal_id
			begin
				select @ShouldChangeUID = 1 ;
			end
		end

		-- update dds data			
		update dbo.sysdiagrams set definition = @definition where diagram_id = @DiagId ;

		-- change owner
		if(@ShouldChangeUID = 1)
			update dbo.sysdiagrams set principal_id = @theId where diagram_id = @DiagId ;

		-- update dds version
		if(@version is not null)
			update dbo.sysdiagrams set version = @version where diagram_id = @DiagId ;

		return 0
	END
	
GO

-- ============================================================
-- dbo.sp_creatediagram  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================

	CREATE PROCEDURE dbo.sp_creatediagram
	(
		@diagramname 	sysname,
		@owner_id		int	= null, 	
		@version 		int,
		@definition 	varbinary(max)
	)
	WITH EXECUTE AS 'dbo'
	AS
	BEGIN
		set nocount on
	
		declare @theId int
		declare @retval int
		declare @IsDbo	int
		declare @userName sysname
		if(@version is null or @diagramname is null)
		begin
			RAISERROR (N'E_INVALIDARG', 16, 1);
			return -1
		end
	
		execute as caller;
		select @theId = DATABASE_PRINCIPAL_ID(); 
		select @IsDbo = IS_MEMBER(N'db_owner');
		revert; 
		
		if @owner_id is null
		begin
			select @owner_id = @theId;
		end
		else
		begin
			if @theId <> @owner_id
			begin
				if @IsDbo = 0
				begin
					RAISERROR (N'E_INVALIDARG', 16, 1);
					return -1
				end
				select @theId = @owner_id
			end
		end
		-- next 2 line only for test, will be removed after define name unique
		if EXISTS(select diagram_id from dbo.sysdiagrams where principal_id = @theId and name = @diagramname)
		begin
			RAISERROR ('The name is already used.', 16, 1);
			return -2
		end
	
		insert into dbo.sysdiagrams(name, principal_id , version, definition)
				VALUES(@diagramname, @theId, @version, @definition) ;
		
		select @retval = @@IDENTITY 
		return @retval
	END
	
GO

-- ============================================================
-- dbo.sp_dropdiagram  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================

	CREATE PROCEDURE dbo.sp_dropdiagram
	(
		@diagramname 	sysname,
		@owner_id	int	= null
	)
	WITH EXECUTE AS 'dbo'
	AS
	BEGIN
		set nocount on
		declare @theId 			int
		declare @IsDbo 			int
		
		declare @UIDFound 		int
		declare @DiagId			int
	
		if(@diagramname is null)
		begin
			RAISERROR ('Invalid value', 16, 1);
			return -1
		end
	
		EXECUTE AS CALLER;
		select @theId = DATABASE_PRINCIPAL_ID();
		select @IsDbo = IS_MEMBER(N'db_owner'); 
		if(@owner_id is null)
			select @owner_id = @theId;
		REVERT; 
		
		select @DiagId = diagram_id, @UIDFound = principal_id from dbo.sysdiagrams where principal_id = @owner_id and name = @diagramname 
		if(@DiagId IS NULL or (@IsDbo = 0 and @UIDFound <> @theId))
		begin
			RAISERROR ('Diagram does not exist or you do not have permission.', 16, 1)
			return -3
		end
	
		delete from dbo.sysdiagrams where diagram_id = @DiagId;
	
		return 0;
	END
	
GO

-- ============================================================
-- dbo.sp_helpdiagramdefinition  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================

	CREATE PROCEDURE dbo.sp_helpdiagramdefinition
	(
		@diagramname 	sysname,
		@owner_id	int	= null 		
	)
	WITH EXECUTE AS N'dbo'
	AS
	BEGIN
		set nocount on

		declare @theId 		int
		declare @IsDbo 		int
		declare @DiagId		int
		declare @UIDFound	int
	
		if(@diagramname is null)
		begin
			RAISERROR (N'E_INVALIDARG', 16, 1);
			return -1
		end
	
		execute as caller;
		select @theId = DATABASE_PRINCIPAL_ID();
		select @IsDbo = IS_MEMBER(N'db_owner');
		if(@owner_id is null)
			select @owner_id = @theId;
		revert; 
	
		select @DiagId = diagram_id, @UIDFound = principal_id from dbo.sysdiagrams where principal_id = @owner_id and name = @diagramname;
		if(@DiagId IS NULL or (@IsDbo = 0 and @UIDFound <> @theId ))
		begin
			RAISERROR ('Diagram does not exist or you do not have permission.', 16, 1);
			return -3
		end

		select version, definition FROM dbo.sysdiagrams where diagram_id = @DiagId ; 
		return 0
	END
	
GO

-- ============================================================
-- dbo.sp_helpdiagrams  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================

	CREATE PROCEDURE dbo.sp_helpdiagrams
	(
		@diagramname sysname = NULL,
		@owner_id int = NULL
	)
	WITH EXECUTE AS N'dbo'
	AS
	BEGIN
		DECLARE @user sysname
		DECLARE @dboLogin bit
		EXECUTE AS CALLER;
			SET @user = USER_NAME();
			SET @dboLogin = CONVERT(bit,IS_MEMBER('db_owner'));
		REVERT;
		SELECT
			[Database] = DB_NAME(),
			[Name] = name,
			[ID] = diagram_id,
			[Owner] = USER_NAME(principal_id),
			[OwnerID] = principal_id
		FROM
			sysdiagrams
		WHERE
			(@dboLogin = 1 OR USER_NAME(principal_id) = @user) AND
			(@diagramname IS NULL OR name = @diagramname) AND
			(@owner_id IS NULL OR principal_id = @owner_id)
		ORDER BY
			4, 5, 1
	END
	
GO

-- ============================================================
-- dbo.sp_renamediagram  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================

	CREATE PROCEDURE dbo.sp_renamediagram
	(
		@diagramname 		sysname,
		@owner_id		int	= null,
		@new_diagramname	sysname
	
	)
	WITH EXECUTE AS 'dbo'
	AS
	BEGIN
		set nocount on
		declare @theId 			int
		declare @IsDbo 			int
		
		declare @UIDFound 		int
		declare @DiagId			int
		declare @DiagIdTarg		int
		declare @u_name			sysname
		if((@diagramname is null) or (@new_diagramname is null))
		begin
			RAISERROR ('Invalid value', 16, 1);
			return -1
		end
	
		EXECUTE AS CALLER;
		select @theId = DATABASE_PRINCIPAL_ID();
		select @IsDbo = IS_MEMBER(N'db_owner'); 
		if(@owner_id is null)
			select @owner_id = @theId;
		REVERT;
	
		select @u_name = USER_NAME(@owner_id)
	
		select @DiagId = diagram_id, @UIDFound = principal_id from dbo.sysdiagrams where principal_id = @owner_id and name = @diagramname 
		if(@DiagId IS NULL or (@IsDbo = 0 and @UIDFound <> @theId))
		begin
			RAISERROR ('Diagram does not exist or you do not have permission.', 16, 1)
			return -3
		end
	
		-- if((@u_name is not null) and (@new_diagramname = @diagramname))	-- nothing will change
		--	return 0;
	
		if(@u_name is null)
			select @DiagIdTarg = diagram_id from dbo.sysdiagrams where principal_id = @theId and name = @new_diagramname
		else
			select @DiagIdTarg = diagram_id from dbo.sysdiagrams where principal_id = @owner_id and name = @new_diagramname
	
		if((@DiagIdTarg is not null) and  @DiagId <> @DiagIdTarg)
		begin
			RAISERROR ('The name is already used.', 16, 1);
			return -2
		end		
	
		if(@u_name is null)
			update dbo.sysdiagrams set [name] = @new_diagramname, principal_id = @theId where diagram_id = @DiagId
		else
			update dbo.sysdiagrams set [name] = @new_diagramname where diagram_id = @DiagId
		return 0
	END
	
GO

-- ============================================================
-- dbo.sp_upgraddiagrams  [SQL_STORED_PROCEDURE]  存储过程
-- ============================================================

	CREATE PROCEDURE dbo.sp_upgraddiagrams
	AS
	BEGIN
		IF OBJECT_ID(N'dbo.sysdiagrams') IS NOT NULL
			return 0;
	
		CREATE TABLE dbo.sysdiagrams
		(
			name sysname NOT NULL,
			principal_id int NOT NULL,	-- we may change it to varbinary(85)
			diagram_id int PRIMARY KEY IDENTITY,
			version int,
	
			definition varbinary(max)
			CONSTRAINT UK_principal_name UNIQUE
			(
				principal_id,
				name
			)
		);


		/* Add this if we need to have some form of extended properties for diagrams */
		/*
		IF OBJECT_ID(N'dbo.sysdiagram_properties') IS NULL
		BEGIN
			CREATE TABLE dbo.sysdiagram_properties
			(
				diagram_id int,
				name sysname,
				value varbinary(max) NOT NULL
			)
		END
		*/

		IF OBJECT_ID(N'dbo.dtproperties') IS NOT NULL
		begin
			insert into dbo.sysdiagrams
			(
				[name],
				[principal_id],
				[version],
				[definition]
			)
			select	 
				convert(sysname, dgnm.[uvalue]),
				DATABASE_PRINCIPAL_ID(N'dbo'),			-- will change to the sid of sa
				0,							-- zero for old format, dgdef.[version],
				dgdef.[lvalue]
			from dbo.[dtproperties] dgnm
				inner join dbo.[dtproperties] dggd on dggd.[property] = 'DtgSchemaGUID' and dggd.[objectid] = dgnm.[objectid]	
				inner join dbo.[dtproperties] dgdef on dgdef.[property] = 'DtgSchemaDATA' and dgdef.[objectid] = dgnm.[objectid]
				
			where dgnm.[property] = 'DtgSchemaNAME' and dggd.[uvalue] like N'_EA3E6268-D998-11CE-9454-00AA00A3F36E_' 
			return 2;
		end
		return 1;
	END
	
GO

-- ============================================================
-- dbo.view_cpPhDate  [VIEW]  视图
-- ============================================================
CREATE VIEW dbo.view_cpPhDate
AS
SELECT     x.wldm, CASE WHEN ISNULL(c.samePmno, '') = '' THEN x.pmno ELSE ISNULL(c.samePmno, '') END AS pmno, x.ph, MAX(x.finishDate) AS idate
FROM         (SELECT     wldm, pmno, ph, finishDate
                       FROM          dbo.produceFinishDetails AS a
                       WHERE      (cataImportBmdm = '020501') AND (cataImportBmdm <> cataOutputBmdm)
                       UNION ALL
                       SELECT     cldm, pmno, ph, '2024-08-01' AS Expr1
                       FROM         dbo.clpdbnr AS a
                       WHERE     (bmdm = '020501') AND (produceFlag = 1)) AS x LEFT OUTER JOIN
                      dbo.wlPmNo AS c ON x.wldm = c.wlxh AND x.pmno = CASE WHEN c.pmNO = 'normalPmno' THEN '' ELSE c.pmNO END
GROUP BY x.wldm, CASE WHEN ISNULL(c.samePmno, '') = '' THEN x.pmno ELSE ISNULL(c.samePmno, '') END, x.ph

GO

-- ============================================================
-- dbo.VIEW_hszl  [VIEW]  视图
-- ============================================================



CREATE VIEW [dbo].[VIEW_hszl]
AS
SELECT cpdm, SUM(dhsl) / SUM(hssl) AS mzzl
FROM dbo.khddnr
WHERE (dhsl <> 0) AND (hssl <> 0)
GROUP BY cpdm






GO

-- ============================================================
-- dbo.view_innerStore_forOrder  [VIEW]  视图
-- ============================================================
CREATE VIEW dbo.view_innerStore_forOrder
AS
SELECT     TOP (100) PERCENT x.wfddbh, x.ddhc, x.wlxh AS wldm, x.iLength, ISNULL(x.iColor, '') AS iColor, ISNULL(x.storePosition, '') AS station, x.khdm, SUM(x.initQuantity) AS initQuantity, SUM(x.inQuantity) 
                      AS inQuantity, SUM(x.outQuantity) AS outQuantity, SUM(x.initQuantity + x.inQuantity - x.outQuantity) AS lastQuantity, CASE WHEN SUM(x.initQuantity + inQuantity - x.outQuantity) = 0 THEN NULL 
                      ELSE ROUND(SUM(x.iWeight) / SUM(x.initQuantity + inQuantity - x.outQuantity), 3) END AS singleWeight, CASE WHEN SUM(x.initQuantity + inQuantity - x.outQuantity) = 0 THEN NULL 
                      ELSE round(SUM(x.iWeight), 2) END AS lastWeight, '039' AS bmdm, d.khjc, b.wlmc, c.cllbmc, d.khjc AS bmmc
FROM         (SELECT     a.wldm AS wlxh, a.iLength, RTRIM(ISNULL(c.iColor, a.iColor)) AS iColor, a.storePosition, b.khdm, CASE WHEN a.finishDate < '2024-04-24' THEN quantity ELSE 0 END AS initQuantity, 
                                              CASE WHEN a.finishDate >= '2024-04-24' AND a.finishDate <= '2080-01-01' THEN quantity ELSE 0 END AS inQuantity, 0 AS outQuantity, CASE WHEN a.finishDate >= '2024-04-24' AND 
                                              a.finishDate <= '2080-01-01' THEN a.weight ELSE 0 END AS iWeight, a.wfddbh, a.ddhc
                       FROM          dbo.produceFinishDetails AS a LEFT OUTER JOIN
                                              dbo.khddml AS b ON a.wfddbh = b.wfddbh LEFT OUTER JOIN
                                              dbo.khddnr AS c ON a.wfddbh = c.wfddbh AND a.ddhc = c.cx
                       WHERE      (a.finishDate >= '2024-04-24') AND (ISNULL(a.storePosition, '') <> '车间-直发') AND (ISNULL(a.cataImportBmdm, '') = ISNULL(a.cataOutputBmdm, '')) AND (ISNULL(a.gydm, '') = '06') AND 
                                              (ISNULL(a.sourcePosition, '') = '')
                       UNION ALL
                       SELECT     a.wldm AS wlxh, a.iLength, RTRIM(ISNULL(c.iColor, a.iColor)) AS iColor, a.storePosition, b.khdm, CASE WHEN a.finishDate < '2024-04-24' THEN quantity ELSE 0 END AS initQuantity, 
                                             CASE WHEN a.finishDate >= '2024-04-24' AND a.finishDate <= '2080-01-01' THEN quantity ELSE 0 END AS inQuantity, 0 AS outQuantity, CASE WHEN a.finishDate >= '2024-04-24' AND 
                                             a.finishDate <= '2080-01-01' THEN a.weight ELSE 0 END AS iWeight, a.wfddbh, a.ddhc
                       FROM         dbo.produceFinishDetails AS a LEFT OUTER JOIN
                                             dbo.khddml AS b ON a.wfddbh = b.wfddbh LEFT OUTER JOIN
                                             dbo.khddnr AS c ON a.wfddbh = c.wfddbh AND a.ddhc = c.cx
                       WHERE     (a.finishDate >= '2024-04-24') AND (ISNULL(a.storePosition, '') <> '车间-直发') AND (ISNULL(a.cataImportBmdm, '') = ISNULL(a.cataOutputBmdm, '')) AND (ISNULL(a.gydm, '') = '06') AND 
                                             (ISNULL(a.sourcePosition, '') <> '')
                       UNION ALL
                       SELECT     a.wldm AS wlxh, a.iLength, RTRIM(ISNULL(c.iColor, a.iColor)) AS iColor, a.sourcePosition, b.khdm, CASE WHEN a.finishDate < '2024-04-24' THEN quantity ELSE 0 END * - 1 AS initQuantity, 
                                             0 AS inQuantity, CASE WHEN a.finishDate >= '2024-04-24' AND a.finishDate <= '2080-01-01' THEN quantity ELSE 0 END AS outQuantity, CASE WHEN a.finishDate >= '2024-04-24' AND 
                                             a.finishDate <= '2080-01-01' THEN a.weight ELSE 0 END * - 1 AS iWeight, a.wfddbh, a.ddhc
                       FROM         dbo.produceFinishDetails AS a LEFT OUTER JOIN
                                             dbo.khddml AS b ON a.wfddbh = b.wfddbh LEFT OUTER JOIN
                                             dbo.khddnr AS c ON a.wfddbh = c.wfddbh AND a.ddhc = c.cx
                       WHERE     (a.finishDate >= '2024-04-24') AND (ISNULL(a.storePosition, '') <> '车间-直发') AND (ISNULL(a.cataImportBmdm, '') = ISNULL(a.cataOutputBmdm, '')) AND (ISNULL(a.gydm, '') = '06') AND 
                                             (ISNULL(a.sourcePosition, '') <> '')
                       UNION ALL
                       SELECT     a.wldm AS wlxh, a.iLength, ISNULL(c.iColor, a.iColor) AS Expr1, a.storePosition, b.khdm, CASE WHEN a.finishDate < '2024-04-24' THEN quantity * (- 1) ELSE 0 END AS initQuantity, 
                                             0 AS inQuantity, CASE WHEN a.finishDate >= '2024-04-24' AND a.finishDate <= '2080-01-01' THEN a.quantity ELSE 0 END AS outQuantity, CASE WHEN a.finishDate >= '2024-04-24' AND 
                                             a.finishDate <= '2080-01-01' THEN a.weight ELSE 0 END * - 1 AS iWeight, a.wfddbh, a.ddhc
                       FROM         dbo.produceFinishDetails AS a LEFT OUTER JOIN
                                             dbo.khddml AS b ON a.wfddbh = b.wfddbh LEFT OUTER JOIN
                                             dbo.khddnr AS c ON a.wfddbh = c.wfddbh AND a.ddhc = c.cx
                       WHERE     (a.finishDate >= '2024-04-24') AND (ISNULL(a.storePosition, '') <> '车间-直发') AND (ISNULL(a.cataImportBmdm, '') <> ISNULL(a.cataOutputBmdm, '')) AND (ISNULL(a.gydm, '') = '06') AND 
                                             (ISNULL(a.cataOutputBmdm, '') = '039')
                       UNION ALL
                       SELECT     a.wldm AS wlxh, a.iLength, ISNULL(c.iColor, a.iColor) AS Expr1, a.storePosition, b.khdm, CASE WHEN a.finishDate < '2024-04-24' THEN quantity ELSE 0 END AS initQuantity, 
                                             CASE WHEN a.finishDate >= '2024-04-24' AND a.finishDate <= '2080-01-01' THEN quantity ELSE 0 END AS inQuantity, 0 AS outQuanity, CASE WHEN a.finishDate >= '2024-04-24' AND 
                                             a.finishDate <= '2080-01-01' THEN a.weight ELSE 0 END AS iWeight, a.wfddbh, a.ddhc
                       FROM         dbo.produceFinishDetails AS a LEFT OUTER JOIN
                                             dbo.khddml AS b ON a.wfddbh = b.wfddbh LEFT OUTER JOIN
                                             dbo.khddnr AS c ON a.wfddbh = c.wfddbh AND a.ddhc = c.cx
                       WHERE     (a.finishDate >= '2024-04-24') AND (ISNULL(a.storePosition, '') <> '车间-直发') AND (ISNULL(a.cataImportBmdm, '') <> ISNULL(a.cataOutputBmdm, '')) AND (ISNULL(a.cataImportBmdm, '') 
                                             = '039')
                       UNION ALL
                       SELECT     a.wldm AS wlxh, a.iLength, ISNULL(d.iColor, a.iColor) AS Expr1, ISNULL(e.storePosition, '') AS station, ISNULL(b.khdm, c.khdm) AS khdm, 
                                             CASE WHEN c.fhrq < '2024-04-24' THEN isnull(e.hssl, a.hssl) * CASE WHEN isnull(c.thbs, 0) = 1 THEN 1 ELSE - 1 END ELSE 0 END AS initQuantity, CASE WHEN c.fhrq >= '2024-04-24' AND
                                              c.fhrq <= '2080-01-01' THEN isnull(e.hssl, a.hssl) * CASE WHEN isnull(c.thbs, 0) = 1 THEN 1 ELSE 0 END ELSE 0 END AS inQuantity, CASE WHEN c.fhrq >= '2024-04-24' AND 
                                             c.fhrq <= '2080-01-01' THEN isnull(e.hssl, a.hssl) * CASE WHEN isnull(c.thbs, 0) = 0 THEN 1 ELSE 0 END ELSE 0 END AS outQuantity, CASE WHEN c.fhrq >= '2024-04-24' AND 
                                             c.fhrq <= '2080-01-01' THEN isnull(e.fhsl, a.fhsl) * CASE WHEN isnull(c.thbs, 0) = 1 THEN 1 ELSE - 1 END ELSE 0 END AS iWeight, a.ddbh, a.ddhc
                       FROM         dbo.xsfhdnr AS a LEFT OUTER JOIN
                                             dbo.khddml AS b ON a.ddbh = b.wfddbh LEFT OUTER JOIN
                                             dbo.xsfhdml AS c ON a.xsfhdh = c.xsfhdh LEFT OUTER JOIN
                                             dbo.khddnr AS d ON a.ddbh = d.wfddbh AND a.ddhc = d.cx LEFT OUTER JOIN
                                             dbo.xsfhdFlow AS e ON a.xsfhdh = e.xsfhdh AND a.cx = e.cx
                       WHERE     (c.bmdm = '039') AND (c.fhrq >= '2024-04-24') AND (ISNULL(e.storePosition, '') <> '') AND (ISNULL(e.storePosition, '') <> '车间-直发')) AS x LEFT OUTER JOIN
                      dbo.pubkhxx AS d ON x.khdm = d.khdm INNER JOIN
                      dbo.wlmz AS b ON x.wlxh = b.wlxh INNER JOIN
                      dbo.pubcllb AS c ON b.wllb = c.cllbdm
WHERE     (ISNULL(x.iLength, 0) <> 1)
GROUP BY x.wfddbh, x.ddhc, x.wlxh, x.iLength, x.khdm, d.khjc, b.wlmc, c.cllbmc, ISNULL(x.iColor, ''), ISNULL(x.storePosition, '')
ORDER BY LEN(x.wlxh), wldm, x.iLength, x.khdm

GO

-- ============================================================
-- dbo.view_innerStore_forWlxh  [VIEW]  视图
-- ============================================================
CREATE VIEW dbo.view_innerStore
AS
SELECT     TOP (100) PERCENT x.wlxh AS wldm, x.iLength, ISNULL(x.iColor, '') AS iColor, ISNULL(x.storePosition, '') AS station, x.khdm, SUM(x.initQuantity) AS initQuantity, SUM(x.inQuantity) AS inQuantity, 
                      SUM(x.outQuantity) AS outQuantity, SUM(x.initQuantity + x.inQuantity - x.outQuantity) AS lastQuantity, CASE WHEN SUM(x.initQuantity + inQuantity - x.outQuantity) = 0 THEN NULL 
                      ELSE ROUND(SUM(x.iWeight) / SUM(x.initQuantity + inQuantity - x.outQuantity), 3) END AS singleWeight, CASE WHEN SUM(x.initQuantity + inQuantity - x.outQuantity) = 0 THEN NULL 
                      ELSE round(SUM(x.iWeight), 2) END AS lastWeight, '039' AS bmdm, d.khjc, b.wlmc, c.cllbmc, d.khjc AS bmmc
FROM         (SELECT     a.wldm AS wlxh, a.iLength, RTRIM(ISNULL(c.iColor, a.iColor)) AS iColor, a.storePosition, b.khdm, CASE WHEN a.finishDate < '2024-04-24' THEN quantity ELSE 0 END AS initQuantity, 
                                              CASE WHEN a.finishDate >= '2024-04-24' AND a.finishDate <= '2080-01-01' THEN quantity ELSE 0 END AS inQuantity, 0 AS outQuantity, CASE WHEN a.finishDate >= '2024-04-24' AND 
                                              a.finishDate <= '2080-01-01' THEN a.weight ELSE 0 END AS iWeight, a.wfddbh, a.ddhc
                       FROM          dbo.produceFinishDetails AS a LEFT OUTER JOIN
                                              dbo.khddml AS b ON a.wfddbh = b.wfddbh LEFT OUTER JOIN
                                              dbo.khddnr AS c ON a.wfddbh = c.wfddbh AND a.ddhc = c.cx
                       WHERE      (a.finishDate >= '2024-04-24') AND (ISNULL(a.storePosition, '') <> '车间-直发') AND (ISNULL(a.cataImportBmdm, '') = ISNULL(a.cataOutputBmdm, '')) AND (ISNULL(a.gydm, '') = '06') AND 
                                              (ISNULL(a.sourcePosition, '') = '')
                       UNION ALL
                       SELECT     a.wldm AS wlxh, a.iLength, RTRIM(ISNULL(c.iColor, a.iColor)) AS iColor, a.storePosition, b.khdm, CASE WHEN a.finishDate < '2024-04-24' THEN quantity ELSE 0 END AS initQuantity, 
                                             CASE WHEN a.finishDate >= '2024-04-24' AND a.finishDate <= '2080-01-01' THEN quantity ELSE 0 END AS inQuantity, 0 AS outQuantity, CASE WHEN a.finishDate >= '2024-04-24' AND 
                                             a.finishDate <= '2080-01-01' THEN a.weight ELSE 0 END AS iWeight, a.wfddbh, a.ddhc
                       FROM         dbo.produceFinishDetails AS a LEFT OUTER JOIN
                                             dbo.khddml AS b ON a.wfddbh = b.wfddbh LEFT OUTER JOIN
                                             dbo.khddnr AS c ON a.wfddbh = c.wfddbh AND a.ddhc = c.cx
                       WHERE     (a.finishDate >= '2024-04-24') AND (ISNULL(a.storePosition, '') <> '车间-直发') AND (ISNULL(a.cataImportBmdm, '') = ISNULL(a.cataOutputBmdm, '')) AND (ISNULL(a.gydm, '') = '06') AND 
                                             (ISNULL(a.sourcePosition, '') <> '')
                       UNION ALL
                       SELECT     a.wldm AS wlxh, a.iLength, RTRIM(ISNULL(c.iColor, a.iColor)) AS iColor, a.sourcePosition, b.khdm, CASE WHEN a.finishDate < '2024-04-24' THEN quantity ELSE 0 END * - 1 AS initQuantity, 
                                             0 AS inQuantity, CASE WHEN a.finishDate >= '2024-04-24' AND a.finishDate <= '2080-01-01' THEN quantity ELSE 0 END AS outQuantity, CASE WHEN a.finishDate >= '2024-04-24' AND 
                                             a.finishDate <= '2080-01-01' THEN a.weight ELSE 0 END * - 1 AS iWeight, a.wfddbh, a.ddhc
                       FROM         dbo.produceFinishDetails AS a LEFT OUTER JOIN
                                             dbo.khddml AS b ON a.wfddbh = b.wfddbh LEFT OUTER JOIN
                                             dbo.khddnr AS c ON a.wfddbh = c.wfddbh AND a.ddhc = c.cx
                       WHERE     (a.finishDate >= '2024-04-24') AND (ISNULL(a.storePosition, '') <> '车间-直发') AND (ISNULL(a.cataImportBmdm, '') = ISNULL(a.cataOutputBmdm, '')) AND (ISNULL(a.gydm, '') = '06') AND 
                                             (ISNULL(a.sourcePosition, '') <> '')
                       UNION ALL
                       SELECT     a.wldm AS wlxh, a.iLength, ISNULL(c.iColor, a.iColor) AS Expr1, a.storePosition, b.khdm, CASE WHEN a.finishDate < '2024-04-24' THEN quantity * (- 1) ELSE 0 END AS initQuantity, 
                                             0 AS inQuantity, CASE WHEN a.finishDate >= '2024-04-24' AND a.finishDate <= '2080-01-01' THEN a.quantity ELSE 0 END AS outQuantity, CASE WHEN a.finishDate >= '2024-04-24' AND 
                                             a.finishDate <= '2080-01-01' THEN a.weight ELSE 0 END * - 1 AS iWeight, a.wfddbh, a.ddhc
                       FROM         dbo.produceFinishDetails AS a LEFT OUTER JOIN
                                             dbo.khddml AS b ON a.wfddbh = b.wfddbh LEFT OUTER JOIN
                                             dbo.khddnr AS c ON a.wfddbh = c.wfddbh AND a.ddhc = c.cx
                       WHERE     (a.finishDate >= '2024-04-24') AND (ISNULL(a.storePosition, '') <> '车间-直发') AND (ISNULL(a.cataImportBmdm, '') <> ISNULL(a.cataOutputBmdm, '')) AND (ISNULL(a.gydm, '') = '06') AND 
                                             (ISNULL(a.cataOutputBmdm, '') = '039')
                       UNION ALL
                       SELECT     a.wldm AS wlxh, a.iLength, ISNULL(c.iColor, a.iColor) AS Expr1, a.storePosition, b.khdm, CASE WHEN a.finishDate < '2024-04-24' THEN quantity ELSE 0 END AS initQuantity, 
                                             CASE WHEN a.finishDate >= '2024-04-24' AND a.finishDate <= '2080-01-01' THEN quantity ELSE 0 END AS inQuantity, 0 AS outQuanity, CASE WHEN a.finishDate >= '2024-04-24' AND 
                                             a.finishDate <= '2080-01-01' THEN a.weight ELSE 0 END AS iWeight, a.wfddbh, a.ddhc
                       FROM         dbo.produceFinishDetails AS a LEFT OUTER JOIN
                                             dbo.khddml AS b ON a.wfddbh = b.wfddbh LEFT OUTER JOIN
                                             dbo.khddnr AS c ON a.wfddbh = c.wfddbh AND a.ddhc = c.cx
                       WHERE     (a.finishDate >= '2024-04-24') AND (ISNULL(a.storePosition, '') <> '车间-直发') AND (ISNULL(a.cataImportBmdm, '') <> ISNULL(a.cataOutputBmdm, '')) AND (ISNULL(a.cataImportBmdm, '') 
                                             = '039')
                       UNION ALL
                       SELECT     a.wldm AS wlxh, a.iLength, ISNULL(d.iColor, a.iColor) AS Expr1, ISNULL(e.storePosition, '') AS station, ISNULL(b.khdm, c.khdm) AS khdm, 
                                             CASE WHEN c.fhrq < '2024-04-24' THEN isnull(e.hssl, a.hssl) * CASE WHEN isnull(c.thbs, 0) = 1 THEN 1 ELSE - 1 END ELSE 0 END AS initQuantity, CASE WHEN c.fhrq >= '2024-04-24' AND
                                              c.fhrq <= '2080-01-01' THEN isnull(e.hssl, a.hssl) * CASE WHEN isnull(c.thbs, 0) = 1 THEN 1 ELSE 0 END ELSE 0 END AS inQuantity, CASE WHEN c.fhrq >= '2024-04-24' AND 
                                             c.fhrq <= '2080-01-01' THEN isnull(e.hssl, a.hssl) * CASE WHEN isnull(c.thbs, 0) = 0 THEN 1 ELSE 0 END ELSE 0 END AS outQuantity, CASE WHEN c.fhrq >= '2024-04-24' AND 
                                             c.fhrq <= '2080-01-01' THEN isnull(e.fhsl, a.fhsl) * CASE WHEN isnull(c.thbs, 0) = 1 THEN 1 ELSE - 1 END ELSE 0 END AS iWeight, a.ddbh, a.ddhc
                       FROM         dbo.xsfhdnr AS a LEFT OUTER JOIN
                                             dbo.khddml AS b ON a.ddbh = b.wfddbh LEFT OUTER JOIN
                                             dbo.xsfhdml AS c ON a.xsfhdh = c.xsfhdh LEFT OUTER JOIN
                                             dbo.khddnr AS d ON a.ddbh = d.wfddbh AND a.ddhc = d.cx LEFT OUTER JOIN
                                             dbo.xsfhdFlow AS e ON a.xsfhdh = e.xsfhdh AND a.cx = e.cx
                       WHERE     (c.bmdm = '039') AND (c.fhrq >= '2024-04-24') AND (ISNULL(e.storePosition, '') <> '') AND (ISNULL(e.storePosition, '') <> '车间-直发')) AS x LEFT OUTER JOIN
                      dbo.pubkhxx AS d ON x.khdm = d.khdm INNER JOIN
                      dbo.wlmz AS b ON x.wlxh = b.wlxh INNER JOIN
                      dbo.pubcllb AS c ON b.wllb = c.cllbdm
WHERE     (ISNULL(x.iLength, 0) <> 1)
GROUP BY x.wlxh, x.iLength, x.khdm, d.khjc, b.wlmc, c.cllbmc, ISNULL(x.iColor, ''), ISNULL(x.storePosition, '')
ORDER BY LEN(x.wlxh), wldm, x.iLength, x.khdm

GO

-- ============================================================
-- dbo.view_khdd_lastPm  [VIEW]  视图
-- ============================================================
CREATE VIEW dbo.view_khdd_lastPm
AS
SELECT     wfddbh, ddhc, gydm, wldm, MAX(finishDate) AS finishDate
FROM         (SELECT     wfddbh, ddhc, gydm, wldm, finishDate
                       FROM          dbo.produceFinishDetails AS a
                       WHERE      (ddhc > 0) AND (finishDate > '2022-08-01') AND (quantity <> 0) AND (gydm = importGydm)
                       UNION ALL
                       SELECT     s3.wfddbh, s3.ddcx, s3.gydm, s3.cpdm, s2.fsrq
                       FROM         dbo.outDoRkdCata AS s2 INNER JOIN
                                             dbo.outDoRkDetails AS s3 ON s2.djbh = s3.djbh
                       WHERE     (s2.fsrq >= '2022-08-01') AND (s3.ddcx > 0)) AS x
GROUP BY wfddbh, ddhc, gydm, wldm

GO

-- ============================================================
-- dbo.view_khdd_payDate  [VIEW]  视图
-- ============================================================
/*08增加试图 view_khdd_payDate*/
CREATE VIEW dbo.view_khdd_payDate
AS
SELECT     wfddbh, cx, MIN(row) AS row
FROM         dbo.orderPayDet
WHERE     (jhsj IS NOT NULL)
GROUP BY wfddbh, cx

GO

-- ============================================================
-- dbo.view_khdd_sale  [VIEW]  视图
-- ============================================================
CREATE VIEW dbo.view_khdd_sale
AS
SELECT     c.wfddbh, c.cx, SUM(CASE WHEN c.iLength = b.iLength THEN floor(isnull(b.hssl, 0)) WHEN c.iLength > b.iLength THEN isnull(b.hssl, 0) * round(b.iLength / c.iLength, 2) 
                      WHEN c.iLength < b.iLength THEN isnull(b.hssl, 0) * FLOOR(b.iLength / c.iLength) END * CASE WHEN a.thbs = '0' THEN 1 ELSE (- 1) END) AS hssl, 
                      SUM(b.fhsl * CASE WHEN a.thbs = '0' THEN 1 ELSE (- 1) END) AS fhsl
FROM         dbo.xsfhdml AS a LEFT OUTER JOIN
                      dbo.xsfhdnr AS b ON a.xsfhdh = b.xsfhdh LEFT OUTER JOIN
                      dbo.khddnr AS c ON b.ddbh = c.wfddbh AND b.ddhc = c.cx
GROUP BY c.wfddbh, c.cx

GO

-- ============================================================
-- dbo.view_minPmRowCx  [VIEW]  视图
-- ============================================================
/*view_minPmRowCx*/
CREATE VIEW dbo.view_minPmRowCx
AS
SELECT     a.wfddbh, a.ddhc, a.gyOrder, a.gydm, a.cpdm, MIN(a.rowCx) AS rowcx
FROM         dbo.khddPmDetails AS a INNER JOIN
                      dbo.khddcpzpgxb AS b ON a.wfddbh = b.wfddbh AND a.ddhc = b.ddhc AND a.gyOrder = b.gyOrder AND a.gydm = b.gydm AND a.cpdm = b.cpdm INNER JOIN
                      dbo.khddnr AS c ON a.wfddbh = c.wfddbh AND a.ddhc = c.cx INNER JOIN
                      dbo.pubsbxx AS d ON a.sbdm = d.sbdm
WHERE     (a.iState IS NULL OR
                      a.iState = '01') AND (b.iState IS NULL OR
                      b.iState = '01') AND (c.zt IN ('05')) AND (ISNULL(a.ywgsl, 0) < ISNULL(a.ypcsl, 0)) AND (d.khdm IS NULL OR
                      d.khdm = '') AND (CASE WHEN EXISTS
                          (SELECT     *
                            FROM          produceFinishDetails s1
                            WHERE      s1.wfddbh = a.wfddbh AND s1.finishDate > CAST('2023-12-29' AS date) AND s1.ddhc = a.ddhc AND s1.wldm = a.cpdm AND (s1.gydm = a.gydm OR
                                                   EXISTS
                                                       (SELECT     *
                                                         FROM          gybase s2
                                                         WHERE      s1.gydm = s2.fatherGydm AND s2.sonGydm = a.gydm)) AND CASE WHEN s1.finishDate > '2023-12-29' THEN DATEDIFF(DAY, s1.finishDate, GETDATE()) ELSE - 1 END = 0) 
                      THEN iSNULL(a.ywgsl, 0) ELSE CASE WHEN EXISTS
                          (SELECT     *
                            FROM          khddPmDetails s3, pubsbxx s4
                            WHERE      s3.wfddbh = a.wfddbh AND s3.ddhc = a.ddhc AND s3.gydm = a.gydm AND s3.cpdm = a.cpdm AND s3.gyOrder = a.gyOrder AND (s3.ywgsl IS NULL OR
                                                   s3.ywgsl = 0) AND s3.sbdm = s4.sbdm AND (s4.khdm IS NULL OR
                                                   s4.khdm = '')) THEN 0 ELSE iSNULL(a.ywgsl, 0) END END = ISNULL(a.ywgsl, 0))
GROUP BY a.wfddbh, a.ddhc, a.gyOrder, a.gydm, a.cpdm

GO

-- ============================================================
-- dbo.view_moudle_pm_Weight  [VIEW]  视图
-- ============================================================
CREATE VIEW dbo.view_moudle_pm_Weight
AS
SELECT     cldm, iCount, amount, totalWeight, CASE WHEN isnull(y.wastWeight, 0) > isnull(y.allWeight, 0) THEN y.wastWeight ELSE y.allWeight END AS avgPmWeight
FROM         (SELECT     cldm, SUM(wastWeight) AS wastWeight, SUM(allWeight) AS allWeight, SUM(iCount) AS iCount, SUM(amount) AS amount, SUM(totalWeight) AS totalWeight
                       FROM          (SELECT     a.cldm, AVG(a.totalWeight) AS wastWeight, 0 AS allWeight, 0 AS iCount, 0.00 AS amount, 0.000 AS totalWeight
                                               FROM          dbo.clshdnr AS a LEFT OUTER JOIN
                                                                      dbo.wlmz AS b ON a.cldm = b.wlxh
                                               WHERE      (a.modalState = 0) AND (a.ph LIKE a.cldm + '%') AND (b.wlxh IS NOT NULL)
                                               GROUP BY a.cldm
                                               UNION ALL
                                               SELECT     a.cldm, 0 AS wastWeight, AVG(a.totalWeight) AS allWeight, COUNT(1) AS iCount, SUM(a.dj) AS amount, SUM(a.totalWeight) AS totalWeight
                                               FROM         dbo.clshdnr AS a LEFT OUTER JOIN
                                                                     dbo.wlmz AS b ON a.cldm = b.wlxh
                                               WHERE     (a.ph LIKE a.cldm + '%') AND (b.wlxh IS NOT NULL)
                                               GROUP BY a.cldm) AS x
                       GROUP BY cldm) AS y

GO

-- ============================================================
-- dbo.view_okModalCount  [VIEW]  视图
-- ============================================================
CREATE VIEW dbo.view_okModalCount
AS
SELECT     cldm AS wldm, COUNT(1) AS iCount
FROM         dbo.clshdnr
WHERE     (ISNULL(modalState, 0) = 1) AND (ph LIKE cldm + '%')
GROUP BY cldm

GO

-- ============================================================
-- dbo.view_outDoSbKh  [VIEW]  视图
-- ============================================================
/*view_outDoSbKh*/
CREATE VIEW dbo.view_outDoSbKh
AS
SELECT     a.sbdm, a.khdm, b.gydm
FROM         dbo.pubsbxx AS a INNER JOIN
                      dbo.pubsbGy AS b ON a.sbdm = b.sbdm
WHERE     (a.khdm IS NOT NULL) AND (a.khdm <> '')

GO

-- ============================================================
-- dbo.View_pm_befFinishQuan2  [VIEW]  视图
-- ============================================================
CREATE VIEW dbo.View_pm_befFinishQuan2
AS
SELECT     finishDate, flowVouId, flowVouCx, prjNo, pmRowCx, wldm, pmno, quantity, ph, ISNULL
                          ((SELECT     SUM(quantity) AS Expr1
                              FROM         dbo.View_pm_details_forGZK2 AS s1
                              WHERE     (wldm = a.wldm) AND (pmno = a.pmno) AND (finishDate < a.finishDate) OR
                                                    (wldm = a.wldm) AND (pmno = a.pmno) AND (flowVouId < a.flowVouId) OR
                                                    (wldm = a.wldm) AND (pmno = a.pmno) AND (flowVouId = a.flowVouId) AND (flowVouCx < a.flowVouCx)), 0) + quantity AS befQuantity
FROM         dbo.View_pm_details_forGZK2 AS a

GO

-- ============================================================
-- dbo.View_pm_details_forGZK2  [VIEW]  视图
-- ============================================================
/*View_pm_details_forGZK2*/
CREATE VIEW dbo.View_pm_details_forGZK2
AS
SELECT     TOP (100) PERCENT finishDate, flowVouId, flowVouCx, wldm, pmno, quantity, ph, prjNo, pmRowCx
FROM         (SELECT     a.finishDate, a.flowVouId, a.flowVouCx, a.wldm, CASE WHEN ISNULL(c.samePmno, '') = '' THEN a.pmno ELSE c.samePmno END AS pmno, a.quantity, a.ph, ISNULL(a.prjNo, '') AS prjNo, 
                                              ISNULL(a.pmRowCx, - 1) AS pmRowCx
                       FROM          dbo.produceFinishDetails AS a WITH (nolock) LEFT OUTER JOIN
                                              dbo.pubgyxx AS b WITH (nolock) ON a.gydm = b.gydm LEFT OUTER JOIN
                                              dbo.wlPmNo AS c WITH (nolock) ON a.wldm = c.wlxh AND a.pmno = CASE WHEN c.pmNO = 'normalPmno' THEN '' ELSE c.pmNO END
                       WHERE      (b.zylx = '00') AND (a.gydm = a.importGydm) AND (a.wldm <> 'ZGZL') AND (ISNULL(a.qaState, 0) = 0)
                       UNION ALL
                       SELECT     c.fsrq AS finishDate, a.djbh AS flowVouId, a.cx AS flowVouCx, a.cpdm AS wldm, CASE WHEN ISNULL(b.samePmno, '') = '' THEN a.pmno ELSE b.samePmno END AS pmno, 
                                             a.iQuantity AS quantity, a.ph, '' AS prjNo, - 1 AS pmRowCx
                       FROM         dbo.outDoRkDetails AS a WITH (nolock) LEFT OUTER JOIN
                                             dbo.outDoRkdCata AS c WITH (nolock) ON a.djbh = c.djbh LEFT OUTER JOIN
                                             dbo.wlPmNo AS b WITH (nolock) ON a.cpdm = b.wlxh AND a.pmno = CASE WHEN b.pmNO = 'noralPmno' THEN '' ELSE b.pmNO END LEFT OUTER JOIN
                                             dbo.pubgyxx AS d WITH (nolock) ON a.gydm = d.gydm
                       WHERE     (ISNULL(d.zylx, '') = '00') AND (ISNULL(a.scrapFlag, 0) = 0)) AS x
WHERE     EXISTS
                          (SELECT     s1.prjNo
                            FROM          dbo.khddPmDetails AS s1 LEFT OUTER JOIN
                                                   dbo.wlPmNo AS s2 ON s1.cpdm = s2.wlxh AND s1.pmno = CASE WHEN s2.pmNO = 'normalPmno' THEN '' ELSE s2.pmNO END
                            WHERE      (x.wldm = s1.cpdm) AND (x.pmno = CASE WHEN isnull(s2.samePmno, '') = '' THEN s1.pmno ELSE s2.samePmno END) AND (s1.createDate <= x.finishDate))
ORDER BY finishDate, flowVouId, flowVouCx

GO

-- ============================================================
-- dbo.view_pm_forBm  [VIEW]  视图
-- ============================================================
CREATE VIEW dbo.view_pm_forBm
AS
SELECT     a.bmdm, a.wlxh, a.pmno, SUM(a.quantity) AS quantity,
                          (SELECT     TOP (1) s1.gydm
                            FROM          dbo.produceRoadMap AS s1 WITH (NOLOCK) INNER JOIN
                                                   dbo.pubgyxx AS s2 WITH (NOLOCK) ON s1.gydm = s2.gydm
                            WHERE      (a.pmno = CASE WHEN s1.pmno = 'normalPmno' THEN '' ELSE s1.pmno END) AND (a.wlxh = s1.wlxh) AND (s2.bmGroupCode = b.bmGroupCode)
                            ORDER BY s1.gycx DESC) AS gydm
FROM         dbo.wlGyStore AS a WITH (NOLOCK) INNER JOIN
                      dbo.pubgyxx AS b WITH (NOLOCK) ON a.gydm = b.gydm
WHERE     (a.bmdm <> '020504')
GROUP BY b.bmGroupCode, a.bmdm, a.wlxh, a.pmno

GO

-- ============================================================
-- dbo.view_pmDetailsStartDate  [VIEW]  视图
-- ============================================================
/*18view_pmDetailsStartDate*/
CREATE VIEW dbo.view_pmDetailsStartDate
AS
SELECT     prjNo, pmno, cpdm, materialFlag, gydm, MIN(rowCx) AS rowCx
FROM         dbo.khddPmDetails AS a
WHERE     (ISNULL(ywgsl, 0) < ISNULL(ypcsl, 0))
GROUP BY prjNo, pmno, cpdm, materialFlag, gydm

GO

-- ============================================================
-- dbo.view_produce_workerCount  [VIEW]  视图
-- ============================================================
CREATE VIEW dbo.view_produce_workerCount
AS
SELECT     flowVouId, flowVouCx, COUNT(1) AS iCount
FROM         dbo.produceWorkers AS a
GROUP BY flowVouId, flowVouCx

GO

-- ============================================================
-- dbo.view_saleAndNoCloseOrderQuan  [VIEW]  视图
-- ============================================================
CREATE VIEW dbo.view_saleAndNoCloseOrderQuan
AS
SELECT     x.wldm, sum(saleWeight) saleWeight
FROM         (SELECT     a.wldm, a.fhsl * CASE WHEN b.thbs = '1' THEN - 1 ELSE 1 END saleWeight
                       FROM          xsfhdnr a, xsfhdml b
                       WHERE      a.xsfhdh = b.xsfhdh
                       UNION ALL
                       SELECT     b.cpdm, b.dhsl / b.hssl * ISNULL(c.ywgsl, 0) - CASE WHEN b.syjl = '01' THEN isnull(b.sjfhsl, 0) ELSE b.dhsl / b.hssl * isnull(b.sjfhsl, 0) END noSaleWeight
                       FROM         khddml a, khddnr b LEFT JOIN
                                             khddcpzpgxb c ON b.wfddbh = c.wfddbh AND b.cx = c.ddhc AND c.gydm = '01'
                       WHERE     a.wfddbh = b.wfddbh AND a.zt = '05' AND b.zt = '05' AND CASE WHEN b.syjl = '01' THEN isnull(b.sjfhsl, 0) ELSE b.dhsl / b.hssl * isnull(b.sjfhsl, 0) 
                                             END < b.dhsl / b.hssl * ISNULL(c.ywgsl, 0)
                       UNION ALL
                       SELECT     a.cpdm, a.iWeight * (- 1) saleWeight
                       FROM         outDoRkDetails a
                       WHERE     gydm = '01') x
GROUP BY x.wldm

GO

-- ============================================================
-- dbo.View_sbLastCare  [VIEW]  视图
-- ============================================================
CREATE VIEW dbo.View_sbLastCare
AS
SELECT     sbdm, MAX(dealDate) AS dealDate
FROM         dbo.sbRepairCata AS a
WHERE     (dealType = '保养') AND (jobState = '处理完成') AND (dealDate IS NOT NULL)
GROUP BY sbdm

GO

-- ============================================================
-- dbo.view_sccl_dd_hasSb  [VIEW]  视图
-- ============================================================
/*15view_sccl_dd_hasSb
view_sccl_dd_hasSb*/
CREATE VIEW dbo.view_sccl_dd_hasSb
AS
SELECT     wlxh, pmno, gydm, sbdm, ISNULL(SUM(quantity), 0) AS quantity
FROM         (SELECT     a.wlxh, CASE WHEN isnull(h.samePmno, '') = '' THEN a.pmno ELSE h.samePmno END AS pmno, a.sbdm, ISNULL(e.sonGydm, a.gydm) AS gydm, a.quantity
                       FROM          dbo.wlxhFinishedQuan AS a LEFT OUTER JOIN
                                              dbo.gyBase AS e ON a.gydm = e.fatherGydm INNER JOIN
                                              dbo.wlmz AS c ON a.wlxh = c.wlxh INNER JOIN
                                              dbo.pubgyxx AS d ON a.gydm = d.gydm LEFT OUTER JOIN
                                              dbo.wlPmNo AS h WITH (nolock) ON a.wlxh = h.wlxh AND a.pmno = CASE WHEN h.pmNO = 'normalPmno' THEN '' ELSE h.pmNO END
                       WHERE      (RTRIM(a.sbdm) <> '') AND (a.quantity <> 0)) AS x
GROUP BY wlxh, pmno, gydm, sbdm

GO

-- ============================================================
-- dbo.view_sccl_dd_sb  [VIEW]  视图
-- ============================================================
/*16view_sccl_dd_sb
view_sccl_dd_sb*/
CREATE VIEW dbo.view_sccl_dd_sb
AS
SELECT     wlxh, pmno, gydm, sbdm, ISNULL(SUM(quantity), 0) AS quantity
FROM         (SELECT     a.wlxh, CASE WHEN isnull(h.samePmno, '') = '' THEN a.pmno ELSE h.samePmno END AS pmno, ISNULL(e.sonGydm, a.gydm) AS gydm, 
                                              CASE WHEN a.quantity >= 0 THEN CASE WHEN (isnull(a.sbdm, '') = '') OR
                                              NOT EXISTS
                                                  (SELECT     *
                                                    FROM          khddPmDetails s1
                                                    WHERE      s1.sbdm = a.sbdm) THEN 'all' ELSE a.sbdm END ELSE isnull(c.firstSbdm, a.sbdm) END AS sbdm, a.quantity
                       FROM          dbo.wlxhFinishedQuan AS a LEFT OUTER JOIN
                                              dbo.gyBase AS e ON a.gydm = e.fatherGydm INNER JOIN
                                              dbo.wlmz AS c ON a.wlxh = c.wlxh INNER JOIN
                                              dbo.pubgyxx AS d ON a.gydm = d.gydm LEFT OUTER JOIN
                                              dbo.wlPmNo AS h WITH (nolock) ON a.wlxh = h.wlxh AND a.pmno = CASE WHEN h.pmNO = 'normalPmno' THEN '' ELSE h.pmNO END) AS x
GROUP BY wlxh, pmno, gydm, sbdm

GO

-- ============================================================
-- dbo.view_sccl_oversl  [VIEW]  视图
-- ============================================================
/*17view_sccl_oversl*/
CREATE VIEW dbo.view_sccl_oversl
AS
SELECT     cpdm, pmno, gydm, quantity
FROM         (SELECT     cpdm, pmno, gydm, SUM(ISNULL(totalYwgsl, 0) - ISNULL(ywgsl, 0)) AS quantity
                       FROM          (SELECT     a.cpdm, CASE WHEN ISNULL(h.samePmno, '') = '' THEN a.pmno ELSE h.samePmno END AS pmno, a.gydm, 0 AS totalYwgsl, SUM(a.ywgsl) AS ywgsl
                                               FROM          dbo.khddPmDetails AS a LEFT OUTER JOIN
                                                                      dbo.wlPmNo AS h WITH (nolock) ON a.cpdm = h.wlxh AND a.pmno = CASE WHEN h.pmNO = 'normalPmno' THEN '' ELSE h.pmNO END
                                               WHERE      (a.materialFlag = 0)
                                               GROUP BY a.prjNo, a.cpdm, CASE WHEN ISNULL(h.samePmno, '') = '' THEN a.pmno ELSE h.samePmno END, a.gydm
                                               UNION ALL
                                               SELECT     a.wlxh, CASE WHEN ISNULL(h.samePmno, '') = '' THEN a.pmno ELSE h.samePmno END AS pmno, a.gydm, SUM(a.quantity) AS totalYwgsl, 0 AS ywgsl
                                               FROM         dbo.wlxhFinishedQuan AS a LEFT OUTER JOIN
                                                                     dbo.wlPmNo AS h WITH (nolock) ON a.wlxh = h.wlxh AND a.pmno = CASE WHEN h.pmNO = 'normalPmno' THEN '' ELSE h.pmNO END
                                               GROUP BY a.wlxh, CASE WHEN ISNULL(h.samePmno, '') = '' THEN a.pmno ELSE h.samePmno END, a.gydm) AS x_1
                       GROUP BY cpdm, pmno, gydm) AS x
WHERE     (quantity <> 0)

GO

-- ============================================================
-- dbo.view_selfMoudle_pmRate  [VIEW]  视图
-- ============================================================
/*view_selfMoudle_pmRate*/
CREATE VIEW dbo.view_selfMoudle_pmRate
AS
SELECT     cldm, CASE WHEN allTotalWeight = 0 THEN 0 ELSE selfWeight / allTotalWeight END AS selfRate, selfCount
FROM         (SELECT     a.cldm, SUM(a.totalWeight) AS allTotalWeight, SUM(CASE WHEN dj <> 0 THEN a.totalWeight ELSE 0 END) AS selfWeight, SUM(CASE WHEN dj <> 0 THEN a.sl ELSE 0 END) 
                                              AS selfCount
                       FROM          dbo.clshdnr AS a LEFT OUTER JOIN
                                              dbo.wlmz AS b ON a.cldm = b.wlxh
                       WHERE      (a.ph LIKE a.cldm + '%') AND (b.wlxh IS NOT NULL)
                       GROUP BY a.cldm) AS x

GO

-- ============================================================
-- dbo.view_wages_standard  [VIEW]  视图
-- ============================================================
CREATE VIEW dbo.view_wages_standard
AS
SELECT     wlxh, gydm, wageManyUnit, shareWorkers, MAX(wageStandard) AS wageStandard
FROM         dbo.produceRoadMap AS a
WHERE     (ISNULL(wageStandard, 0) <> 0)
GROUP BY wlxh, gydm, wageManyUnit, shareWorkers

GO

-- ============================================================
-- dbo.View_ygdm_audit  [VIEW]  视图
-- ============================================================
CREATE VIEW dbo.View_ygdm_audit
AS
SELECT     a.ygdm,
                          (SELECT     TOP (1) s2.ygdm
                            FROM          dbo.pubbmxx AS s1 WITH (nolock) INNER JOIN
                                                   dbo.pubygxx AS s2 WITH (nolock) ON s1.bmfzr = s2.ygdm AND s1.bmdm = s2.bmdm
                            WHERE      (s2.ygdm <> a.ygdm) AND (a.bmdm LIKE s2.bmdm + '%')
                            ORDER BY s2.bmdm DESC) AS auditYgdm
FROM         dbo.pubygxx AS a WITH (nolock) LEFT OUTER JOIN
                      dbo.pubbmxx AS b WITH (nolock) ON a.bmdm = b.bmdm

GO

