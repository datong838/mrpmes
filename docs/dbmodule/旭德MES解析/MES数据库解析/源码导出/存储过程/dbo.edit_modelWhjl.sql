-- dbo.edit_modelWhjl  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:48:00  modified=2016-04-06 10:58:23  params=12  encrypted=0


CREATE PROCEDURE [dbo].[edit_modelWhjl] 
@djhm varchar(10),
@hc int,
@mjbh varchar(30),
@mjdm varchar(30),
@whyx varchar(100),
@whry varchar(30),
@bz varchar(50),
@whrq char(10),
@whfs varchar(16),
@zdr  varchar(16),
@type varchar(3),
@result char(2) output
AS
set @result = '00'
if len(ltrim(rtrim(@whry))) = 0 
  set @whry = null
if len(ltrim(rtrim(@mjdm))) = 0 
  set @mjdm = null
if @type = 'add' 
begin
  insert into modelWhjl(djhm,hc,mjbh,mjdm,whyx,whry,bz,whrq,whfs,zdr)
   values
  (@djhm,@hc,@mjbh,@mjdm,@whyx,@whry,@bz,@whrq,@whfs,@zdr)
  
  if @@error <> 0 
    set @result = '01'
end
if @type = 'upe' 
begin
  if exists(
   select * 
   from modelWhjl
   where djhm = @djhm
        and hc = @hc
  ) 
    update modelWhjl
      set mjbh = @mjbh,mjdm = @mjdm ,whyx = @whyx,
          whry = @whry,bz = @bz,whrq = @whrq,whfs = @whfs,
          zdr = @zdr    
    where djhm = @djhm
        and hc = @hc
  else
    insert into modelWhjl(djhm,hc,mjbh,mjdm,whyx,whry,bz,whrq,whfs,zdr)
     values
    (@djhm,@hc,@mjbh,@mjdm,@whyx,@whry,@bz,@whrq,@whfs,@zdr)

  if @@error <> 0 
    set @result = '01'
end
if @type = 'del'
begin
  delete from modelWhjl
  where djhm = @djhm
        and hc = @hc
  if @@error <> 0 
    set @result = '01'
  
update modelwhjl
  set hc = hc - 1 
where hc > @hc
      and djhm = @djhm
  if @@error <> 0 
    set @result = '01'

end


return


