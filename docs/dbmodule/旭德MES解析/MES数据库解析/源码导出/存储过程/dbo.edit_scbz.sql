-- dbo.edit_scbz  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:48:01  modified=2016-04-06 10:58:23  params=7  encrypted=0






CREATE PROCEDURE [dbo].[edit_scbz]
@xbzmc varchar(30),
@xbzdm varchar(16),
@xbmdm varchar(16),
@xbzrs integer,
@xbmfzr varchar(16),
@jj char(3),
@result char(2) output 
as
if @jj='add' 
 begin
  insert into pubscbz(bzmc,bzdm,bmdm,bzrs,BMFZR) values (@xbzmc,@xbzdm,@xbmdm,@xbzrs,@xbmfzr)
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
    update  pubscbz set bzmc=@xbzmc,bmdm=@xbmdm,bzrs=@xbzrs,bmfzr=@xbmfzr where ltrim(rtrim(bzdm))=ltrim(rtrim(@xbzdm))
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
     delete pubscbz where ltrim(rtrim(bzdm))=ltrim(rtrim(@xbzdm))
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















