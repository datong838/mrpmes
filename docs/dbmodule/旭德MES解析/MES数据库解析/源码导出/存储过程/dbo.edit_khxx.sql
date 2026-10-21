-- dbo.edit_khxx  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:48:00  modified=2026-01-17 00:15:22  params=54  encrypted=0
CREATE PROCEDURE [dbo].[edit_khxx]
@xkhjc varchar(60),
@xkhdm varchar(16),
@currencyType varchar(30),
@taxRate decimal(8,2),
@xzjm varchar(16),
@xkhqc  varchar(60),
@xdz  varchar(200),
@xdh  varchar(30),
@xcz  varchar(30),
@xlxr varchar(30),
@xyb  varchar(6),
@xzh  varchar(100),
@xsh  varchar(100),
@xwz  varchar(60),
@xdzxx varchar(30),
@xdqjyht varchar(30),
@xzkgysj integer, --xyed
@xdqdm    varchar(16),
@xkhlb varchar(2),
@xglqy varchar(16),
@xmjzt varchar(2),
@xzlpg varchar(2),
@frxm varchar(12),
@frdh varchar(30),
@yyzzhm varchar(30),
@xsy varchar(16),
@czy varchar(16),
@jsfs varchar(2),
@jstcts integer,
@monthBookDay integer,
@maxstopday integer,
@ywlb char(2),
@bzfylb char(2),
@ywfzk integer,
@nonAccFlag integer,
@accType integer,
@nonGoodsFlag integer,
@deliveryHours integer,
@dPerson1 varchar(30),
@dPerson1Tel1 varchar(30),
@dPerson1Tel2 varchar(30),
@dPerson2 varchar(30),
@dPerson2Tel1 varchar(30),
@dPerson2Tel2 varchar(30),
@buyLeader varchar(16),
@buyDoc varchar(16),
@qysx varchar(16),
@payType varchar(16),
@bookDate varchar(10),
@lastUpdatePerson varchar(16),
@bankNo varchar(30),
@accPriceTaxFlag int,
@jj char(3),
@result char(2) output 
as
declare @tbl as varchar(255)
declare @oldkhqc varchar(50)
declare @oldxsy varchar(16)
declare @oldkhjc varchar(50)
declare @olddqdm varchar(16)
--检测关联企业之销售员与当前企业之售销员是否一致
if len(rtrim(@xsy))=0 
begin
    set @xsy = null
end

if len(ltrim(rtrim(@xglqy)))>0 
begin
  if exists( select * from pubkhxx where khdm=@xglqy and xsy<>@xsy)
  begin
    set @result='03' 
    return
  end
end 
if len(rtrim(@xglqy))=0 
begin
    set @xglqy = ''
end 
if @jj='add' 
    begin
       insert into pubkhxx(bankNo,qysx,bookDate,payType,currencyType,taxRate,frxm,frdh,yyzzhm,khjc,khdm,zjm,khqc,dz,dh,cz,lxr,yb,zh,sh,wz,dzxx,dqjyht,xyed,
          dqdm,khlb,glqy,mjzt,zlpg,xsy,jsfs,jstcts,monthBookDay,maxstopday,ywlb,bzfylb,ywfzk,
          accType,nonAccFlag,nonGoodsFlag,initCancelFlag,deliveryHours,dPerson1,dPerson1Tel1,dPerson1Tel2,
          dPerson2,dPerson2Tel1,dPerson2Tel2,buyLeader,buyDoc,lastupdatePerson,lastUpdate,accPriceTaxFlag)
                  values (@bankNo,@qysx,@bookDate,@payType,@currencyType,@taxRate,@frxm,@frdh,@yyzzhm,@xkhjc,@xkhdm,@xzjm,@xkhqc,@xdz,@xdh,@xcz,@xlxr,@xyb,@xzh,@xsh,@xwz,@xdzxx,
                              @xdqjyht,@xzkgysj,@xdqdm,@xkhlb,@xglqy,@xmjzt,@xzlpg,@xsy,@jsfs,
                              @jstcts,@monthBookDay,@maxstopday,@ywlb,@bzfylb,@ywfzk,
                              @accType,@nonAccFlag,@nonGoodsFlag,1,@deliveryHours,@dPerson1,@dPerson1Tel1,
                              @dPerson1Tel2,@dPerson2,@dPerson2Tel1,@dPerson2Tel2,@buyLeader,@buyDoc,@lastUpdatePerson,CONVERT(varchar(30), GETDATE(), 120),@accPriceTaxFlag)

        insert into czrz(xname,partname,xdatetime,czlx,cs1,cs2,cs3,cs4,cs5)
         values (@czy,'客户基础资料',getdate(),'增加',@xkhdm,@xkhjc,@xkhqc,@xdqdm,'销售员:'+@xsy)
    end
if @jj='upe'
   begin
      select @oldkhqc=khqc,@oldkhjc=khjc,@oldxsy=xsy,@olddqdm=dqdm from pubkhxx where khdm=@xkhdm     
      update  pubkhxx
        set qysx=@qysx,bookDate=@bookDate,payType=@payType,lastupdatePerson=@lastUpdatePerson,bankNo=@bankNo,
        lastUpdate=CONVERT(varchar(30), GETDATE(), 120),
          khjc=@xkhjc,khdm=@xkhdm,zjm=@xzjm,khqc=@xkhqc,dz=@xdz,dh=@xdh,
          currencyType=@currencyType,taxRate=@taxRate,
          cz=@xcz,lxr=@xlxr,yb=@xyb,zh=@xzh,sh=@xsh,wz=@xwz,dzxx=@xdzxx,
          dqjyht=@xdqjyht,xyed=@xzkgysj,dqdm=@xdqdm,khlb=@xkhlb,glqy=@xglqy,
          mjzt=@xmjzt,zlpg=@xzlpg,frxm=@frxm,frdh=@frdh,yyzzhm=@yyzzhm,xsy=@xsy,
          jsfs=@jsfs,jstcts=@jstcts,maxstopday=@maxstopday,
          ywlb=@ywlb,bzfylb=@bzfylb,ywfzk=@ywfzk,monthBookDay = @monthBookDay,
          accType=@accType,nonAccFlag=@nonAccFlag,nonGoodsFlag=@nonGoodsFlag,
          dPerson1=@dPerson1,dPerson1Tel1=@dPerson1Tel1,dPerson1Tel2=@dPerson1Tel2,
          dPerson2=@dPerson2,dPerson2Tel1=@dPerson2Tel1,dPerson2Tel2=@dPerson2Tel2,deliveryHours=@deliveryHours,
           buyLeader=@buyLeader,buyDoc=@buyDoc,accPriceTaxFlag=@accPriceTaxFlag
     where ltrim(rtrim(khdm))=ltrim(rtrim(@xkhdm))
     insert into czrz(xname,partname,xdatetime,czlx,cs1,cs2,cs3,cs4,cs5)
     values (@czy,'客户基础资料',getdate(),'更新',@xkhdm,@oldkhjc,@oldkhqc,'地区'+ltrim(@olddqdm),'销售员:'+@oldxsy)

 
   end
if @jj='del'
    begin
     select @oldkhqc=khqc,@oldkhjc=khjc,@oldxsy=case when xsy is null then '' else xsy end,@olddqdm=dqdm from pubkhxx where khdm=@xkhdm     
     delete pubkhxx where ltrim(rtrim(khdm))=ltrim(rtrim(@xkhdm))
     --操作日志
     insert into czrz(xname,partname,xdatetime,czlx,cs1,cs2,cs3,cs4,cs5)
     values (@czy,'客户基础资料',getdate(),'删除',@xkhdm,@oldkhjc,@oldkhqc,'地区'+ltrim(@olddqdm),'销售员:'+@oldxsy)

    end
if @@error<>0  set @result='00' else set @result='01'
return



