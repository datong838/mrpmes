-- dbo.edit_thjl  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:48:01  modified=2016-04-06 10:58:23  params=23  encrypted=0


CREATE PROCEDURE [dbo].[edit_thjl] 
@thdh varchar(16),
@yythdh varchar(16),
@khdm char(16),
@thrq datetime,
@zzl  float(8),
@zzs  float(8),
@zje  float(8),
@zdr  char(16),
@cpdm varchar(16),
@iLength float(8),
@iColor varchar(60),
@cx   integer,
@sl   float(8),
@hssl float(8),
@twyy char(2) ,
@xgbh1 char(16),
@xgbh2 char(16),
@czddj float(8),
@clyj  varchar(50) ,--处理意见
@bz   char(30),
@syjl char(2),
@jj   char(3),
@result char(2) output
AS
declare @oldsl float(8)
declare @oldhssl float(8)
declare @oldczddj float(8)
declare @oldsyjl char(2)
 set @result='01'
if @jj='add'
  begin
    if @cx=1 
       begin
           insert thjlml(thdh,yythdh,thrq,zdr,khdm,zzl,zje ,zzs) values (@thdh,@yythdh,@thrq,@zdr,@khdm,@zzl,@zje,@zzs)
          if @@error<>0    set @result='00'
       end    
    insert thjlnr (thdh,cx,cpdm,iLength,iColor,sl,hssl,twyy,xgbh1,xgbh2,czddj,clyj,bz,syjl) values (@thdh,@cx,@cpdm,@iLength,@iColor,@sl,@hssl,@twyy,@xgbh1,@xgbh2,@czddj,@clyj,@bz,@syjl)
   if @@error<>0    set @result='00'
  end
if @jj='upe' 
  begin
    if @cx=1
       begin
          update thjlml set thrq=@thrq,yythdh=@yythdh,zdr=@zdr,khdm=@khdm,zzl=@zzl,zje=@zje,zzs=@zzs where thdh=@thdh
         if @@error<>0    set @result='00'
       end  
     if exists(select thdh from thjlnr where thdh=@thdh and cx=@cx)
        update thjlnr 
           set cpdm=@cpdm,iColor = @iColor ,iLength = @iLength ,sl=@sl,hssl=@hssl,
                  twyy=@twyy,xgbh1=@xgbh1,xgbh2=@xgbh2,czddj=@czddj,clyj=@clyj,bz=@bz,syjl=@syjl where thdh=@thdh and cx=@cx
       else
         insert thjlnr (thdh,cx,cpdm,iLength,iColor,sl,hssl,twyy,xgbh1,xgbh2,czddj,clyj,bz,syjl) values (@thdh,@cx,@cpdm,@iLength,@iColor,@sl,@hssl,@twyy,@xgbh1,@xgbh2,@czddj,@clyj,@bz,@syjl)
    if @@error<>0    set @result='00'  

end
if @jj='del'
  begin
      select @oldsl=sl,@oldhssl=hssl,@oldczddj=czddj,@oldsyjl=syjl from thjlnr where thdh=@thdh and cx=@cx  
      delete thjlnr where thdh=@thdh and cx=@cx
      update thjlnr set cx=cx-1 where cx>@cx and thdh=@thdh
      if not exists(select thdh from thjlnr where thdh=@thdh )
           delete thjlml where thdh=@thdh
          else
             update thjlml set zzl=zzl-@oldsl,zzs=zzs-@oldhssl,zje=zje-case when @oldsyjl='01' then @oldsl*@oldczddj else @oldhssl*@oldczddj end where thdh=@thdh
   if @@error<>0    set @result='00' 
end
if @jj='dal'
  begin
     delete thjlnr where thdh=@thdh
     delete thjlml where thdh=@thdh

  end

if @@error<>0    set @result='00'

return

