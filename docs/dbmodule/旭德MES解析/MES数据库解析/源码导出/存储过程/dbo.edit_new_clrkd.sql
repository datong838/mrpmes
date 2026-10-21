-- dbo.edit_new_clrkd  [SQL_STORED_PROCEDURE]  created=2024-02-29 14:11:24  modified=2025-04-10 09:27:42  params=29  encrypted=0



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
