import React, {useState} from 'react';
import {useWorkspaceState} from '../../shared/WorkspaceSession';
import './orderJourney.css';
const scenarios=[{id:'normal',name:'正常跟进',impact:'订单 XS-2026-018（铝型材 A-01，20 吨）按当前环节跟进；销售跟单确认交期后交生产计划排产。',owner:'销售跟单'},{id:'material',name:'物料不足',impact:'第二批 8 吨所需材料待到货；物料计划员核对供应商到货时间，计划日期需重新确认后再通知车间。',owner:'物料计划员'},{id:'quality',name:'质量待处理',impact:'第一批 12 吨相关检验记录待核对；质量负责人查看处理结果，交付安排暂缓。',owner:'质量负责人'},{id:'engineering',name:'工程资料变化',impact:'铝型材 A-01 规格与工艺资料有更新；产品工程师核对后交生产计划确认排产依据。',owner:'产品工程师'},{id:'partial',name:'分批完成',impact:'第一批 12 吨（¥ 222,000）已发出，第二批 8 吨（¥ 148,000）待安排；仓储发货核对第二批发货条件，销售跟单跟进客户交期。',owner:'仓储发货'},{id:'change',name:'订单调整待确认',impact:'第二批 8 吨的数量或交期拟调整，尚待华辰制造确认；销售跟单跟进确认结果，原安排继续保留。',owner:'销售跟单'}];
const steps=[
 {id:'order',number:'01',name:'订单确认',state:'已确认',owner:'销售跟单',title:'客户订单已确认',detail:'核对华辰制造订单 XS-2026-018：铝型材 A-01、20 吨、要求交期 11 月 28 日；销售跟单确认后交生产计划排产。',facts:[['订单数量','20 吨'],['要求交期','11 月 28 日'],['客户','华辰制造']],href:'#sales-orders',action:'进入销售订单'},
 {id:'plan',number:'02',name:'生产计划',state:'计划中',owner:'生产计划',title:'查看生产计划安排',detail:'查看生产单 MO-2026-018：计划 20 吨、11 月 15 日开工；生产计划确认物料与产能后交车间班组执行。',facts:[['计划数量','20 吨'],['计划日期','11 月 15 日'],['责任岗位','生产计划']],href:'#production-plan-intake',action:'进入生产计划'},
 {id:'production',number:'03',name:'生产执行',state:'待开始',owner:'车间班组',title:'查看生产与报工进度',detail:'查看生产单 MO-2026-018 的工序与报工记录：计划 20 吨，第一批 12 吨已完工报工；车间班组核对第二批 8 吨排产后再开工。',facts:[['计划数量','20 吨'],['已报工','待查看'],['责任岗位','车间班组']],href:'#reporting',action:'进入生产报工'},
 {id:'delivery',number:'04',name:'发货交付',state:'待安排',owner:'仓储发货',title:'查看发货准备情况',detail:'查看发货单与交付安排：第一批 12 吨已发出、由物流跟进签收，第二批 8 吨待条件确认后安排；仓储发货核对待发库存与发货单。',facts:[['订单数量','20 吨'],['发货数量','待查看'],['责任岗位','仓储发货']],href:'#shipping',action:'进入发货工作区'},
 {id:'settlement',number:'05',name:'结算收款',state:'待核对',owner:'财务结算',title:'查看分批交付与结算',detail:'按两批核对结算：第一批 12 吨 ¥ 222,000（已收 ¥ 100,000、待收 ¥ 122,000），第二批 8 吨 ¥ 148,000 待发货结算；财务结算核对应收与发票。',facts:[['第一批','12 吨已发出'],['第二批','8 吨待安排'],['责任岗位','财务结算']],href:'#order-settlement-demo',action:'核对分批结算'}
];
const batchBranches=[
 {id:'short',label:'① 首批少交',batch:'B1 / 第一批',plan:'12 吨',actual:'9 吨',due:'2026-11-18',status:'少交 3 吨 · 待补交',actions:'确认实交 9 吨；尾批排 11 吨；通知客户与财务按实交结算',owner:'销售跟单 → 仓储发货',next:'仓储核尾批库存，生产计划重排 3 吨；财务只按 9 吨确认已交付，不代表已收款。'},
 {id:'delay',label:'② 尾批延期',batch:'B2 / 第二批',plan:'8 吨',actual:'0 吨',due:'2026-12-05（原 11-28）',status:'客户改期 · 待确认',actions:'登记客户改期；按 12-05 重排；保留原单价',owner:'销售跟单 → 生产计划',next:'计划员按 12-05 重排，财务确认不改价；仓库不提前备发货单。'},
 {id:'diff',label:'③ 分批差异待核',batch:'B2 / 第二批',plan:'8 吨',actual:'7.6 吨',due:'2026-11-28',status:'实收短少 0.4 吨 · 待核',actions:'暂缓结算；封存磅单；发起差异核对',owner:'仓储收货 → 质量/财务',next:'仓储复磅并留存照片，质量确认退货或补发，财务暂不按 8 吨开票。'},
 {id:'cancel',label:'④ 客户取消剩余批',batch:'B3 / 尾批',plan:'8 吨',actual:'0 吨',due:'—',status:'余量待关闭 · 待回执',actions:'关闭余量；转库存或转他单；出具取消回执',owner:'销售跟单 → 生产计划/仓储',next:'计划员关闭 8 吨余量，仓储办理转库存，财务不确认未发生收入。'}
];
function OjTable(){
  const [sel,setSel]=React.useState('short');
  const [q,setQ]=React.useState('');
  const [st,setSt]=React.useState('全部状态');
  const tone={short:'warning',delay:'warning',diff:'danger',cancel:'info'};
  const data=[
    {id:'short',no:'XS-2026-018-B1',label:'① 首批少交',plan:'计划 12 吨 / 实交 9 吨',due:'2026-11-18',status:'少交 3 吨 · 待补交',action:'确认实交 9 吨；尾批排 11 吨；按实交结算',owner:'销售跟单 → 仓储发货'},
    {id:'delay',no:'XS-2026-018-B2',label:'② 尾批延期',plan:'计划 8 吨 / 实交 0 吨',due:'2026-12-05（原 11-28）',status:'客户改期 · 待确认',action:'登记改期；重排 12-05；保留原价',owner:'销售跟单 → 生产计划'},
    {id:'diff',no:'XS-2026-018-B2-R',label:'③ 分批差异待核',plan:'计划 8 吨 / 实收 7.6 吨',due:'2026-11-28',status:'短少 0.4 吨 · 待核',action:'暂缓结算；封存磅单；发起差异核对',owner:'仓储收货 → 质量／财务'},
    {id:'cancel',no:'XS-2026-018-B3',label:'④ 客户取消剩余批',plan:'计划 8 吨 / 实交 0 吨',due:'—',status:'余量待关闭 · 待回执',action:'关闭余量；转库存或转他单；出具回执',owner:'销售跟单 → 计划／仓储'},
  ];
  const rows=data.filter(r=>(st==='全部状态'||r.status.includes(st))&&(!q.trim()||`${r.no}${r.label}${r.owner}${r.action}`.includes(q.trim())));
  const cur=data.find(r=>r.id===sel)||data[0];
  return <main className="qj-page">
    <header className="qj-page-head">
      <div><p>销售订单 / 交付跟进</p><h1>订单交付跟进 · 批次明细</h1><span className="qj-badge" data-tone="warning">订单 XS-2026-018 · 4 条异常分支 · 共 20 吨</span></div>
      <a className="qj-btn" href="#workbench">返回我的工作</a>
    </header>
    <dl className="qj-fieldgrid qj-docmeta">
      <div><dt>订单号</dt><dd>XS-2026-018</dd></div>
      <div><dt>客户</dt><dd>华辰制造</dd></div>
      <div><dt>产品 / 总量</dt><dd>铝型材 A-01 · 20 吨</dd></div>
      <div><dt>交付进度</dt><dd>12 吨已发 / 8 吨待安排</dd></div>
    </dl>
    <div className="qj-filter">
      <label>批次号／责任岗<input value={q} onChange={e=>setQ(e.target.value)} placeholder="输入批次号或岗位"/></label>
      <label>状态<select value={st} onChange={e=>setSt(e.target.value)}>{['全部状态','少交','改期','待核','待关闭'].map(s=><option key={s}>{s}</option>)}</select></label>
      <button type="button" onClick={()=>{setQ('');setSt('全部状态');}}>重置</button>
    </div>
    <div className="qj-titlebar"><h2>批次明细表</h2><span>共 {rows.length} 条 · 点选行查看办理详情</span></div>
    <div className="qj-table-wrap"><table className="qj-table">
      <thead><tr><th>批次号</th><th>计划 / 实交数量</th><th>交期</th><th>状态</th><th>允许动作</th><th>下一步责任岗</th><th>操作</th></tr></thead>
      <tbody>{rows.map(r=><tr key={r.id} data-selected={cur.id===r.id}>
        <td data-label="批次号"><strong>{r.no}</strong><small>{r.label}</small></td>
        <td data-label="计划 / 实交数量">{r.plan}</td>
        <td data-label="交期">{r.due}</td>
        <td data-label="状态"><span className="qj-badge" data-tone={tone[r.id]}>{r.status}</span></td>
        <td data-label="允许动作">{r.action}</td>
        <td data-label="下一步责任岗">{r.owner}</td>
        <td data-label="操作"><button type="button" className="qj-link" onClick={()=>setSel(r.id)}>查看 →</button></td>
      </tr>)}</tbody>
      <tfoot><tr><td colSpan="4">合计</td><td colSpan="3">计划 20 吨 · 已交 12 吨</td></tr></tfoot>
    </table></div>
    {rows.length===0&&<p className="qj-empty">当前条件下没有批次。<button type="button" onClick={()=>{setQ('');setSt('全部状态');}}>清除条件</button>后查看全部 {data.length} 条。</p>}
    <p className="qj-hint">分批 ≠ 拆单（批次不改原订单数量与条款） · 已交付 ≠ 已收款（发出只确认履约，到账另核） · 改期 ≠ 改价（交期变更不动单价） · 暂收 ≠ 已入库（差异待核前不更新库存用途）</p>
    <section className="qj-panel" aria-live="polite">
      <div className="qj-detail-head"><div><span className="qj-docno">{cur.no}</span><h2>{cur.label}</h2></div><span className="qj-badge" data-tone={tone[cur.id]}>{cur.status}</span></div>
      <dl className="qj-fieldgrid">
        <div><dt>计划 / 实交数量</dt><dd>{cur.plan}</dd></div>
        <div><dt>交期</dt><dd>{cur.due}</dd></div>
        <div><dt>允许动作</dt><dd>{cur.action}</dd></div>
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
export default function OrderJourney({onOpen,onBack}){return <OjTable/>;}
function __LegacyOrderJourney({onOpen,onBack}){const [assistantOpen,setAssistantOpen]=useState(false),[question,setQuestion]=useState('@MES助理 订单分批交付情况如何？'),[asked,setAsked]=useState('');const [branchCase,setBranchCase]=useState('short');const [selected,setSelected]=useWorkspaceState('order-journey-selected','order'),[batch,setBatch]=useWorkspaceState('order-journey-batch','first'),[scenario,setScenario]=useWorkspaceState('order-journey-scenario','normal'),[draft,setDraft]=useWorkspaceState('order-journey-message-draft',''),[draftScenario,setDraftScenario]=useWorkspaceState('order-journey-message-scenario','');const selectedScenario=scenarios.find(item=>item.id===scenario)||scenarios[0];const currentBranch=batchBranches.find(item=>item.id===branchCase)||batchBranches[0];const current=steps.find(step=>step.id===selected)||steps[0];return <main className="oj"><header className="oj-header"><div><p>销售工作台 / 订单跟进</p><h1>销售订单跟进</h1><span>从订单确认到生产、发货和结算，查看各环节的任务。</span><p className="oj-state">当前状态：订单 XS-2026-018 共 20 吨，第一批 12 吨已发出、第二批 8 吨待安排；四条分批异常分支可在下方切换核对。</p></div><button type="button" onClick={()=>onBack?onBack():(window.location.hash='#workbench')}>返回我的工作</button></header>
 <p className="oj-demo-note">办理边界：订单 XS-2026-018 及两批交付、金额均为合成数据，不代表线上业务记录。</p>
 <section className="oj-order" aria-label="订单概况"><div><span>销售订单</span><strong>XS-2026-018</strong><small>华辰制造</small></div><div><span>产品</span><strong>铝型材 A-01</strong><small>按订单规格生产</small></div><div><span>订单数量</span><strong>20 吨</strong><small>要求交期 11 月 28 日</small></div><div><span>当前查看</span><strong>{current.name}</strong><small>{current.owner} · {current.state}</small></div></section>
 {false && (<section className="oj-assistant"><button type="button" className="oj-assistant-toggle" aria-expanded={assistantOpen} onClick={()=>setAssistantOpen(!assistantOpen)}>{assistantOpen?'收起 MES 助理':'向 MES 助理提问'} <span aria-hidden="true">{assistantOpen?'−':'+'}</span></button>{assistantOpen&&<div className="oj-assistant-panel"><header><div><strong>MES 助理</strong><p>当前订单 XS-2026-018 · 华辰制造</p></div><span>订单跟进</span></header><label htmlFor="oj-assistant-question">向助理提问</label><textarea id="oj-assistant-question" rows="2" value={question} onChange={event=>setQuestion(event.target.value)} placeholder="@MES助理 输入订单问题"/><button type="button" disabled={!question.trim()} onClick={()=>setAsked(question.trim())}>查看答复</button>{asked&&<article className="oj-assistant-answer" aria-live="polite"><p className="oj-assistant-question">{asked}</p>{asked==='@MES助理 订单分批交付情况如何？'?<><h3>订单分批交付情况</h3><p>以下为当前订单分批交付的核对结论，其他问题可在订单跟进中继续查看。</p><p><strong>结论：</strong>订单 20 吨，第一批 12 吨已发出，第二批 8 吨待安排。</p><dl><div><dt>依据</dt><dd>订单跟进页的分批交付资料</dd></div><div><dt>范围</dt><dd>订单 XS-2026-018，两批交付</dd></div><div><dt>截止</dt><dd>以当前页面展示为准，实际时间待核对</dd></div><div><dt>不确定项</dt><dd>第二批发货日期和实际签收情况待核对</dd></div><div><dt>下一步</dt><dd>仓储核对第二批发货安排，销售跟进客户交期。</dd></div></dl><details><summary>查看来源与版本</summary><p>订单跟进 · 分批交付资料（页面资料版本待核对）；进入发货工作区后按对应发货单核对。</p></details><small>答复依据页面中的分批资料，请结合订单和发货单核对。</small></>:<p>当前资料不足，暂无法分析这个问题。请核对订单资料，或询问“订单分批交付情况如何？”</p>}</article>}</div>}</section>)}
 <section className="oj-journey"><header><div><h2>订单办理进度</h2><p>按订单 XS-2026-018 选择环节，查看该环节的单据、责任岗位与下一步。</p></div><span>订单 XS-2026-018 · 销售 → 计划 → 生产 → 发货 → 结算</span></header><nav aria-label="订单办理环节">{steps.map(step=><button type="button" key={step.id} aria-pressed={current.id===step.id} onClick={()=>{setSelected(step.id);if(window.matchMedia("(max-width: 700px)").matches)requestAnimationFrame(()=>document.getElementById("order-journey-detail")?.scrollIntoView({behavior:"smooth",block:"start"}));}}><b>{step.number}</b><span><strong>{step.name}</strong><small>{step.owner}</small></span><em>{step.state}</em></button>)}</nav></section>
 <section className="oj-scenarios" aria-label="订单跟进情形"><h2>查看不同跟进情形</h2><p>按订单 XS-2026-018 两批交付，选择情形查看对当前环节的影响。</p><div role="group" aria-label="选择跟进情形">{scenarios.map(item=><button type="button" key={item.id} aria-pressed={selectedScenario.id===item.id} onClick={()=>setScenario(item.id)}>{item.name}</button>)}</div></section><section className="oj-branch" aria-label="分批交付四条异常分支"><header><div><h2>分批交付异常分支</h2><p>四种互斥情形，按当前批次核对；切换只改变本页查看，不修改订单或发货单。</p></div><span>订单 XS-2026-018 · 两批已排、尾批可关闭</span></header><div className="oj-branch-tabs" role="group" aria-label="选择分批异常分支">{batchBranches.map(item=><button type="button" key={item.id} aria-pressed={currentBranch.id===item.id} onClick={()=>setBranchCase(item.id)}>{item.label}</button>)}</div><article className="oj-branch-detail" aria-live="polite"><h3>{currentBranch.label} · {currentBranch.batch}</h3><dl><div><dt>批次号</dt><dd>XS-2026-018-{currentBranch.batch.startsWith('B1')?'B1':currentBranch.batch.startsWith('B2')?'B2':'B3'}</dd></div><div><dt>计划数量</dt><dd>{currentBranch.plan}</dd></div><div><dt>实交数量</dt><dd>{currentBranch.actual}</dd></div><div><dt>交期</dt><dd>{currentBranch.due}</dd></div><div><dt>当前状态</dt><dd>{currentBranch.status}</dd></div><div><dt>允许动作</dt><dd>{currentBranch.actions}</dd></div><div><dt>下一步责任岗</dt><dd>{currentBranch.owner}</dd></div></dl><p className="oj-branch-next"><strong>下一步：</strong>{currentBranch.next}</p></article><div className="oj-boundary" aria-label="分批交付业务边界"><span><strong>分批 ≠ 拆单</strong>交付批次不生成新订单，原订单数量与条款不变。</span><span><strong>已交付 ≠ 已收款</strong>发出只确认履约，应收与到账由财务另核。</span><span><strong>改期 ≠ 改价</strong>交期变更不动单价、税率与结算金额。</span></div></section><section id="order-journey-detail" className="oj-detail" aria-live="polite"><div><p className="oj-kicker">{current.name} · {current.owner}</p><h2>{current.title}</h2><p>{current.detail}</p><section className="oj-scenario-impact"><strong>{selectedScenario.name} · 跟进提示</strong><p>对当前跟进的影响：{selectedScenario.impact}</p><p>当前负责岗位：{selectedScenario.owner}；请核对该环节单据后继续跟进。</p></section><dl>{current.facts.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>{current.id==='delivery'&&<section className="oj-batches" aria-label="分批交付"><h3>分批交付</h3><p>订单 XS-2026-018 分两批：第一批 12 吨（¥ 222,000）已发出，第二批 8 吨（¥ 148,000）待安排；发货工作区按对应发货单核对。</p><div role="group" aria-label="选择交付批次"><button type="button" aria-pressed={batch==='first'} onClick={()=>setBatch('first')}>第一批 · 已发出</button><button type="button" aria-pressed={batch==='second'} onClick={()=>setBatch('second')}>第二批 · 待安排</button></div><dl><div><dt>批次</dt><dd>{batch==='first'?'第一批':'第二批'}</dd></div><div><dt>本批数量</dt><dd>{batch==='first'?'12 吨':'8 吨'}</dd></div><div><dt>当前状态</dt><dd>{batch==='first'?'已发出':'待安排'}</dd></div><div><dt>后续责任</dt><dd>{batch==='first'?'物流跟进运输及签收':'仓储发货核对并安排后续发货'}</dd></div></dl></section>}<small>本页为订单跟进汇总视图；各岗位工作区按各自单据办理，具体单据以工作区内为准。</small></div><a href={current.href} onClick={()=>onOpen?.(current.href.slice(1))}>{current.action} <span aria-hidden="true">→</span></a></section>
 <aside className="oj-next"><div><strong>订单协作</strong><p>与销售、仓储或 MES 助理一起跟进订单。</p></div><button type="button" onClick={()=>window.dispatchEvent(new CustomEvent('mes-chat-open',{detail:'sales'}))}>打开订单协作群</button></aside>
 <aside className="oj-next"><div><strong>订单办理前准备</strong><p>查看客户、规格和交付资料的准备情况。</p></div><div className="oj-next-links"><a href="#order-preparation">查看办理前准备 →</a></div></aside>
 <aside className="oj-next"><div><strong>工程资料与结算收款</strong><p>分别查看工程资料、结算与收款环节；各工作区按本岗位资料办理。</p></div><div className="oj-next-links"><a href="#order-batch-review-demo">查看订单分批核对 →</a><a href="#order-receipt-followup-demo">查看订单收款跟进 →</a><a href="#order-second-delivery">查看第二批交付准备 →</a><a href="#order-handoff-demo">查看分批交付接力 →</a><a href="#task-handoff-timeline-demo">查看岗位交接进展 →</a><a href="#order-settlement-demo">查看分批结算 →</a><a href="#order-outcome">查看交付结果与历史 →</a><a href="#order-change-handoff">查看订单变更跨岗跟进 →</a><a href="#order-change-preview">查看交期变更对比 →</a><a href="#engineering-journey">查看工程资料跟进 →</a><a href="#settlement-journey">查看结算收款跟进 →</a></div></aside>
 </main>}
