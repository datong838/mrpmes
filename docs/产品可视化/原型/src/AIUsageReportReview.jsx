import {ReportExampleRows} from './ReportExampleRows';
import React,{useState} from 'react';
import {aiUsageReportViews,aiUsageReportExample,aiUsageReportSources} from './ai-usage-report-review';
export function AIUsageReportReview({source,onSelectSection,initialOpen=false,initialView='requests',initialVariant,initialCitations=3}){
 const [view,setView]=useState(initialView),[variant,setVariant]=useState(initialVariant||aiUsageReportViews.find(v=>v.id===initialView)?.variants[0][0]||''),[citations,setCitations]=useState(initialCitations),[selected,setSelected]=useState('');
 const spec=aiUsageReportViews.find(v=>v.id===view),data=aiUsageReportExample(view,variant,citations),current=data.rows.find(r=>r.id===selected)||data.rows[0];
 function choose(v){setView(v.id);setVariant(v.variants[0][0]);setSelected('')}
 const value=v=>v===null?<span className="unknown-cell">未知 / 来源未齐</span>:v;
 return <details className="ai-usage-report-review" open={initialOpen||undefined}><summary>图表读懂引用、实际请求、费用与账单</summary><p className="muted">各标签为独立设计算例；合成值不替上方主预览，不读取本会话计费或原始提示词，没有模型调用、连接器接收、账单改写或付款。</p>
  <div className="segmented">{aiUsageReportViews.map(v=><button key={v.id} aria-pressed={view===v.id} className={view===v.id?'active':''} onClick={()=>choose(v)}>{v.label}</button>)}</div>
  <div className="ai-usage-example-controls"><label>AI用量阅读情境<select value={variant} onChange={e=>{setVariant(e.target.value);setSelected('')}}>{spec?.variants.map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label>{view==='requests'&&<label>本回答引用条数<select value={citations} onChange={e=>setCitations(Number(e.target.value))}>{[1,3,5].map(n=><option key={n} value={n}>{n}条</option>)}</select></label>}</div>
  {!data.valid?<p className="notice">尚未定位准确情境，未补造用量或费用。</p>:<><div className="ai-usage-example-cards">{data.cards.map(([label,v])=><div key={label}><span>{label}</span><strong className={v?.startsWith('-')?'ai-negative-invoice':''}>{value(v)}</strong></div>)}</div>
   {data.axes&&<div className="ai-completeness-axes" aria-label="三个独立完整性轴">{Object.entries(data.axes).map(([key,v])=><div key={key} className={v==='incomplete'?'unknown-cell':''}><strong>{({usage:'用量',estimate:'估算',invoice:'官方账单'})[key]}</strong><span>{v==='complete'?'本例来源齐':'未知 / 未齐'}</span></div>)}</div>}
   <ReportExampleRows label="AI用量与费用设计来源" headers={['原来源 / 粒度','保留值','本次读取角色','查看依据']} selected={current?.id} rows={data.rows.map(row=>({id:row.id,cells:[row.label,value(row.value),row.role,<button className="text-button" aria-pressed={current?.id===row.id} onClick={()=>setSelected(row.id)}>解释{row.label}</button>]}))}/>

   <div className="ai-usage-example-result" role="status"><strong>{data.formula}</strong><p>{data.note}</p></div>
   {current&&<article className="ai-usage-node-detail"><h4>{current.label} · 依据与边界</h4><p>{current.note}</p><div className="chips"><button className="text-button" onClick={()=>source({title:'AI用量阅读 / '+current.label,reference:aiUsageReportSources[current.source],content:{本地情境:variant,依据说明:current.note,数值与假设:data.assumption,边界:'只读设计案例，不是真实供应商事实、执行权限或正式wire输出。'}})} data-drilldown-kind="source">阅读本项原方案</button><button className="text-button" onClick={()=>onSelectSection?.(current.section)}>查看{({citation:'引用',request_projection:'请求投影',usage_event:'用量历史',invoice_reference_cost:'账单与参照'})[current.section]}结构</button></div></article>}
   <details><summary>原数值来源及本例假设</summary><p>{data.assumption}</p><p>用量、估算、实际账单分别判断完整性；内部接收确认、事实归一、业务批准和真实资金支付也分别核。普通岗位不能调用内部计量生产者。</p></details>
  </>}
 </details>;
}
