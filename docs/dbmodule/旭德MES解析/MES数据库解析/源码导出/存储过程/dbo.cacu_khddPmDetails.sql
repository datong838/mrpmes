-- dbo.cacu_khddPmDetails  [SQL_STORED_PROCEDURE]  created=2022-07-01 13:21:14  modified=2025-03-20 17:30:58  params=4  encrypted=0
CREATE PROCEDURE [dbo].[cacu_khddPmDetails]
@cpdm varchar(30),
@pmno varchar(60),
@gydm varchar(16),
@result varchar(2) output
AS
    
    
    set @result='01'
    -- 为了处理计划保持导致的阻塞，这里用脏读判断一下，有可能判断错了，但要求是现有计划，后有产量
    if not exists(
       select *
       from wlxhPmPrjCata a with(NOLOCK)
         left join wlPmNo h
           on a.wlxh=h.wlxh
             and a.pmno=case when h.pmNO='normalPmno' then '' else h.pmNO end
       where a.wlxh=@cpdm
   		and (a.gydm=@gydm or a.gydm in (select sonGydm from gyBase s1 where s1.fatherGydm=@gydm ) )
   		--传入的1个pmno，由于技术部门产品数据不到位的原因，可能传入的pmno 不是同义的pmno
   		and exists(
   		    select *
   		    from wlPmNo sp
   		    where sp.wlxh=a.wlxh
   		      and case when sp.pmNO='normalPmno' then '' else sp.pmNO end =@pmno
   		      and case when ISNULL(sp.samePmno,'')='' 
   		               then ISNULL(case when sp.pmNO='normalPmno' then '' else sp.pmNO end ,'') 
   		               else sp.samePmno 
   		          end=
   		          case when ISNULL(h.samePmno,'')='' then a.pmno else h.samePmno end
   		     )
   		and a.materialFlag=0)
    begin
      return
    end
    
    --先锁定
    select a.*
    from khddPmDetails a with (UPDLOCK) 
      left join wlPmNo h with(nolock)
           on a.cpdm=h.wlxh
             and a.pmno=case when h.pmNO='normalPmno' then '' else h.pmNO end
    where a.cpdm=@cpdm
   		and (a.gydm=@gydm or a.gydm in (select sonGydm from gyBase s1 where s1.fatherGydm=@gydm ) )
   		and exists(
   		    select *
   		    from wlPmNo sp
   		    where sp.wlxh=a.cpdm
   		      and case when sp.pmNO='normalPmno' then '' else sp.pmNO end =@pmno
   		      and case when ISNULL(sp.samePmno,'')='' 
   		               then ISNULL(case when sp.pmNO='normalPmno' then '' else sp.pmNO end,'') 
   		               else sp.samePmno 
   		          end=
   		          case when ISNULL(h.samePmno,'')='' then a.pmno else h.samePmno end
   		     )
   		and materialFlag=0
    if @@ERROR<>0 
    begin
      set @result='s2'
      select @result
      return
    end
    
    update a
     set a.ywgsl=0
    from  khddPmDetails a
       left join wlPmNo h with(nolock)
           on a.cpdm=h.wlxh
             and a.pmno=case when h.pmNO='normalPmno' then '' else h.pmNO end 
    where  cpdm=@cpdm
   		and (gydm=@gydm or gydm in (select sonGydm from gyBase s1 where s1.fatherGydm=@gydm ) )
   		and exists(
   		     select *
   		     from wlPmNo sp
   		     where sp.wlxh=a.cpdm
   		       and case when sp.pmNO='normalPmno' then '' else sp.pmNO end =@pmno
   		       and case when ISNULL(sp.samePmno,'')='' 
   		                then isnull(case when sp.pmNO='normalPmno' then '' else sp.pmNO end,'') 
   		                else sp.samePmno 
   		           end=
   		           case when ISNULL(h.samePmno,'')='' then ISNULL(a.pmNO,'') else h.samePmno end
   		    )
   		and materialFlag=0
    if @@ERROR<>0 
    begin
      set @result='s3'
      select @result
      return
    end 
    
    
    --更新有设备的产量  
    update b
     set b.ywgsl=
      -- 如果：主计划的完工数-明细计划前面行次的排产合计，小于明细计划的排产数
      --       如果>0 取 此数 如果小于0 取 0
      -- 大于 如果不是最后一行，取明细计划的排产数
      --      如果是最后一行，多出的全部给最后一行
         case when isnull(b.ypcsl,0)>=isnull(a.quantity,0)-ISNULL(b.befMinusYpcslOneSb,0) 
              then case when isnull(a.quantity,0)-ISNULL(b.befMinusYpcslOneSb,0) >0 
                        then  isnull(a.quantity,0)-ISNULL(b.befMinusYpcslOneSb,0)  
                        else 0
                   end   
                     
              else case when b.lastRowFlag=0 
                        then b.ypcsl
                        else isnull(a.quantity,0)-ISNULL(b.befMinusYpcslOneSb,0)
                   end
         end          
    from wlxhFinishedQuan a,khddPmDetails b
    where a.wlxh=b.cpdm
        and a.gydm=b.gydm
        and b.sbdm=a.sbdm
        and a.pmno=@pmno 
        and b.materialFlag=0
        and (b.gydm=@gydm or b.gydm in (select sonGydm from gyBase s1 where s1.fatherGydm=@gydm ) )
   		and b.cpdm=@cpdm
   		and b.pmno=@pmno
   		
    if @@ERROR<>0 
    begin
      set @result='s4'
      select @result
      return
    end  
    
    
    
    --更行无生产设备的产量
   update b
      set b.ywgsl= isnull(b.ywgsl,0)+   
         case when (b.ypcsl-isnull(b.ywgsl,0))>=ISNULL(c.quantity,0)-ISNULL(b.beforeMinusYpcsl,0)+ISNULL(f.fQauntity,0) 
              then case when ISNULL(c.quantity,0)-ISNULL(b.beforeMinusYpcsl,0)+ISNULL(f.fQauntity,0)  >0 
                        then  ISNULL(c.quantity,0)-ISNULL(b.beforeMinusYpcsl,0)+ISNULL(f.fQauntity,0)   
                        else 0
                   end     
              else case when ISNULL(b.lastRowFlag,0)=0 
                        then (isnull(b.ypcsl,0)-isnull(b.ywgsl,0))
                        else ISNULL(c.quantity,0)-ISNULL(b.beforeMinusYpcsl,0)+ISNULL(f.fQauntity,0)     
                   end
         end        
    from khddPmDetails b
         left join wlPmNo bb 
           on b.cpdm=bb.wlxh 
              and case when bb.pmNO='normalPmno' then '' else bb.pmNO end=bb.pmNO,view_sccl_dd_Sb c,
         (  select  s1.cpdm,case when ISNULL(s5.samePmno,'')='' then s1.pmno else s5.samePmno end pmno,
                 s1.gydm,s1.startPmDate,s1.prjNo,s1.rowCx,s1.ywgsl,s1.sbdm,
                ( select SUM(ywgsl)
                  from khddPmDetails s2
                    left join wlPmNo swl 
                      on s2.cpdm=swl.wlxh
                        and s2.pmno=case when swl.pmNO='normalPmno' then '' else swl.pmNO end 
                  where  s1.cpdm=s2.cpdm
                     and case when ISNULL(swl.samePmno,'')='' then s2.pmno else swl.samePmno end =
                         case when ISNULL(s5.samePmno,'')='' then s1.pmno else s5.samePmno end
                     and s1.gydm=s2.gydm
                     and ( s1.startPmDate>s2.startPmDate
                        or (s1.startPmDate=s2.startPmDate and s1.prjNo>s2.prjNo)
                        or (s1.startPmDate=s2.startPmDate and s1.prjNo=s2.prjNo and s1.rowCx>s2.rowCx)
                     )
                 ) fQauntity
         from khddPmDetails s1
             left join wlPmNo s5 
               on s1.cpdm=s5.wlxh
                  and s1.pmno=case when s5.pmNO='normalPmno' then '' else s5.pmNO end 
         where s1.cpdm=@cpdm
            and exists(
   		         select *
   		         from wlPmNo sp
   		         where sp.wlxh=s1.cpdm
   		           and case when sp.pmNO='normalPmno' then '' else sp.pmNO end =@pmno
   		           and case when ISNULL(sp.samePmno,'')='' 
   		                    then ISNULL(case when sp.pmNO='normalPmno' then '' else sp.pmNO end,'') 
   		               else sp.samePmno end=
   		               case when ISNULL(s5.samePmno,'')='' then ISNULL(s1.pmNO,'') else s5.samePmno end
   		     )
            and ( s1.gydm=@gydm or s1.gydm in (select sonGydm from gyBase s1 where s1.fatherGydm=@gydm))  
      ) f
    where b.cpdm =@cpdm
     and exists(
   		         select *
   		         from wlPmNo sp
   		         where sp.wlxh=b.cpdm
   		           and case when sp.pmNO='normalPmno' then '' else sp.pmNO end =@pmno
   		           and case when ISNULL(sp.samePmno,'')='' 
   		                    then ISNULL(case when sp.pmNO='normalPmno' then '' else sp.pmNO end ,'') 
   		                    else sp.samePmno 
   		               end=
   		               case when ISNULL(bb.samePmno,'')='' then ISNULL(b.pmNO,'') else bb.samePmno end
   		     )
     and b.gydm=@gydm 
     and b.cpdm =c.wlxh
     and case when ISNULL(bb.samePmno,'')='' then b.pmno else bb.samePmno end=c.pmno
     and ( b.gydm=c.gydm  or exists(select * from gyBase s1 where s1.fatherGydm=c.gydm and b.gydm=s1.sonGydm  ))
     and  c.sbdm='all'
     and b.cpdm =f.cpdm
     and case when ISNULL(bb.samePmno,'')='' then b.pmno else bb.samePmno end=f.pmno
     and b.gydm =f.gydm
    -- and f.sbdm=b.sbdm
     and b.prjNo=f.prjNo
     and b.rowCx=f.rowCx
    if @@ERROR<>0 
    begin
      set @result='s5'
      select @result
      return
    end    
   --更新多余的产量
   update b
      set  b.ywgsl=isnull(b.ywgsl,0)+   
        case when isnull(b.ypcsl,0)-ISNULL(b.ywgsl,0)>=isnull(a.quantity,0)-ISNULL(b.beforeMinusYpcsl,0)+isnull(f.fQauntity,0) 
             then case when isnull(a.quantity,0)-ISNULL(b.beforeMinusYpcsl,0)+isnull(f.fQauntity,0) >0 
                       then isnull(a.quantity,0)-ISNULL(b.beforeMinusYpcsl,0)+isnull(f.fQauntity,0)  
                       else 0
                  end     
             else case when ISNULL(b.lastRowFlag,0)=0 
                    then isnull(b.ypcsl,0)-ISNULL(b.ywgsl,0)
                    else  case when isnull(a.quantity,0)-ISNULL(b.beforeMinusYpcsl,0)+isnull(f.fQauntity,0)>0 
                               then isnull(a.quantity,0)-ISNULL(b.beforeMinusYpcsl,0)+isnull(f.fQauntity,0)
                               else 0
                          end     
                               
               end
       end           
   from view_sccl_oversl a,khddPmDetails b
       left join wlPmNo bb 
         on b.cpdm=bb.wlxh
          and b.pmno=case when bb.pmNO='normalPmno' then '' else bb.pmNO end 
       ,( select s1.cpdm,case when ISNULL(s11.samePmno,'')='' then s1.pmno else s11.samePmno end pmno,
                 s1.gydm,s1.startPmDate,s1.prjNo,s1.rowCx,s1.ywgsl,s1.sbdm,
                 ( select SUM(ywgsl)
                   from khddPmDetails s2
                     left join wlPmNo s22 
                      on s2.cpdm=s22.wlxh
                         and s2.pmno=case when s22.pmNO='normalPmno' then '' else s22.pmNO end 
                   where  s1.cpdm=s2.cpdm
                     and case when ISNULL(s11.samePmno,'')='' then s1.pmno else s11.samePmno end=
                         case when ISNULL(s22.samePmno,'')='' then s2.pmno else s22.samePmno end 
                     and s1.gydm=s2.gydm
                     and ( s1.startPmDate>s2.startPmDate
                        or (s1.startPmDate=s2.startPmDate and s1.prjNo>s2.prjNo)
                        or (s1.startPmDate=s2.startPmDate and s1.prjNo=s2.prjNo and s1.rowCx>s2.rowCx)
                     )
                  ) fQauntity
          from khddPmDetails s1
             left join wlPmNo s11 
                      on s1.cpdm=s11.wlxh
                         and s1.pmno=case when s11.pmNO='normalPmno' then '' else s11.pmNO end 
          where s1.cpdm =@cpdm
             and exists(
   		         select *
   		         from wlPmNo sp
   		         where sp.wlxh=s1.cpdm
   		           and case when sp.pmNO='normalPmno' then '' else sp.pmNO end =@pmno
   		           and case when ISNULL(sp.samePmno,'')='' 
   		                    then ISNULL(case when sp.pmNO='normalPmno' then '' else sp.pmNO end ,'') 
   		                    else sp.samePmno 
   		               end=
   		               case when ISNULL(s11.samePmno,'')='' then ISNULL(s1.pmNO,'') else s11.samePmno end
   		     )
            and ( s1.gydm=@gydm or s1.gydm in (select sonGydm from gyBase s1 where s1.fatherGydm=@gydm))
            ) f
   where a.cpdm=b.cpdm
      and a.pmno= case when ISNULL(bb.samePmno,'')='' then   b.pmno else bb.samePmno end 
      and ( a.gydm=@gydm or a.gydm in (select sonGydm from gyBase s1 where s1.fatherGydm=@gydm)) 
      and f.cpdm=a.cpdm
      and f.pmno =a.pmno
      and f.gydm=a.gydm
      and f.prjNo=b.prjNo
      and f.rowCx=b.rowCx
      and a.cpdm =@cpdm
      and a.gydm=@gydm
      and exists(
   		         select *
   		         from wlPmNo sp
   		         where sp.wlxh=b.cpdm
   		           and case when sp.pmNO='normalPmno' then '' else sp.pmNO end =@pmno
   		           and case when ISNULL(sp.samePmno,'')='' 
   		                    then ISNULL(case when sp.pmNO='normalPmno' then '' else sp.pmNO end,'') 
   		                    else sp.samePmno 
   		               end=
   		               case when ISNULL(bb.samePmno,'')='' then isnull(b.pmno,'') else bb.samePmno end
   		  )
      and (b.ypcsl>ISNULL(b.ywgsl,0) or b.lastRowFlag=1)
   if @@ERROR<>0 
   begin
     set @result='s6'
     select @result
     return
   end  
  
   --汇总目录
   update a
    set a.ywgsl=
     isnull(( select SUM(s1.ywgsl)
         from khddPmDetails s1
         where s1.cpdm=a.wlxh
           and s1.pmno=a.pmno
           and s1.gydm=a.gydm
           and s1.prjNo=a.prjNo
    
      ),0) 
   from wlxhPmPrjCata a
     left join wlPmNo aa
       on a.wlxh=aa.wlxh
          and a.pmno=case when aa.pmNO='normalPmno' then '' else aa.pmNO end 
   where a.wlxh=@cpdm
     and exists(
   		         select *
   		         from wlPmNo sp
   		         where sp.wlxh=aa.wlxh
   		           and case when sp.pmNO='normalPmno' then '' else sp.pmNO end =@pmno
   		           and case when ISNULL(sp.samePmno,'')='' 
   		                    then ISNULL(case when sp.pmNO='normalPmno' then '' else sp.pmNO end,'') 
   		                    else sp.samePmno 
   		               end=
   		               case when ISNULL(aa.samePmno,'')='' then ISNULL(a.pmNO,'') else aa.samePmno end
   		  )
    and a.gydm=@gydm
   if @@ERROR<>0 
   begin
     set @result='s6'
     select @result
     return
   end  
  
    
   return  
   

