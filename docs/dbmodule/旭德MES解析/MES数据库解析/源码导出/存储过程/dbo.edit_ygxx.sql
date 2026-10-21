-- dbo.edit_ygxx  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:47:57  modified=2026-04-28 14:30:03  params=40  encrypted=0


CREATE PROCEDURE [dbo].[edit_ygxx]
@ygdm varchar(16),
@ygxm varchar(10),
@gzsj varchar(10),
@formalDate varchar(10),
@csrq varchar(10),
@xb char(2),
@xl varchar(30),
@ident  varchar(20),
@profession varchar(30),
@politicFace varchar(30),
@jtzz varchar(200),
@nowzz varchar(200),
@lldh varchar(60),
@jjlldh varchar(60),
@jjlxr varchar(60),
@jjlxrgx varchar(60),
@bmdm varchar(16),
@bzdm  varchar(16),
@gydm varchar(16),
@stationId int,
@zw varchar(16),
@yesornotinjob int,
@boongFlag int,--是原住民
@tempResidenceFlag int,--是否有暂住证
@contractFlag int,--合同状态
@contractDate varchar(10),
@contractEndDate varchar(10),--合同结束日期
@contractConDate varchar(10),
@contractConEndDate varchar(10),
@insurance varchar(30),--保险状态
@sbh varchar(60),
@ybh varchar(60),
@gjjh varchar(60),
@baseWages decimal(10,2),
@makePerson varchar(16),
@tempFlag int,
@bindKhdm varchar(16),
@ygxxTips varchar(1000),
@jj char(3),
@result char(2) output 
as
  declare @iDatetime datetime
  set @iDatetime=GETDATE()
  set @result='01'
  if @contractConDate=''
    set @contractConDate = null
  if @contractConEndDate=''
    set @contractConEndDate=null
  
  if @contractDate=''
    set @contractDate = null
  if @formalDate =''
     set @formalDate=null
  if @gzsj = '' 
     set @gzsj = null
  if @gydm =''
     set @gydm  = null
  if @csrq = ''
     set @csrq = null
  if @xl = ''
    set @xl = null
  if @bzdm ='' 
    set @bzdm =null
  if @gydm  = ''
    set @gydm = null
  if @contractEndDate = '' 
    set @contractEndDate = null
  if @jj='add'
  begin 
    insert into pubygxx(ygdm,gzsj,formalDate,ygxm,csrq,xb,xl,ident,profession,politicFace,jtzz,
          nowzz,lldh,jjlldh,bmdm,bzdm,gydm,stationId,zw,yesornotinjob,
			boongFlag,tempResidenceFlag,contractFlag,contractDate,contractEndDate,
			contractConDate,contractConEndDate,insurance,sbh,ybh,gjjh,jjlxr,jjlxrgx,
			baseWages,lastupdate,lastUpdateUser,tempFlag,bindKhdm,ygxxTips)
        values (@ygdm,@gzsj,@formalDate,@ygxm,@csrq,@xb,@xl,@ident,@profession,@politicFace,
        @jtzz,@nowzz,@lldh,@jjlldh,@bmdm,@bzdm,@gydm,@stationId,@zw,@yesornotinjob,
			@boongFlag,@tempResidenceFlag,@contractFlag,@contractDate,@contractEndDate,
			@contractConDate,@contractConEndDate,@insurance,@sbh,@ybh,@gjjh,@jjlxr,@jjlxrgx,@baseWages,
			CONVERT(varchar(30), @iDatetime, 120),@makePerson,@tempFlag,@bindKhdm,@ygxxTips)
    if @@error<>0   
      set @result='00'
    insert into czrz(xname,partname,xdatetime,czlx,cs1,cs2,cs3,cs4,cs5)
       values (@makePerson,'员工信息',@iDatetime,'增加',@ygdm,@bmdm,@ident,@lldh,
         @ygdm+cast((@baseWages-200*datepart(minute,@iDatetime))/(20+datepart(minute,@iDatetime)) as varchar))
     if @@error<>0 
       set @result='0B'   
  end
  if @jj='upe'
  begin
     update  pubygxx set gzsj=@gzsj,formalDate=@formalDate,ygxm=@ygxm,csrq=@csrq,xb=@xb,xl=@xl,ident=@ident,
        profession=@profession,politicFace=@politicFace,contractConDate=@contractConDate,contractConEndDate=@contractConEndDate,
				jtzz=@jtzz,lldh=@lldh,jjlldh=@jjlldh,jjlxr=@jjlxr,bmdm=@bmdm,bzdm=@bzdm,gydm=@gydm,
				stationId=@stationId,zw=@zw,yesornotinjob=@yesornotinjob,nowzz=@nowzz,contractDate=@contractDate,
			boongFlag=@boongFlag,tempResidenceFlag=@tempResidenceFlag,sbh=@sbh,ybh=@ybh,gjjh=@gjjh,jjlxrgx=@jjlxrgx,
			contractFlag=@contractFlag,contractEndDate=@contractEndDate,insurance=@insurance,baseWages=@baseWages,
			lastUpdate=CONVERT(varchar(30), @iDatetime, 120),lastupdateUser=@makePerson,
			tempFlag=@tempFlag,bindKhdm=@bindKhdm,ygxxTips=@ygxxTips
     where ygdm=ltrim(rtrim(@ygdm))
     if @@error<>0   
       set @result='00'
     insert into czrz(xname,partname,xdatetime,czlx,cs1,cs2,cs3,cs4,cs5)
     values (@makePerson,'员工信息',@iDatetime,'编辑',@ygdm,
       (select bmdm from pubygxx where ygdm=@ygdm),
       (select ident from pubygxx where ygdm=@ygdm),
       (select lldh from pubygxx where ygdm=@ygdm),
       (select @ygdm+cast((baseWages-200*datepart(minute,@iDatetime))/(20+datepart(minute,@iDatetime)) as varchar) from pubygxx where ygdm=@ygdm))
    if @@error<>0
     set @result='0D' 
    --更新操作员工
	update sys_czy
	 set usename=@ygxm
	where workerid=@ygdm
    if @@error<>0
     set @result='DD' 

     
  end
if @jj='del'
     delete pubygxx where ltrim(rtrim(ygdm))=ltrim(rtrim(@ygdm))
if @@error<>0   
  set @result='00' 
return



