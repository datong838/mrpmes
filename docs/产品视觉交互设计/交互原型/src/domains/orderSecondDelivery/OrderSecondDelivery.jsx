import React, { useState } from 'react';
import BatchBranchBlock from '../orderJourney/orderBatchBranch';
import './orderSecondDelivery.css';

const steps = [
 {id:'material',title:'材料待到',role:'采购员',status:'待确认到货时间',description:'订单 XS-2026-018 第二批 8 吨所需材料尚待到货，采购员需核对供应商最新到货安排。',next:'采购员确认到货时间后，通知生产计划与仓储发货核对第二批安排。',href:'#purchase-journey',action:'查看采购跟进',demoHref:'#purchase-delivery-demo',demoAction:'查看分批到货'},
 {id:'quality',title:'质量待核',role:'质量检验',status:'待查看检验情况',description:'第二批 8 吨相关材料的检验情况需质量检验另行核对，不能仅凭到货视为可用。',next:'质量检验在质量跟进中核对检验结果与后续处理，再通知仓储发货。',href:'#quality-journey',action:'查看质量跟进',demoHref:'#inspection-samples-demo',demoAction:'查看样品测量'},
 {id:'shipping',title:'发货安排',role:'仓储发货',status:'待核对发货条件',description:'订单 XS-2026-018 第二批 8 吨待安排，仓储发货需在材料到货与检验确认后核对发货准备。',next:'在发货工作区按本批发货单核对第二批 8 吨的发货安排。',href:'#shipping',action:'查看发货工作区',demoHref:'#mobile-pick-demo',demoAction:'查看移动拣货'},
];
function OsdTable(){
  const [sel,setSel]=React.useState('short'),[q,setQ]=React.useState('');
  const tone={short:'warning',delay:'warning',diff:'danger',cancel:'info'};
  const data=[
    {id:'short',no:'XS-2026-018-B1',label:'① 首批少交',plan:'计划 12 吨 / 实交 9 吨',due:'2026-11-18',status:'少交 3 吨 · 待补交',action:'确认实交 9 吨；尾批排 11 吨；按实交结算',owner:'销售跟单 → 仓储发货'},
    {id:'delay',no:'XS-2026-018-B2',label:'② 尾批延期',plan:'计划 8 吨 / 实交 0 吨',due:'2026-12-05（原 11-28）',status:'客户改期 · 待确认',action:'登记改期；重排 12-05；保留原价',owner:'销售跟单 → 生产计划'},
    {id:'diff',no:'XS-2026-018-B2-R',label:'③ 分批差异待核',plan:'计划 8 吨 / 实收 7.6 吨',due:'2026-11-28',status:'短少 0.4 吨 · 待核',action:'暂缓结算；封存磅单；发起差异核对',owner:'仓储收货 → 质量／财务'},
    {id:'cancel',no:'XS-2026-018-B3',label:'④ 客户取消剩余批',plan:'计划 8 吨 / 实交 0 吨',due:'—',status:'余量待关闭 · 待回执',action:'关闭余量；转库存或转他单；出具回执',owner:'销售跟单 → 计划／仓储'},
  ];
  const rows=data.filter(r=>!q.trim()||`${r.no}${r.label}${r.owner}${r.action}`.includes(q.trim())),cur=data.find(r=>r.id===sel)||data[0];
  return <main className="qj-page">
    <header className="qj-page-head"><div><p>销售订单 / 二次交付</p><h1>二次交付 · 批次明细</h1><span className="qj-badge" data-tone="warning">订单 XS-2026-018 · 4 条异常分支 · 共 20 吨</span></div><a className="qj-btn" href="#order-journey">返回订单跟进</a></header>
    <dl className="qj-fieldgrid qj-docmeta"><div><dt>订单号</dt><dd>XS-2026-018</dd></div><div><dt>客户</dt><dd>华辰制造</dd></div><div><dt>产品 / 总量</dt><dd>铝型材 A-01 · 20 吨</dd></div><div><dt>交付进度</dt><dd>12 吨已发 / 8 吨待安排</dd></div></dl>
    <div className="qj-filter"><label>批次号／责任岗<input value={q} onChange={e=>setQ(e.target.value)} placeholder="输入批次号或岗位"/></label><button type="button" onClick={()=>setQ('')}>重置</button></div>
    <div className="qj-titlebar"><h2>批次明细表</h2><span>共 {rows.length} 条 · 点选行查看办理详情</span></div>
    <div className="qj-table-wrap"><table className="qj-table"><thead><tr><th>批次号</th><th>计划 / 实交数量</th><th>交期</th><th>状态</th><th>允许动作</th><th>下一步责任岗</th><th>操作</th></tr></thead>
      <tbody>{rows.map(r=><tr key={r.id} data-selected={cur.id===r.id}><td data-label="批次号"><strong>{r.no}</strong><small>{r.label}</small></td><td data-label="计划 / 实交数量">{r.plan}</td><td data-label="交期">{r.due}</td><td data-label="状态"><span className="qj-badge" data-tone={tone[r.id]}>{r.status}</span></td><td data-label="允许动作">{r.action}</td><td data-label="下一步责任岗">{r.owner}</td><td data-label="操作"><button type="button" className="qj-link" onClick={()=>setSel(r.id)}>查看 →</button></td></tr>)}</tbody>
      <tfoot><tr><td colSpan="4">合计</td><td colSpan="3">计划 20 吨 · 已交 12 吨</td></tr></tfoot></table></div>
    {rows.length===0&&<p className="qj-empty">当前条件下没有批次。<button type="button" onClick={()=>setQ('')}>清除条件</button>后查看全部 {data.length} 条。</p>}
    <p className="qj-hint">分批 ≠ 拆单 · 已交付 ≠ 已收款 · 改期 ≠ 改价 · 暂收 ≠ 已入库（差异待核前不更新库存用途）</p>
    <section className="qj-panel" aria-live="polite"><div className="qj-detail-head"><div><span className="qj-docno">{cur.no}</span><h2>{cur.label}</h2></div><span className="qj-badge" data-tone={tone[cur.id]}>{cur.status}</span></div>
      <dl className="qj-fieldgrid"><div><dt>计划 / 实交数量</dt><dd>{cur.plan}</dd></div><div><dt>交期</dt><dd>{cur.due}</dd></div><div><dt>允许动作</dt><dd>{cur.action}</dd></div><div><dt>下一步责任岗</dt><dd>{cur.owner}</dd></div><div><dt>关联订单</dt><dd>XS-2026-018</dd></div><div><dt>单据状态</dt><dd>待责任岗办理</dd></div></dl>
      <footer className="qj-actions"><button type="button">保存草稿</button><button type="button">提交办理</button><button type="button">退回上一岗</button><button type="button">预览回执</button><button type="button" className="qj-primary">进入发货工作区 →</button></footer></section>
  </main>;
}
export default function OrderSecondDelivery({onBack}){return <OsdTable/>;}
function __LegacyOrderSecondDelivery({onBack}) {
  const [selected,setSelected]=useState(steps[0].id);
  const current=steps.find(item=>item.id===selected);
  return <main className="order-second-delivery"><header className="osd2-head"><div><p>订单跟进 / 交付准备</p><h1>第二批交付准备</h1><span>订单 XS-2026-018 · 总量 20 吨，第一批 12 吨已发，第二批 8 吨待安排。</span></div><button type="button" onClick={()=>onBack?onBack():window.location.hash='#order-journey'}>返回订单跟进</button></header>
    <p className="osd2-notice">以下为本地资料：订单 XS-2026-018 第二批 8 吨交付准备事项为合成数据，不代表线上记录。</p>
    <div className="osd2-layout"><section className="osd2-list" aria-label="选择责任岗位"><h2>第二批交付准备事项</h2>{steps.map((item,index)=><button className="osd2-step" type="button" key={item.id} aria-pressed={item.id===selected} onClick={()=>{setSelected(item.id);if(window.matchMedia("(max-width: 700px)").matches)requestAnimationFrame(()=>document.getElementById("second-delivery-detail")?.scrollIntoView({behavior:"smooth",block:"start"}));}}><span className="osd2-number">{index+1}</span><span><strong>{item.title}</strong><small>{item.role} · {item.status}</small></span><span className="osd2-arrow" aria-hidden="true">›</span></button>)}</section>
    <section id="second-delivery-detail" className="osd2-detail"><div className="osd2-detail-head"><span>当前岗位待办</span><span className="osd2-status">{current.status}</span></div><h2>{current.title}</h2><p>{current.description}</p><dl><div><dt>订单</dt><dd>XS-2026-018</dd></div><div><dt>待安排批次</dt><dd>第二批 · 8 吨</dd></div><div><dt>责任岗位</dt><dd>{current.role}</dd></div><div><dt>下一步</dt><dd>{current.next}</dd></div><div><dt>办理方式</dt><dd>按本岗位单据继续核对</dd></div></dl><a className="osd2-primary" href={current.href}>{current.action} <span aria-hidden="true">→</span></a><a className="osd2-demo-link" href={current.demoHref}>{current.demoAction} <span aria-hidden="true">→</span></a><p className="osd2-foot">各岗位按本岗位单据办理；查看准备说明不安排发货，也不改变订单状态。</p></section></div>
    <BatchBranchBlock focus="delay" note="第二批 8 吨是否按期发出，取决于这四条批次分支的当前状态。下面按批次列出各分支的数量、交期、允许动作与下一步责任岗。" />
  </main>;
}
