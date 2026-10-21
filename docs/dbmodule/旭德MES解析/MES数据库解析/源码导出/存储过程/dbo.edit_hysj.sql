-- dbo.edit_hysj  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:47:56  modified=2023-03-30 12:55:07  params=32  encrypted=0


CREATE PROCEDURE [dbo].[edit_hysj]
@lh varchar(30), 
@bj varchar(16),
@innerClcz varchar(16),
@banj char(16), 
@klrq datetime,
@klsj int,
@zdr char(16),
@al  float,
@firstfl float,
@secondfl float,
@thirdfl float,
@si float,
@mg float,
@ltp float,
@xt float,
@hlsi float,
@hlmg float,
@hlcu float,
@hlfe float,
@hlmn float,
@hlzn float,
@hlgr float,
@hlti float,
@bz char(50),
@khdm varchar(16),
@khpch varchar(30),
@iQuantity integer,
@iWeight decimal(8,1),
@homogeneity integer,
@testFlag integer,
@jj char(3),
@result char(2) output 
AS
if @jj='add'
  begin
   insert into rllhysj(lh,bj,innerClcz,banj,klrq,klsj,zdr,al,firstfl,secondfl,thirdfl ,
        si,mg,ltp,xt,hlsi,hlmg,hlcu,hlfe,hlmn,hlzn,hlgr,hlti,bz,khdm,khpch,iQuantity,iWeight,homogeneity,testFlag ) values
        (@lh,@bj,@innerClcz,@banj,@klrq,@klsj,@zdr,@al,@firstfl,@secondfl,@thirdfl ,
          @si,@mg,@ltp,@xt,@hlsi,@hlmg,@hlcu,@hlfe,@hlmn,@hlzn,@hlgr,@hlti,@bz,@khdm,@khpch,@iQuantity,@iWeight,@homogeneity,@testFlag )

  end
if @jj='upe'
  begin
     update rllhysj set bj=@bj,innerClcz=@innerClcz,banj=@banj,klrq=@klrq,klsj=@klsj,zdr=@zdr,al=@al,firstfl=@firstfl,
     secondfl=@secondfl,thirdfl=@thirdfl ,si=@si,mg=@mg,ltp=@ltp,xt=@xt,hlsi=@hlsi,
     hlmg=@hlmg,hlcu=@hlcu,hlfe=@hlfe,hlmn=@hlmn,hlzn=@hlzn,hlgr=@hlgr,hlti=@hlti,bz=@bz,
     khdm = @khdm,khpch=@khpch,iQuantity=@iQuantity,iWeight=@iWeight,
     homogeneity=@homogeneity,testFlag=@testFlag
     where lh=@lh
  end
if @jj='del'
  begin
    delete rllhysj where lh=@lh
  end
if @@error<>0 set @result='00' else set @result='01'
return

