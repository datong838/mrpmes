import React,{useState} from 'react';
import './orderBatchReviewDemo.css';

const batches=[{id:'first',name:'第一批',quantity:'12 吨',status:'已发货',date:'2026-11-18',next:'仓储发货核对第一批 12 吨的发货单，物流核对运输交接与签收资料。'},{id:'second',name:'第二批',quantity:'8 吨',status:'待安排',date:'待客户确认',next:'销售跟单与客户核对第二批 8 吨交期，仓储发货核对待发库存后再安排发货。'}];
const checks={first:[{name:'发货资料',detail:'订单 XS-2026-018 第一批 12 吨已发，仓储发货查看发货单与实际出库资料。',href:'#shipping',link:'查看发货单'},{name:'运输交接',detail:'物流调度核对第一批 12 吨的运单、车辆和交接记录；签收情况需另行查看。',href:'#transport-delivery',link:'查看运输交付'}],second:[{name:'交期与数量',detail:'订单 XS-2026-018 第二批 8 吨待安排，销售跟单先与客户核对交期。',href:'#sales-orders',link:'查看销售订单'},{name:'仓储准备',detail:'仓储发货核对第二批 8 吨待发产品及可供发货库存，按本批单据办理。',href:'#shipping',link:'查看仓储发货'},{name:'运输安排',detail:'物流调度核对第二批 8 吨的车辆与运输安排；当前批次尚待安排。',href:'#transport-delivery',link:'查看运输交付'}]};
const branchCases=[{id:'short',label:'① 首批少交',no:'XS-2026-018-B1',qty:'计划 12 吨 / 实交 9 吨',date:'2026-11-18',status:'少交 3 吨 · 待补交',actions:'确认实交 9 吨；尾批排 11 吨；按实交结算',owner:'销售跟单 → 仓储发货'},{id:'delay',label:'② 尾批延期',no:'XS-2026-018-B2',qty:'计划 8 吨 / 实交 0 吨',date:'2026-12-05（原 11-28）',status:'客户改期 · 待确认',actions:'登记改期；重排 12-05；保留原价',owner:'销售跟单 → 生产计划'},{id:'diff',label:'③ 分批差异待核',no:'XS-2026-018-B2',qty:'计划 8 吨 / 实收 7.6 吨',date:'2026-11-28',status:'短少 0.4 吨 · 待核',actions:'暂缓结算；封存磅单；发起差异核对',owner:'仓储收货 → 质量/财务'},{id:'cancel',label:'④ 客户取消剩余批',no:'XS-2026-018-B3',qty:'计划 8 吨 / 实交 0 吨',date:'—',status:'余量待关闭 · 待回执',actions:'关闭余量；转库存或转他单；出具回执',owner:'销售跟单 → 计划/仓储'}];
function ObrTable(){
  const [sel,setSel]=React.useState('short');
  const [q,setQ]=React.useState('');
  const [st,setSt]=React.useState('全部状态');
  const tone={short:'warning',delay:'warning',diff:'danger',cancel:'info'};
  const rows=branchCases.filter(r=>(st==='全部状态'||r.status.includes(st))&&(!q.trim()||`${r.no}${r.label}${r.owner}${r.actions}`.includes(q.trim())));
  const cur=branchCases.find(r=>r.id===sel)||branchCases[0];
  return <main className="qj-page">
    <header className="qj-page-head">
      <div><p>销售订单 / 分批交付</p><h1>订单分批交付 · 批次明细</h1><span className="qj-badge" data-tone="warning">订单 XS-2026-018 · 4 条异常分支 · 共 20 吨</span></div>
      <a className="qj-btn" href="#order-journey">返回订单跟进</a>
    </header>
    <dl className="qj-fieldgrid qj-docmeta">
      <div><dt>订单号</dt><dd>XS-2026-018</dd></div>
      <div><dt>客户</dt><dd>华辰制造</dd></div>
      <div><dt>产品 / 总量</dt><dd>铝型材 A-01 · 20 吨</dd></div>
      <div><dt>交付进度</dt><dd>12 吨已发 / 8 吨待安排</dd></div>
    </dl>
    <div className="qj-filter">
      <label>批次号／责任岗<input value={q} onChange={e=>setQ(e.target.value)} placeholder="输入单号或岗位"/></label>
      <label>状态<select value={st} onChange={e=>setSt(e.target.value)}>{['全部状态','少交','改期','待核','待关闭'].map(s=><option key={s}>{s}</option>)}</select></label>
      <button type="button" onClick={()=>{setQ('');setSt('全部状态');}}>重置</button>
    </div>
    <div className="qj-titlebar"><h2>批次明细表</h2><span>共 {rows.length} 条 · 点选行查看办理详情</span></div>
    <div className="qj-table-wrap"><table className="qj-table">
      <thead><tr><th>批次号</th><th>计划 / 实交数量</th><th>交期</th><th>状态</th><th>允许动作</th><th>下一步责任岗</th><th>操作</th></tr></thead>
      <tbody>{rows.map(r=><tr key={r.id} data-selected={cur.id===r.id}>
        <td data-label="批次号"><strong>{r.no}</strong><small>{r.label}</small></td>
        <td data-label="计划 / 实交数量">{r.qty}</td>
        <td data-label="交期">{r.date}</td>
        <td data-label="状态"><span className="qj-badge" data-tone={tone[r.id]}>{r.status}</span></td>
        <td data-label="允许动作">{r.actions}</td>
        <td data-label="下一步责任岗">{r.owner}</td>
        <td data-label="操作"><button type="button" className="qj-link" onClick={()=>setSel(r.id)}>查看 →</button></td>
      </tr>)}</tbody>
      <tfoot><tr><td colSpan="4">合计</td><td colSpan="3">计划 20 吨 · 已交 12 吨</td></tr></tfoot>
    </table></div>
    {rows.length===0&&<p className="qj-empty">当前条件下没有批次。<button type="button" onClick={()=>{setQ('');setSt('全部状态');}}>清除条件</button>后查看全部 {branchCases.length} 条。</p>}
    <p className="qj-hint">分批 ≠ 拆单（批次不改原订单数量与条款） · 已交付 ≠ 已收款（发出只确认履约，到账另核） · 改期 ≠ 改价（交期变更不动单价） · 暂收 ≠ 已入库（差异待核前不更新库存用途）</p>
    <section className="qj-panel" aria-live="polite">
      <div className="qj-detail-head"><div><span className="qj-docno">{cur.no}</span><h2>{cur.label}</h2></div><span className="qj-badge" data-tone={tone[cur.id]}>{cur.status}</span></div>
      <dl className="qj-fieldgrid">
        <div><dt>计划 / 实交数量</dt><dd>{cur.qty}</dd></div>
        <div><dt>交期</dt><dd>{cur.date}</dd></div>
        <div><dt>允许动作</dt><dd>{cur.actions}</dd></div>
        <div><dt>下一步责任岗</dt><dd>{cur.owner}</dd></div>
        <div><dt>关联订单</dt><dd>XS-2026-018</dd></div>
        <div><dt>单据状态</dt><dd>待责任岗办理</dd></div>
      </dl>
      <footer className="qj-actions">
        <button type="button">保存草稿</button><button type="button">提交办理</button><button type="button">退回上一岗</button><button type="button">预览回执</button><button type="button" className="qj-primary">进入发货工作区 →</button>
      </footer>
    </section>
  </main>;
}
export default function OrderBatchReviewDemo(){return <ObrTable/>;}
function __LegacyOrderBatchReviewDemo(){const [selected,setSelected]=useState('second');const [check,setCheck]=useState(0);const [branch,setBranch]=useState('short');const current=batches.find(batch=>batch.id===selected);const branchCase=branchCases.find(item=>item.id===branch)||branchCases[0];return <main className="obr-page"><header className="obr-head"><div><p>销售订单 / 交付核对</p><h1>订单分批交付核对</h1><span>按订单 XS-2026-018 选择批次，查看产品、数量、交期和交付状态。</span><p className="obr-state">当前状态：第一批 12 吨已发，第二批 8 吨待安排；下方四条异常分支按当前批次另行核对。</p></div><a href="#order-journey">返回订单跟进</a></header><p className="obr-note">以下为本地资料：订单 XS-2026-018 两批交期与交付状态为合成数据，不代表线上记录。第二批交期与发货准备待核。</p><section className="obr-summary"><div><span>订单</span><strong>XS-2026-018</strong><small>华辰制造</small></div><div><span>产品与数量</span><strong>铝型材 A-01 · 20 吨</strong><small>两批交付</small></div><div><span>交付进度</span><strong>12 吨已发 / 8 吨待安排</strong><small>两批合计 20 吨</small></div></section><section className="obr-branch" aria-label="分批交付异常分支"><header><div><h2>四条分批异常分支</h2><p>选择分支核对批次号、数量、交期、状态、允许动作与下一步责任岗。</p></div></header><div className="obr-branch-tabs" role="group" aria-label="选择异常分支">{branchCases.map(item=><button type="button" key={item.id} aria-pressed={branchCase.id===item.id} onClick={()=>setBranch(item.id)}>{item.label}</button>)}</div><article className="obr-branch-detail" aria-live="polite"><h3>{branchCase.label} · {branchCase.no}</h3><dl><div><dt>批次号</dt><dd>{branchCase.no}</dd></div><div><dt>数量</dt><dd>{branchCase.qty}</dd></div><div><dt>交期</dt><dd>{branchCase.date}</dd></div><div><dt>当前状态</dt><dd>{branchCase.status}</dd></div><div><dt>允许动作</dt><dd>{branchCase.actions}</dd></div><div><dt>下一步责任岗</dt><dd>{branchCase.owner}</dd></div></dl></article><div className="obr-boundary"><span><strong>分批 ≠ 拆单</strong>交付批次不改原订单数量与条款。</span><span><strong>已交付 ≠ 已收款</strong>发出只确认履约，到账另行核对。</span><span><strong>改期 ≠ 改价</strong>交期变更不动单价与结算金额。</span></div></section><details className="obr-card"><summary>对照两批交付资料</summary><table><thead><tr><th>批次</th><th>数量</th><th>状态</th><th>交期</th></tr></thead><tbody>{batches.map(batch=><tr key={batch.id}><th scope="row"><button type="button" className="obr-table-batch" aria-pressed={selected===batch.id} onClick={()=>{setSelected(batch.id);setCheck(0);requestAnimationFrame(()=>document.getElementById("batch-review-detail")?.scrollIntoView({behavior:"smooth",block:"start"}));}}>{batch.name} · 查看</button></th><td>{batch.quantity}</td><td>{batch.status}</td><td>{batch.date}</td></tr>)}</tbody></table></details><div className="obr-grid"><section className="obr-card"><h2>选择批次</h2><div className="obr-options" role="group" aria-label="选择交付批次">{batches.map(batch=><button key={batch.id} type="button" aria-pressed={selected===batch.id} onClick={()=>{setSelected(batch.id);setCheck(0);if(window.matchMedia("(max-width: 700px)").matches)requestAnimationFrame(()=>document.getElementById("batch-review-detail")?.scrollIntoView({behavior:"smooth",block:"start"}));}}><strong>{batch.name} · {batch.quantity}</strong><small>{batch.status} · 交期 {batch.date}</small></button>)}</div></section><section id="batch-review-detail" className="obr-card" aria-live="polite"><div className="obr-title"><h2>{current.name} · {current.quantity}</h2><span>{current.status}</span></div><dl><div><dt>订单</dt><dd>XS-2026-018</dd></div><div><dt>产品</dt><dd>铝型材 A-01</dd></div><div><dt>数量</dt><dd>{current.quantity}</dd></div><div><dt>交付状态</dt><dd>{current.status}</dd></div><div><dt>交期</dt><dd>{current.date}</dd></div><div><dt>待核事项</dt><dd>{current.next}</dd></div></dl><section className="obr-checks"><h3>交付准备核对</h3><div className="obr-check-tabs" role="group" aria-label="交付准备事项">{checks[selected].map((item,index)=><button type="button" key={item.name} aria-pressed={check===index} onClick={()=>setCheck(index)}>{item.name}</button>)}</div><div className="obr-check-detail" aria-live="polite"><strong>{checks[selected][check].name}</strong><p>{checks[selected][check].detail}</p><a href={checks[selected][check].href}>{checks[selected][check].link} →</a></div></section><div className="obr-links"><a href="#shipping">查看仓储发货</a><a href="#transport-delivery">查看运输交付</a><a href="#settlement-journey">查看结算跟进</a></div><small>本页汇总两批交付核对；各专业工作区按对应单据办理。</small></section></div></main>}
