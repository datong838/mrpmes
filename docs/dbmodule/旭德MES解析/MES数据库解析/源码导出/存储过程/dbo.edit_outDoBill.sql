-- dbo.edit_outDoBill  [SQL_STORED_PROCEDURE]  created=2018-05-03 22:00:53  modified=2025-09-17 22:34:50  params=21  encrypted=0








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

 

















