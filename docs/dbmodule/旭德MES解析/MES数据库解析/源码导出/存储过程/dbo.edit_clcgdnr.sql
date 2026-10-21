-- dbo.edit_clcgdnr  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:47:59  modified=2025-10-23 14:40:08  params=42  encrypted=0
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



