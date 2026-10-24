import React,{useState} from 'react';
import {navigate} from './router';
export const actionReviewTypeLabels={field_presentation:'字段呈现',navigation_labels:'名称与检索',ai_handoff:'AI准备交接',terminal_presentation:'链路与端面'};
const callers={interactive_main:'人工主入口',interactive_subtask:'人工子任务',composed_internal_stage:'内部组合阶段',system_only:'系统职责'};
export function filterActionReviewRecords(records,{query='',scope='indexed',type='all'}={}){
 const q=query.trim().toLowerCase();
 return records.filter(row=>(scope==='all'||(scope==='indexed'?row.scopedReviews.length>0:row.scopedReviews.length===0))
  &&(type==='all'||row.scopedReviews.some(review=>review.type===type))
  &&(!q||[row.code,row.unit,row.av,...row.pageIds,...row.scopedReviews.map(review=>review.label+' '+review.scope)].join(' ').toLowerCase().includes(q)));
}
export function ActionReviewRecords({records,counts,source,coverageSource}){
 const [query,setQuery]=useState(''),[scope,setScope]=useState('indexed'),[type,setType]=useState('all'),[page,setPage]=useState(0);
 if(!records||!counts)return <section className="action-review-records"><h3>逐动作专项记录</h3><p>当前快照未纳入逐动作索引；请读原台账，不将缺少数据记成0或已完成。</p>
</section>;
 const rows=filterActionReviewRecords(records,{query,scope,type}),pages=Math.max(1,Math.ceil(rows.length/12)),current=Math.min(page,pages-1);
 return <section className="action-review-records" aria-label="逐动作专项记录"><h3>逐动作专项记录</h3>
  <p>按{counts.totalUnits}个领域单元登记；618入口仍沿原目录另计。{counts.withScopedRecords}个单元有本次选取的局部专项记录，名称、字段、交接和链路范围分别查看。没有专项记录不等未读，已有专项也不等整个动作完成。</p>

  <div className="action-review-counts">{Object.entries(counts.byType).map(([kind,count])=><span key={kind}>{actionReviewTypeLabels[kind]||kind} <b>{count}</b></span>)}</div>
  <div className="filterbar"><input aria-label="搜索逐动作专项记录" value={query} placeholder="动作代码、准确身份、工作区或专项…" onChange={e=>{setQuery(e.target.value);setPage(0)}}/>
   <select aria-label="动作记录范围" value={scope} onChange={e=>{setScope(e.target.value);setPage(0)}}><option value="indexed">已有本次专项记录</option><option value="all">全部领域单元</option><option value="not_indexed">本次未索引专项</option></select>
   <select aria-label="动作专项种类" value={type} onChange={e=>{setType(e.target.value);setPage(0)}}><option value="all">包含任意专项种类</option>{Object.entries(actionReviewTypeLabels).map(([key,label])=><option key={key} value={key}>含{label}记录</option>)}</select>
  </div>
  <p role="status">匹配{rows.length} / {records.length}个单元 · 每页最多12项；分类计数存在交集，不相加当完成数。</p>

  <div className="table-wrap" tabIndex={0} aria-label="逐动作专项核查记录"><table><thead><tr><th>准确动作</th><th>职责与位置</th><th>具体专项范围</th><th>原记录</th></tr></thead><tbody>{rows.slice(current*12,current*12+12).map(row=><tr key={row.unit}><td><strong>{row.code}</strong><small className="block-code">{row.unit}</small><small className="block-code">{row.av}</small></td>

   <td>{callers[row.caller]||row.caller}{row.pageIds.map(id=><button className="text-button" key={id} onClick={()=>navigate('workspace',id)} data-drilldown-kind="navigation">{id}</button>)}</td>

   <td>{row.scopedReviews.length?<details><summary>{row.scopedReviews.length}条局部记录 · 完整动作尚未据此验收</summary>
{row.scopedReviews.map(review=><article className="action-review-evidence" key={review.id}><h4>{actionReviewTypeLabels[review.type]||review.type} · {review.label}</h4><p>{review.scope}</p>
<p>{review.browserScope}</p>
{review.fieldPaths.length>0&&<details><summary>所列{review.fieldPaths.length}个字段路径</summary>
<ul>{review.fieldPaths.map(path=><li key={path}><code>{path}</code></li>)}</ul></details>
}<a href={'/新MES方案导航.html#doc='+encodeURIComponent(review.docId)} target="_blank" rel="noreferrer">阅读本专项说明 ↗</a><button className="text-button" onClick={()=>source?.({title:row.code+' · '+review.label,reference:{...coverageSource,pointer:review.recordPointer},content:review})} data-drilldown-kind="source">查看专项准确记录</button></article>)}</details>
:<p>当前专项索引未纳入此单元。基础阅读和原表单范围仍读原记录，不补成完成或未读。</p>
}</td>

   <td><button onClick={()=>source?.({title:row.code+' · 单元建设范围',reference:{...coverageSource,pointer:row.recordPointer},content:row})} data-drilldown-kind="source">准确单元记录</button></td>
</tr>)}</tbody></table></div>
  {!rows.length&&<p>当前筛选没有记录；可切换全部领域单元或清空搜索。</p>
}
  <div className="pagination"><button disabled={current===0} onClick={()=>setPage(current-1)}>上一页动作记录</button><span>第{current+1} / {pages}页</span><button disabled={current+1>=pages} onClick={()=>setPage(current+1)}>下一页动作记录</button></div>
 </section>;
}
