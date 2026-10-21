-- dbo.edit_wjgbl  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:48:01  modified=2016-04-06 10:58:23  params=11  encrypted=0


CREATE PROCEDURE [dbo].[edit_wjgbl]
@jgdh char(16),
@jgdcx integer,
@cx integer,
@wldm char(30),
@jhsl float,
@hssl float,
@xhde float,
@sfdxjgf char(2),
@bz char(30),
@jj char(3),
@result char(2) output
AS
if @jj='add'
  begin
    insert wljgbl (jgdh,jgdcx,cx,wldm,jhsl,hssl,xhde,sfdxjgf,bz,fssl) values
                 (@jgdh,@jgdcx,@cx,@wldm,@jhsl,@hssl,@xhde,@sfdxjgf,@bz,0)
  end
if @jj='upe' 
  begin
   if exists( select jgdh from wljgbl where jgdh=@jgdh and jgdcx=@jgdcx and cx=@cx )
             update wljgbl set jgdh=@jgdh,jgdcx=@jgdcx,cx=@cx,wldm=@wldm,
                       jhsl=@jhsl,hssl=@hssl,xhde=@xhde,sfdxjgf=@sfdxjgf,bz=@bz
                      where  jgdh=@jgdh and jgdcx=@jgdcx and cx=@cx
         else
             insert wljgbl (jgdh,jgdcx,cx,wldm,jhsl,hssl,xhde,sfdxjgf,bz,fssl) values
                 (@jgdh,@jgdcx,@cx,@wldm,@jhsl,@hssl,@xhde,@sfdxjgf,@bz,0)
  end
if @jj='del'
  begin
     delete wljgbl   where  jgdh=@jgdh and jgdcx=@jgdcx and cx=@cx
     update wljgbl set cx=cx-1 where cx>@cx and jgdh=@jgdh and jgdcx=@jgdcx
  end
if @@error<>0 set @result='00' else set @result='01'
return

