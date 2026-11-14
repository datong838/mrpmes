import React from 'react';
import {useWorkspaceState} from '../../shared/WorkspaceSession';
import './operationsBoard.css';
const views={production:{label:'生产',metric:'今日生产',value:'12.6',unit:'吨',change:'今日计划 15 吨',bars:[48,62,53,72,67,84,72],tasks:[['挤压机 EX-01','生产中','铝型材 A-01 · 3.2 吨'],['时效炉 HT-02','待开始','铝型材 B-02 · 2.4 吨'],['挤压机 EX-03','待确认','铝型材 C-03 · 1.8 吨']],href:'#production',action:'进入生产工作区',basis:'统计区间 2026-11-14 00:00–24:00；按挤压、时效工序的合格报工产出计，不含期初在制、返工与报废。',source:'来源：当班报工记录 · 最近刷新 10:30',complete:'完整性：3 个班组已上传，2 个班组延迟上传。'},delivery:{label:'交付',metric:'今日发货',value:'8.4',unit:'吨',change:'今日待发 10 吨',bars:[38,51,60,55,73,69,84],tasks:[['华辰制造','待发货','销售订单 XS-2026-018 · 4 吨'],['德信工业','配货中','销售订单 XS-2026-021 · 2.4 吨'],['远航科技','待确认','销售订单 XS-2026-026 · 2 吨']],href:'#shipping',action:'进入发货工作区',basis:'统计区间 2026-11-14 00:00–24:00；按仓库发货过账计，不含已拣未发、在途与客户未签收。',source:'来源：发货过账记录 · 最近刷新 10:25',complete:'完整性：2 张发货单待补签收，1 张待补磅单。'}};
function OpTable(){
  const [sel,setSel]=React.useState('p1'),[q,setQ]=React.useState(''),[st,setSt]=React.useState('全部状态');
  const rows0=[
    {id:'p1',metric:'今日生产',basis:'统计区间 11-14；按挤压、时效合格报工产出计，不含期初在制、返工与报废',value:'12.6 吨',state:'完成 84%',tone:'success',owner:'计划员 何静'},
    {id:'p2',metric:'今日发货',basis:'统计区间 11-14；按仓库发货过账计，不含已拣未发、在途与客户未签收',value:'8.4 吨',state:'待发 10 吨',tone:'warning',owner:'仓储发货 周敏'},
    {id:'p3',metric:'待检批次',basis:'来料检验待判定批次，含 2 批待采样；放行前保持隔离',value:'5 批',state:'2 批待采样',tone:'warning',owner:'检验员 李岚'},
    {id:'p4',metric:'需关注设备',basis:'待维修与待确认设备台数，不含已复验放行',value:'2 台',state:'1 台待维修',tone:'danger',owner:'设备管理员 何工'},
    {id:'p5',metric:'计划达成',basis:'按当日计划 15 吨对照合格报工；延迟上传班组单列，不并入完成量',value:'84%',state:'2 班组延迟上传',tone:'info',owner:'计划员 何静'},
  ];
  const rows=rows0.filter(r=>(st==='全部状态'||r.state===st)&&(!q.trim()||`${r.metric}${r.basis}${r.owner}`.includes(q.trim())));
  const cur=rows0.find(r=>r.id===sel)||rows0[0];
  return <main className="qj-page">
    <header className="qj-page-head"><div><p>经营工作台 / 今日概览</p><h1>经营与生产概览</h1><span className="qj-badge" data-tone="warning">今日生产 12.6 / 15 吨 · 发货 8.4 / 10 吨</span></div><a className="qj-btn" href="#management-task-route">返回经营路线</a></header>
    <dl className="qj-fieldgrid qj-docmeta">
      <div><dt>今日生产</dt><dd>12.6 吨</dd></div><div><dt>今日发货</dt><dd>8.4 吨</dd></div>
      <div><dt>待检批次</dt><dd>5 批</dd></div><div><dt>需关注设备</dt><dd>2 台</dd></div>
    </dl>
    <div className="qj-filter">
      <label>指标／口径／责任岗<input value={q} onChange={e=>setQ(e.target.value)} placeholder="输入指标或岗位"/></label>
      <label>状态<select value={st} onChange={e=>setSt(e.target.value)}>{['全部状态',...new Set(rows0.map(r=>r.state))].map(s=><option key={s}>{s}</option>)}</select></label>
      <button type="button" onClick={()=>{setQ('');setSt('全部状态');}}>重置</button>
    </div>
    <div className="qj-titlebar"><h2>事项明细表</h2><span>共 {rows.length} 条 · 口径作为表格列，点选行查看详情</span></div>
    <div className="qj-table-wrap"><table className="qj-table">
      <thead><tr><th>指标</th><th>口径</th><th>本期值</th><th>状态</th><th>责任岗</th><th>操作</th></tr></thead>
      <tbody>{rows.map(r=><tr key={r.id} data-selected={cur.id===r.id}>
        <td data-label="指标"><strong>{r.metric}</strong></td><td data-label="口径">{r.basis}</td>
        <td data-label="本期值">{r.value}</td><td data-label="状态"><span className="qj-badge" data-tone={r.tone}>{r.state}</span></td>
        <td data-label="责任岗">{r.owner}</td><td data-label="操作"><button type="button" className="qj-link" onClick={()=>setSel(r.id)}>查看 →</button></td>
      </tr>)}</tbody>
    </table></div>
    {rows.length===0&&<p className="qj-empty">当前条件下没有事项。<button type="button" onClick={()=>{setQ('');setSt('全部状态');}}>清除条件</button>后查看全部 {rows0.length} 条。</p>}
    <p className="qj-hint">看板数字 ≠ 财务收入，也不等于客户已签收；未过账记录、期初在制、返工与报废不并入今日完成量。</p>
    <section className="qj-panel" aria-live="polite">
      <div className="qj-detail-head"><div><span className="qj-docno">ZB-2026-114</span><h2>{cur.metric}</h2></div><span className="qj-badge" data-tone={cur.tone}>{cur.state}</span></div>
      <dl className="qj-fieldgrid">
        <div><dt>指标</dt><dd>{cur.metric}</dd></div><div><dt>本期值</dt><dd>{cur.value}</dd></div>
        <div><dt>统计口径</dt><dd>{cur.basis}</dd></div><div><dt>状态</dt><dd>{cur.state}</dd></div>
        <div><dt>责任岗</dt><dd>{cur.owner}</dd></div><div><dt>数据来源</dt><dd>当班报工 / 发货过账记录 · 最近刷新 10:30</dd></div>
      </dl>
      <footer className="qj-actions"><button type="button">保存草稿</button><button type="button">提交复核</button><button type="button">退回上一岗</button><button type="button">预览报表</button><button type="button" className="qj-primary">进入对应工作区 →</button></footer>
    </section>
  </main>;
}
export default function OperationsBoard(){return <OpTable/>;}
function __LegacyOperationsBoard(){const [view,setView]=useWorkspaceState('operations-board-view','production');const selected=views[view]||views.production;const [detail,setDetail]=React.useState(null);return <main className="ops-board"><header className="ops-header"><div><p>经营工作台 / 今日概览</p><h1>经营与生产概览</h1><span>查看生产、交付和现场需要关注的事项</span><p className="ops-state">当前状态：今日生产 12.6 / 15 吨、发货 8.4 / 10 吨；2 批待检、2 台设备需关注，指标口径见下方说明。</p></div><a href="#management-task-route">返回经营路线</a></header><section className="ops-metrics" aria-label="今日业务概览"><button type="button" className="ops-metric-choice" aria-pressed={view==='production'} onClick={()=>{setView('production');setDetail(null)}}><span>今日生产</span><strong>12.6 <small>吨</small></strong><p>计划 15 吨 · 完成 84%</p><span className="ops-plan-track" role="img" aria-label="生产计划 15 吨，已完成 12.6 吨，完成 84%"><i /></span><small>查看生产趋势 →</small></button><button type="button" className="ops-metric-choice" aria-pressed={view==='delivery'} onClick={()=>{setView('delivery');setDetail(null)}}><span>今日发货</span><strong>8.4 <small>吨</small></strong><p>待发 10 吨</p><small>查看交付趋势 →</small></button><article><span>待检批次</span><strong>5 <small>批</small></strong><p>其中 2 批等待采样</p><a className="ops-metric-link" href="#inspection">查看检验任务 →</a></article><article><span>需关注设备</span><strong>2 <small>台</small></strong><p>1 台待维修 · 1 台待确认</p><a className="ops-metric-link" href="#equipment-maintenance">查看维修任务 →</a></article></section><section className="ops-basis" aria-label="指标口径"><div><h2>{selected.metric} · 口径说明</h2><p>{selected.basis}</p><p><strong>不含：</strong>期初在制、返工、报废与未过账记录，不并入今日完成量。</p></div><dl><div><dt>统计区间</dt><dd>2026-11-14 00:00–24:00</dd></div><div><dt>来源与完整性</dt><dd>{selected.source}；{selected.complete}</dd></div><div><dt>点击行为</dt><dd>切换生产 / 交付趋势与下方事项，不改变任何单据。</dd></div><div><dt>边界</dt><dd>看板数字不等于财务收入，也不等于客户已签收。</dd></div></dl></section><div className="ops-columns"><section className="ops-main"><header><div><h2>生产与交付趋势</h2><p>近七日按日查看产量与交付变化</p></div><nav aria-label="选择趋势"><button type="button" aria-pressed={view==='production'} onClick={()=>{setView('production');setDetail(null)}}>生产</button><button type="button" aria-pressed={view==='delivery'} onClick={()=>{setView('delivery');setDetail(null)}}>交付</button></nav></header><div className="ops-chart-title"><span>{selected.metric}</span><strong>{selected.value} <small>{selected.unit}</small></strong><small>{selected.change}</small></div><div className="ops-bars" role="img" aria-label={`${selected.label}最近七天趋势柱形示意，非逐日读数`}>
 {selected.bars.map((height,index)=><div key={index}><span style={{height:`${height}%`}}/><small>{['一','二','三','四','五','六','日'][index]}</small></div>)}
 </div><p className="ops-chart-note">柱形高度仅为示意，不是逐日数据；读数以左侧指标与口径说明为准。</p></section><aside className="ops-side"><h2>今日重点事项</h2><p>当前待办：质量检验、设备维修与仓储发货</p><div><strong>2 批来料等待检验</strong><span>质量检验 · 待采样</span><a href="#inspection">查看检验 →</a></div><div><strong>1 台设备等待维修</strong><span>设备维修 · 待安排</span><a href="#equipment-maintenance">查看维修 →</a></div><div><strong>2 笔订单等待发货</strong><span>仓储发货 · 待核对</span><a href="#shipping">查看发货 →</a></div></aside></div><section className="ops-table"><header><div><h2>{selected.label}事项</h2><p>查看当前需要关注的{selected.label}任务</p></div><a href={selected.href}>{selected.action} →</a></header><table><thead><tr><th>{view==='production'?'设备':'客户'}</th><th>状态</th><th>相关任务</th><th>查看</th></tr></thead><tbody>{selected.tasks.map(([name,state,taskDescription])=><tr key={name}><td data-label={view==='production'?'设备':'客户'}>{name}</td><td data-label="状态"><span>{state}</span></td><td data-label="相关任务">{taskDescription}</td><td data-label="查看"><button className="ops-detail-button" type="button" aria-pressed={detail?.name===name} onClick={()=>setDetail(detail?.name===name?null:{name,state,detail:taskDescription})}>{detail?.name===name?"收起详情":"查看详情"}</button></td></tr>)}</tbody></table>{detail&&<div className="ops-detail"><div><strong>{detail.name}</strong><span>{detail.state}</span></div><p>{detail.detail}</p><p>查看{selected.label}工作区中的完整信息，请进入后重新选择对应任务。</p><a href={selected.href}>{selected.action} →</a><button type="button" onClick={()=>setDetail(null)}>收起</button></div>}<small>进入各工作区后，请重新选择对应任务或单据。</small></section></main>}
