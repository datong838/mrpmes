-- dbo.edit_khddcpzpgx  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:47:59  modified=2021-06-17 15:20:31  params=11  encrypted=0

CREATE PROCEDURE [dbo].[edit_khddcpzpgx]
@wfddbh varchar(16),
@ddhc integer,
@gyOrder integer,
@outDoFlag integer,
@khdm varchar(16),
@gydm varchar(16),
@ypcsl integer,
@ypczl integer,
@iNote varchar(200),
--@goodsType varchar(2),
--@metalStatu  varchar(2),
--@scheduleProdLen integer,
--@scheduleMaterial integer,
@jj char(3),
@result char(2) output 
as
declare @sbdm varchar(16)
declare @iCount int
if len(rtrim(@khdm)) = 0 
   set @khdm  = null
if len(rtrim(@gydm)) = 0 
   set @gydm  = null
set @result='01'
  if (@gyOrder = 1) and (@jj <> 'del') 
  begin
      /**
      update khddnr 
          set clcz = @goodsType,hjzt = @metalStatu,
			scheduleProdLen = @scheduleProdLen	,
			scheduleMaterial = @scheduleMaterial
      where wfddbh = @wfddbh
                  and cx = @ddhc  
      **/
	  update  khddnr set gyzt='02' where wfddbh=@wfddbh and cx=@ddhc --01:末定义，02：已定义  
  end
  if @jj = 'del' 
  begin
      delete  khddcpzpgxb 
      where wfddbh=@wfddbh 
                 and ddhc=@ddhc 
                 and gyOrder = @gyOrder
      if @@error<>0 
         set @result='00'
      update khddcpzpgxb 
          set gyOrder = gyOrder -1
      where wfddbh=@wfddbh 
                 and ddhc=@ddhc 
                 and gyOrder > @gyOrder
      if @@error<>0 
         set @result='00'
      
      if not exists(
          select * from khddcpzpgxb 
           where  wfddbh=@wfddbh 
                 and ddhc=@ddhc 
       )
         update  khddnr set gyzt='01' where wfddbh=@wfddbh and cx=@ddhc 
      if @@error<>0 
         set @result='00'
  end 

  if @jj <> 'del' 
  begin
      if not exists( select wfddbh
                     from khddcpzpgxb 
                     where wfddbh=@wfddbh 
                                and ddhc=@ddhc 
                                and gyOrder = @gyOrder
                   )
      begin
        select @iCount = count(*)
        from pubsbxx
        where gydm = @gydm
        if @iCount = 1 
            select @sbdm = sbdm 
            from pubsbxx
            where gydm = @gydm
        else
          set @sbdm = null
        insert into khddcpzpgxb(wfddbh,ddhc,gyOrder,outDoFlag,gydm,khdm,sbdm,ypcsl,ypczl,iNote)
            values 
            (@wfddbh,@ddhc,@gyOrder,@outDoFlag,@gydm,@khdm,@sbdm,@ypcsl,@ypczl,@iNote)
        if @@error<>0 
           set @result='00'

      end
      else
      begin
        update khddcpzpgxb 
           set gydm = @gydm,khdm=@khdm,outDoFlag = @outDoFlag,sbdm = @sbdm,ypcsl=@ypcsl,ypczl=@ypczl,iNote = @iNote
        where wfddbh = @wfddbh 
              and ddhc = @ddhc
              and gyOrder = @gyOrder
        if @@error<>0 
           set @result='00'

      end
  end
   if not exists (select * from khddnr where wfddbh=@wfddbh  and gyzt='01' )
       update khddml set gyzt='02' where wfddbh=@wfddbh
   else
      update khddml set gyzt='01' where wfddbh=@wfddbh   
  if @@error<>0 
     set @result='00'
  --更新初始投产日
  update khddnr
   set initPmDate=(select SUM(costDay) from khddcpzpgxb a where a.wfddbh=khddnr.wfddbh and a.ddhc=khddnr.cx)
  where wfddbh=@wfddbh
        and cx=@ddhc    
  if @@error<>0 
     set @result='00'
return




