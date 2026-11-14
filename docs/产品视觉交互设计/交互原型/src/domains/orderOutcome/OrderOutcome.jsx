import React from 'react';
import {useWorkspaceState} from '../../shared/WorkspaceSession';
import '../orderJourney/orderJourney.css';
import './orderOutcome.css';
const views=[
 {id:'partial',name:'部分完成',title:'第一批已发，第二批待安排',state:'部分完成',facts:[['第一批','12 吨 · 已发出'],['第二批','8 吨 · 待安排'],['下一步','仓储发货核对并安排第二批']],note:'发出后运输与签收仍需物流跟进。'},
 {id:'history',name:'查看历史',title:'查看本次交付记录',state:'历史记录',facts:[['订单确认','20 吨 · 已确认'],['第一批发货','12 吨 · 已发出'],['第二批安排','8 吨 · 待安排']],note:'历史记录只供查看，不改变交付状态。'},
 {id:'unknown',name:'查询待确认',title:'第二批安排结果待确认',state:'待确认',facts:[['待确认事项','第二批 8 吨的安排结果'],['当前结果','尚未确认'],['下一步','由仓储发货查询原安排记录']],note:'这是独立的查询待确认情形，不代表已经安排或发出。'},
];
import BatchBranchBlock from '../orderJourney/orderBatchBranch';
export default function OrderOutcome({onOpen,onBack}){return <main className="qj-page"><header className="qj-page-head"><div><p>销售订单 / 交付结果</p><h1>订单交付结果 · 批次明细</h1><span className="qj-badge" data-tone="warning">订单 XS-2026-018 · 4 条异常分支 · 共 20 吨</span></div><a className="qj-btn" href="#order-journey">返回订单跟进</a></header><BatchBranchBlock title="批次明细表" focus="short"/></main>;}
function __LegacyOrderOutcome({onOpen,onBack}){
 const [selected,setSelected]=useWorkspaceState('order-outcome-selected','partial');
 const current=views.find(view=>view.id===selected)||views[0];
 return <main className="oj order-outcome"><header className="oj-header"><div><p>销售工作台 / 订单交付结果</p><h1>订单交付结果与历史</h1><span>评审样例 · 查看订单批次、历史和待确认事项。</span></div><button type="button" onClick={()=>onBack?onBack():(window.location.hash='#order-journey')}>返回订单跟进</button></header>
 <section className="oj-order" aria-label="订单交付概况"><div><span>销售订单</span><strong>XS-2026-018</strong><small>华辰制造 · 本地对照</small></div><div><span>订单数量</span><strong>20 吨</strong><small>铝型材 A-01</small></div><div><span>第一批</span><strong>12 吨</strong><small>已发出</small><button type="button" aria-pressed={selected==='history'} onClick={()=>setSelected('history')}>查看交付记录</button></div><div><span>第二批</span><strong>8 吨</strong><small>待安排</small><button type="button" aria-pressed={selected==='unknown'} onClick={()=>setSelected('unknown')}>查看待确认事项</button></div></section>
 <section className="oj-journey"><header><div><h2>查看交付情况</h2><p>选择一种情形查看结果与下一步。</p></div><span>本地对照 · 不产生业务结果</span></header><nav aria-label="交付对照情形">{views.map((view,index)=><button type="button" key={view.id} aria-pressed={current.id===view.id} onClick={()=>setSelected(view.id)}><b>0{index+1}</b><span><strong>{view.name}</strong><small>合成对照</small></span><em>{view.state}</em></button>)}</nav></section>
 <section className="oj-detail" aria-live="polite"><div><p className="oj-kicker">{current.state} · 对照</p><h2>{current.title}</h2><p>{current.note}</p><dl>{current.facts.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl><small>各情形为本地资料，与发货工作区单据尚未关联；进入后请重新选择单据。</small></div><a href="#shipping" onClick={()=>onOpen?.('shipping')}>进入发货工作区 <span aria-hidden="true">→</span></a></section></main>;
}
