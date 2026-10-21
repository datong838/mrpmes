-- dbo.edit_2025xsjsdnr  [SQL_STORED_PROCEDURE]  created=2026-01-14 10:45:23  modified=2026-01-17 03:09:48  params=30  encrypted=0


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