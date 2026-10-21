-- dbo.edit_rkdpldh  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:47:58  modified=2016-04-06 10:58:22  params=8  encrypted=0


CREATE PROCEDURE [dbo].[edit_rkdpldh]
@rkdh char(16),
@dfck char(16),
@cx integer,
@cldm  char(30),   
@wlph char(32),
@sl     float,
@jj char(3),
@result char(2) output 
as
declare @oldpldh char(16)
declare @xsl float
declare @oldhygx char(16)
declare @oldcldm char(30)
declare @pldh char(16)
declare @gydm char(16)
declare @oldcgdh char(16)
if len(rtrim(@wlph))>0 
 begin
  set @gydm=substring(@wlph,charindex('{',@wlph)+1,charindex('}',@wlph)-charindex('{',@wlph)-1)
  set @pldh=substring(@wlph,1,charindex('{',@wlph)-1)
 end
 else
 begin
  set @gydm=''
  set @pldh=''
 end

if @jj='del'
 begin
     update pldnr set ylysl=isnull(ylysl,0)-@sl  where pldh=@pldh and gydm=@gydm and cldm=@cldm end
if @jj='upe'
  begin
     if exists (select rkdh from clrkdnr where rkdh=@rkdh  and cx=@cx) 
          begin
            select @xsl=isnull(sl,0),@oldcgdh=cgdh,@oldcldm=cldm from clrkdnr where rtrim(rkdh)=rtrim(@rkdh) and  rtrim(dfck)=rtrim(@dfck) and cx=@cx
             if charindex('{',@oldcgdh)>0       
                 begin
                  set @oldhygx=substring(@oldcgdh,charindex('{',@oldcgdh)+1,charindex('}',@oldcgdh)-charindex('{',@oldcgdh)-1)
                  set @oldpldh=substring(@oldcgdh,1,charindex('{',@oldcgdh)-1)
                  --修改原配料单
                  update pldnr set ylysl=isnull(ylysl,0)-@xsl  where rtrim(pldh)=rtrim(@oldpldh) and rtrim(gydm)=rtrim(@oldhygx) and rtrim(cldm)=rtrim(@oldcldm)
                 end 
             update pldnr set ylysl=isnull(ylysl,0)+@sl  where rtrim(pldh)=rtrim(@pldh) and rtrim(gydm)=rtrim(@gydm) and rtrim(cldm)=rtrim(@cldm)          end 
         else
          begin
            update pldnr set ylysl=isnull(ylysl,0)+@sl where rtrim(pldh)=rtrim(@pldh) and rtrim(gydm)=rtrim(@gydm) and rtrim(cldm)=rtrim(@cldm)
          end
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











