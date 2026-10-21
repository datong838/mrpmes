-- dbo.edit_clqcpdb  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:47:59  modified=2024-07-16 09:35:51  params=10  encrypted=0
CREATE PROCEDURE [dbo].[edit_clqcpdb]
@xcldm char(30),
@xbykcgrsl float,
@xbykcgrje float,
@xbykchssl float,
@xbykchsje float,
@xwkpsl    float,
@xsjkcsl   float,
@xbmdm  char(16),
@jj char(3),
@result char(2) output 
as
if @jj='add' 
 begin
  insert into clpdbml(cldm,bykcgrsl,bykcgrje,bykchssl,bykchsje,wkpsl,sjkcsl,bmdm) values (@xcldm,@xbykcgrsl,@xbykcgrje,@xbykchssl,@xbykchsje,@xwkpsl,@xsjkcsl,@xbmdm)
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
    update  clpdb set bykcgrsl=@xbykcgrsl,bykcgrje=@xbykcgrje,bykchssl=@xbykchssl,bykchsje=@xbykchsje,wkpsl=@xwkpsl,sjkcsl=@xsjkcsl,bmdm=@xbmdm   where ltrim(rtrim(cldm))=ltrim(rtrim(@xcldm)) and ltrim(rtrim(@xbmdm))=ltrim(rtrim(bmdm)) 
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
      delete clpdbml where  ltrim(rtrim(cldm))=ltrim(rtrim(@xcldm)) and ltrim(rtrim(@xbmdm))=ltrim(rtrim(bmdm))
      delete clpdbnr where   ltrim(rtrim(cldm))=ltrim(rtrim(@xcldm)) and ltrim(rtrim(@xbmdm))=ltrim(rtrim(bmdm))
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

