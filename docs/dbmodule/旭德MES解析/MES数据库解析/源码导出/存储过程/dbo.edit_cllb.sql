-- dbo.edit_cllb  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:48:00  modified=2025-04-12 15:25:59  params=9  encrypted=0


CREATE PROCEDURE [dbo].[edit_cllb]
@xcllbdm varchar(16),
@xcllbmc varchar(30),
@fatherGoddsTypeCode varchar(16),
@goodsTypeLevel int,
@lbType  varchar(2),
@auditPerson varchar(16),
@lbModalFlag int,
@jj char(3),
@result char(2) output 
as
if @jj='add' 
 begin
  insert into pubcllb(cllbdm,cllbmc,cllbsx,fatherCllb,levelFlag,auditPerson,lbModalFlag) values (@xcllbdm,@xcllbmc,
     @lbType,@fatherGoddsTypeCode,@goodsTypeLevel,@auditPerson,@lbModalFlag)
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
    update  pubcllb set cllbdm=@xcllbdm,
		cllbmc=@xcllbmc,cllbsx=@lbType,fatherCllb = @fatherGoddsTypeCode,
        levelFlag = @goodsTypeLevel,auditPerson=@auditPerson,lbModalFlag=@lbModalFlag
    where ltrim(rtrim(cllbdm))=ltrim(rtrim(@xcllbdm))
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
     delete pubcllb where ltrim(rtrim(cllbdm))=ltrim(rtrim(@xcllbdm))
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

