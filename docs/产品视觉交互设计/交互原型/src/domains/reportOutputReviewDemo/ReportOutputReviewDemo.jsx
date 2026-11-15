import React, {useState} from 'react';
import {useWorkspaceState} from '../../shared/WorkspaceSession';
import '../documentJourney/documentSurface.css';
import './reportOutputReviewDemo.css';

const data = {
  '一车间':[{order:'SC-2026-026',process:'挤压',quantity:'60 支'}, {order:'SC-2026-027',process:'时效',quantity:'40 支'}],
  '二车间':[{order:'SC-2026-031',process:'切割',quantity:'50 支'}],
};

const outputTodos=[
 {id:'lot0718',no:'LOT-2026-0718',name:'生产日报 · 一车间',note:'2 张生产单待汇总',amount:'2 单 / 100 支',amountNote:'对照数量',owner:'报表编制 郑昊',status:'待输出',tone:'warn'},
 {id:'lot0719',no:'LOT-2026-0719',name:'生产日报 · 二车间',note:'1 张生产单待汇总',amount:'1 单 / 50 支',amountNote:'对照数量',owner:'报表编制 郑昊',status:'待输出',tone:'info'},
 {id:'lot0702',no:'LOT-2026-0702',name:'生产日报 · 11 月 1 日',note:'本期已输出并归档',amount:'3 单 / 150 支',amountNote:'对照数量',owner:'报表编制 郑昊',status:'已输出',tone:'done'},
];

export default function ReportOutputReviewDemo() {
  const [scope,setScope] = useWorkspaceState('report-output-scope','一车间');
  const [template,setTemplate] = useWorkspaceState('report-output-template','明细模板');
  const [preview,setPreview] = useWorkspaceState('report-output-preview',null);
  const [active,setActive] = useState('lot0718');
  const rows = preview ? (preview.scope==='全部车间' ? Object.entries(data).flatMap(([workshop,items])=>items.map(item=>({...item,workshop}))) : data[preview.scope]) : [];
  const total = rows.reduce((sum,row)=>sum+Number.parseInt(row.quantity,10),0);
  const row = outputTodos.find(entry=>entry.id===active)||outputTodos[0];
  return <main className="ror-page">
    <header className="ror-header"><div><p>文件与输出 / 报表预览</p><h1>查看受控报表对照</h1><span>选择数据范围与模板，查看本地预览和输出状态。</span></div><a href="#document-journey">返回文件知识跟进</a></header>
    <div className="ror-notice">本次预览只展示本地样例；不生成、不下载、不打印真实报表，也不发布输出文件。</div>
    <section className="ror-summary ror-summary-wide"><div><span>报表</span><strong>生产日报</strong><small>对照期间 2026-11-24</small></div><div><span>当前对象</span><strong>{row.no}</strong><small>{row.name}</small></div><div><span>输出状态</span><strong>{row.status}</strong><small>{row.amount} · {row.amountNote}</small></div><div><span>责任岗</span><strong>{row.owner}</strong><small>待办 {outputTodos.length} 条</small></div></section>
    <section className="ror-todo"><div className="ror-todo-head"><h2>我的输出待办</h2><span>{outputTodos.length} 条</span></div><div className="ror-todo-list">{outputTodos.map(entry=><button type="button" key={entry.id} aria-pressed={active===entry.id} onClick={()=>setActive(entry.id)}><span className="ds-no">{entry.no}</span><span className="ds-name"><strong>{entry.name}</strong><small>{entry.note}</small></span><span className="ds-amount">{entry.amount}<small>{entry.amountNote}</small></span><span className="ds-owner">{entry.owner}</span><span className={`ds-state${entry.tone?` is-${entry.tone}`:''}`}>{entry.status}</span></button>)}</div></section>
    <div className="ror-layout"><section className="ror-card"><h2>选择预览内容</h2><p>选择范围与模板后查看对照。</p><div className="ror-fields"><label>数据范围<select value={scope} onChange={event=>{setScope(event.target.value);setPreview(null);}}><option>一车间</option><option>二车间</option><option>全部车间</option></select></label><label>报表模板<select value={template} onChange={event=>{setTemplate(event.target.value);setPreview(null);}}><option>明细模板</option><option>汇总模板</option></select></label></div><button className="ror-primary" type="button" onClick={()=>setPreview({scope,template})}>查看对照预览</button><div className="ror-note"><strong>输出尚未生成</strong><p>预览不会创建正式文件或执行下载、打印。</p></div></section>
      <section className="ror-card ror-preview" aria-live="polite"><div className="ror-preview-head"><div><p className="ror-kicker">生产日报 / 本地样例</p><h2>报表预览</h2></div><span>未生成</span></div>{preview ? <><div className="ror-report"><div className="ror-report-head"><strong>生产日报 · {preview.template}</strong><small>2026-11-24 / {preview.scope}</small></div>{preview.template==='明细模板' ? <div className="ror-table-wrap"><table><thead><tr>{preview.scope==='全部车间'&&<th>车间</th>}<th>生产单</th><th>工序</th><th>数量</th></tr></thead><tbody>{rows.map(row=><tr key={row.order}>{preview.scope==='全部车间'&&<td data-label="车间">{row.workshop}</td>}<td data-label="生产单">{row.order}</td><td data-label="工序">{row.process}</td><td data-label="数量">{row.quantity}</td></tr>)}</tbody></table><p>本次范围：{rows.length} 项生产任务 · 对照数量合计 {total} 支</p></div> : <dl><div><dt>生产任务</dt><dd>{rows.length} 项</dd></div><div><dt>对照数量合计</dt><dd>{total} 支</dd></div></dl>}</div><p className="ror-hint">预览内容为对照，不代表正式输出已完成。</p></> : <div className="ror-empty"><strong>选择后查看预览</strong><p>选择范围和模板，再点击“查看对照预览”。</p></div>}<a href="#controlled-output">查看报表与输出工作区 →</a><small>进入工作区后请重新选择范围和模板，页面不会自动带入。</small></section></div>
    <section className="ds-card ror-exceptions"><header className="ds-card-head"><div><h2>例外与结果</h2><p>以下情形各自独立判定，不能用前一步的结果替代。</p></div></header><ul className="ds-notices"><li className="ds-notice is-danger"><strong>预览 ≠ 已输出</strong><p>本地预览没有生成文件；LOT-2026-0718 仍是待输出状态。</p></li><li className="ds-notice is-warn"><strong>范围不越权</strong><p>选定车间范围只汇总该范围数据；看不到的车间数据不并入合计数量。</p></li><li className="ds-notice is-info"><strong>清洁 ≠ 发布</strong><p>输出件完成清洁检查后仍需按流程发布，预览通过不等于已发布。</p><button className="ui-assist-hint" type="button" onClick={()=>{window.dispatchEvent(new CustomEvent('mes-chat-open',{detail:{theme:'clean-not-publish'}}));}}>？助手提示</button></li><li className="ds-notice is-warn"><strong>模板与版本分开记录</strong><p>明细模板与汇总模板是不同输出对象，切换模板不会覆盖已归档批次。</p></li></ul></section>
  </main>;
}
