import {DesignTool} from '../../shared/DesignReviewTools';
import {cases as dispatchExamples} from '../dispatchCommitments/dispatchFixtures';
import OnDemandOriginal from './OnDemandOriginal';
import ExecutionLifecycle from './ExecutionLifecycle.jsx';
import {initialExecutionLifecycle,executionLifecycleReducer} from './executionLifecycleModel';
import React,{useState} from 'react';
import {useWorkspaceReducer,useWorkspaceSnapshot} from '../../shared/WorkspaceSession';
import {readLogin} from '../../shared/loginSession.js';
import {readReleasedProduction} from './productionReleasedHandoffModel';
import {initialSameOrderStart,sameOrderStartReducer,readSameOrderStart,sameOrderStartFrame} from './sameOrderStartModel';
import './productionSources.css';
import './sameOrderStart.css';
const at=x=>x?new Intl.DateTimeFormat('zh-CN',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date(x)):'时点未核齐';
const scenes=[['normal','当前现场依据完整'],['missing','完整现场来源未齐'],['qualification','实际员工资格失效'],['shift','实际员工不在当班'],['mold','实体模具未到位'],['placement','材料现场到位未知'],['quality','材料生产用途受限'],['customer','客户开工用途受限'],['period','业务期间关闭'],['occupied','资源有其他活跃占用'],['unobserved','当前现场认知未知'],['incompleteHolds','完整占用集合未齐'],['stale','现场观察已过期'],['changed','读取后现场版本变化']];
export default function SameOrderStart({productionSource,order,releaseLedger}){
 const inputState=useWorkspaceSnapshot('pln02-inputs:'+order),simulationState=useWorkspaceSnapshot('pln02-simulation:'+order),reviewState=useWorkspaceSnapshot('pln02-review:'+order),handoff=useWorkspaceSnapshot('pln03-released-handoffs:'+order),issueState=useWorkspaceSnapshot('pln03-material-issues:'+order);
 const released=readReleasedProduction({productionSource,releaseLedger,inputState,simulationState,reviewState}),context={released,handoff,issueState};
 const [s,dispatch]=useWorkspaceReducer('pln04-execution:'+order,sameOrderStartReducer,initialSameOrderStart),read=readSameOrderStart(context,s),fresh=s.read?.frame===sameOrderStartFrame(context,s),source=read.source,receipt=read.status==='started'?read.receipts.at(-1):null,send=a=>dispatch({...a,context});
 const [lifecycle,lifecycleDispatch]=useWorkspaceReducer('pln05-execution-lifecycle:'+order,executionLifecycleReducer,initialExecutionLifecycle);
 const plan=dispatchExamples.normal.assignments.rows,plan0=plan[0],hm=x=>at(x).slice(-5),live=source?.assignment,me=readLogin()?.person||'张工';
 const gear=['一号挤压机 / 6063实体模具','二号时效炉','包装工位 ×2'];
 const liveQty=live?.quantity?.value!=null?`${live.quantity.value} ${plan0.uom}`:`${plan0.planned_qty} ${plan0.uom}`;
 const liveSpan=live?`${hm(live.start)} — ${hm(live.end)}`:`${hm(plan0.starts_at)} — ${hm(plan0.ends_at)}`;
 const checked=!!source||!!receipt,heldCount=source?.resources?.length??receipt?.holds?.length;
 const prep=[
  {k:'设备',ok:checked,v:source?`${heldCount||0} 项现场占用已核`:`一号挤压机 · ${receipt?`${heldCount||0} 项实际占用`: '待核当前占用'}`},
  {k:'模具',ok:source?source.mold?.state==='ready':!!receipt,v:source?(source.mold?.state==='ready'?'已到位受领':'未到位'):(receipt?'受领与装模已核':'6063实体模具 · 待核受领与装模')},
  {k:'人员',ok:checked,v:source?`${source.employee?.displayName||''} · 挤压资格已核`:(receipt?'陈工 · 资格与班次已核':'陈工 · 挤压资格待核')},
  {k:'材料',ok:checked,v:source?`在手 ${source.custodyQuantity} 千克`:(receipt?`开工时在手 ${receipt.sourceBefore?.custodyQuantity??'—'} 千克`:'6063铝棒 320 千克 · 待核现场到位')},
  {k:'客户用途',ok:checked,v:source?(source.customerEligibility?.customerState==='eligible'?'生产开工可用':'受限'):(receipt?'开工时已核可用':'生产开工 · 待核')},
  {k:'业务期间',ok:checked,v:source?(source.period?.state==='open'?'当期开启':'当期关闭'):(receipt?'开工时当期开启':'2026-11 · 待核')}];
 const route=[
  {name:'排程释放',role:'计划岗',done:'原生产单、资源片与预约齐备，并有独立审核的释放回执。'},
  {name:'领料与接单',role:'仓储岗 · 现场班组',done:'实际领料回执、指定受领人、班组独立接收本单待办。'},
  {name:'开工核对',role:'现场记录岗',done:'班次资格、模具受领、材料到位与用途、完整占用与开工证据全部核齐。'},
  {name:'登记实际开工',role:'有权现场记录岗',done:'生成原执行、准备阶段与完整实际占用；未知只查原编号。'},
  {name:'阶段与结束',role:'现场记录岗',done:'阶段变更、作业结束、逐项占用清空各自留原证据；结束不自动清占用。'}];
 return <main className="sources-workspace same-order-start"><header className="sources-heading"><div><p className="sources-eyebrow">本会话原安排 · 现场执行</p><h1>{receipt?'本单现场执行':'本单现场开工'}</h1><div className="ui-panel"><div className="ui-panel-head"><h2>现场能改什么、不能改什么</h2><span>2 条</span></div><div className="start-scope"><div><p className="start-scope-head">本页能改</p><ul><li>实际开工时刻与登记说明</li><li>作业阶段（准备 / 生产 / 停留）</li><li>作业结束与逐项占用清空</li></ul></div><div><p className="start-scope-head is-no">本页不能改</p><ul><li>计划数量、计划时段与资源预约</li><li>仓储实际领料量</li><li>产量、物料耗用与工资（由报工另办）</li></ul></div></div><DesignTool title="现场业务时点"><p>本地合成业务时点为11月2日，不代表真实未来作业或真实服务已发生。</p></DesignTool></div></div><DesignTool title="本单现场来源范围"><p>本地合成实际安排、领料与现场条件，不连接正式MES或设备。</p></DesignTool></header><section className="surface start-review" aria-label="现场生产安排">
 <div className="sources-section-heading"><div><h2>现场生产安排</h2><p>本单三道工序、资源与人员准备一次看全；开工前按实际观察逐项核对。</p></div><span className="sources-state">{receipt?'已登记开工':source?'现场已核对':'待核对现场'}</span></div>
 <dl className="start-facts">
  <div><dt>生产单</dt><dd>{plan0.order} · {plan0.product}</dd></div>
  <div><dt>计划数量</dt><dd>{liveQty}</dd></div>
  <div><dt>计划时段</dt><dd>{liveSpan}</dd></div>
  <div><dt>记录人</dt><dd>{me} · 现场记录岗</dd></div>
  <div><dt>实际作业人</dt><dd>{source?.employee?.displayName||'陈工 · 挤压'}</dd></div>
  <div><dt>开工状态</dt><dd>{receipt?`已登记 · ${at(receipt.business?.payload?.startedAt||s.startedAt)}`:'未登记'}</dd></div>
 </dl>
 <div className="start-review-scroll"><table className="start-plan-table">
  <thead><tr><th>工序</th><th>车间</th><th>计划数量</th><th>计划时段</th><th>设备 / 工装</th><th>材料</th><th>状态</th></tr></thead>
  <tbody>{plan.map((p,i)=>{const cur=i===0,done=cur&&!!receipt,ready=cur&&!!source;return <tr key={p.id} className={cur?'is-current':''}>
   <td><strong>{cur&&live?live.name:p.operation}</strong>{cur&&<small>本单首道</small>}</td>
   <td>{p.workshop}</td>
   <td>{cur&&live?.quantity?.value!=null?`${live.quantity.value} ${p.uom}`:`${p.planned_qty} ${p.uom}`}</td>
   <td>{cur&&live?`${hm(live.start)} — ${hm(live.end)}`:`${hm(p.starts_at)} — ${hm(p.ends_at)}`}</td>
   <td>{gear[i]||'—'}</td>
   <td>{p.requiredMaterial?`6063铝棒 ${p.requiredMaterial} 千克`:'—'}</td>
   <td><span className={'start-tag '+(cur?(done?'is-done':ready?'is-ready':'is-todo'):'is-idle')}>{cur?(done?'已登记开工':ready?'已核对':'待核对'):'未开始'}</span></td>
  </tr>})}</tbody></table></div>
 <div className="start-prep"><p className="start-prep-head">开工前准备 · 6 项<span>{prep.filter(x=>x.ok).length}/6 已核对</span></p>
  <ul className="start-prep-list">{prep.map(x=><li key={x.k} className={x.ok?'is-ok':''}><span className="start-prep-k">{x.k}</span><span className="start-prep-v">{x.v}</span><span className="start-prep-s">{x.ok?'已核对':'待核对'}</span></li>)}</ul>
 </div>
 <p className="start-scope-note">工序与资源预约来自本单排程释放；现场状态以核对时的实际观察为准，未核项不计为可开工。</p>
 <a href="#dispatch-commitments">查看派工接收 →</a>
</section>
<div className="surface start-route"><div className="sources-section-heading"><div><h2>办理路线</h2><p>五步分工：前一步的完成标志，就是后一步的起点。</p></div><span className="sources-state">5 步</span></div>
 <ol className="start-route-list">{route.map((r,i)=><li key={r.name}><span className="start-route-no">{i+1}</span><div><strong>{r.name}</strong><small>{r.role}</small><p>{r.done}</p></div></li>)}</ol></div>
 <section className="surface"><div className="sources-section-heading"><h2>{receipt?'首次开工原件':source?'挤压准备开工':'核对本单现场安排'}</h2><span className="sources-state">{s.pending?'原开工结果待核':receipt?'首次开工已登记':s.receipts.length?'原开工已登记 · 当前读取待核':'待核现场实际条件'}</span></div>{receipt?<p>原开工记录岗：{receipt.recordedBy?.displayName||'姓名未提供'} · 原实际作业员工：{receipt.sourceBefore?.employee?.displayName||'姓名未提供'}。原开工时材料保管人：陈领料；当前在手与后续耗用另核。</p>:source?<p>记录岗：{source.actor?.displayName||'姓名待核'} · 实际作业员工：{source.employee?.displayName||'姓名待核'}。本单原受领的材料保管人：陈领料；开工不转移或耗用材料。</p>:<p>实际作业员工、记录岗与材料保管责任尚待核对；岗位视图不代人员身份或本单受领。</p>}<DesignTool title="开工当前条件与权限"><div className="ui-panel"><div className="ui-panel-head"><h2>{receipt?'核首次开工时条件（原件）':'核对本次现场条件与权限'}</h2><span>条件与权限</span></div><label>现场当前条件<select value={s.scenario} disabled={!!s.pending} onChange={e=>send({type:'CURRENT',scenario:e.target.value})}>{scenes.map(([k,n])=><option key={k} value={k}>{n}</option>)}</select></label><label>现场记录业务时点<input type="datetime-local" value={s.clock.slice(0,16)} disabled={!!s.pending} onChange={e=>send({type:'CURRENT',clock:e.target.value+':00+08:00'})}/></label>{[['canRead','读取本单现场与原开工回执'],['canStart','登记本单实际开工']].map(([k,n])=><label className="sources-confirm" key={k}><input type="checkbox" checked={s[k]} onChange={e=>send({type:'CURRENT',[k]:e.target.checked})}/>{n}</label>)}</div></DesignTool>
 {!s.canRead?<p className="sources-alert" role="status">当前无权读取现场与原执行，保留原编号与占用事实；恢复后核原回执，不重新开工。</p>:s.pending?<div className="sources-alert" role="status"><h3>本次开工结果尚未确定</h3><p>原编号 {s.pending.key}；请按此编号查询结果，核定前不要再次登记开工。</p><div className="sources-actions"><button className="button primary" onClick={()=>send({type:'QUERY',completed:true})}>查询原开工结果</button><DesignTool title="现场原结果查询分支"><button className="button" onClick={()=>send({type:'QUERY',completed:false})}>查原开工：仍未确定</button><button className="button primary" onClick={()=>send({type:'QUERY',completed:true})}>查原开工：取得确定回执</button></DesignTool></div></div> :receipt?<><p>原开始 {at(receipt.execution.startedAt)}，原实际作业员工陈工；原开工没有新增领料、报工或工资。后续阶段、结束与实际占用统一在下方办理。</p><OnDemandOriginal label="核本单首次开工原回执（保持原时点）" value={receipt}/></>:<>
 {read.status!=='ready'?<div className="sources-alert" role="status"><h3>开工前仍需处理</h3>{read.issues?.map(x=><p key={x}>{x}</p>)}<details className="start-task-detail"><summary><span><small>生产单与现场安排</small><strong>查看待核资料</strong></span><span>展开 ›</span></summary><div><p>当前无法确认本单完整现场安排，请按以下资料分别核对。</p><ul>{read.issues?.length?read.issues.map(x=><li key={x}>{x}</li>):<li>生产单、工序安排及现场条件待核。</li>}</ul><a href="#production-sources">查看生产来源</a><span> · </span><a href="#production-plan-intake">查看生产单排程</a></div></details><a className="button" href="#dispatch-commitments">回本单派工接收核原件</a></div>:<><dl className="facts sources-facts"><div><dt>本单安排</dt><dd>{source.assignment.name} · {source.assignment.quantity.value}支</dd></div><div><dt>原计划时段</dt><dd>{at(source.assignment.start)}—{at(source.assignment.end)}</dd></div><div><dt>当前实际员工</dt><dd>{source.employee.displayName} · 当班且挤压资格有效</dd></div><div><dt>实体模具</dt><dd>在机到位 · 原受领与观察已核</dd></div><div><dt>本工序实际材料</dt><dd>{source.custodyQuantity}千克 · 准确32根到位且用途有效</dd></div><div><dt>当前仓内库存</dt><dd>{source.warehouseQuantity}千克 · 开工不再扣库</dd></div></dl><div className="start-holds">{source.resources.map(r=><article key={r.id}><h3>{r.name}</h3><p>当前现场已确认空闲，完整活跃占用为0；本单原预约和资源片已核。</p><small>现场观察 {at(r.actualState.observedAt)}</small></article>)}</div><p>这是11月2日新读取的现场原件，不沿用10月26日冻结时的资格、材料到位或空闲认知。</p></>}
 <label>本次登记原因<textarea maxLength={2000} disabled={read.status!=='ready'} value={s.reason} onChange={e=>send({type:'CURRENT',reason:e.target.value})}/></label><div className="sources-actions"><button className="button" disabled={read.status!=='ready'} onClick={()=>send({type:'READ'})}>核本单完整现场原件</button></div><label className="sources-confirm"><input type="checkbox" checked={s.ack} disabled={!fresh||read.status!=='ready'||!s.canStart} onChange={e=>send({type:'ACK',value:e.target.checked})}/>确认按原现场证据登记准备开工；不发机器指令、不领料、不报工</label><div className="sources-actions"><button className="button primary" disabled={!fresh||!s.ack||!s.canStart||read.status!=='ready'} onClick={()=>send({type:'START'})}>登记本单实际准备开工</button><DesignTool title="现场原结果未知注入"><button className="button" disabled={!fresh||!s.ack||!s.canStart||read.status!=='ready'} onClick={()=>send({type:'START',unknown:true})}>模拟开工后结果未知</button></DesignTool></div>{source&&<OnDemandOriginal label="核原派工资源片、当前现场与实际材料来源" value={source}/>}
 </>}{s.error&&<p className="sources-alert" role="alert">{s.error}</p>}</section>{receipt&&s.canRead&&!s.pending&&<ExecutionLifecycle start={receipt} state={lifecycle} dispatch={lifecycleDispatch}/>}</main>;
}
