-- dbo.edit_khddml  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:48:00  modified=2024-07-18 15:26:56  params=3  encrypted=0
CREATE PROCEDURE [dbo].[edit_khddml]  
@xwfddbh varchar(20),
@jj char(3),
@result char(2) output 
as
if @jj='del' 
 begin
  delete khddnr  where ltrim(rtrim(wfddbh))=ltrim(rtrim(@xwfddbh)) 
  delete khddml  where  ltrim(rtrim(wfddbh))=ltrim(rtrim(@xwfddbh))
  delete khddcpzpgxb where ltrim(rtrim(wfddbh))=ltrim(rtrim(@xwfddbh))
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
if @jj='zf' 
 begin
 update khddnr set zt='02'  where ltrim(rtrim(wfddbh))=ltrim(rtrim(@xwfddbh)) 
  update khddml set zt='02'  where  ltrim(rtrim(wfddbh))=ltrim(rtrim(@xwfddbh))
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
if @jj='tc' 
 begin
  update khddnr set zt='03'  where ltrim(rtrim(wfddbh))=ltrim(rtrim(@xwfddbh)) 
  update khddml set zt='03'  where  ltrim(rtrim(wfddbh))=ltrim(rtrim(@xwfddbh))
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
if @jj='jf' 
 begin
  update khddnr set zt='04'  where ltrim(rtrim(wfddbh))=ltrim(rtrim(@xwfddbh)) 
  update khddml set zt='04'  where  ltrim(rtrim(wfddbh))=ltrim(rtrim(@xwfddbh))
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
if @jj='qr' 
 begin
  update khddnr set zt='05'  where ltrim(rtrim(wfddbh))=ltrim(rtrim(@xwfddbh)) and isnull(zt,'01')='01' 
  update khddml set zt='05'  where  ltrim(rtrim(wfddbh))=ltrim(rtrim(@xwfddbh))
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

