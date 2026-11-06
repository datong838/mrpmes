import React,{lazy,Suspense,useEffect,useRef,useState} from 'react';
const ReportScopeReview=lazy(()=>import('./ReportScopeReview').then(m=>({default:m.ReportScopeReview})));
const ReportBusinessRowsReview=lazy(()=>import('./ReportBusinessRowsReview').then(m=>({default:m.ReportBusinessRowsReview})));
import {ReportCompanions,companionLabels} from './ReportCompanions';
import {navigate as nav} from './router';
import {ReportDelivery} from './ReportDelivery';
import {reportColumnLabel,aggregationLabels,reportDemo,reportDescriptions,grainLabels} from './report-design';
function Section({title,aside,children}){return <section className="card"><div className="section-head"><h2>{title}</h2>{aside}</div>{children}</section>}
function Pill({children}){return <span className="pill">{children}</span>}
function Table({heads,rows}){return <div className="table-wrap" tabIndex="0" aria-label="可横向滚动的报表明细"><table><thead><tr>{heads.map((h,i)=><th key={i}>{h}</th>)}</tr></thead><tbody>{rows.map((r,i)=><tr key={i}>{r.map((v,j)=><td key={j}>{v}</td>)}</tr>)}</tbody></table></div>}

function ReportPreviewCell({cell}){
 if(cell.key==='payItem'&&cell.value==='system.statement_total')return <span title={cell.value}>工资单总额</span>;
 const sourceKind=cell.key==='sourceKind'&&({downtime:'停机事件',usage_interval:'能耗区间',allocation:'能耗分摊'}[cell.value]);
 if(sourceKind)return <span title={cell.value}>{sourceKind}</span>;
 const timestamp=cell.value.match(/^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2}:\d{2}(?:\.\d{1,6})?)(Z|[+-]\d{2}:\d{2})$/);
 if(timestamp)return <time className="report-cell-time" dateTime={cell.value} title={cell.value}><span>{timestamp[1]}</span><small>{timestamp[2]} {timestamp[3]}</small></time>;
 const mode=cell.key==='mode'&&cell.value.match(/^(独占资源|共享资源) \/ (已发布|候选)$/);
 if(mode)return <span className="report-cell-stack"><span>{mode[1]}</span><small>{mode[2]}</small></span>;
 const status=cell.value.match(/^(未知|不适用) \/ (.+)$/);
 if(status)return <span className={'report-cell-stack '+(status[1]==='未知'?'unknown-cell':'na-cell')} title={cell.value}><span>{status[1]}</span><small>{status[2]}</small></span>;
 return <span className={cell.value.startsWith('未知')?'unknown-cell':cell.value.startsWith('不适用')?'na-cell':''}>{cell.value}</span>;
}

export function Reports({product,selected,source,reportContext,onReportSnapshot,openAction,role='all',client='desktop'}){
 const report=product.reports.find(r=>r.reportId===selected);
 const inherited=reportContext?.reportId===selected?reportContext:null;
 const [date,setDate]=useState('2026-10-21');
 const [variant,setVariant]=useState('');
 const [ready,setReady]=useState(false);
 const [scenario,setScenario]=useState('complete');
 const [scopeReview,setScopeReview]=useState(null),[companionSelection,setCompanionSelection]=useState(''),[companionRequest,setCompanionRequest]=useState(0);
 const companionRef=useRef(null);
 useEffect(()=>{setScopeReview(null);setCompanionSelection('')},[selected,role,client]);
 useEffect(()=>{setVariant(inherited?.variant||report?.grainVariants[0]||'');setDate(inherited?.date||'2026-10-21');setReady(false);setScenario(inherited?.scenario||'complete')},[selected,reportContext]);
 useEffect(()=>{
  if(!report||!ready){onReportSnapshot?.(null);return}
  const preview=reportDemo(report,variant,scenario);
  onReportSnapshot?.({reportId:report.reportId,date,variant,scenario,cells:preview.cells,complete:preview.complete,presentationRevision:preview.presentationRevision,reference:report.pin,synthetic:true});
 },[selected,ready,date,variant,scenario]);
 if(!report)return <>
  <div className="page-title"><div><p className="eyebrow">CONTROLLED OUTPUTS</p><h1>22类报表与业务输出</h1><p>先确认口径、粒度、来源、单位和查询截止，再查看业务明细与来源。</p></div></div>
  <div className="catalogue-grid">{product.reports.map(r=><button key={r.reportId} className="workspace-card" onClick={()=>nav('reports',r.reportId)} data-drilldown-kind="navigation"><small>{r.reportId}</small><h2>{r.name}</h2><p>{reportDescriptions[r.reportId]}</p><footer>{r.mainColumns.length} 主逻辑列 · {r.grainVariants.length} 粒度变体</footer></button>)}</div>
 </>;
 const demo=reportDemo(report,variant,scenario);
 return <>
  <button className="back-link" onClick={()=>nav('reports')} data-drilldown-kind="navigation">全部输出</button>
  <div className="page-title"><div><p className="eyebrow">{report.reportId}</p><h1>{report.name}</h1><p>{reportDescriptions[report.reportId]}</p></div><button onClick={()=>source({title:report.name+'准确输出合同',reference:report.pin,content:report})} data-drilldown-kind="source">口径与来源</button></div>
  <Section title="输出范围">
   {inherited&&<div className="task-context-strip"><strong>来自{inherited.origin}</strong><span>初始截至 {inherited.date}</span><Pill>{inherited.scenario==='incomplete'?'来源缺项继续保留':'合成用例范围'}</Pill></div>}
   <div className="filterbar"><label>截至业务日<input type="date" value={date} onChange={e=>{setDate(e.target.value);setReady(false)}}/></label><label>明细层次<select value={variant} onChange={e=>{setVariant(e.target.value);setScenario('complete');setReady(false)}}>{report.grainVariants.map(v=><option key={v} value={v}>{grainLabels[v]||v}</option>)}</select></label><button className="primary" disabled={!date||!variant} onClick={()=>setReady(true)}>生成演示预览</button></div>
   <p className="muted">按行列用途权读取；当前预览使用合成用例，不形成正式封存快照或打印任务。更改截至日期只评审查询参数，不把合成值冒成该日真实历史。</p>
  </Section>
  {ready&&<Section title={report.name+' · 演示预览'} aside={<Pill>{date} · {grainLabels[variant]||variant}</Pill>}>
   <div className="filterbar"><label>预览情境<select value={scenario} onChange={e=>setScenario(e.target.value)}><option value="complete">已明确本例必要来源</option><option value="incomplete">必要来源缺项</option>{report.reportId==='RPT-020'&&variant!=='downtime_event'&&<><option value="estimated">已确认的估算用量</option><option value="mixed">已确认的实测与估算混合</option><option value="unconfirmed">用量修订未确认</option></>}{report.reportId==='RPT-014'&&<option value="overlap">签收/退回交叠未明</option>}</select></label><Pill>{demo.complete?'合成用例':'未知或不完整'}</Pill></div>
   <Table heads={demo.cells.map(c=>c.label)} rows={[demo.cells.map(c=><ReportPreviewCell cell={c}/>)]}/>
   {demo.notes.map(n=><p className="notice" key={n}>{n}</p>)}
   <p className="footnote">{demo.summary}</p>
   <div className="chips">{report.relatedPages.map(id=><button key={id} onClick={()=>nav('workspace',id)} data-drilldown-kind="navigation">下钻 {product.pages.find(p=>p.pageId===id)?.name}</button>)}</div>
  </Section>}
  <Suspense fallback={<p>正在读取报表范围与业务行职责……</p>}><ReportScopeReview key={JSON.stringify(['scope',selected,role,client])} report={report} product={product} source={source} onPrepareScope={reading=>{if(reading?.reportId===selected&&reading.definitionOnly===true&&reading.actualOutputAllowed===false)setScopeReview(reading)}}/><ReportBusinessRowsReview key={JSON.stringify(['business-rows',selected,role,client])} report={report} product={product} source={source} scopeReview={scopeReview?.reportId===selected?scopeReview:null} onNavigate={nav} onSelectCompanion={section=>{if(report.companions.includes(section)){setCompanionSelection(section);setCompanionRequest(n=>n+1);companionRef.current?.scrollIntoView({block:'start',behavior:'auto'})}}}/></Suspense>
  <div ref={companionRef}><ReportCompanions report={report} source={source} initialSection={companionSelection} openRequest={companionRequest}/></div>
  <ReportDelivery key={JSON.stringify([selected,role,client])} report={report} snapshot={ready?{...demo,date,variant}:null} product={product} source={source} openAction={openAction} role={role} client={client}/>
  <Section title="口径、来源与关联">
   <details><summary>展开列与合计规则、逐列公式和来源下钻</summary>
   <Table heads={['逻辑列','合计约束']} rows={report.mainColumns.map(c=>[<>{reportColumnLabel(c)}<code className="block-code">{c.name}</code></>,aggregationLabels[c.aggregation]||c.aggregation])}/>
   <details><summary>逐列公式、准确类型与来源依据</summary>
    <p className="notice">本节是原输出合同的公式依据；物理来源采用与现行差异同时核对下方517说明，历史映射不能覆盖当前161。</p>
    {(report.definition?.columns||[]).map(c=><div className="constraint" key={c.column}><h3>{reportColumnLabel(c)}</h3><p>{c.expression}</p><small>{c.valueType} · {aggregationLabels[c.aggregation]||c.aggregation}</small><div className="chips">{(c.physicalReferences||[]).map((r,i)=><button key={i} onClick={()=>nav('database',r.table)} data-drilldown-kind="navigation">{r.table}.{r.column}</button>)}</div></div>)}
   </details>
   <h3>当前采用复核</h3><p>{report.review}</p><p>{report.sourceAdoption}</p>
   {report.additionalCurrentSource&&<pre>{JSON.stringify(report.additionalCurrentSource,null,2)}</pre>}
   <h3>并列附页与不同粒度</h3><div className="chips">{(report.companions||[]).map(x=><Pill key={x}>{companionLabels[x]||x}</Pill>)}</div><p className="muted">附页按各自来源和粒度读取，不与主表平铺相加；上方可按准确结构逐项阅读；各族业务示例、完整附页明细和输出样张仍需深化。</p>
   <h3>相关工作区</h3><div className="chips">{report.relatedPages.map(id=><button key={id} onClick={()=>nav('workspace',id)} data-drilldown-kind="navigation">{id} {product.pages.find(p=>p.pageId===id)?.name}</button>)}</div>
   <h3>实际来源表</h3><div className="chips">{report.sourceTables.map(t=><button key={t} onClick={()=>nav('database',t)} data-drilldown-kind="navigation">{t}</button>)}</div>
   <details><summary>详细来源选择与归约</summary><p>{report.sourceSelectionAndReduction}</p></details>
   </details>
  </Section>
 </>;
}
