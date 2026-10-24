import React,{useState} from 'react';
import {fieldLabel,pricingOptionLabel} from './BusinessForm';
import {reviewInputSummaryRows,trialValueText} from './review-input-summary';
export function ReviewInputSummary({values,form,formSource}){
 const [query,setQuery]=useState(''),[page,setPage]=useState(0),summary=reviewInputSummaryRows(form,values,formSource);
 const title=row=>[row.rowLabel,row.presentation?.label||(row.field?fieldLabel(row.field):row.key)].filter(Boolean).join(' / '),term=query.trim().toLowerCase();
 const filtered=summary.rows.filter(r=>(title(r)+' '+r.entries.map(e=>e.key).join(' ')).toLowerCase().includes(term)),lastPage=Math.max(0,Math.ceil(filtered.length/12)-1),current=Math.min(page,lastPage),visible=filtered.slice(current*12,current*12+12);
 if(!summary.rows.length)return <p>尚未填写业务值；当前仅演示框架，不表示正式可提交。</p>;
 return <section className="review-input-summary" aria-label="本次试填业务摘要">
  <p className="muted">仅列已试填项；未列出不等于无需填写或条件已通过。</p>
  {!summary.sourceMatched&&<p className="notice">原表单来源缺失或与当前不同，保留原键和值回看，不借今天字段定义解释原尝试。</p>}
  {summary.rows.length>12&&<label>筛选试填字段<input value={query} onChange={e=>{setQuery(e.target.value);setPage(0)}} placeholder="业务名称或原字段位置"/></label>}
  {visible.map(row=><article className="review-input-card" key={row.key}><h4>{title(row)}</h4>{row.kind==='fixed_reference'?<><strong>{row.review.selected?'固定稿示例'+(row.review.selected.key==='A'?'甲':'乙')+' · '+row.review.selected.revision:'既有固定引用试填待核'}</strong><p>固定内容身份、结构修订与原内容摘要成组保留；与真实订单、原系列或政策的关系尚待核实。</p></>:<p className="review-trial-value">{row.field?.constraints?.format==='uuid'&&typeof row.value==='string'&&row.value!==''?'已试填对象标识，真实来源待核':row.presentation?.valueText||trialValueText(row.field,row.value,pricingOptionLabel)}</p>}<details><summary>{row.kind==='fixed_reference'?'查看这组原引用与试填值':'查看原字段与试填值'}</summary><dl>{row.entries.map(e=><React.Fragment key={e.key}><dt><code>{e.key}</code></dt><dd><pre>{trialValueText(null,e.value)}</pre></dd></React.Fragment>)}</dl></details></article>)}
  {!filtered.length&&<p role="status">没有匹配的已试填项；不会据此推断业务值为空。</p>}
  {summary.rows.length>12&&<div className="chips"><button disabled={!current} onClick={()=>setPage(current-1)}>上一页试填</button><span>{filtered.length} 项 · {current+1} / {lastPage+1}</span><button disabled={current>=lastPage} onClick={()=>setPage(current+1)}>下一页试填</button></div>}
 </section>;
}
