-- dbo.edit_fjhjh_xsfhdnr  [SQL_STORED_PROCEDURE]  created=2016-04-14 17:51:56  modified=2024-08-20 01:02:45  params=27  encrypted=0


CREATE PROCEDURE [dbo].[edit_fjhjh_xsfhdnr]
@xsfhdh varchar(16),
@cx integer,
@fhrq datetime,
@khdm varchar(16),
@bmdm varchar(16),
@jsrdm varchar(16),
@zbz  varchar(30),
@zdrdm varchar(16),
@bz    varchar(30),
@wldm varchar(16),
@iColor varchar(60),
@iLength float,
@fhsl float,
@hssl float,
@js   integer,
@yjssl float,
@xsydm varchar(16),
@jhfhdh  varchar(16),
@jhfhdhc integer,
@fhjg  float,
@carno varchar(16),
@shfs char(2),
@syjl  char(2),
@thbs  char(1),
@sourceType int,
@jj    char(3),
@result char(2) output
AS
declare @xxsl float
declare @oldjhfhdh varchar(16)
declare @oldjhfhdhc integer
declare @oldfhsl float
declare @oldhssl float
declare @oldthbs char(1)
declare @errcount integer
declare @passsl float
set @errcount=0
set @xxsl=0
if @jj='add' 
 begin
      if len(ltrim(rtrim(@jhfhdh)))>0  --处理相关发货计划                    --2
      begin
           update fhdnr 
              set sjfhsl = isnull(sjfhsl,0)+@fhsl*case when @thbs='1' then -1 else 1 end,
                 sjfhhssl=ISNULL(sjfhhssl,0)+@hssl*case when @thbs='1' then -1 else 1 end 
           where ltrim(rtrim(fhdh))=@jhfhdh and cx=@jhfhdhc
           if @@error<>0  set @errcount=2                      
      end   --2更新结束
end
if @jj='upe'
 begin
       if not exists (select xsfhdh from xsfhdnr where xsfhdh=@xsfhdh and cx=@cx)
       begin
            if len(rtrim(@jhfhdh))>0  --处理相关订单内容                   --2
            begin
                 update fhdnr 
                   set sjfhsl=isnull(sjfhsl,0)+@fhsl*case when @thbs='1' then -1 else 1 end,
                       sjfhhssl=ISNULL(sjfhhssl,0)+ @hssl*case when @thbs='1' then -1 else 1 end
                 where ltrim(rtrim(fhdh))=@jhfhdh  and cx=@jhfhdhc
                 if @@error<>0  set @errcount=6
            end   --2更新结束 
       end        
       else -----ccc
       begin
            --先取回发货计划单数据中实际发货数量
            select @oldjhfhdh=ltrim(rtrim(a.jhfhdh)), @oldjhfhdhc =a.jhfhdhc,@oldfhsl =a.fhsl ,@oldhssl =a.hssl,@oldthbs=b.thbs
            from xsfhdnr a,xsfhdml b 
            where a.xsfhdh=b.xsfhdh and a.cx=@cx and a.xsfhdh=@xsfhdh
            if len(ltrim(rtrim(@oldjhfhdh)))>0  --2取回订单内容
            begin
                 update fhdnr 
                   set sjfhsl=isnull(sjfhsl,0)-isnull(@oldfhsl,0)*case when @oldthbs='1' then -1 else 1 end ,
                   sjfhhssl=ISNULL(sjfhhssl,0) -isnull(@oldhssl,0)*case when @oldthbs='1' then -1 else 1 end 
                 where ltrim(rtrim(fhdh))=@oldjhfhdh and cx=@oldjhfhdhc
                 if @@error<>0  set @errcount=7
            end   --2　　
            --再更新
            if len(ltrim(rtrim(@jhfhdh)))>0  --处理相关订单内容                   --2
            begin
                 update fhdnr 
                   set sjfhsl=isnull(sjfhsl,0)+@fhsl*case when @thbs='1' then -1 else 1 end ,
                       sjfhhssl=ISNULL(sjfhhssl,0)+@hssl*case when @thbs='1' then -1 else 1 end 
                 where ltrim(rtrim(fhdh))=@jhfhdh and cx=@jhfhdhc
                  if @@error<>0  set @errcount=9
            end   --2更新结束
       end --ccc
    end
if @jj='del'
 begin
      --先取回发货计划单数据中实际发货数量
      select @oldjhfhdh =ltrim(rtrim(a.jhfhdh)), @oldjhfhdhc = a.jhfhdhc ,@oldfhsl =a.fhsl ,@oldhssl =a.hssl,@oldthbs=b.thbs
      from xsfhdnr a ,xsfhdml b 
      where a.xsfhdh=b.xsfhdh and a.cx=@cx and a.xsfhdh=@xsfhdh
      if len(ltrim(rtrim(@oldjhfhdh)))>0  --2取回订单内容
      begin
           update fhdnr
             set sjfhsl=isnull(sjfhsl,0)-isnull(@oldfhsl,0)*case when @oldthbs='1' then -1 else 1 end,
                sjfhhssl=ISNULL(sjfhhssl,0)-isnull(@oldhssl,0)*case when @oldthbs='1' then -1 else 1 end
           where ltrim(rtrim(fhdh))=@oldjhfhdh and cx=@oldjhfhdhc
           if @@error<>0  set @errcount=1
      end   --2　
    end
  if @errcount<>0 set @result= cast(@errcount as varchar)  else set @result='01'