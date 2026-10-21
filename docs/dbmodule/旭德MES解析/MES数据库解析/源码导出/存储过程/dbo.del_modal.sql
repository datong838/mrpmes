-- dbo.del_modal  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:48:00  modified=2016-04-06 10:58:23  params=3  encrypted=0

CREATE PROCEDURE [dbo].[del_modal]
@cldm varchar(30),
@mjbh varchar(50),
@result char(2) output
AS
set @result = '00'
--删除收货记录
delete from clshdnr  where ltrim(rtrim(cldm)) = ltrim(rtrim(@cldm)) and ltrim(rtrim(ph)) = ltrim(rtrim(@mjbh))
if @@error <> 0 
set @result = '01'
--删除期初数据
delete from mjqcxx where ltrim(rtrim(cldm)) = ltrim(rtrim(@cldm)) and ltrim(rtrim(ph)) = ltrim(rtrim(@mjbh))
if @@error <> 0 
 set @result = '01'
--删除使用记录
delete from mjsyjl where  ltrim(rtrim(cldm)) = ltrim(rtrim(@cldm)) and ltrim(rtrim(mjbh)) = ltrim(rtrim(@mjbh))
if @@error <> 0 
 set @result = '01'

return
