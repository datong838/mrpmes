-- dbo.edit_sheet  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:48:00  modified=2016-04-06 10:58:23  params=6  encrypted=0


CREATE PROCEDURE [dbo].[edit_sheet]
@sheetid integer,
@sheetname  char(30),
@sheettitle char(300),
@sheetsql   text,
@jj char(3),
@result char(2) output
AS
declare @maxsheetid integer
if @jj='add'
    begin
     select @maxsheetid=max(sheetid) from customersheet
     if @maxsheetid is null set @maxsheetid=1 else set @maxsheetid=@maxsheetid+1     
     insert customersheet (sheetid,sheetname,sheettitle,sheetsql) values (@maxsheetid,@sheetname,@sheettitle,@sheetsql)
    end
if @jj='upe'
    begin
      update customersheet set sheetname=@sheetname,sheettitle=@sheettitle,sheetsql=@sheetsql where sheetid=@sheetid
    end

if @jj='del'
    begin
      delete customersheet where sheetid=sheetid
    end
if @@error<>0 set @result='00' else set @result='01' 
return





