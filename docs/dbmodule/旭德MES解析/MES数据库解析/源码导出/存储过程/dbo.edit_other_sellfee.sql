-- dbo.edit_other_sellfee  [SQL_STORED_PROCEDURE]  created=2015-09-17 09:48:00  modified=2016-04-06 10:58:23  params=19  encrypted=0


CREATE PROCEDURE [dbo].[edit_other_sellfee]
@feename              char(16)  ,       --费用名称
@feeperiod            char(1),          --费用周期
@objectcustomer   char(16)  ,         --目标客户
@occurdate           datetime  ,        --发生日期
@feeamount          float(8)    ,         --总金额
@sellerscale          float(8)    ,         --销售员承担比例
@feetype               char(2)   ,         --费用列支类别
@remark                char(30) ,         --备注
@billid                    char(16) ,         --票据号
@iorder                  integer   ,         --行次
@makeoutdate      datetime,         --制单日期
@seller                   char(16),         --销售员
@makeoutperson  char(16),         --制单人
@total_amount      float(8) ,          --总金额
@goodssort          char(16),        --物料类别
@goodstype         char(16),          --型号
@goodscolor        char(16),          --色质

@jj char(3),
@result char(2)  output
 AS
if @jj='add'
  begin
            if @iorder=1  insert into other_sellfee_catalog (billid,makeoutdate,seller,makeoutperson,total_amount) values (@billid,@makeoutdate,@seller,@makeoutperson,@total_amount)
           insert into other_sellfee_details  (feename,feeperiod,objectcustomer,occurdate,feeamount,sellerscale,feetype,remark,billid,iorder,goodssort,goodstype,goodscolor)
               values (@feename,@feeperiod,@objectcustomer,@occurdate,@feeamount,@sellerscale,@feetype,@remark,@billid,@iorder,@goodssort,@goodstype,@goodscolor)
  end
if @jj='upe'
  begin
          if @iorder=1  update other_sellfee_catalog set  makeoutdate=@makeoutdate,seller=@seller,makeoutperson=@makeoutperson,total_amount= @total_amount    where  billid=@billid
        
         if not exists(  select billid from other_sellfee_details where  billid=@billid and iorder=@iorder)
             begin
                insert into other_sellfee_details  (feename,feeperiod,objectcustomer,occurdate,feeamount,sellerscale,feetype,remark,billid,iorder,goodssort,goodstype,goodscolor)
                    values (@feename,@feeperiod,@objectcustomer,@occurdate,@feeamount,@sellerscale,@feetype,@remark,@billid,@iorder,@goodssort,@goodstype,@goodscolor)
            end
            else
            begin
                   update other_sellfee_details set feename=@feename,feeperiod=@feeperiod,objectcustomer=@objectcustomer,occurdate=@occurdate,feeamount=@feeamount, sellerscale=@sellerscale,
                               feetype=@feetype,remark=@remark ,goodssort=@goodssort,goodstype=@goodstype,goodscolor=@goodscolor  where billid=@billid and iorder=@iorder
            end

  end
if @jj='del'
  begin
      delete other_sellfee_details where billid=@billid and iorder=@iorder
      update other_sellfee_details set  iorder=iorder-1 where billid=@billid and iorder>@iorder
      if not exists(  select billid from other_sellfee_details where  billid=@billid)
         delete other_sellfee_catalog where billid=@billid

 end
if @@error<>0 set @result='00'  else set @result='01'
return

