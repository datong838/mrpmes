import React, { useState } from 'react';
import './orderChangeHandoff.css';

const steps = [
 {id:'sales',title:'销售确认变更',role:'销售跟单',status:'待核对客户要求',description:'查看客户提出的订单数量或交期变化，整理需工程和计划核对的内容。',next:'明确客户要求后交工程查看相关资料。',href:'#order-change-preview',action:'查看订单变更',extraHref:'#order-change-scope-demo',extraAction:'查看变更范围'},
 {id:'engineering',title:'工程核对资料',role:'工程技术',status:'待核对规格与工艺',description:'查看变更是否涉及产品规格、图纸或工艺资料，并记录需要进一步核对的事项。',next:'将资料核对情况交计划岗位查看。',href:'#engineering-journey',action:'查看工程跟进',extraHref:'#spec-entry-demo',extraAction:'查看产品规格填写'},
 {id:'planning',title:'计划核对安排',role:'生产计划',status:'待核对生产安排',description:'根据变更内容核对材料、设备与生产安排；当前页面不改变既有计划。',next:'汇总影响后交销售继续与客户沟通。',href:'#planning-journey',action:'查看计划跟进',extraHref:'#schedule-review-demo',extraAction:'查看排程方案'},
];
const checks = {
 sales: ['核对客户要求的交期和数量', '整理客户确认待办，交工程与计划核对'],
 engineering: ['核对图纸、规格及工艺资料', '记录需进一步确认的资料版本'],
 planning: ['核对材料、设备与生产安排', '整理交期影响并反馈销售'],
};
import BatchBranchBlock from '../orderJourney/orderBatchBranch';
export default function OrderChangeHandoff({onBack}){return <main className="qj-page"><header className="qj-page-head"><div><p>销售订单 / 变更交接</p><h1>订单变更交接 · 批次明细</h1><span className="qj-badge" data-tone="warning">订单 XS-2026-018 · 4 条异常分支 · 共 20 吨</span></div><a className="qj-btn" href="#order-journey">返回订单跟进</a></header><BatchBranchBlock title="批次明细表" focus="cancel"/></main>;}
function __LegacyOrderChangeHandoff({onBack}) {
  const [selected,setSelected]=useState(steps[0].id);
  const [notes,setNotes]=useState({});
  const [preview,setPreview]=useState({});
  const current=steps.find(item=>item.id===selected);
  return <main className="order-change-handoff"><header className="och-head"><div><p>协同工作 / 订单变更</p><h1>订单变更跨岗跟进</h1><span>销售、工程与计划分别查看变更资料及待办。</span></div><button type="button" onClick={()=>onBack?onBack():window.location.hash='#collaboration'}>返回跨岗协同</button></header>
    <p className="och-notice">评审样例 · 各工作区资料独立，进入后请重新选择单据。</p>
    <section className="och-order" aria-label="订单变更资料"><div><span>订单</span><strong>XS-2026-018</strong><small>参考独立对照</small></div><div><span>订单总量</span><strong>20 吨</strong><small>第一批 12 吨已发</small></div><div><span>第二批</span><strong>8 吨待安排</strong><small>交期调整待客户确认</small></div><div><span>跟进状态</span><strong>{current.status}</strong><small>当前岗位：{current.role}</small></div></section><div className="och-layout"><section className="och-list" aria-label="选择责任岗位"><h2>责任岗位</h2>{steps.map((item,index)=><button className="och-step" type="button" key={item.id} aria-pressed={item.id===selected} onClick={()=>{setSelected(item.id);if(window.matchMedia("(max-width: 700px)").matches)requestAnimationFrame(()=>document.getElementById("change-handoff-detail")?.scrollIntoView({behavior:"smooth",block:"start"}));}}><span className="och-number">{index+1}</span><span><strong>{item.title}</strong><small>{item.role} · {item.status}</small></span><span className="och-arrow" aria-hidden="true">›</span></button>)}</section>
    <section id="change-handoff-detail" className="och-detail"><div className="och-detail-head"><span>岗位待办</span><span className="och-status">{current.status}</span></div><h2>{current.title}</h2><p>{current.description}</p><dl><div><dt>责任岗位</dt><dd>{current.role}</dd></div><div><dt>下一步</dt><dd>{current.next}</dd></div><div><dt>进入后</dt><dd>在对应页面重新选择单据或对照资料</dd></div></dl><details className="och-checks"><summary>查看{current.role}核对事项</summary><ul>{checks[current.id].map(item=><li key={item}>{item}</li>)}</ul></details><div className="och-feedback"><label htmlFor="och-note">{current.role}待核反馈</label><textarea id="och-note" rows="3" placeholder="填写需要交接的事项" value={notes[current.id] || ''} onChange={event=>setNotes({...notes,[current.id]:event.target.value})}/><button type="button" onClick={()=>setPreview({...preview,[current.id]:true})}>查看反馈草稿</button>{preview[current.id] && <p role="status"><strong>反馈草稿 · 未发送</strong><br/>{notes[current.id]?.trim() || '尚未填写待核事项'}</p>}</div><a className="och-primary" href={current.href}>{current.action} <span aria-hidden="true">→</span></a><div className="och-related"><strong>相关评审画面</strong><a href={current.extraHref}>{current.extraAction} →</a></div><p className="och-foot">独立本地对照；切换查看不会发送消息或修改订单、工程资料和计划。</p></section></div>
  </main>;
}
