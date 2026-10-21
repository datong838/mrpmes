-- dbo.look_pldxx  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:47:59  modified=2016-04-06 10:58:22  params=3  encrypted=0


CREATE PROCEDURE  [dbo].[look_pldxx]
@cldm char(30),
@bmdm char(16),
@result char(2) output
AS
--用于物料流转时打开相关物料作业计划及相关订单信息
declare @zyid integer
declare @tccd char(16)
declare @tcbs integer
declare @pcjl char(2)
declare @ddyfssl float
declare @xpldh char(30)
declare @xbmdm char(16)
declare @xgymc char(16)
declare @xffsl float
declare @xylysl float
declare @xgydm char(16)
declare @pldcx integer
declare @xxgddh varchar(360)
declare @hzddh varchar(360)
declare @endp integer
declare @startp integer
declare @i integer
declare @passsl float
declare @passcx integer
declare @nowddh varchar(360)
declare @passddh varchar(360)
declare @k integer
declare @j integer
declare @passgydm char(16)

declare @sclzid varchar(60)
declare @sclzddh varchar(360)
declare @sczylh varchar(360)
declare @sclzcx integer
declare @nowsclzid varchar(60)
declare @nowsclzddh varchar(16)
declare @nowsczylh varchar(16)

--declare @bmdm char(16)
--set @bmdm='009'

set @j=0
set @k=0
select distinct pldnr.*  into #dopld  from ((pldnr left join pldml on pldnr.pldh=pldml.pldh ) 
                                             left join pubgyxx on pubgyxx.gydm=pldnr.gydm)
                                            where pldnr.finishyesornot='0' and pldml.zyzt='02' and ltrim(rtrim(pubgyxx.bmdm))=ltrim(rtrim(@bmdm))
select ltrim(rtrim(case when clrkdnr.syjl='01' then clrkdnr.cgdh else clrkdnr.cgdhhssl end)) as nowsczylh,ltrim(rtrim(clrkdnr.ddh))  as ddh
 into #rkpass
 from ( clrkdnr left join clrkdml on clrkdnr.rkdh=clrkdml.rkdh and clrkdnr.rkly=clrkdml.rkly )
 where clrkdnr.rkly='02' and  len(ltrim(rtrim(case when clrkdnr.syjl='01' then clrkdnr.cgdh else clrkdnr.cgdhhssl end)))<24 and len(ltrim(rtrim(case when clrkdnr.syjl='01' then clrkdnr.cgdh else clrkdnr.cgdhhssl end)))>15
       and ltrim(rtrim(clrkdml.gysdm))=ltrim(rtrim(@bmdm))
--首先构造生产流转数据(按订单与作业令展开) 
select  newid() as nowsclzid,
substring(#rkpass.nowsczylh,CHARINDEX('#',#rkpass.nowsczylh)+1,CHARINDEX('=',#rkpass.nowsczylh)-CHARINDEX('#',#rkpass.nowsczylh)-1)  as sl ,
substring(#rkpass.ddh,2,CHARINDEX('#',#rkpass.ddh)-2) as nowsclzddh,
substring(#rkpass.nowsczylh,2,CHARINDEX('#',#rkpass.nowsczylh)-2) as nowsczylh,
substring(#rkpass.nowsczylh,CHARINDEX('=',#rkpass.nowsczylh)+1,len(#rkpass.nowsczylh)-1-CHARINDEX('=',#rkpass.nowsczylh)) as cx,  
substring(#rkpass.ddh,CHARINDEX('=',#rkpass.ddh)+1,CHARINDEX('|',#rkpass.ddh)-CHARINDEX('=',#rkpass.ddh)-1)  as ddcx,
substring(#rkpass.ddh,CHARINDEX('|',#rkpass.ddh)+1,len(#rkpass.ddh)-CHARINDEX('|',#rkpass.ddh)-1)  as gydm 
into #sclztemp2 from  #rkpass
where  exists( select pldh from 
#dopld where #dopld.pldh=substring(#rkpass.nowsczylh,2,CHARINDEX('#',#rkpass.nowsczylh)-2)
         and #dopld.cx=substring(#rkpass.nowsczylh,CHARINDEX('=',#rkpass.nowsczylh)+1,len(#rkpass.nowsczylh)-1-CHARINDEX('=',#rkpass.nowsczylh))
         --and #dopld.gydm=substring(#rkpass.ddh,CHARINDEX('|',#rkpass.ddh)+1,len(#rkpass.ddh)-CHARINDEX('|',#rkpass.ddh)-1) 
    
)

  --drop table #dopld
  --drop table #temp1
  --drop table #sclztemp2
  --drop table #rkpass 

--return
select ltrim(rtrim(case when clrkdnr.syjl='01' then clrkdnr.cgdh else clrkdnr.cgdhhssl end)) as nowsczylh,ltrim(rtrim(clrkdnr.ddh))  as ddh
 into #rkpass2
 from ( clrkdnr left join clrkdml on clrkdnr.rkdh=clrkdml.rkdh and clrkdnr.rkly=clrkdml.rkly )
 where clrkdnr.rkly='02' and len(ltrim(rtrim(case when clrkdnr.syjl='01' then clrkdnr.cgdh else clrkdnr.cgdhhssl end)))>32
       and ltrim(rtrim(clrkdml.gysdm))=ltrim(rtrim(@bmdm))
declare sclz_cursor CURSOR fast_forward

 FOR
   select newid() as rkdid,#rkpass2.ddh,
   #rkpass2.nowsczylh
    from #rkpass2 where  exists( select #dopld.pldh from #dopld where
          charindex('<'+ltrim(rtrim(#dopld.pldh))+'#',ltrim(rtrim(#rkpass2.nowsczylh)) )>0

          )


open  sclz_cursor
   WHILE 7=7
     BEGIN
            FETCH NEXT FROM sclz_cursor into @sclzid,@sclzddh,@sczylh
            if @@FETCH_STATUS<>0
               begin
                close sclz_cursor
                deallocate sclz_cursor
                break
               end       
            --select @hzddh
          
                             --格式为'[0001#90_1][0002#80=2][0003#3=3]' #前面表示订单号，后面表示数量,_表示次序
                       -- 处理生产计划数据 
                        set @endp=0
                         set @i=1
                         set @j=0
                         while @i<=len(rtrim(ltrim(@sczylh)))
                              begin
                                    set @i=@i+1
                                    if SUBSTRING(@sczylh,@i,1)='>' --发现END
                                        begin
                                                set @j=@j+1
                                                set @startp=@endp+1         --获取点信息:订单号，数量，行次序
                                                set @endp=@i
                                                set @nowddh=SUBSTRING(@sczylh,@startp+1,@endp-@startp-1)
                                                set @passddh=substring(@nowddh,1,CHARINDEX('#',@nowddh)-1)
                                                set @passsl=substring(@nowddh,CHARINDEX('#',@nowddh)+1,CHARINDEX('=',@nowddh)-CHARINDEX('#',@nowddh)-1)  
                                                set @passcx=substring(@nowddh,CHARINDEX('=',@nowddh)+1,len(@nowddh)-CHARINDEX('=',@nowddh))  
                                                --开始动作
                                                if exists( select pldh from #dopld where pldh=@passddh and cx=@passcx  )       
                                                   insert #sclztemp2 (nowsclzid,sl,nowsclzddh, nowsczylh ,cx,ddcx,gydm) values (@sclzid,@passsl,null,@passddh,@j,null,null)
                                        end
                              end

                        -- 处理订单数据 
                        --格式为'<0001#90=1|qy01><0002#80=2|qy01><0003#3=3|qy01>' #前面表示物定单号，后面表示数量,=表示次序,|后为工序
                        set @endp=0
                         set @i=1
                         set @j=0
                         while @i<=len(rtrim(ltrim(@sclzddh)))
                              begin
                                    set @i=@i+1
                                    if SUBSTRING(@sclzddh,@i,1)='>' --发现END
                                        begin
                                                set @j=@j+1
                                                set @startp=@endp+1         --获取点信息:订单号，数量，行次序
                                                set @endp=@i
                                                set @nowddh=SUBSTRING(@sclzddh,@startp+1,@endp-@startp-1)
                                                set @passddh=substring(@nowddh,1,CHARINDEX('#',@nowddh)-1)
                                                set @passsl=substring(@nowddh,CHARINDEX('#',@nowddh)+1,CHARINDEX('=',@nowddh)-CHARINDEX('#',@nowddh)-1)  
                                                set @passcx=substring(@nowddh,CHARINDEX('=',@nowddh)+1,CHARINDEX('|',@nowddh)-CHARINDEX('=',@nowddh)-1) 
                                                set @passgydm=substring(@nowddh,CHARINDEX('|',@nowddh)+1,len(@nowddh)-CHARINDEX('|',@nowddh))  

                                                --开始动作
                                                  --if exists( select wfddbh from khddnr where wfddbh=@passddh and cx=@passcx and (zt='03' or zt='05' ))
                                                  --    begin
                                                      --获取订单信息       
                                                 update #sclztemp2 set nowsclzddh=@passddh,ddcx=@passcx,gydm=@passgydm where nowsclzid=@sclzid and cx=@j

                                                   --  end
                                        end
                              end
                            

     end

if  cursor_status('global','sclz_cursor')<>-3 and cursor_status('local','sclz_cursor')<>-3
 begin
   close sclz_cursor
   deallocate sclz_cursor
 end

declare pldnxx_cursor CURSOR fast_forward
 FOR
 select distinct pldml.zyid,#dopld.pldh,pubgyxx.bmdm,pubgyxx.gymc,
 case when #dopld.pcjl='01' then #dopld.ffsl else #dopld.hssl end as ffsl,
  #dopld.ylysl,pubgyxx.gydm,
 case when #dopld.pcjl='01' then #dopld.xgddh else #dopld.xgddhhs end as xgddh,#dopld.cx as pldcx,#dopld.pcjl,
 #dopld.tccd,#dopld.tcbs 
 from((#dopld left join pubgyxx on pubgyxx.gydm=#dopld.gydm)
      left join pldml on #dopld.pldh=pldml.pldh) 
where   (pubgyxx.bmdm=@bmdm  or #dopld.cldm='system01')  and pldml.zyzt='02' -- and rtrim(pldnr.cldm)=@cldm 
 order by pldml.zyid 
select @zyid as zyid, @xpldh as pldh,@passddh as ddh,@xbmdm  as bmdm,@xgymc as gymc
            ,@ddyfssl as ylysl ,@xgydm as gydm,
            @passddh as wfddbh,@passcx as cx,@passsl as ffsl,@pldcx as pldcx,@pcjl as pcjl,@tccd as tccd,@tcbs as tcbs into #temp1  
 open  pldnxx_cursor
   WHILE 7=7
     BEGIN
            FETCH NEXT FROM pldnxx_cursor into @zyid,@xpldh,@xbmdm,@xgymc,@xffsl,@xylysl,@xgydm,@xxgddh,@pldcx,@pcjl,@tccd,@tcbs
            if @@FETCH_STATUS<>0
               begin
                close pldnxx_cursor
                deallocate pldnxx_cursor
                break
               end       
            set @hzddh=@xxgddh
            --select @hzddh
            if len(@hzddh)>0 or @xxgddh is null  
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
                                                    --获取本行次的订单实际已发生数（仅本张配料单）                                                
                                                         set @ddyfssl=0
                                                         select  @ddyfssl=isnull(sum(cast(isnull(sl,0) as float)),0) from #sclztemp2 
                                                         where nowsclzddh=@passddh and ddcx=@passcx and gydm=@xgydm and nowsczylh=@xpldh 
                                                         insert #temp1 (zyid,pldh,ddh,bmdm,gymc,ylysl,gydm,wfddbh,cx,ffsl,pldcx,pcjl,tccd,tcbs) values
                                                                 (@zyid,@xpldh,@passddh,@xbmdm,@xgymc,@ddyfssl,@xgydm,@passddh ,@passcx,@passsl,@pldcx,@pcjl,@tccd,@tcbs)
                                       end
                              end
                            
             end
             else
             begin
                select  @ddyfssl=isnull(sum(sl),0) from clrkdnr 
                                                       where ddh=@passddh and ddcx=@passcx and rkly='02' and charindex(rtrim(ltrim(@xpldh))+'{'+rtrim(ltrim(@xgydm)),cgdh)=1
                                                   insert #temp1 (zyid,pldh,ddh,bmdm,gymc,ylysl,gydm,wfddbh,cx,ffsl,pldcx,pcjl,tccd,tcbs) values
                                                                 (@zyid,@xpldh,@passddh,@xbmdm,@xgymc,@ddyfssl,@xgydm,@passddh ,@passcx,@passsl,@pldcx,@pcjl,@tccd,@tcbs)

             end

   end
   select #temp1.*,#temp1.zyid,#temp1.pldh,#temp1.ddh,#temp1.bmdm,#temp1.gymc,
#temp1.ylysl,#temp1.gydm,#temp1.wfddbh,#temp1.cx,#temp1.ffsl,#temp1.pldcx,#temp1.pcjl,#temp1.tccd,#temp1.tcbs,
   pubclxx.jldw,pubclxx.clmc,pubclxx.gg,pubclxx.cldm as cpdm,pubkhxx.khjc,pubkhxx.khdm,
                            khddnr.dhsl,khddnr.dosl,khddnr.jhsj,pubclxx.hsxs,pubclxx.hsdw 
                           from 
                           ((((#temp1 left join khddnr on #temp1.wfddbh=khddnr.wfddbh and #temp1.cx=khddnr.cx)
                                      left join pubclxx on khddnr.cpdm=pubclxx.cldm)
                                      left join khddml on khddnr.wfddbh=khddml.wfddbh)
                                      left join pubkhxx on khddml.khdm=pubkhxx.khdm)
                             where #temp1.bmdm=@bmdm   --and (khddnr.zt='03' or khddnr.zt='05')
                             order by #temp1.zyid
  drop table #dopld
  drop table #temp1
  drop table #sclztemp2
  drop table #rkpass
  drop table #rkpass2
if @@error<>0 set @result='00' else set @result='01'
return

