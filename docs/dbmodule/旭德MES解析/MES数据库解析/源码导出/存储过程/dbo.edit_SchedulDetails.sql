-- dbo.edit_SchedulDetails  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:48:00  modified=2016-04-06 10:58:23  params=23  encrypted=0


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
