-- dbo.edit_jhfhdnr  [SQL_STORED_PROCEDURE]  created=2016-04-11 15:07:33  modified=2024-08-19 23:48:54  params=22  encrypted=0


CREATE PROCEDURE [dbo].[edit_jhfhdnr]
@fhdh varchar(16),
@cx integer,
@fhrq datetime,
@khdm varchar(16),
@bmdm varchar(16),
@zbz  varchar(30),
@zdrdm varchar(16),
@bz    varchar(30),
@wldm varchar(30),
@iColor varchar(60),
@iLength float,
@fhsl float,
@hssl float,
@fhjg float,
@quantityControl   varchar(30),
@ddbh  varchar(16),
@ddhc integer,
@carno varchar(16),
@shfs char(2),
@syjl varchar(2),
@jj    char(3),
@result char(2) output
AS
declare @xxsl float
declare @oldddbh varchar(16)
declare @oldddhc integer
declare @oldfhsl float
declare @oldhssl float
declare @errcount integer
declare @passsl float
set @errcount=0
set @xxsl=0
if @jj='add' 
 begin
      if @cx=1 
      begin
           insert fhdml (fhdh,fhrq,khdm,bmdm,bz,zdrdm,carno,shfs)
                     values  (@fhdh,@fhrq,@khdm,@bmdm,@zbz,@zdrdm,@carno,@shfs)
           if @@error<>0  set @errcount=1
      end
      if len(ltrim(rtrim(@ddbh)))>0  --处理相关订单内容                    --2
      begin
           update khddnr 
              set jhfhsl = isnull(jhfhsl,0)+@fhsl,jhfhhssl=ISNULL(jhfhhssl,0)+@hssl 
           where ltrim(rtrim(wfddbh))=@ddbh and cx=@ddhc
           if @@error<>0  set @errcount=2                      
      end   --2更新结束
          insert fhdnr (fhdh,cx,bz,wldm,icolor,iLength,fhsl,hssl,quantityControl,ddbh,ddhc,syjl,fhjg)
             values  (@fhdh,@cx,@bz,@wldm,@icolor,@iLength,@fhsl,@hssl,@quantityControl,@ddbh,@ddhc,@syjl,@fhjg)           
          if @@error<>0  set @errcount=3
end
if @jj='upe'
 begin
      if @cx=1
       begin
            update fhdml set fhrq=@fhrq,khdm=@khdm,
                         bmdm=@bmdm,bz=@zbz,zdrdm=@zdrdm,shfs=@shfs,
					carno=@carno
			where fhdh=@fhdh 
            if @@error<>0  set @errcount=4       
       end
       if not exists (select fhdh from fhdnr where fhdh=@fhdh and cx=@cx)
       begin
            insert fhdnr (fhdh,cx,bz,wldm,icolor,iLength,fhsl,hssl,quantityControl,ddbh,ddhc,syjl,fhjg)
                values  (@fhdh,@cx,@bz,@wldm,@icolor,@iLength,@fhsl,@hssl,@quantityControl,@ddbh,@ddhc,@syjl,@fhjg)           
            if @@error<>0  set @errcount=5     
            if len(rtrim(@ddbh))>0  --处理相关订单内容                   --2
            begin
                 update khddnr 
                   set jhfhsl=isnull(jhfhsl,0)+@fhsl,jhfhhssl=ISNULL(jhfhhssl,0)+@hssl  
                 where ltrim(rtrim(wfddbh))=@ddbh and cx=@ddhc
                 if @@error<>0  set @errcount=6
            end   --2更新结束 
       end        
       else -----ccc
       begin
            --先取回发货计划单数据中实际发货数量
            select @oldddbh=ltrim(rtrim(ddbh)), @oldddhc = ddhc ,@oldfhsl =fhsl ,@oldhssl =hssl
            from fhdnr
            where cx=@cx and fhdh=@fhdh
            if len(ltrim(rtrim(@oldddbh)))>0  --2取回订单内容
            begin
                 update khddnr 
                   set jhfhsl=isnull(jhfhsl,0)-isnull(@oldfhsl,0),jhfhhssl=ISNULL(jhfhhssl,0)-isnull(@oldhssl,0)  
                 where ltrim(rtrim(wfddbh))=@oldddbh and cx=@oldddhc
                 if @@error<>0  set @errcount=7
            end   --2　　
            --再更新
            update fhdnr
               set bz=@bz,wldm=@wldm,
                      iColor = @iColor ,iLength = @iLength ,fhsl=@fhsl,hssl=@hssl,
                     quantityControl=@quantityControl,ddbh=@ddbh,ddhc = @ddhc,syjl=@syjl,fhjg=@fhjg
             where fhdh=@fhdh and cx=@cx
            if @@error<>0  set @errcount=8
            if len(ltrim(rtrim(@ddbh)))>0  --处理相关订单内容                   --2
            begin
                 update khddnr 
                   set jhfhsl=isnull(jhfhsl,0)+@fhsl,jhfhhssl=ISNULL(jhfhhssl,0)+@hssl 
                 where ltrim(rtrim(wfddbh))=@ddbh and cx=@ddhc
                  if @@error<>0  set @errcount=9
            end   --2更新结束
       end --ccc
    end
if @jj='del'
 begin
      --先取回发货计划单数据中实际发货数量
      select @oldddbh=ltrim(rtrim(ddbh)), @oldddhc = ddhc ,@oldfhsl =fhsl ,@oldhssl =hssl
      from fhdnr
      where cx=@cx and fhdh=@fhdh
      if len(ltrim(rtrim(@oldddbh)))>0  --2取回订单内容
      begin
           update khddnr
             set jhfhsl=isnull(jhfhsl,0)-isnull(@oldfhsl,0),jhfhhssl=ISNULL(jhfhhssl,0)-isnull(@oldhssl,0) 
           where ltrim(rtrim(wfddbh))=@oldddbh and cx=@oldddhc
           if @@error<>0  set @errcount=1
      end   --2　
      delete fhdnr where fhdh=@fhdh and cx=@cx
      if not exists( select fhdh from fhdnr where fhdh=@fhdh  )
      begin
          delete fhdml where fhdh=@fhdh
           if @@error<>0  set @errcount=1
      end
      else
      begin
           update fhdnr set cx=cx-1 where cx>@cx and fhdh=@fhdh
           if @@error<>0  set @errcount=1
      end
             
    end
  if @errcount<>0 set @result= cast(@errcount as varchar)  else set @result='01'



