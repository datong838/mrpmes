import React, {useState} from 'react';
import './syncReviewDemo.css';

const records = [
  {id:'received',label:'已收到',title:'现场观察资料',number:'GC-2026-008',time:'11 月 25 日 09:50',terminal:'一车间终端 ZD-2026-01',status:'已收到',detail:'队列中显示资料已收到，具体业务记录需在对应工作区核对。',next:'查看现场观察记录及后续待办。'},
  {id:'pending',label:'待确认',title:'收货核对资料',number:'SH-2026-016',time:'11 月 25 日 10:35',terminal:'仓储终端 ZD-2026-02',status:'结果待确认',detail:'接收结果尚未确认，不能据此认定同步成功。',next:'先核对工作区中的记录和终端状态，再决定后续处理。'},
];

import {TodoTable} from '../endpointOverview/EndpointOverview';
export default function SyncReviewDemo(){return <TodoTable title="同步记录查看 · 待办" kicker="终端协同 / 同步复核" rows={[
 {no:'TB-2026-021',item:'同步记录查看 · 4 条待复核',state:'待复核',tone:'warning',owner:'设备管理员 何工',stage:'记录复核',detail:'按单号分别打开同步记录，不清理队列。'},
 {no:'TB-2026-022',item:'同步差异待核',state:'待核',tone:'danger',owner:'IT 运维 郑工',stage:'差异核对',detail:'差异未核前不改写已上传状态。'},
]} doc={[['终端','WK-07'],['同步批次','TB-2026-021'],['记录数','4 条'],['待办','2 条']]} hint="同步记录按单号分别查看；差异未核前不改写已上传状态。"/>;}
function __LegacySyncReviewDemo() {
  const [selected,setSelected] = useState('received');
  const [notes,setNotes] = useState({});
  const [preview,setPreview] = useState(null);
  const current = records.find(item=>item.id===selected);
  return <main className="syr-page">
    <header className="syr-header"><div><p>终端管理 / 数据队列</p><h1>查看终端记录队列</h1><span>选择记录，查看接收状态和待核事项。</span><p className="syr-state">当前状态：离线队列 Q-2026-014 共 2 条，1 条已收到、1 条待确认；最后尝试 10:35，未执行重试。</p></div><a href="#endpoint-overview">返回终端总览</a></header>
    <div className="syr-notice">离线队列 Q-2026-014：查看不会执行同步、重试或改变记录；重试需设备管理员在终端管理页发起。</div>
    <section className="syr-summary"><div><span>查看岗位</span><strong>设备与数据同步人员</strong><small>当前工作视角</small></div><div><span>已收到</span><strong>1 条</strong><small>业务记录需另行核对</small></div><div><span>待确认</span><strong>1 条</strong><small>接收结果尚未确认</small></div></section>
    <div className="syr-layout"><section className="syr-card"><h2>选择队列记录</h2><p>分别查看已收到与待确认记录。</p><div className="syr-options" aria-label="终端队列记录">{records.map(item=><button key={item.id} type="button" aria-pressed={selected===item.id} onClick={()=>setSelected(item.id)}><span>{item.label} · {item.title}</span><small>{item.number} / {item.time}</small></button>)}</div></section>
      <section className="syr-card syr-detail" aria-live="polite"><div className="syr-detail-head"><div><p className="syr-kicker">记录 {current.number}</p><h2>{current.title}</h2></div><span>{current.status}</span></div><dl className="syr-facts"><div><dt>队列编号</dt><dd>Q-2026-014</dd></div><div><dt>来源终端</dt><dd>{current.terminal}</dd></div><div><dt>记录时间</dt><dd>{current.time}</dd></div><div><dt>当前状态</dt><dd>{current.status}</dd></div><div><dt>允许动作</dt><dd>查看、填写待核说明；不在此页重试或清队列</dd></div><div><dt>下一步责任岗</dt><dd>设备管理员核对连接后发起重试</dd></div></dl><div className="syr-description"><strong>记录说明</strong><p>{current.detail}</p></div><details className="syr-draft" key={current.id}><summary>填写本条待核说明</summary><label>待核说明<textarea rows="3" value={notes[current.id]||''} onChange={event=>{setNotes(previous=>({...previous,[current.id]:event.target.value}));setPreview(null);}} placeholder="填写需要核对的情况"/></label><button type="button" disabled={!(notes[current.id]||'').trim()} onClick={()=>setPreview({id:current.id,text:notes[current.id].trim()})}>预览待核说明</button>{preview?.id===current.id&&<p role="status">记录 {current.number}：{preview.text}。用于预览，未发送或更改同步状态。</p>}</details><div className="syr-next"><h3>待核与下一步</h3><p>{current.next}</p><a href={current.id==='received'?'#actual-observation':'#warehouse'}>查看{current.id==='received'?'现场观察':'收货'}工作区 →</a><a href="#device-sync">查看设备与同步工作区 →</a><small>相关页面为本地资料；进入后请重新选择单据、终端和记录，页面不会自动带入。</small></div></section></div>
  </main>;
}
