-- dbo.change_cpzpgx  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:48:00  modified=2016-04-06 10:58:23  params=7  encrypted=0


CREATE PROCEDURE [dbo].[change_cpzpgx]
@cpdm char(30),
@ubrother integer,
@dbrother integer,
@starthc integer,
@endhc   integer,
@jj char(4),
@result char(2) output 
as
if rtrim(@jj)='up' --向上移
 begin
  --处理sjcphc
  update pubcpzpgxb set sjcphc=@ubrother+sjcphc-@starthc+50000 where sjcphc>=@starthc and sjcphc<=@endhc and rtrim(cpdm)=rtrim(@cpdm)--指向本分支的sjcphc
  update pubcpzpgxb set sjcphc=@ubrother+(@endhc-@starthc+1)+sjcphc-@ubrother where  sjcphc>=@ubrother and sjcphc<=@dbrother and  rtrim(cpdm)=rtrim(@cpdm) ----先处上一分支sjcphc
  update pubcpzpgxb set sjcphc=sjcphc-50000 where sjcphc>40000
  --处理hc   
  update pubcpzpgxb set hc=@ubrother+(@endhc-@starthc+1)+hc-@ubrother+50000 where hc>=@ubrother and hc<=@dbrother and rtrim(cpdm)=rtrim(@cpdm) --先处上一分支
  update pubcpzpgxb set hc=@ubrother+hc-@starthc where hc>=@starthc and hc<=@endhc and rtrim(cpdm)=rtrim(@cpdm)  --指向本分支的hc 
  update pubcpzpgxb set hc=hc-50000 where hc>40000
end
if @jj='down' --向下移
 begin
    --处理sjcphc
  update pubcpzpgxb set sjcphc=@starthc+(@dbrother-@ubrother+1)+sjcphc-@starthc+50000 where sjcphc>=@starthc and sjcphc<=@endhc and rtrim(cpdm)=rtrim(@cpdm)--指向本分支的sjcphc
  update pubcpzpgxb set sjcphc=@starthc+sjcphc-@ubrother where  sjcphc>=@ubrother and sjcphc<=@dbrother and  rtrim(cpdm)=rtrim(@cpdm) ----先处下一分支sjcphc
  update pubcpzpgxb set sjcphc=sjcphc-50000 where sjcphc>40000
  --处理hc   
  update pubcpzpgxb set hc=@starthc+hc-@ubrother+50000 where hc>=@ubrother and hc<=@dbrother and rtrim(cpdm)=rtrim(@cpdm) --先处下一分支
  update pubcpzpgxb set hc=@starthc+(@dbrother-@ubrother+1)+hc-@starthc where hc>=@starthc and hc<=@endhc and rtrim(cpdm)=rtrim(@cpdm)  --指向本分支的hc 
  update pubcpzpgxb set hc=hc-50000 where hc>40000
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
























