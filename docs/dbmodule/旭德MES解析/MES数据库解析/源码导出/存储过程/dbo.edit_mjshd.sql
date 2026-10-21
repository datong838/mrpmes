-- dbo.edit_mjshd  [SQL_STORED_PROCEDURE]  created=2015-10-26 10:12:52  modified=2025-02-11 05:57:45  params=32  encrypted=0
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















