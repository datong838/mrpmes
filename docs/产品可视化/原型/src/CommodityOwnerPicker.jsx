import React from 'react';
import {commodityOwnerReview,commodityOwnerNullChanges} from './commodity-trade-presentation';
export function CommodityOwnerPicker({fields,values,onChange}){
 const review=commodityOwnerReview(fields,values);if(!review)return null;
 const old=review.value===null?'明确空值（NULL）':review.value===undefined?'未设置':review.value===''?'空白试填':typeof review.value==='string'?review.value:JSON.stringify(review.value);
 return <section className="commodity-owner-picker" aria-label="成交真实所有者条件"><h4>这笔成交归谁所有</h4><label>实际经济所有者类别<select value={review.mode?JSON.stringify(review.mode):''} onChange={e=>onChange(fields.kind.path,e.target.value)}><option value="">先选择真实归属</option><option value={'"entity"'}>企业所有者</option><option value={'"employee"'}>个人所有者（已登记员工）</option></select></label>
  {!review.mode&&<p>归属尚未选择。已有个人身份试填保持原值；先按真实成交原件确认经济所有者。</p>}
  {review.mode==='entity'&&<><p>企业归属要求个人所有者明确为空，空白和漏填不能代替明确空值。</p>{review.explicitNull?<output>个人所有者：明确空值（NULL）</output>:<><p role="status">当前还未采用本分支要求的明确空值；已有试填保留，不能据此提交为合法企业归属。</p><button type="button" onClick={()=>{for(const c of commodityOwnerNullChanges(fields))onChange(c.key,c.value)}}>采用企业归属：个人所有者明确为空</button></>}</>}
  {review.mode==='employee'&&<><p>个人归属必须指向真实已登记员工；多个登录账号不能被当作不同经济所有者，外部自然人不在本候选支持范围内。</p>{review.explicitNull&&<p role="status">原企业分支的明确空值仍保留。个人归属须重新提供有据员工身份，选择类别本身不会补造员工。</p>}<label>真实个人所有者（员工）<input value={typeof review.value==='string'?review.value:''} onChange={e=>onChange(fields.employee.path,e.target.value)} placeholder="填写演示员工身份；真实受权候选读取仍待接合"/></label><small>这里不查询员工、证明任职或授予权限；有文本不代表真实资格已核实。</small></>}
  <p className="muted">切换类别只改变本次归属试填，不静默清除或替换个人身份。采用明确空值只改这一项，其它合约、金额、费用及来源保持。</p><details><summary>回看当前个人身份原值</summary><pre>{old}</pre></details>
 </section>;
}
