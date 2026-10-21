-- dbo.edit_sheetuseperson  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:48:00  modified=2016-04-06 10:58:23  params=4  encrypted=0


CREATE PROCEDURE [dbo].[edit_sheetuseperson]
@sheetid integer,
@sheetuseperson char(16),
@jj char(3),
@result char(2) output 
as
if @jj='add'
  begin
    update customersheet set sheetuseperson=ltrim(rtrim(sheetuseperson))+'<'+ltrim(rtrim(@sheetuseperson))+'>' where @sheetid=sheetid
  end
if @jj='del'
  begin
    update customersheet set sheetuseperson=substring(ltrim(rtrim(sheetuseperson)),1,charindex('<'+ltrim(rtrim(@sheetuseperson))+'>',ltrim(rtrim(sheetuseperson)))-1)+
         substring(ltrim(rtrim(sheetuseperson)),charindex('<'+ltrim(rtrim(@sheetuseperson))+'>',ltrim(rtrim(sheetuseperson)))+len(ltrim(rtrim(@sheetuseperson)))+2,len(ltrim(rtrim(sheetuseperson)))-charindex('<'+ltrim(rtrim(@sheetuseperson))+'>',ltrim(rtrim(sheetuseperson)))+len(ltrim(rtrim(@sheetuseperson)))-1)
      where @sheetid=sheetid
  end


if @@error<>0 set @result='00' else set @result='01'

return

