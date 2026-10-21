-- dbo.edit_cpzpgx  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:48:00  modified=2016-04-06 10:58:23  params=12  encrypted=0



CREATE PROCEDURE [dbo].[edit_cpzpgx]
@xcpdm char(30),
@xzjcpsl float,
@xzjcpdm char(30),
@xjs integer,
@xhc  integer,
@gydm char(16),
@bz char(30),
@sjcphc integer,
@sfcljd char(2),
@scms char(2),
@jj char(3),
@result char(2) output 
as
if @jj='add' 
 begin
  update pubcpzpgxb set hc=hc+1 where cpdm=@xcpdm and hc>=@xhc
  update pubcpzpgxb set sjcphc=sjcphc+1 where cpdm=@xcpdm and sjcphc>=@xhc
  insert into pubcpzpgxb(cpdm,zjcpsl,zjcpdm,js,hc,gydm,bz,sjcphc,sfcljd) values (@xcpdm,@xzjcpsl,@xzjcpdm,@xjs,@xhc,@gydm,@bz,@sjcphc,@sfcljd)
 end
if @jj='zj'
  begin
   update  pubcpzpgxb set zjcpsl=@xzjcpsl,sjcphc=@sjcphc ,js=@xjs,gydm=@gydm,bz=@bz,sfcljd=@sfcljd where ltrim(rtrim(cpdm))=ltrim(rtrim(@xcpdm))  and hc=@xhc
  end
if @jj='del' --删除当前行
   begin
     delete pubcpzpgxb where ltrim(rtrim(cpdm))=ltrim(rtrim(@xcpdm)) and  hc=@xhc
     update pubcpzpgxb set hc=hc-1 where ltrim(rtrim(cpdm))=ltrim(rtrim(@xcpdm)) and hc>@xhc    
     update pubcpzpgxb set sjcphc=sjcphc-1 where cpdm=@xcpdm and sjcphc>=@xhc  
   end  
if @jj='dea'
 begin
   delete pubcpzpgxb where ltrim(rtrim(cpdm))=ltrim(rtrim(@xcpdm)) 
 end
if @jj='scm'
  begin
   update pubcpzpgxb set scms=@scms where  ltrim(rtrim(cpdm))=ltrim(rtrim(@xcpdm)) and  hc=@xhc
  end  
if @@error<>0 
   begin
     set @result='00'
    end
  else
   begin
    set @result='01'
   end
 return










































