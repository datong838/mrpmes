-- dbo.edit_2025xsfhdnr  [SQL_STORED_PROCEDURE]  created=2024-08-13 12:11:34  modified=2024-08-25 19:24:56  params=32  encrypted=0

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
  