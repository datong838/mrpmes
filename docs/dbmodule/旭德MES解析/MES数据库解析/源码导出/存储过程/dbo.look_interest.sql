-- dbo.look_interest  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:47:59  modified=2016-04-06 10:58:22  params=5  encrypted=0

CREATE PROCEDURE [dbo].[look_interest] 
@seller char(16),
@khdm char(16),
@kjqj char(6),
@result char(2) output,
@total_interest float output
 AS
declare @starttime datetime
declare @endtime datetime
declare @amount float
declare @account_receivabel float
declare @top_balance float
declare @right_interest_rate float
declare @above_interest_rate float
declare @pass_interest_rate float
declare @passendtime datetime
set @above_interest_rate=5
set @right_interest_rate=5
select  @top_balance=credit from pubygxx where ygdm=@seller
select  @starttime=ksrq,@endtime=jsrq from kjqj where qj=@kjqj
set @passendtime=@starttime
--建立一张临时表
select @starttime as nowdate,@amount as balance,@above_interest_rate as interest_rate
into #interest_rate
delete  #interest_rate 

while 7=7
  begin
    -----------------------
    ---执行应收账款的记算 --
    ----------------------
        
          --1:期初余额
          select @account_receivabel=isnull(sum(qcye+jsje-hlhk),0) from
          (
          select pubkhxx.xsy,pubkhxx.khdm,        
          isnull(wlkqcye.zmye,0) as qcye,0 as hlhk,0 as jsje,newid() as cx
          from ( wlkqcye left join pubkhxx on wlkqcye.khdm=pubkhxx.khdm)
          where wlkqcye.wllx='01' and ( (pubkhxx.xsy=@seller  and  @khdm='all')  or  wlkqcye.khdm=@khdm )
          --2:结算金额
           union
           select pubkhxx.xsy,xsjsdml.khdm,
           0 as qcye,0 as hkhl,
           isnull(case when xsjsdml.thbs='1' then xsjsdml.zje  else (-1)*xsjsdml.zje end,0) as jsje,newid() as cx
           from (xsjsdml left join pubkhxx on xsjsdml.khdm=pubkhxx.khdm)
                     where xsjsdml.jsrq<=@passendtime and ( ( pubkhxx.xsy=@seller  and @khdm='all' ) or xsjsdml.khdm=@khdm )
          --3:回笼金额
           union
           select pubkhxx.xsy,hkhl.khdm,
           0 as qcye,isnull(case when hkhl.yeswlkhl='1' then hkhl.je*hkhl.hl else (-1)*hkhl.je*hkhl.hl end,0) as hlhk,0 as jsje,newid() as cx
           from ( hkhl left join pubkhxx on hkhl.khdm=pubkhxx.khdm)
              where hkhl.wllx='01' and pubkhxx.khjc<>'零星户' and hkhl.fsrq<=@passendtime and ( (pubkhxx.xsy=@seller and @khdm='all') or hkhl.khdm=@khdm )
          --4:往来账调整
          union
           select pubkhxx.xsy, wlztz.khdm ,
           0 as qcye,0 as hkhl,wlztz.je as  jsje,newid() as cx
           from (wlztz    left join pubkhxx on wlztz.khdm=pubkhxx.khdm)
           where wlztz.wllx='1' and wlztz.zdrq<=@passendtime and ( (pubkhxx.xsy=@seller and @khdm='all') or wlztz.khdm=@khdm)
           ) as c 
           if @account_receivabel>@top_balance 
                set @pass_interest_rate=@above_interest_rate 
              else 
               set  @pass_interest_rate=@right_interest_rate
          insert into  #interest_rate(nowdate,balance,interest_rate) values (@passendtime,@account_receivabel,@pass_interest_rate) 
    --------------------------
    --执行应收账款的记算结束 --
    --------------------------
      if  @passendtime=@endtime  break
      set @passendtime=DATEADD(day,1,@passendtime)     

     -- set @passendtime=cast( ltrim(str(year(@passendtime)))+'-'+ltrim(str(month(@passendtime)))+'-'+ltrim(str(day(@passendtime)+1)) as datetime)
  end
  select @total_interest=sum(balance*interest_rate/100000) from #interest_rate
  select nowdate,round(balance,2) as balance ,interest_rate,round(balance*interest_rate/100000,2) as now_interest from #interest_rate 
  drop table #interest_rate
  if @@error<>0  set @result='00'  else set @result='01'
  return
