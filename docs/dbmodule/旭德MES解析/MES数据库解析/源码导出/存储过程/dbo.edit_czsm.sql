-- dbo.edit_czsm  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:48:00  modified=2016-04-06 10:58:23  params=5  encrypted=0


CREATE PROCEDURE [dbo].[edit_czsm]
@mrptitle char(50),
@mrpczsm text,
@mrpid integer,
@jj char(3),
@result char(2) output
AS
if @jj='add'
   begin
       insert into pubczsm (mrptitle,mrpczsm,mrpid) values (@mrptitle,@mrpczsm,@mrpid)
   end
if @jj='upe'
   begin
       update pubczsm set mrptitle=@mrptitle,mrpczsm=@mrpczsm where mrpid=@mrpid 
   end
if @@error<>0 set @result='00' else set @result='01'

