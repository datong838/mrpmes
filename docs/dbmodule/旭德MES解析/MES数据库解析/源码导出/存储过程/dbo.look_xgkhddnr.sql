-- dbo.look_xgkhddnr  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:47:56  modified=2016-04-06 10:58:22  params=2  encrypted=0


CREATE PROCEDURE [dbo].[look_xgkhddnr]
@hzddh char(400),
@result char(2) output
AS
--此存储用于物料生产计划打开时,展开相关订单信息
declare @endp integer
declare @startp integer
declare @i integer
declare @passsl integer
declare @passcx integer
declare @nowddh char(30)
declare @passddh char(30)
declare @k integer
set @k=0
if len(@hzddh)>0  
             begin
                             --格式为'[0001#90_1][0002#80_2][0003#3_3][0004#64_2][0005#550_3]' #前面表示订单号，后面表示数量,_表示次序
                         set @endp=0
                         set @i=1
                         while @i<=len(rtrim(ltrim(@hzddh)))
                              begin
                                    set @i=@i+1
                                    if SUBSTRING(@hzddh,@i,1)='>' --发现END
                                        begin
                                             set @startp=@endp+1         --获取点信息:订单号，数量，行次序
                                             set @endp=@i
                                             set @nowddh=SUBSTRING(@hzddh,@startp+1,@endp-@startp-1)
                                             set @passddh=substring(@nowddh,1,CHARINDEX('#',@nowddh)-1)
                                             set @passsl=substring(@nowddh,CHARINDEX('#',@nowddh)+1,CHARINDEX('=',@nowddh)-CHARINDEX('#',@nowddh)-1)  
                                             set @passcx=substring(@nowddh,CHARINDEX('=',@nowddh)+1,len(@nowddh)-CHARINDEX('=',@nowddh))  
                                             --开始动作
                                              set @k=@k+1
                                              if @k=1  
                                                 select @passddh as wfddbh,@passcx as cx,@passsl as ffsl into #temp1                                           
                                              else 
                                                 insert #temp1 (wfddbh,cx,ffsl) values(@passddh ,@passcx,@passsl)
                                        end
                              end
                           select #temp1.*,pubclxx.clmc,pubclxx.gg,pubclxx.cldm as cpdm,pubkhxx.khjc,pubkhxx.khdm,
                            khddnr.dhsl,khddnr.dosl,khddnr.jhsj   from 
                           ((((#temp1 left join khddnr on #temp1.wfddbh=khddnr.wfddbh and #temp1.cx=khddnr.cx)
                                      left join pubclxx on khddnr.cpdm=pubclxx.cldm)
                                      left join khddml on khddnr.wfddbh=khddml.wfddbh)
                                      left join pubkhxx on khddml.khdm=pubkhxx.khdm)
            end
if @@error<>0 
 set @result='00'
 else
 set @result='01'

