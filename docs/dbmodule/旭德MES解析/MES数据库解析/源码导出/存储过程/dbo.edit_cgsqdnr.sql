-- dbo.edit_cgsqdnr  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:47:59  modified=2025-12-04 09:33:19  params=18  encrypted=0


CREATE PROCEDURE [dbo].[edit_cgsqdnr]
@xsqdh char(16),
@xzdrq datetime,
@bmdm char(16),
@xzdr char(16),
@xcldm char(30),
@xcgsl  float,
@xcgxj  float,
@xcgqx  datetime,
@xkhdm  char(16),
@xbz   char(100),
@xcx   integer,
@xzcgqx  datetime,
@xcgzje float,
@spzje float,
@mbkh  char(16),
@yesornotsf char(1),
@jj char(3),
@result char(2) output 
as
if @jj='add' 
 begin
    insert into clcgsqdnr(sqdh,cldm,cgsl,cgxj,cgqx,khdm,bz,cx,mbkh) values (@xsqdh,@xcldm,@xcgsl,@xcgxj,@xcgqx,@xkhdm,@xbz,@xcx,@mbkh)
     if @xcx=1
      begin  
       insert into clcgsqdml (sqdh,zdrq,cgqx,cgzje,yspje,sqbm,zdr) values (@xsqdh,@xzdrq,@xzcgqx,@xcgzje,0,@bmdm,@xzdr)
      end 
 end
if @jj='upe'
  begin
        if exists (select cx from clcgsqdnr where sqdh=@xsqdh and cx=@xcx )
          begin
           update  clcgsqdnr set mbkh=@mbkh,cldm=@xcldm,cgsl=@xcgsl,cgxj=@xcgxj,cgqx=@xcgqx,khdm=@xkhdm,bz=@xbz where cx=@xcx and sqdh=@xsqdh
          end
        else
          begin
            insert into clcgsqdnr(sqdh,cldm,cgsl,cgxj,cgqx,khdm,bz,cx,mbkh) values (@xsqdh,@xcldm,@xcgsl,@xcgxj,@xcgqx,@xkhdm,@xbz,@xcx,@mbkh)
          end
        if @xcx=1
         begin
          update  clcgsqdml set zdrq=@xzdrq,sqbm=@bmdm,cgqx=@xzcgqx,cgzje=@xcgzje  where ltrim(rtrim(sqdh))=ltrim(rtrim(@xsqdh)) 
         end
 end
if @jj='del' 
  begin
     delete clcgsqdnr  where ltrim(rtrim(sqdh))=ltrim(rtrim(@xsqdh)) and  cx=@xcx
     update clcgsqdnr  set cx=cx-1 where  sqdh= @xsqdh and  cx>@xcx     
     update clcgsqdml  set cgzje=cgzje-@xcgsl*@xcgxj where sqdh=@xsqdh 
 end
if @jj='pf' 
 begin
    update  clcgsqdnr set pfsl=@xcgsl,pfdj=@xcgxj,pfqx=@xcgqx,pfkh=@xkhdm,pfbz=@xbz,yesornotsf=@yesornotsf where cx=@xcx and sqdh=@xsqdh
    if @xcx=1 
     begin
         update  clcgsqdml set sfpf='02',yspje=@spzje where sqdh=@xsqdh
     end
 end
if @@error<>0 
   set @result='00'
else
  set @result='01'
 return

