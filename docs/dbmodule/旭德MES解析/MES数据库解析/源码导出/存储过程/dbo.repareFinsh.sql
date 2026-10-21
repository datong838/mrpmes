-- dbo.repareFinsh  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:47:58  modified=2016-04-06 10:58:22  params=1  encrypted=0

CREATE PROCEDURE [dbo].[repareFinsh]
@result char(2) output
AS
----------------------------------------------------------------
--    本脚本功能： 修复计划完工数
--    执行要求！： WLGL必须联机
--    备注      ： 可以反复执行
--     
--    提示！！  ： 执行完毕后，看是否有错误发生（点 网络 页签 ）
-----------------------------------------------------------------
if exists (select * from dbo.sysobjects where id = object_id(N'[dbo].[cpxx_cursor]') and OBJECTPROPERTY(id, N'IsCURSOR') = 1)
 DEALLOCATE  cpxx_cursor
if exists (select * from dbo.sysobjects where id = object_id(N'[dbo].[finish_cursor]') and OBJECTPROPERTY(id, N'IsCURSOR') = 1)
 DEALLOCATE  finish_cursor
--定义一组变量
declare @wfddbh varchar(16)  --订单编号
declare @ddhc integer        --订单行次 
declare @gydm varchar(16)    --工序代码  
declare @quantity float(8)   --支数
declare @weigth float(8)     --重量
declare @orderLen float(8)
declare @doLen    float(8)
--清空所有发生数量
---1 清空生产的发生数理
set @result = '01'
update king2007.dbo.khddcpzpgxb 
  set passFiniQuan = 0 
if @@error <> 0 
  set @result = '02'
--读入wlgl的历史数据,因为历史数据中支数已经全部换算的订单长度
declare cpxx_cursor CURSOR for
select rtrim(a.wfddbh)wfddbh ,ddhc,rtrim(a.gydm) gydm ,
       sum( case when  b.syjl = '01'                                               --如果计量是KG,需换算，如果是支数，直接取支数 
                 then  case when (isnull(c.mz,0) = 0) or (isnull(b.iLength,0) = 0)   --如果没有找开MZ,或产品长度是0 直接取重量
                            then isnull(a.ywgsl,0)
                            else round(a.ywgsl/(c.mz*b.iLength/1000),0)            --换算公式：取整（ 重量/（米重*订单长度/1000））
                       end 
                 else isnull(a.ywgsl,0)
             end            
           ) ywgsl   
from wlgl.dbo.khddcpzpgxb a 
     left join king2007.dbo.khddnr b on a.wfddbh = b.wfddbh and a.ddhc =b.cx 
     left join king2007.dbo.wlmz c on rtrim(b.cpdm) = rtrim(c.wlxh)  
where substring(rtrim(a.wfddbh),1,4) = '2007'
group by rtrim(a.wfddbh),a.ddhc,rtrim(a.gydm) 
order by rtrim(a.wfddbh),a.ddhc,rtrim(a.gydm) 
if @@error <> 0 
  set @result = '03'

--导入WLGL的历史数据
open cpxx_cursor
while 7=7
begin
  FETCH NEXT FROM cpxx_cursor INTO @wfddbh,@ddhc,@gydm,@quantity
  IF @@FETCH_STATUS<>0
  BEGIN
    CLOSE cpxx_cursor
    DEALLOCATE cpxx_cursor                
    BREAK
  END  
  --更新
  update king2007.dbo.khddcpzpgxb 
    set passFiniQuan = isnull(passFiniQuan,0) + @quantity
  where wfddbh = rtrim(@wfddbh)
        and ddhc = @ddhc
        and gydm = rtrim(gydm)
  if @@error <> 0 
    set @result = '03'
end
--开始导入KING2007 的数据
declare finish_cursor CURSOR for
select rtrim(a.wfddbh) wfddbh,a.ddhc ,rtrim(a.gydm) gydm,a.iLength dolen,b.iLength orderLen
       ,isnull(quantity,0) quantity
from king2007.dbo.produceFinishDetails a
     left join king2007.dbo.khddnr b on rtrim(a.wfddbh) = rtrim(b.wfddbh) and a.ddhc =b.cx
if @@error <> 0 
  set @result = '04'

open finish_cursor
while 7=7
begin
  FETCH NEXT FROM finish_cursor INTO @wfddbh,@ddhc,@gydm,@doLen,@orderLen,@quantity
  IF @@FETCH_STATUS<>0
  BEGIN
    CLOSE finish_cursor
    DEALLOCATE finish_cursor                
    BREAK
  END  
  --更新
  update king2007.dbo.khddcpzpgxb 
    set passFiniQuan = isnull(passFiniQuan,0) +
        case when @orderLen<>0 and  @doLen <> 0
             then case when  round(@orderLen+0.001,2) = round(@doLen+0.001,2) then @quantity*round((@doLen)/@orderLen,0) 
                       when  round(@orderLen+0.001,2) < round(@doLen+0.001,2) then @quantity*round((@doLen-80)/(@orderLen+4),0) 
                       when  round(@orderLen+0.001,2) > round(@doLen+0.001,2) then round(@quantity*@doLen/@orderLen,2)                       
                  end
             else @quantity
        end 

  where rtrim(wfddbh) = rtrim(@wfddbh)
        and rtrim(ddhc) = @ddhc
        and rtrim(gydm) = rtrim(@gydm)
  if @@error <> 0 
   set @result = '05'

end
 return
