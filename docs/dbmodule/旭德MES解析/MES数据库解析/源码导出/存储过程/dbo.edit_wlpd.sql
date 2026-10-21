-- dbo.edit_wlpd  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:48:00  modified=2016-04-06 10:58:23  params=12  encrypted=0


CREATE PROCEDURE [dbo].[edit_wlpd]
@cldm char(30),
@cfck char(16),
@pkpylb char(1),
@sl  float(8),
@hssl float(8),
@dj  float(8),
@tzkjqj char(6),
@zdr char(16),
@zdrq datetime,
@bz char(30),
@jj char(3),
@result char(2) output
AS
if @jj='add'
   begin
     insert into wlpdjl(cldm,cfck,pkpylb,sl,hssl,dj,tzkjqj,zdr,zdrq,bz) values (@cldm,@cfck,@pkpylb,@sl,@hssl,@dj,@tzkjqj,@zdr,@zdrq,@bz)
     insert into czrz(xname,partname,xdatetime,czlx,cs1,cs2,cs3,cs4,cs5)
     values (@zdr,'物料盘点盘亏',getdate(),'增加',@cldm,'仓库'+rtrim(ltrim(@cfck)),'数量'+cast (@sl as char(30)),'类别:'+@pkpylb,'期间:'+@tzkjqj)
   end
if @jj='upe'
   begin
     update wlpdjl set pkpylb=@pkpylb,sl=@sl,hssl=@hssl,dj=@dj,zdr=@zdr,zdrq=@zdrq,bz=@bz     
          where cldm=@cldm and tzkjqj=@tzkjqj and cfck=@cfck
     if exists(select * from wlpdjl where cldm=@cldm and tzkjqj=@tzkjqj and cfck=@cfck )     
        insert into czrz(xname,partname,xdatetime,czlx,cs1,cs2,cs3,cs4,cs5)
        values (@zdr,'物料盘点盘亏',getdate(),'修改',@cldm,'仓库'+rtrim(ltrim(@cfck)),'数量'+cast (@sl as char(30)),'类别:'+@pkpylb,'期间:'+@tzkjqj)
   end
if @jj='del'
  begin
    delete wlpdjl where tzkjqj=@tzkjqj and cfck=@cfck and cldm=@cldm
    insert into czrz(xname,partname,xdatetime,czlx,cs1,cs2,cs3,cs4,cs5)
     values (@zdr,'物料盘点盘亏',getdate(),'删除',@cldm,'仓库'+rtrim(ltrim(@cfck)),'期间:'+@tzkjqj,'','')
  end
if @@error<>0  set @result='00' else set @result='01'

