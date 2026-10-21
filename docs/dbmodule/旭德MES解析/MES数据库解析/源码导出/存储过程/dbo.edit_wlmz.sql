-- dbo.edit_wlmz  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:48:01  modified=2025-04-07 13:46:14  params=56  encrypted=0

CREATE PROCEDURE  [dbo].[edit_wlmz]
@wlxh varchar(30),
@pTestFlag int, 
@wlmc varchar(60),
@wllb varchar(16),
@mz decimal(8,4),
@productWeight decimal(8,4),
@produceLength decimal(8,2),
@produceLengthError varchar(30),
@bestTccd decimal(8,2),
@comBestTccd decimal(8,2),
@bestTccdError varchar(30),
@fixLength decimal(8,2),
@fixLengthError varchar(30),
@mjsize varchar(60),
@bz varchar(100),
@zdr varchar(16), 
@endupdate datetime,
@zlong float,
@produceHeight decimal(9,2),
@produceWidth decimal(9,2),
@mjdm varchar(30),
@objectwldm varchar(30),
@khdm  varchar(16),
@khcpmc  varchar(60),
@khmjbh  varchar(60),
@hdcpl decimal(8,2),
@qcRate decimal(8,2),
@hdmjfy integer,
@hjzt char(2),
@iState char(1),
@bzcl float,
@yd varchar(20),
@ageing varchar(20),
@productFun varchar(60),
@iColor varchar(60),
@sourceType int,
@bjcz varchar(2),
@cutBegin decimal(8,1),
@cutEnd decimal(8,1),
@firstSbdm  varchar(16),
@secondSbdm  varchar(16),
@thirdSbdm  varchar(16),
@bzfs varchar(30),
@perBoxCount int,
@czbq varchar(2),
@modelRolCount int,
@fixtureLength decimal(8,2),
@qcTools varchar(60),
@gtCount integer,
@sameWlhx varchar(30),
@tracMjbh varchar(100),
@blankTieGrap int,
@unBlankTieGrap int,
@cutGrap int,
@jj char(3),
@result  char(2) output
AS
set @result='01'
if len(ltrim(rtrim(@khdm)))=0 or ltrim(rtrim(@khdm)) = 'null'
begin
   set @khdm = null;
end;
if len(ltrim(rtrim(@firstSbdm)))=0 or ltrim(rtrim(@firstSbdm)) = 'null'
begin
   set @firstSbdm = null;
end;
if len(ltrim(rtrim(@secondSbdm)))=0 or ltrim(rtrim(@secondSbdm)) = 'null'
begin
   set @secondSbdm = null;
end;
if len(ltrim(rtrim(@thirdSbdm)))=0 or ltrim(rtrim(@thirdSbdm)) = 'null'
begin
   set @thirdSbdm = null;
end;
set @wlxh=UPPER(@wlxh)
if @jj='add'
  begin
    insert into czrz(xname,partname,xdatetime,czlx,cs1,cs2,cs3,cs4,cs5)
     values (@zdr,'产品工程',getdate(),'增加',@wlxh,@wlmc,@produceLength,@bestTccd,@fixLength)
     if @@error<>0 
       set @result='0B' 
   insert into wlmz(wlxh,pTestFlag,wlmc,wllb,mz,productWeight,fixLength,fixLengthError,mjsize,bz,zdr,endupdate,zlong,mjdm,objectwldm 
    ,khdm, khcpmc, khmjbh,hdcpl,qcRate, hdmjfy,hjzt,iState,bzcl,
     yd,ageing,bestTccd,comBestTccd,bestTccdError,
     productFun,iColor,sourceType,bjcz,cutBegin,cutEnd,firstSbdm,secondSbdm,
     thirdSbdm,bzfs,perBoxCount,czbq,produceWidth,produceHeight,modelRolCount,
     fixtureLength,produceLength,produceLengthError,qcTools,gtCount,sameWlxh,tracmjbh,blankTieGrap,unBlankTieGrap,cutGrap) values
  (@wlxh ,@pTestFlag,@wlmc,@wllb  ,@mz,@productWeight,@fixLength,@fixLengthError ,@mjsize,@bz ,@zdr ,@endupdate,@zlong,@mjdm,@objectwldm,
   @khdm, @khcpmc, @khmjbh,@hdcpl,@qcRate, @hdmjfy ,@hjzt,@istate,
   @bzcl,@yd,@ageing,@bestTccd,@comBestTccd,@bestTccdError,@productFun,
   @iColor,@sourceType,@bjcz,@cutBegin,@cutEnd,@firstSbdm,
   @secondSbdm,@thirdSbdm,@bzfs,@perBoxCount,@czbq,@produceWidth,@produceHeight,@modelRolCount,
   @fixtureLength,@produceLength,@produceLengthError,@qcTools,@gtCount,@sameWlhx,@tracMjbh,@blankTieGrap,@unBlankTieGrap,@cutGrap)
   if @@error<>0 set @result='0C' 
  end
if @jj='upe'
  begin
    insert into czrz(xname,partname,xdatetime,czlx,cs1,cs2,cs3,cs4,cs5)
     values (@zdr,'产品工程',getdate(),'编辑',@wlxh,
       (select wlmc from wlmz where wlxh=@wlxh),
       (select produceLength from wlmz where wlxh=@wlxh),
       (select bestTccd from wlmz where wlxh=@wlxh),
       (select fixLength from wlmz where wlxh=@wlxh))
  if @@error<>0
     set @result='0D' 
     
   update wlmz
   set wlmc=@wlmc, wllb=@wllb,mz=@mz ,pTestFlag=@pTestFlag,
    productWeight=@productWeight,produceLength=@produceLength,produceLengthError=@produceLengthError,
    bestTccd = @bestTccd,comBestTccd=@comBestTccd,bestTccdError=@bestTccdError,
    fixLength=@fixLength,fixLengthError=@fixLengthError,
    mjsize=@mjsize,bz=@bz,tracMjbh=@tracMjbh,
    zdr=@zdr ,endupdate=@endupdate,zlong=@zlong ,mjdm=@mjdm,
    objectwldm=@objectwldm, khdm=@khdm, khcpmc=@khcpmc, khmjbh=@khmjbh, 
    --hdcpl=@hdcpl,qcRate=@qcRate,取消这里更新，又欠料表端更新
     hdmjfy=@hdmjfy,hjzt = @hjzt ,
    iState = @istate , bzcl = @bzcl ,yd = @yd ,modelRolCount=@modelRolCount,
    fixtureLength=@fixtureLength,
    produceWidth=@produceWidth,produceHeight=@produceHeight,
	ageing = @ageing,
	productFun=@productFun,
    iColor = @iColor,sourceType=@sourceType,bjcz = @bjcz ,cutBegin = @cutBegin,cutEnd=@cutEnd,
    firstSbdm=@firstSbdm,secondSbdm=@secondSbdm,thirdSbdm=@thirdSbdm,bzfs=@bzfs,
    perBoxCount=@perBoxCount,czbq=@czbq,qcTools=@qcTools,gtCount=@gtCount,sameWlxh=@sameWlhx,
    blankTieGrap=@blankTieGrap,unBlankTieGrap=@unBlankTieGrap,cutGrap=@cutGrap
   where wlxh=@wlxh 
   if @@error<>0 set @result='00' else set @result='01'
  end
if @jj='del'
  begin
    insert into czrz(xname,partname,xdatetime,czlx,cs1,cs2,cs3,cs4,cs5)
     values (@zdr,'产品工程',getdate(),'删除',@wlxh,
       (select wlmc from wlmz where wlxh=@wlxh),
       (select produceLength from wlmz where wlxh=@wlxh),
       (select bestTccd from wlmz where wlxh=@wlxh),
       (select fixLength from wlmz where wlxh=@wlxh))
  if @@error<>0
     set @result='0D' 
   delete wlPmNo where wlxh=rtrim(@wlxh) and rtrim(pmno)='normalPmno'
   if @@error<>0
     set @result='0e'
   delete wlmz where wlxh=@wlxh 
   if @@error<>0
     set @result='0g'
 end
 
return








