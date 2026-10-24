import React,{useState} from 'react';
import {navigate} from './router';
import {returnStoryCases,returnStoryPurposes,returnStoryReview,returnStorySources} from './return-story-review';
const qty=n=>n===null?'未知 / 原键核对':n+' 件';
export function ReturnJourneyReview({source,initialOpen=false,initialCase='partial_sources',initialPurpose='rework'}){
 const [open,setOpen]=useState(initialOpen),[caseId,setCase]=useState(initialCase),[purpose,setPurpose]=useState(initialPurpose);
 const d=returnStoryReview(caseId,purpose);
 return <section className="card return-story" aria-label="退货四阶段与后继责任教学">
  <div className="section-head"><div><p className="eyebrow">RETURN ≠ REFUND</p><h2>货退回了，哪些责任还没有完成</h2></div><button aria-expanded={open} onClick={()=>setOpen(!open)}>{open?'收起退货分支':'展开退货分支'}</button></div>
  <p className="section-intro">把许可、真实实收、数量来源、质量权利与实际处置分开看；再交给商业和资金责任岗。</p>
  {open&&<>
   <div className="notice"><strong>接1000件订单的正常发完分支 · 新增合成教学截点</strong><p>原54例两批实际发运600/400共1000件。本轮扩展：从首批退回40件，许可上限50件，处置示意30件。50/40/30及分类20/10等数值是本轮合成，不是54原文参数；不继承前面未知分支，也不与工作区其它演示单据混用。本例只按件核算，不推定重量、支数等其它量纲。</p></div>
   <div className="filterbar"><label>退货教学截点<select value={d.scenario} onChange={e=>setCase(e.target.value)}>{returnStoryCases.map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label>{['decision','applied'].includes(d.scenario)&&<label>本例处置去向<select value={d.purpose} onChange={e=>setPurpose(e.target.value)}>{returnStoryPurposes.map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label>}<button onClick={()=>source({title:'客户实收、来源和隔离协议',reference:returnStorySources.protocol,content:{说明:'353客户实收与原量来源/quality两轴，pending不能伪造原业务来源；补源不再次出入库或消费授权',示例:'本页50/40/30为新合成，仅沿原守恒责任解释'}})} data-drilldown-kind="source">原量与权利依据</button></div>
   <p className="footnote">①批准与②实收独立；③是本次实收的来源/权利视角，已知分配随实际接收一次记录；④再负责后续去向。箭头不自动触发下一步。</p>
   <div className="return-stage-map" aria-label="许可实收与处置分层图">
    {[['① 有限许可',qty(d.authorization),'批准不搬货；本例原通知实际履行600保留'],['② 现场与正式登记','观察 '+qty(d.observed),'正式实收 '+qty(d.actual)],['③ 两种来源轴','数量：'+({complete:'已核齐',pending:'待补',unknown:'未知',not_received:'尚未接收'}[d.quantityState]),'质量：'+({resolved:'已核原归属',pending:'权利待核',unknown:'结果未知',not_received:'尚未接收'}[d.qualityState])],['④ 实际处置',d.scenario==='unknown'?'尚未推进':qty(d.disposed),'未处置 '+qty(d.undisposed)]].map(([label,value,note],i)=><div key={label}><small>{label}</small><strong>{value}</strong><p>{note}</p>{i<3&&<span className="return-stage-arrow" aria-hidden="true">→</span>}</div>)}
   </div>
   <div className="return-axes">
    <section aria-label="实退数量来源轴"><h3>量已收回，不代表分类已经齐</h3><p>下面只分类这笔实退量；“已签收来源”不是客户历史总签收量。缺签收记录不能推成未签收。</p><div className="return-source-bars">
     {[['accepted','已签收来源退回'],['unreceived','有据未签/拒收来源退回'],['pending','数量来源待核']].map(([id,label])=><div key={id} className={id}><small>{label}</small><strong>{qty(d.sources[id])}</strong>{d.sources[id]!==null&&d.actual>0&&<span className="return-source-meter" aria-hidden="true"><i style={{width:(d.sources[id]/d.actual*100)+'%'}}/></span>}</div>)}
    </div><p className="footnote">{d.actual===null?'只知现场观察40，本次正式实收/分配结果未知，不把三类补0。':d.actual===0?'本例尚未接收，三类0仅限这一未发生的教学分量。':d.sources.accepted+'＋'+d.sources.unreceived+'＋'+d.sources.pending+'＝'+d.actual+' 件；待核量是已知实退总量中的未归属部分，不是凭缺失记录猜一种签收。'}</p><p className="footnote">分类完整还须真实签收/拒收证据、原交付范围和剩余额度已核齐；不能只凭合计40或几项已填就判已核齐。</p></section>
    <section aria-label="原质量权利与处置轴"><h3>质量归属齐，也不自动普通放行</h3><p>{d.qualityDescription}</p><div className="return-quality-state"><small>原质量归属</small><strong>{d.qualityState==='resolved'?'本例已核 '+qty(d.qualityKnownQuantity):d.qualityState==='pending'?'待核 / 不造原权利':d.qualityState==='unknown'?'结果未知':'尚未接收'}</strong></div><p>{d.dispositionDescription}</p>{['decision','applied'].includes(d.scenario)&&<div className="notice"><strong>{d.purposeLabel} · 已批 {qty(d.approved)} / 已执行 {qty(d.disposed)}</strong><p>{d.limitation}</p>{d.purpose==='restricted_use'&&<p>本例获准客户：客户A（教学名，非真实ID）。其它客户和用途另核，不能从这里签发普遍许可。</p>}</div>}<button onClick={()=>source({title:'现行客户退货三个阶段',reference:returnStorySources.current,content:{章节:'第5节客户退货三项及通知六项；第4节return_disposition_allocation职责',边界:'处置不再收货，客户实退不冲掉原notice实发；原质量权利和当前hold/用途分别核'}})} data-drilldown-kind="source">当前处置与通知责任</button></section>
   </div>
   <section className="return-accounting" aria-label="退货入库与后继责任分开"><h3>不把同一批40件算成40＋30</h3><div className="return-metrics">
    {[
     ['原实退入库量',qty(d.originalReturnStockCredit),'只计算原实际隔离接收，不把后续库内移动再算成一次退货'],
     ['原许可已履行 / 剩余',d.authorizationUse===null?'履行与剩余均待原回执核对':qty(d.authorizationUse)+' / '+qty(d.authorizationRemaining),'处置不再消费原授权；真实全部履行与到期另核'],
     ['处置造成的第二次实退',qty(d.secondActualReturn),'已处置30是原40的去向，不再收30'],
     ['原通知已实际履行',qty(d.baseline.originalFirstShipment),'保留600，不因实退40改为560或恢复旧许可']
    ].map(([label,value,note])=><div key={label}><small>{label}</small><strong>{value}</strong><p>{note}</p></div>)}
   </div><div className="return-downstream"><div><strong>合同可交与新通知</strong><p>按合同、退货事实和受准政策另核。退货不自动重开原订单额度，也不复活旧通知。</p></div><div><strong>价税、债务与贷项</strong><p>原结算历史保留；退回量不自动变成贷项或减应收。按真实来源、价税和期间另处理。</p></div><div><strong>退款、原款与核销</strong><p>退款须真实独立资金事实与原用途处理；退货成功不表示已退款，也不删除原款或核销历史。</p></div></div></section>
   <div className="filterbar"><button onClick={()=>navigate('workspace','WH-05')} data-drilldown-kind="navigation">进入退货与物流岗位</button><button onClick={()=>navigate('workspace','QLT-03')} data-drilldown-kind="navigation">进入质量处置岗位</button><button onClick={()=>navigate('workspace','FIN-01')} data-drilldown-kind="navigation">进入结算来源岗位</button><button onClick={()=>navigate('workspace','FIN-04')} data-drilldown-kind="navigation">进入实际资金岗位</button><button onClick={()=>source({title:'处置实际输入的三个受控去向',reference:returnStorySources.input,content:{purpose:['rework','restricted_use','scrap'],说明:'受限使用必须真实customerId，其它两类不得夹带；图不新增restock或通用恢复按钮'}})} data-drilldown-kind="source">准确处置去向与条件</button></div>
   <p className="footnote">切换只读教学截点，不执行接收/补源/处置或退款。补源是原量来源/权利的追加职责，不再次入库；此图不另造人工命令按钮。现场实际存在与正式提交结果分开，unknown查原键；本例不代表全部退货/供应商退库、完整跨域纠正或运行验收。</p>
  </>}
 </section>;
}
