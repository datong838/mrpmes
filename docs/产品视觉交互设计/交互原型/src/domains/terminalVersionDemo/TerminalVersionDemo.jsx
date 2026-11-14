import React, {useState} from 'react';
import './terminalVersionDemo.css';

const scenarios = [
  {id:'ready', label:'正常', device:'一车间报工终端', number:'ZD-2026-01', version:'2.4.1', target:'2.4.1', capability:'扫码与报工可用', deviceState:'终端可办理扫码与报工，接入情况由设备管理员核对', status:'可以继续使用', detail:'终端版本与要求版本一致，可查看现场任务并办理生产单报工。', next:'进入现场任务，按生产单核对工单后办理报工。', action:'查看现场任务', href:'#shop-floor',fallback:'#scan-fallback-demo',fallbackAction:'查看扫码替代方式'},
  {id:'update', label:'需要更新', device:'仓储收货终端', number:'ZD-2026-02', version:'2.3.0', target:'2.4.1', capability:'基础查看可用', deviceState:'当前版本低于要求版本，待设备管理员安排更新', status:'请联系管理员更新', detail:'当前版本低于要求版本，部分新页面暂不可用，先由设备管理员核对更新安排。', next:'由设备管理员核对终端编号与版本，安排更新后再进入收货工作区。', action:'查看终端管理', href:'#terminal-governance',fallback:'#terminal-capability-fallback',fallbackAction:'查看能力替代方式'},
  {id:'unavailable', label:'设备能力不可用', device:'质量检验终端', number:'ZD-2026-03', version:'2.4.1', target:'2.4.1', capability:'扫码能力不可用', deviceState:'扫码设备暂不可用，连接原因待设备管理员排查', status:'请检查扫码设备', detail:'扫码设备暂不可用，可在检验任务中手动选择来料批次继续查看。', next:'核对扫码设备连接，或进入检验任务按来料批次手动查看待检资料。', action:'查看检验任务', href:'#mobile-inspection',fallback:'#terminal-capability-fallback',fallbackAction:'查看能力替代方式'},
];

import {TodoTable} from '../endpointOverview/EndpointOverview';
export default function TerminalVersionDemo(){return <TodoTable title="终端版本不一致 · 待办" kicker="终端协同 / 版本核对" rows={[
 {no:'BB-2026-007',item:'终端版本不一致 · WK-07 与现行差 1 版',state:'待对齐',tone:'danger',owner:'IT 运维 郑工',stage:'版本核对',detail:'只读状态与队列；不下发升级、不清理队列，不替代现场排查。'},
 {no:'BB-2026-008',item:'能力清单版本复核',state:'待复核',tone:'warning',owner:'设备管理员 何工',stage:'能力清单',detail:'按现行版本核对可用能力，版本不一致不改写已上传记录。'},
]} doc={[['终端','WK-07'],['现行版本','V-2026-11'],['终端版本','V-2026-10'],['待办','2 条']]} hint="版本不一致只影响可用能力核对；不改单据状态，不下发升级。"/>;}
function __LegacyTerminalVersionDemo() {
  const [selected,setSelected] = useState('ready');
  const current = scenarios.find(item=>item.id===selected);
  return <main className="tv-page">
    <header className="tv-header"><div><p>终端与现场 / 版本状态</p><h1>查看终端版本与能力</h1><span>按终端当前状态查看处理方式与下一步。</span><p className="tv-state">当前状态：ZD-2026-02 版本 2.3.0 低于要求 2.4.1，需更新；ZD-2026-03 扫码能力不可用；ZD-2026-01 可正常报工。</p></div><a href="#endpoint-overview">返回终端总览</a></header>
    <div className="tv-notice">本页为本地资料，不连接现场设备，终端编号、版本与状态均为合成内容。</div>
    <div className="tv-layout"><section className="tv-card"><h2>选择终端</h2><p>查看当前状态、设备能力与处理方式。</p><div className="tv-options" aria-label="终端情况">{scenarios.map(item=><button key={item.id} type="button" aria-pressed={selected===item.id} onClick={()=>setSelected(item.id)}><span>{item.label}</span><small>{item.device}</small></button>)}</div></section>
      <section className="tv-card tv-detail" aria-live="polite"><div className="tv-detail-head"><div><p className="tv-kicker">终端编号 {current.number}</p><h2>{current.device}</h2></div><span className={'tv-status tv-status--'+current.id}>{current.label}</span></div><div className="tv-message"><strong>{current.status}</strong><p>{current.detail}</p></div><dl className="tv-facts"><div><dt>当前版本</dt><dd>{current.version}</dd></div><div><dt>要求版本</dt><dd>{current.target}</dd></div><div><dt>设备能力</dt><dd>{current.capability}</dd></div><div><dt>设备状态</dt><dd>{current.deviceState}</dd></div><div><dt>受影响单据</dt><dd>{current.id==='ready'?'SC-2026-026 生产报工':current.id==='update'?'SH-2026-016 收货核对（只读）':'SH-2026-016 来料批次（手工选择）'}</dd></div><div><dt>允许动作</dt><dd>{current.id==='ready'?'查看任务、报工':current.id==='update'?'查看现有页面，等待管理员更新':'手工输入批次，继续查看待检资料'}</dd></div></dl><details className="tv-review" key={current.id}><summary>查看终端核对事项</summary><dl><div><dt>当前版本</dt><dd>{current.version}</dd></div><div><dt>需要核对</dt><dd>{current.id==='update'?'管理员核对版本和更新安排':current.id==='unavailable'?'核对扫码设备连接和终端能力':'核对设备连接与任务资料'}</dd></div><div><dt>可用替代</dt><dd>{current.id==='unavailable'?'手工选择检验批次':current.id==='update'?'查看现有可用工作页面':'按当前任务继续查看'}</dd></div></dl><p>核对事项仅用于查看，终端更新仍由设备管理员办理。</p></details><div className="tv-next"><h3>下一步</h3><p>{current.next}</p><div className="tv-links"><a href={current.href}>{current.action} →</a><a href={current.fallback}>{current.fallbackAction} →</a></div><small>进入其他页面后请重新选择单据，各页面资料相互独立。</small></div></section></div>
  </main>;
}
