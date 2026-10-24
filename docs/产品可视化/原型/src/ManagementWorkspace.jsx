import React,{useEffect,useState} from 'react';
import {navigate as go} from './router';
import {reportDemo,reportDescriptions} from './report-design';
const topics=[
 ['RPT-001','outstandingQty','欠交余量','kg','commitment_series'],
 ['RPT-005','loadRatio','资源负荷','','exclusive_published'],
 ['RPT-010','outstandingQty','采购待交','kg','purchase_line'],
 ['RPT-011','outsideQty','委外在外','kg','dispatch_source'],
 ['RPT-013','availableQty','余额可用','kg','physical_balance'],
 ['RPT-014','inTransitQty','运输在途','kg','actual_delivery_line'],
 ['RPT-017','amount','成本分量示例','CNY','cost_component'],
 ['RPT-018','unmatchedQty','未覆盖敞口','t','economic_root'],
 ['RPT-020','consumptionQty','电能区间用量','kWh','usage_interval'],
 ['RPT-008','openMeasureCount','客诉未完成措施','项','case']
];
export function ManagementWorkspace({page,product,onClientChange,source,openReport,initialView,onViewChange}){
 const [cut,setCut]=useState(initialView?.cut||'2026-10-21'),[complete,setComplete]=useState(initialView?.complete??true),[focus,setFocus]=useState(initialView?.focus||'all');
 useEffect(()=>{onViewChange?.(page.pageId,{cut,complete,focus})},[page.pageId,cut,complete,focus]);
 const available=topics.filter(([id])=>page.reports.includes(id));
 const displayed=focus==='all'?available:available.filter(([id])=>id===focus);
 return <>
  <div className="page-title"><div><p className="eyebrow">MANAGEMENT / 经营管理</p><h1>{page.pageId==='MGT-01'?'经营驾驶舱':page.name+' · 经营视角'}</h1><p>先看到有据的变化和缺项，再进入来源、责任任务与独立验证。</p></div><div className="page-actions"><button onClick={()=>source({title:'经营视图的来源与范围',reference:page.pageSource,content:{工作区:page.name,实际输出入口:page.reports,当前重点:page.domainSpecificReview,当前与历史:page.currentAndHistory,权限:product.permission}})} data-drilldown-kind="source">口径与范围</button><button onClick={()=>onClientChange('desktop')}>进入专业工作区</button></div></div>
  <details className="management-scope-panel"><summary>合成范围 · 截至 {cut}<span>{complete?'本例必要来源已知':'必要来源缺项'} · 调整范围</span></summary><div className="management-scope"><div><span className="context-dot"/>合成企业范围 / 当前获权查询的候选视图</div><label>业务截至日<input type="date" value={cut} onChange={e=>setCut(e.target.value)}/></label><label>来源状态<select value={complete?'known':'incomplete'} onChange={e=>setComplete(e.target.value==='known')}><option value="known">已明确本例必要来源</option><option value="incomplete">必要来源缺项</option></select></label></div>
  <p className="muted">业务有效截止与当时所知截点分别固定。这里使用合成用例；更改日期不产生真实历史数据，也不扩大岗位权限。</p></details>
  <section className="card"><div className="section-head"><h2>从指标进入事实</h2><span className="pill">各自单位与粒度，不混算总分</span></div><div className="filterbar"><label>关注主题<select value={focus} onChange={e=>setFocus(e.target.value)}><option value="all">本工作区的示例主题</option>{available.map(([id,,name])=><option key={id} value={id}>{name}</option>)}</select></label></div><div className="management-metrics">{displayed.map(([id,column,title,unit,variant])=>{const r=product.reports.find(r=>r.reportId===id),d=reportDemo(r,variant,complete?'complete':'incomplete'),cell=d.cells.find(c=>c.key===column);return <button className={'management-metric '+(!complete?'uncertain':'')} key={id} onClick={()=>openReport?openReport({reportId:id,date:cut,scenario:complete?'complete':'incomplete',variant,origin:'经营管理视图'}):go('reports',id)}><span>{title}</span><strong>{complete?cell.value:'待补证'} <small>{complete?unit:''}</small></strong><p>{reportDescriptions[id]}</p><footer>{id} · 查看明细与来源 →</footer></button>})}</div>{!displayed.length&&<div className="empty-state">本例未铺开此工作区的个人、资金账户或专门明细。完整能力保留在原工作区，按当前用途取得相应读取权。</div>}<p className="footnote">余额不替用途许可；在外量为0不表示费用已结；成本草算与正式发布分开。个人工资、账户机密和私有回执没有因管理角色进入首页或普通AI。</p></section>
  <div className="two-column"><section className="card"><div className="section-head"><h2>先处理来源，再处理业务</h2><span className="pill">演示关注项</span></div>{[['PLN-02','模具资格待核','排程候选保留，交责任岗补真实资格依据。'],['WH-03','投影与流水截点不同','先追赶核对，不能直接记盘亏。'],['MGT-02','措施等待独立验证','措施已报完成仍需真实结果和独立验证。']].map(([id,title,desc])=><button className="management-issue" key={id} onClick={()=>go('workspace',id,{client:'desktop',panel:'tasks'})}><span className="issue-dot"/><div><strong>{title}</strong><p>{desc}</p><small>进入 {product.pages.find(p=>p.pageId===id)?.name}</small></div><b>→</b></button>)}</section><section className="card"><div className="section-head"><h2>把解释变成可追任务</h2></div><div className="management-loop">{[['发现','保原对象、范围与截止'],['核对','获准事实与有效规则'],['接责','计划发布与真实责任接收'],['处理','各领域原动作及回执'],['验证','独立验证与成效对照']].map(([a,b],i)=><div key={a}><b>{i+1}</b><div><strong>{a}</strong><p>{b}</p></div></div>)}</div><button onClick={()=>go('workspace','MGT-02',{client:'desktop',panel:'tasks'})}>查看跨域改进工作区</button><p className="footnote">经营建议不直接执行各域动作；交易记录不发起外部交易或付款。</p></section></div>
 </>;
}
