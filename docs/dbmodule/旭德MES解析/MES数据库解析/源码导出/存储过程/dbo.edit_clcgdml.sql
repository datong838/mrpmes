-- dbo.edit_clcgdml  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:47:59  modified=2016-04-06 10:58:22  params=3  encrypted=0

CREATE PROCEDURE [dbo].[edit_clcgdml]
@xcgdh char(16),
@jj char(3),
@result char(2) output 
as
if @jj = 'del'
begin
    delete from clcgsqdnr where rtrim(sqdh) = rtrim(@xcgdh)
    delete from clcgsqdml where rtrim(sqdh) = rtrim(@xcgdh) 

end 

if @jj='zf' 
 begin
   update cljhcgdnr set cgzt='03' where ltrim(rtrim(cgdh))=ltrim(rtrim(@xcgdh)) and isnull(shsl,0)=0
 end
if @@error<>0   set @result='00'  else   set @result='01'

