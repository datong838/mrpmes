import React,{useState} from 'react';
import {ReportExampleRows} from './ReportExampleRows';
import {fundsBillViews,fundsBillExample,fundsBillSources} from './funds-bill-report-review';
export function FundsBillReportReview({source,onSelectSection,initialOpen=false,initialView='lineage',initialVariant}){
 const [view,setView]=useState(initialView),[variant,setVariant]=useState(initialVariant||fundsBillViews.find(v=>v.id===initialView)?.variants[0][0]||''),[selected,setSelected]=useState('');
 const spec=fundsBillViews.find(v=>v.id===view),data=fundsBillExample(view,variant),current=data.rows.find(r=>r.id===selected)||data.rows[0],value=v=>v===null?<span className="unknown-cell">未知 / 来源未齐</span>:v;
 function choose(v){setView(v.id);setVariant(v.variants[0][0]);setSelected('')}
 return <details className="funds-bill-report-review" open={initialOpen||undefined}><summary>图解资金口径、拆票叶与银行观察</summary><p className="muted">各组为独立合成阅读例，不替上方主预览，不读真实银行或票据，不发背书、拆票、付款或核销命令。</p><div className="segmented">{fundsBillViews.map(v=><button key={v.id} aria-pressed={view===v.id} className={view===v.id?'active':''} onClick={()=>choose(v)}>{v.label}</button>)}</div><div className="funds-bill-controls"><label>资金票据阅读情境<select value={variant} onChange={e=>{setVariant(e.target.value);setSelected('')}}>{spec?.variants.map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label></div>
 {!data.valid?<p className="notice">未定位准确算例，不补造余额。</p>:<><div className="funds-bill-summary">{data.cards.map(([label,v])=><div key={label}><span>{label}</span><strong>{value(v)}</strong></div>)}</div>
  {view==='lineage'?<div className={'funds-bill-tree '+(variant==='draft'?'funds-bill-proposed':'')} aria-label="票据母子谱系，仅当前有效叶计量">{data.nodes.map(n=><button key={n.id} className={current?.id===n.id?'active':''} aria-pressed={current?.id===n.id} onClick={()=>setSelected(n.id)}><small>{n.label}</small><strong>{value(n.amount)}</strong><span>{n.role}</span><small>查看依据</small></button>)}</div>:<ReportExampleRows label="资金票据分层来源" headers={['原来源','保留值','本例读取角色','查看依据']} selected={current?.id} rows={data.rows.map(row=>({id:row.id,cells:[row.label,value(row.value),row.role,<button className="text-button" aria-pressed={current?.id===row.id} onClick={()=>setSelected(row.id)}>解释{row.label}</button>]}))}/>}
  <div className="funds-bill-result" role="status"><strong>{data.formula}</strong><p>{data.note}</p></div>
  {current&&<article className="funds-bill-detail"><h4>{current.label} · 依据与范围</h4><p>{current.note}</p><div className="chips"><button className="text-button" onClick={()=>source({title:'资金票据阅读 / '+current.label,reference:fundsBillSources[current.source],content:{本地情境:variant,依据说明:current.note,范围:data.assumption}})} data-drilldown-kind="source">阅读本项原方案</button><button className="text-button" onClick={()=>onSelectSection?.(current.section)}>查看{({cash_basis:'现金口径',cash_payment:'实际款项',bill_split:'拆票关系',bill_event:'票据事件'})[current.section]}结构</button></div></article>}
  <details><summary>本例数值与完整性边界</summary><p>{data.assumption}</p><p>票据issuer不是本方法人；票面、付款币、账面/银行口径分别核。当前例无自动换汇，不将票据面额加现金余额。全部当前叶/变动/成功款全集与权限未知时，不能用本屏子集补0给企业总额。</p></details>
 </>}
 </details>;
}
