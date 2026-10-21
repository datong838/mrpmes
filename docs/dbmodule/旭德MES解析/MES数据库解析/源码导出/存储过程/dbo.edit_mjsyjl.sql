-- dbo.edit_mjsyjl  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:48:01  modified=2016-04-06 10:58:23  params=17  encrypted=0





CREATE PROCEDURE [dbo].[edit_mjsyjl]
@rbdh varchar(16),
@cx   integer,
@cldm varchar(30),
@mjbh char(30),
@produceWeight float(8), 
@factMz decimal(7,2),
@cs1OutR varchar(30),
@cs2InnerR varchar(30),
@cs3Thickness varchar(30),
@mjzt    char(2),
@zdr  varchar(16),
@zdrq datetime,
@scbz varchar(16),
@scsb varchar(16),
@bz varchar(30),
@jj char(3),
@result char(2) output
AS
if len(ltrim(rtrim(@cldm))) = 0 
   set @cldm = null
set @result = '01'
if @jj='add' 
     begin
       if @mjzt='08' 
       begin
         select @cx=isnull(max(cx),0)+1
         from mjsyjl
         where rbdh = @rbdh
         if @@error<>0 set @result='00'
       end
       insert mjsyjl ( rbdh,cldm,mjbh,produceWeight,factMz,cs1OutR,cs2InnerR ,cs3Thickness,mjzt,cx,zdr,zdrq,scbz,scsb,bz)
            values (@rbdh,@cldm,@mjbh,@produceWeight,@factMz,@cs1OutR,@cs2InnerR ,@cs3Thickness,@mjzt,@cx,@zdr,@zdrq,@scbz,@scsb,@bz)
	   if @@error<>0 set @result='00'
     end
if @jj='upe'
     begin
       if exists (select rbdh from mjsyjl where rbdh=@rbdh and cx=@cx)
          begin
               if @mjzt='03' and @rbdh = @mjbh
               begin
			     update mjsyjl set bz = @bz,mjzt=@mjzt,zdr=@zdr,zdrq=@zdrq
                 where rbdh=@rbdh and mjzt = '08'
                 if @@error<>0 set @result='00'
               end
               else
               begin
				 update mjsyjl set cldm=@cldm,mjbh=@mjbh,
                 produceWeight=@produceWeight,factMz=@factMz,cs1OutR=@cs1OutR,
                  cs2InnerR=@cs2InnerR ,cs3Thickness=@cs3Thickness,
                  mjzt=@mjzt,zdr=@zdr,zdrq=@zdrq,scbz=@scbz,scsb=@scsb,bz=@bz  where rbdh=@rbdh and cx=@cx 
			     if @@error<>0 set @result='00'
               end
          end
         else
           begin
            insert mjsyjl ( rbdh,cldm,mjbh,produceWeight,factMz,cs1OutR,cs2InnerR ,cs3Thickness,mjzt,cx,zdr,zdrq,scbz,scsb,bz)
             values (@rbdh,@cldm,@mjbh,@produceWeight,@factMz,@cs1OutR,@cs2InnerR ,@cs3Thickness,@mjzt,@cx,@zdr,@zdrq,@scbz,@scsb,@bz)
			if @@error<>0 set @result='00'
           end
     end
if @jj='del'
     begin
       delete mjsyjl where rbdh=@rbdh and cx=@cx
	   if @@error<>0 set @result='00'
       update mjsyjl set cx=cx-1 where rbdh=@rbdh and cx>@cx
       if @@error<>0 set @result='00'
     end
if @jj = 'noP' --驳回
begin
  delete mjsyjl where rbdh = @rbdh and mjzt = '08'
  if @@error<>0 set @result='00'
end 
if @jj = 'liv'  --复活
begin
  if exists( 
		select * 
		from mjsyjl 
		where cldm = @cldm
			and mjbh = @mjbh
			and mjzt = '03'
			and rbdh = @mjbh) 
  begin
    update mjsyjl 
      set mjzt = '02',
        bz = '模具复活,报废被取消:'+cast(year(@zdrq) as varchar(4))+cast(month(@zdrq) as varchar(2))+cast(day(@zdrq) as varchar(2))
    where cldm = @cldm
        and mjbh = @mjbh
        and mjzt = '03'
        and rbdh = @mjbh
    if @@error<>0 set @result='00'
  end
  else
  begin
	update clshdnr 
      set modalState = 1
    where ph =  @mjbh
		  and cldm = @cldm
	if @@error<>0 set @result='00'
    insert mjsyjl ( rbdh,cldm,mjbh,produceWeight,factMz,cs1OutR,cs2InnerR ,cs3Thickness,mjzt,cx,zdr,zdrq,scbz,scsb,bz)
              values (@rbdh,@cldm,@mjbh,@produceWeight,@factMz,@cs1OutR,@cs2InnerR ,@cs3Thickness,@mjzt,@cx,@zdr,@zdrq,@scbz,@scsb,@bz)
    if @@error<>0 set @result='00'

  end
end 
return





