-- dbo.edit_sbxx  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:48:01  modified=2022-11-21 09:07:58  params=32  encrypted=0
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
