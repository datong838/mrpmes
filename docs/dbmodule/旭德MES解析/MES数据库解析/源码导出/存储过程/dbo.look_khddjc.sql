-- dbo.look_khddjc  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:48:00  modified=2016-04-06 10:58:23  params=1  encrypted=0


CREATE PROCEDURE [dbo].[look_khddjc]
@result char(2) output
AS
declare @sql varchar(7800) 
declare @gydm char(16)
set @sql=''
declare cpzp_cursor CURSOR FOR
 select distinct ltrim(pubcpzpgxb.gydm) as gydm 
 from pubcpzpgxb left join pubgyxx on pubcpzpgxb.gydm=pubgyxx.gydm
where pubcpzpgxb.sfcljd='02' and pubgyxx.zylx in ('00','01')
 open  cpzp_cursor
   WHILE 7=7
     BEGIN
            FETCH NEXT FROM cpzp_cursor into @gydm
            if @@FETCH_STATUS<>0
               begin
                close cpzp_cursor
                deallocate cpzp_cursor                
                break
               end  
       set @sql=@sql+'sum(case when ' +'gydm='+char(39)+ltrim(rtrim(@gydm))+char(39)+'  then ywgsl else 0 end) as '+ ltrim(rtrim(@gydm))+','
     end
set @sql='select khddcpzpgxb.wfddbh,khddcpzpgxb.ddhc,pubkhxx.khjc,khddnr.jhsj,
khddnr.cpdm,pubclxx.clmc,sum(khddnr.dhsl)/sum(1) as dhsl,
sum(khddnr.hssl)/sum(1) as hssl,sum(khddnr.jhfhsl) as jhfhsl ,
sum(khddnr.sjfhsl) as sjfhsl,sum(khddnr.dosl)/sum(1) dosl,'+substring(@sql,1,len(@sql)-1)+
',pubdmxx.msxx as syjlcn,khddnr.syjl   from khddcpzpgxb 
left join khddnr on khddcpzpgxb.wfddbh=khddnr.wfddbh and khddcpzpgxb.ddhc=khddnr.cx  
left join khddml on khddnr.wfddbh=khddml.wfddbh 
left join pubkhxx on khddml.khdm=pubkhxx.khdm
left join pubdmxx on khddnr.syjl=pubdmxx.id and pubdmxx.lb='+char(39)+'SJLXT'+char(39)+'
left join pubclxx on khddnr.cpdm=pubclxx.cldm
group by khddcpzpgxb.wfddbh,khddcpzpgxb.ddhc,pubkhxx.khjc,
pubdmxx.msxx,khddnr.syjl,khddnr.jhsj,khddnr.cpdm,pubclxx.clmc
 order by khddcpzpgxb.wfddbh,khddcpzpgxb.ddhc'
exec(@sql) 
if @@error<>0 set @result='00' else set @result='01'

