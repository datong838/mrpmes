-- dbo.edit_clxx  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:48:00  modified=2025-01-10 16:55:15  params=24  encrypted=0


CREATE PROCEDURE [dbo].[edit_clxx]
@xcldm varchar(30),
@xclmc varchar(60),
@xcllb  varchar(16),
@xjldw varchar(6),
@xgg   varchar(100),
@xhsdw varchar(6),
@xhsxs float,
@xzgcgxj float,
@xzdcbl  float,
@xzczlsj integer,
@xcljb   varchar(10),
@xscdm varchar(10),
@xzlbz varchar(30),
@xdfms integer,
@xclqdl float,
@xzygys varchar(180),
@xcfck  varchar(16),
@wlsx varchar(2),
@sfzlkz varchar(2),
@gxkz varchar(2),
@czy varchar(16),
@costCacuType int,
@jj char(3),
@result char(2) output 
as
declare @xxclmc char(30)
if @jj='add' 
 begin
    insert into pubclxx(cldm,clmc,cllb,jldw,gg,hsdw,hsxs,zgcgxj,zdcbl,zczlsj,cljb,scdm,zlbz,dfms,clqdl,zygys,cfck,wlsx,sfzlkz,gxkz,
    costCacuType)
     values (@xcldm,@xclmc,@xcllb,@xjldw,@xgg,@xhsdw,@xhsxs,@xzgcgxj,@xzdcbl,@xzczlsj,@xcljb,@xscdm,@xzlbz,@xdfms,@xclqdl,
     @xzygys,@xcfck,@wlsx,@sfzlkz,@gxkz,@costCacuType)
     if @@error<>0 
     begin
       set @result='00'
       return
     end
    insert into czrz(xname,partname,xdatetime,czlx,cs1,cs2,cs3,cs4,cs5)
     values (@czy,'材料基础资料',getdate(),'增加',@xcldm,@xclmc,@xcfck,'','')
    
 end
if @jj='upe'
 begin
   update  pubclxx set cldm=@xcldm,clmc=@xclmc,cllb=@xcllb,jldw=@xjldw,
           gg=@xgg,hsdw=@xhsdw,hsxs=@xhsxs,zgcgxj=@xzgcgxj,zdcbl=@xzdcbl,zczlsj=@xzczlsj,
           cljb=@xcljb,scdm=@xscdm,zlbz=@xzlbz,dfms=@xdfms,clqdl=@xclqdl,zygys=@xzygys,
           cfck=@xcfck,wlsx=@wlsx,sfzlkz=@sfzlkz,gxkz=@gxkz,costCacuType=@costCacuType  
           where ltrim(rtrim(cldm))=ltrim(rtrim(@xcldm))
   if @@error<>0 
   begin
     set @result='00'
     return
   end
    insert into czrz(xname,partname,xdatetime,czlx,cs1,cs2,cs3,cs4,cs5)
    values (@czy,'材料基础资料',getdate(),'修改',@xcldm,@xclmc,@xcfck,'','')


 end
if @jj='del'
 begin
     select @xxclmc=clmc from pubclxx where ltrim(rtrim(cldm))=ltrim(rtrim(@xcldm))
     delete pubclxx where ltrim(rtrim(cldm))=ltrim(rtrim(@xcldm))
     if @@error<>0 
     begin
      set @result='00'
      return
     end
   
     insert into czrz(xname,partname,xdatetime,czlx,cs1,cs2,cs3,cs4,cs5)
     values (@czy,'材料基础资料',getdate(),'删除',@xcldm,@xxclmc,'','','')

end
if @@error<>0 
 begin
   set @result='00'
   return
  end
 else
 begin
   set @result='01'
   return
 end
