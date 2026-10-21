-- dbo.edit_bmxx  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:48:00  modified=2024-07-22 17:14:37  params=15  encrypted=0
CREATE PROCEDURE [dbo].[edit_bmxx]
@xbmdm varchar(16),
@xbmmc varchar(30),
@xbmfzr varchar(16),
@xbmrs  integer,
@xbmxz  varchar(2),
@xyxrj  varchar(16),
@morningHour int,
@morningMin int,
@nightHour int,
@nightMin int,
@perWorkLen decimal(8,2),
@fatherBmdm varchar(16),
@bmGroupCode varchar(16),
@jj char(3),
@result char(2) output 
as
if @fatherBmdm=''
  set @fatherBmdm = null
  
if @jj='add' 
 begin
  insert into pubbmxx(bmdm,bmmc,bmfzr,bmrs,bmxz,yxrj,morningHour,morningMin,nightHour,nightMin,perWorkLen,fatherBmdm,bmgroupCode) 
  values (@xbmdm,@xbmmc,@xbmfzr,@xbmrs,@xbmxz,@xyxrj,@morningHour,@morningMin,@nightHour,@nightMin,@perWorkLen,@fatherBmdm,@bmGroupCode)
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
    update  pubbmxx 
      set bmmc=@xbmmc,bmfzr=@xbmfzr,bmrs=@xbmrs,bmxz=@xbmxz,yxrj=@xyxrj,fatherBmdm=@fatherBmdm,bmGroupCode=@bmGroupCode,
      morningHour=@morningHour,morningMin=@morningMin,nightHour=@nightHour,nightMin=@nightMin,perWorkLen=@perWorkLen  
    where ltrim(rtrim(bmdm))=ltrim(rtrim(@xbmdm))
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
     delete pubbmxx where ltrim(rtrim(bmdm))=ltrim(rtrim(@xbmdm))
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
























