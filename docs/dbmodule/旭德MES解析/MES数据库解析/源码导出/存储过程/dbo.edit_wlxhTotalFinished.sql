-- dbo.edit_wlxhTotalFinished  [SQL_STORED_PROCEDURE]  created=2024-11-08 21:13:21  modified=2025-01-21 23:23:21  params=18  encrypted=0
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


