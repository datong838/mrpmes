import {ReportExampleRows} from './ReportExampleRows';
import React,{useState} from 'react';
import {payrollReportViews,payrollReportExample,payrollReportSources} from './payroll-report-review';
export function PayrollReportReview({source,onSelectSection,initialOpen=false,initialView='components',initialExample,initialMissing=false}){
 const [view,setView]=useState(initialView),[example,setExample]=useState(initialExample||payrollReportViews.find(v=>v.id===initialView)?.cases[0][0]||''),[missing,setMissing]=useState(initialMissing),[selected,setSelected]=useState('');
 const spec=payrollReportViews.find(v=>v.id===view),data=payrollReportExample(view,example,missing),current=data.rows.find(r=>r.id===selected)||data.rows[0];
 function choose(v){setView(v.id);setExample(v.cases[0][0]);setMissing(false);setSelected('')}
 const amount=n=>n===null?<span className="unknown-cell">未知 / 缺项</span>:n+' CNY';
 return <details className="payroll-report-review" open={initialOpen||undefined}><summary>图表核对工资项目、责任版本与原款</summary><p className="muted">独立设计算例，不替换上方主预览，不读取真实员工或银行明细。选择情境只改变阅读案例，不发布工资、不新增匹配、付款、收回或授权。</p>
  <div className="segmented">{payrollReportViews.map(v=><button key={v.id} aria-pressed={view===v.id} className={view===v.id?'active':''} onClick={()=>choose(v)}>{v.label}</button>)}</div>
  <div className="payroll-example-controls"><label>工资核对情境<select value={example} onChange={e=>{setExample(e.target.value);setSelected('')}}>{spec?.cases.map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label><label><input type="checkbox" checked={missing} onChange={e=>setMissing(e.target.checked)}/>{data.missingLabel}</label></div>
  {!data.valid?<p className="notice">尚未定位准确算例，未生成金额。</p>:<><div className={'payroll-example-summary '+(data.summary.length===4?'payroll-four-summary':'')}>{data.summary.map(([label,value])=><div key={label}><span>{label}</span><strong className={value!==null&&value.startsWith('-')?'payroll-overpaid':''}>{amount(value)}</strong></div>)}</div>
   <ReportExampleRows label="工资设计核对明细" headers={['原分量 / 责任层次','原金额或当前金额',...(view!=='liability'?['对本责任净额的影响']:[]),'来源解释']} selected={current?.id} rows={data.rows.map(row=>({id:row.id,cells:[row.label,amount(row.amount),...(view!=='liability'?[row.effect===null?amount(null):row.id==='not_net'?'不纳入净额（0.00）':amount(row.effect)]:[]),<button aria-pressed={current?.id===row.id} className="text-button" onClick={()=>setSelected(row.id)}>解释{row.label}</button>]}))}/>

   <div className="payroll-example-equation" role="status"><strong>{data.formula}</strong><p>{data.note}</p></div>
   {current&&<article className="payroll-example-detail"><h4>{current.label} · 核对依据</h4><p>{current.note}</p><div className="chips"><button className="text-button" onClick={()=>source({title:'工资输出算例 / '+current.label,reference:payrollReportSources[current.source],content:{情境:example,来源缺项:missing,依据说明:current.note,范围:'本地独立设计案例，未读真实工资/付款/当前批准；不产生工资或资金效力。'}})} data-drilldown-kind="source">阅读本项原方案</button><button className="text-button" onClick={()=>onSelectSection?.(current.section)}>查看{({payroll_source:'工资原来源',payroll_adjustment:'工资调整',statement_totals:'工资责任汇总'})[current.section]}结构</button></div></article>}
   <details><summary>原算例、汇总粒度与假设</summary><dl>{data.facts.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl><button className="text-button" onClick={()=>source({title:'工资责任与原付款18项设计例',reference:payrollReportSources.cases,content:{本例引用:data.facts,范围:'原CSV只是设计演算；未执行工资算法或资金。'}})} data-drilldown-kind="source">原独立算例文件</button></details>
  </>}
 </details>;
}
