-- dbo.edit_khddColor  [SQL_STORED_PROCEDURE]  created=2015-12-02 19:11:57  modified=2016-04-06 10:58:23  params=6  encrypted=0



CREATE PROCEDURE [dbo].[edit_khddColor]
@wfddbh varchar(16),
@ddCx integer,
@valueCx integer,
@colorValue varchar(30),
@colorAttr varchar(30),
@result char(2) output 
as
  set @result = '01'
  if @valueCx = 1
  begin
    delete from khddnrColor
    where wfddbh = @wfddbh 
          and ddCx = @ddCx
    if @@error<>0 
      set @result = '00'
  end
  insert into khddnrColor(wfddbh,ddCx,valueCx,colorValue,colorAttr)
    values(@wfddbh,@ddCx,@valueCx,@colorValue,@colorAttr)
  if @@error<>0 
      set @result = '00'
  return
