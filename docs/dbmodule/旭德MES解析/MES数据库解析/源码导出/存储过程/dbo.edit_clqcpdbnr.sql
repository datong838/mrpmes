-- dbo.edit_clqcpdbnr  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:47:59  modified=2024-08-25 19:21:14  params=26  encrypted=0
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
