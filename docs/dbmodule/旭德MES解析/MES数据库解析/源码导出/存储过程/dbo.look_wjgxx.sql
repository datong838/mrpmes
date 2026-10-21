-- dbo.look_wjgxx  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:48:01  modified=2016-04-06 10:58:23  params=2  encrypted=0


CREATE PROCEDURE [dbo].[look_wjgxx]
@objectkhdm char(16),
@result char(2) output
AS
  declare @jgdh char(16)
  declare @ddh char(16)
  declare @cx integer
  declare @wldm char(30)
  declare @ffsl  float(8)
  declare @yjgsl float(8)
  declare @xgzylh varchar(360)
  declare @syjl char(2)
  declare @endp integer
  declare @startp integer
  declare @i integer
  declare @passsl integer
  declare @passcx integer
  declare @nowddh varchar(360)
  declare @passddh varchar(360)
  declare @k integer
  declare @passddhc integer
  declare @passddzphc integer
  declare @wjggy char(16)
  declare @hzddh varchar(360)
  declare @passyjgsl float(8)
  set @k=0
  declare wjgxx_cursor CURSOR FOR
   select distinct wjgdnr.jgdh,wjgdnr.cx,wjgdnr.wldm,wjgdnr.yjgsl,wjgdnr.xgzylh,wjgdnr.syjl,
   case when wjgdnr.syjl='01' then wjgdnr.jhsl else wjgdnr.hssl end as ffsl,wjgdnr.wjggy
  from(wjgdnr left join wjgdml  on wjgdnr.jgdh=wjgdml.jgdh)
  where wjgdml.jgzt='02'  and ( @objectkhdm=wjgdml.khdm or @objectkhdm='all' )
 order by wjgdnr.jgdh,wjgdnr.cx
 select @jgdh as jgdh,@cx as cx,@wldm as wldm,@ffsl as sl,@yjgsl as yjgsl ,@ddh as ddh ,@passddhc as ddhc,
        @passddzphc as ddzphc,@wjggy as wjggy,@syjl as syjl into #temp1  
 open  wjgxx_cursor
   WHILE 7=7
     BEGIN
            FETCH NEXT FROM wjgxx_cursor into @jgdh,@cx,@wldm,@yjgsl,@xgzylh,@syjl,@ffsl,@wjggy
            if @@FETCH_STATUS<>0
               begin
                deallocate wjgxx_cursor
                break
               end       
            set @hzddh=@xgzylh
            if len(@hzddh)>0 or @xgzylh is null  
               begin
                           --格式为'   <2003090006=20#2|1>   2003090006为订单号，20为数量 2为订单号行次，1为装配行次    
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
                                             set @passddh=substring(@nowddh,1,charindex('=',@nowddh)-1)
                                             set @passsl=substring(@nowddh,CHARINDEX('=',@nowddh)+1,CHARINDEX('#',@nowddh)-CHARINDEX('=',@nowddh)-1) 
                                             set @passddhc=substring(@nowddh,CHARINDEX('#',@nowddh)+1,CHARINDEX('|',@nowddh)-CHARINDEX('#',@nowddh)-1)
                                             set @passddzphc=substring(@nowddh,CHARINDEX('|',@nowddh)+1,len(@nowddh)-CHARINDEX('|',@nowddh))
                                                --开始动作
                                                  --if exists( select wfddbh from khddnr where wfddbh=@passddh and cx=@passcx and (zt='03' or zt='05' ))
                                                  --    begin
                                                         --获取本行次的委外加工实际已发生数（仅本张配料单）                                                
                                                        -- select  @passyjgsl=case when syjl='01' then sl else hssl end  from wjglznr
                                                        -- where substring() 
                                                         insert #temp1 (jgdh ,cx ,wldm ,sl,yjgsl,ddh,ddhc,ddzphc,wjggy,syjl) values
                                                                 (@passddh ,@cx ,@wldm ,@passsl,@passyjgsl,@passddh,@passddhc,@passddzphc,@wjggy,@syjl)
                                                   --  end
                                        end
                              end
                            
             end
             else
             begin
               -- select  @ddyfssl=isnull(sum(sl),0) from clrkdnr 
                                                     --  where ddh=@passddh and ddcx=@passcx and rkly='02' and charindex(rtrim(ltrim(@xpldh))+'{'+rtrim(ltrim(@xgydm)),cgdh)=1
                                                   insert #temp1 (jgdh ,cx ,wldm ,sl,yjgsl,ddh,ddhc,ddzphc,wjggy,syjl) values
                                                                 (@jgdh,@cx,@wldm,@ffsl,@yjgsl,'',0,0,@wjggy,@syjl)
             end

   end
   select #temp1.* ,pubclxx.clmc,pubclxx.hsxs,pubclxx.hsdw,pubkhxx.khjc,pubgyxx.gymc,pubdmxx.msxx as csyjl from ((((((#temp1 left join pubclxx on #temp1.wldm=pubclxx.cldm)
                               left join khddml  on #temp1.ddh=khddml.wfddbh)
                               left join pubkhxx on khddml.khdm=pubkhxx.khdm )
                               left join khddcpzpgxb on #temp1.ddh=khddcpzpgxb.wfddbh and #temp1.ddhc=khddcpzpgxb.ddhc and #temp1.ddzphc=khddcpzpgxb.hc)
                               left join pubgyxx on khddcpzpgxb.gydm=pubgyxx.gydm)
                               left join pubdmxx on #temp1.syjl=pubdmxx.id and pubdmxx.lb='SJLXT')
   where #temp1.wldm is not null

if @@error<>0 set @result='00' else set @result='01'
return

