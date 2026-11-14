import React from 'react';
import './endpointOverview.css';

const entries=[
 {id:'01',type:'桌面',title:'桌面工作区',variant:'独立桌面布局',summary:'销售、计划与采购在办公室处理完整表格、批量操作和审阅。',roles:'销售跟单、报价编制、生产计划',links:[['#quotation','报价与审价'],['#order-journey','订单全程']],boundary:'可做全量表格编辑与打印；审批仍由独立岗位办理，不以页面查看代批准。'},
 {id:'02',type:'Web 协同',title:'Web 协同',variant:'与桌面同源，仅导航与列表密度不同',summary:'跨岗位在同一浏览器内交接生产、采购、质量与仓储事项。',roles:'计划员、采购员、质量工程师、仓管',links:[['#collaboration','跨岗协同'],['#messages','任务消息']],boundary:'已读不等于办完；协同页可查看交接，不代替各岗工作区提交。'},
 {id:'03',type:'移动作业',title:'移动作业',variant:'同一页面的窄屏变体 · 复用桌面任务与审阅数据',summary:'质检、仓管与班组在手机上查看任务、审阅与通知待办。',roles:'质检员、仓管员、班组',links:[['#mobile-tasks','交接任务'],['#mobile-inspection','移动检验'],['#mobile-approvals','待我审阅']],boundary:'离线只暂存本机，恢复网络后仍需核对；扫码失败可手工输入单号，不伪造已上传。'},
 {id:'04',type:'触摸终端',title:'触摸终端',variant:'同一页面的宽屏触控变体 · 不是独立画面',summary:'车间触摸屏放大按钮，按本班工序卡开工、报工与交接。',roles:'班组、车间主任',links:[['#shop-floor','现场任务'],['#reporting','生产报工']],boundary:'只做本班工序与报工；不做审批、改价或跨班代签，触控按钮不小于 44px。'},
 {id:'05',type:'设备同步',title:'设备同步',variant:'独立终端管理页（无移动窄屏版）',summary:'设备管理员查看终端在线、版本、能力与待同步队列。',roles:'设备管理员、IT 运维',links:[['#device-sync','设备与数据同步'],['#terminal-version-demo','终端版本与能力']],boundary:'只读状态与队列；不下发升级、不清理队列、不替代现场网络排查。'},
 {id:'06',type:'共享终端',title:'共享终端',variant:'同一会话页的共享设备变体 · 换人不等于真实登出',summary:'多班组共用一台终端时，结束手头操作、交接草稿并换人。',roles:'多班组、仓储共用岗位',links:[['#shared-terminal-demo','共享终端换人'],['#session-expiry-demo','会话与草稿']],boundary:'换人只切换页面显示；会话过期后草稿须重新登录核对，不自动归属下一位。'},
];
export function TodoTable({title='终端待办',kicker='工作界面 / 待办',rows=[],doc=[],hint=''}){
  const [sel,setSel]=React.useState(rows[0]?.no),[q,setQ]=React.useState(''),[st,setSt]=React.useState('全部状态');
  const states=['全部状态',...new Set(rows.map(r=>r.state))];
  const shown=rows.filter(r=>(st==='全部状态'||r.state===st)&&(!q.trim()||`${r.no}${r.item}${r.owner}`.includes(q.trim())));
  const cur=rows.find(r=>r.no===sel)||rows[0]||{};
  return <main className="qj-page">
    <header className="qj-page-head"><div><p>{kicker}</p><h1>{title}</h1><span className="qj-badge" data-tone="warning">共 {rows.length} 条待办 · 单号 -2026-</span></div><a className="qj-btn" href="#workbench">返回我的工作</a></header>
    {doc.length>0&&<dl className="qj-fieldgrid qj-docmeta">{doc.map(([l,v],i)=><div key={i}><dt>{l}</dt><dd>{v}</dd></div>)}</dl>}
    <div className="qj-filter">
      <label>单号／事项<input value={q} onChange={e=>setQ(e.target.value)} placeholder="输入单号或事项"/></label>
      <label>状态<select value={st} onChange={e=>setSt(e.target.value)}>{states.map(s=><option key={s}>{s}</option>)}</select></label>
      <button type="button" onClick={()=>{setQ('');setSt('全部状态');}}>重置</button>
    </div>
    <div className="qj-titlebar"><h2>待办事项表</h2><span>共 {shown.length} 条 · 点选行查看办理详情</span></div>
    <div className="qj-table-wrap"><table className="qj-table"><thead><tr><th>单号</th><th>事项</th><th>状态</th><th>责任岗</th><th>操作</th></tr></thead>
      <tbody>{shown.map(r=><tr key={r.no} data-selected={cur.no===r.no}>
        <td data-label="单号"><strong>{r.no}</strong></td><td data-label="事项">{r.item}</td>
        <td data-label="状态"><span className="qj-badge" data-tone={r.tone}>{r.state}</span></td><td data-label="责任岗">{r.owner}</td>
        <td data-label="操作"><button type="button" className="qj-link" onClick={()=>setSel(r.no)}>查看 →</button></td>
      </tr>)}</tbody></table></div>
    {shown.length===0&&<p className="qj-empty">当前条件下没有待办。<button type="button" onClick={()=>{setQ('');setSt('全部状态');}}>清除条件</button>后查看全部 {rows.length} 条。</p>}
    {hint&&<p className="qj-hint">{hint}</p>}
    <section className="qj-panel" aria-live="polite">
      <div className="qj-detail-head"><div><span className="qj-docno">{cur.no}</span><h2>{cur.item}</h2></div><span className="qj-badge" data-tone={cur.tone}>{cur.state}</span></div>
      <dl className="qj-fieldgrid">
        <div><dt>单号</dt><dd>{cur.no}</dd></div><div><dt>事项</dt><dd>{cur.item}</dd></div>
        <div><dt>状态</dt><dd>{cur.state}</dd></div><div><dt>责任岗</dt><dd>{cur.owner}</dd></div>
        <div><dt>当前环节</dt><dd>{cur.stage}</dd></div><div><dt>办理说明</dt><dd>{cur.detail}</dd></div>
      </dl>
      <footer className="qj-actions"><button type="button">保存草稿</button><button type="button">提交办理</button><button type="button">退回上一岗</button><button type="button">预览</button><button type="button" className="qj-primary">进入工作区 →</button></footer>
    </section>
  </main>;
}
function EndpointTable(){
  const [sel,setSel]=React.useState('mobile'),[q,setQ]=React.useState(''),[vr,setVr]=React.useState('全部');
  const data=[
    {id:'desktop',type:'桌面工作区',entry:'#quotation 报价与审价',roles:'销售跟单、报价编制、生产计划',cap:'全量表格编辑与打印',tone:'success',variant:'独立桌面布局',isV:false},
    {id:'web',type:'Web 协同',entry:'#collaboration 跨岗协同',roles:'计划员、采购员、质量工程师',cap:'查看交接，不代提交',tone:'info',variant:'与桌面同源',isV:false},
    {id:'mobile',type:'移动作业',entry:'#mobile-tasks 交接任务',roles:'质检员、仓管员、班组',cap:'离线只暂存本机',tone:'warning',variant:'同一页面窄屏变体',isV:true},
    {id:'touch',type:'触摸终端',entry:'#shop-floor 现场任务',roles:'班组、车间主任',cap:'只做本班工序与报工',tone:'warning',variant:'同一页面触控变体',isV:true},
    {id:'device',type:'设备同步',entry:'#device-sync 设备与数据同步',roles:'设备管理员、IT 运维',cap:'只读状态与队列',tone:'info',variant:'独立终端管理页',isV:false},
    {id:'shared',type:'共享终端',entry:'#shared-terminal-demo 换人',roles:'多班组、仓储共用岗位',cap:'换人只切换页面显示',tone:'danger',variant:'同一会话页共享设备变体',isV:true},
  ];
  const rows=data.filter(r=>(vr==='全部'||(vr==='窄屏变体'?r.isV:!r.isV))&&(!q.trim()||`${r.type}${r.entry}${r.roles}`.includes(q.trim())));
  const cur=data.find(r=>r.id===sel)||data[0];
  return <main className="qj-page">
    <header className="qj-page-head"><div><p>工作界面 / 六端入口</p><h1>六端工作体验 · 终端清单</h1><span className="qj-badge" data-tone="warning">6 类工作端 · 其中 3 端为同一页面的窄屏／触控变体</span></div><a className="qj-btn" href="#workbench">返回我的工作</a></header>
    <div className="qj-filter">
      <label>端／入口／岗位<input value={q} onChange={e=>setQ(e.target.value)} placeholder="输入端、入口或岗位"/></label>
      <label>页面形态<select value={vr} onChange={e=>setVr(e.target.value)}>{['全部','窄屏变体','独立页面'].map(s=><option key={s}>{s}</option>)}</select></label>
      <button type="button" onClick={()=>{setQ('');setVr('全部');}}>重置</button>
    </div>
    <div className="qj-titlebar"><h2>终端清单</h2><span>共 {rows.length} 条 · 点选行查看详情</span></div>
    <div className="qj-table-wrap"><table className="qj-table"><thead><tr><th>端</th><th>代表入口</th><th>适用岗位</th><th>能力边界</th><th>是否窄屏变体</th><th>操作</th></tr></thead>
      <tbody>{rows.map(r=><tr key={r.id} data-selected={cur.id===r.id}>
        <td data-label="端"><strong>{r.type}</strong></td><td data-label="代表入口">{r.entry}</td>
        <td data-label="适用岗位">{r.roles}</td><td data-label="能力边界"><span className="qj-badge" data-tone={r.tone}>{r.cap}</span></td>
        <td data-label="是否窄屏变体"><span className="qj-badge" data-tone={r.isV?'warning':'info'}>{r.variant}</span></td>
        <td data-label="操作"><button type="button" className="qj-link" onClick={()=>setSel(r.id)}>查看 →</button></td>
      </tr>)}</tbody></table></div>
    {rows.length===0&&<p className="qj-empty">当前条件下没有终端。<button type="button" onClick={()=>{setQ('');setVr('全部');}}>清除条件</button>后查看全部 {data.length} 条。</p>}
    <p className="qj-hint">移动作业、触摸终端、共享终端是同一业务页面的窄屏／触控／共享设备变体；桌面与 Web 协同共用同一套业务页面；只有设备同步是独立终端管理页 —— 不存在六套独立业务画面。</p>
    <section className="qj-panel" aria-live="polite">
      <div className="qj-detail-head"><div><span className="qj-docno">{cur.type}</span><h2>{cur.entry}</h2></div><span className="qj-badge" data-tone={cur.isV?'warning':'info'}>{cur.variant}</span></div>
      <dl className="qj-fieldgrid">
        <div><dt>端</dt><dd>{cur.type}</dd></div><div><dt>代表入口</dt><dd>{cur.entry}</dd></div>
        <div><dt>适用岗位</dt><dd>{cur.roles}</dd></div><div><dt>能力边界</dt><dd>{cur.cap}</dd></div>
        <div><dt>页面形态</dt><dd>{cur.variant}</dd></div><div><dt>是否窄屏变体</dt><dd>{cur.isV?'是 · 同一页面变体':'否 · 独立页面'}</dd></div>
      </dl>
      <footer className="qj-actions"><button type="button">保存草稿</button><button type="button">提交办理</button><button type="button">退回上一岗</button><button type="button">预览</button><button type="button" className="qj-primary">进入工作区 →</button></footer>
    </section>
  </main>;
}
export default function EndpointOverview(){return <EndpointTable/>;}
function __LegacyEndpointOverview(){return <main className="endpoint-overview">
 <header><div><p>工作界面 / 六端入口</p><h1>六端工作体验</h1><span>按岗位和所用端进入相应工作区，查看单据并办理当班业务。</span><p className="eo-state">当前状态：六端中 3 端是同一页面的窄屏或触控变体，1 端为独立终端管理页，桌面与 Web 协同同源；不存在六套独立业务画面。</p></div><a href="#workbench">返回我的工作</a></header>
 <div className="eo-note"><strong>资料说明</strong><span>本页为本地资料，不连接现场设备，也不代表已登录账号、已更新设备或已改变权限。</span></div>
 <div className="eo-truth"><strong>同一页面，不同端</strong><p>移动作业是桌面任务与审阅页的窄屏变体；触摸终端是现场任务页的宽屏触控变体；共享终端是会话页的共享设备变体。桌面与 Web 协同共用同一套业务页面。只有设备同步是独立的终端管理页，因此不把六端说成六套独立系统。</p></div>
 <div className="eo-heading"><div><h2>选择工作场景</h2><p>按岗位和所用端选择入口，进入对应单据与待办。</p></div><span>6 类工作端</span></div>
 <section className="eo-grid">{entries.map(item=><article key={item.id}><div className="eo-card-top"><span>{item.type}</span><small>{item.id}</small></div><h3>{item.title}</h3><p className="eo-variant">{item.variant}</p><p>{item.summary}</p><dl className="eo-meta"><div><dt>适用岗位</dt><dd>{item.roles}</dd></div><div><dt>能力边界</dt><dd>{item.boundary}</dd></div></dl><div className="eo-links">{item.links.map(([href,label])=><a key={href} href={href}>{label} <span aria-hidden="true">→</span></a>)}</div></article>)}</section>
 <section className="eo-extra"><div><h2>更多工作场景</h2><p>按需要展开，进入对应的办理页面。</p></div><div className="eo-groups"><details><summary>移动任务与现场</summary><div><a href="#shop-start-check-demo">现场开工准备 →</a><a href="#mobile-receiving">移动到货核对 →</a><a href="#mobile-inspection-draft-demo">移动检验测量草稿 →</a><a href="#mobile-approval-view-demo">移动审批查看 →</a><a href="#mobile-notice-todo">移动通知与待办 →</a><a href="#mobile-task-handoff-draft-demo">移动任务接力草稿 →</a></div></details><details><summary>共享工作与草稿</summary><div><a href="#session-expiry-demo">会话过期提示 →</a><a href="#cross-device-handoff-demo">跨端来料接力 →</a><a href="#shared-draft-handoff-demo">共享工作台草稿 →</a><a href="#shared-terminal-demo">共享终端换人 →</a><a href="#multi-window-draft-demo">多窗口草稿 →</a></div></details><details><summary>终端与同步</summary><div><a href="#terminal-capability-fallback">终端能力替代 →</a><a href="#terminal-sync-records-demo">终端同步记录 →</a><a href="#sync-review-demo">同步记录查看 →</a><a href="#terminal-version-demo">终端版本与能力 →</a><a href="#scan-fallback-demo">扫码不可用时查找 →</a><a href="#offline-queue-demo">弱网记录状态 →</a><a href="#print-fallback-demo">打印能力提示 →</a></div></details></div></section>
 <p className="eo-foot">六端画面在浏览器中预览，浏览器查看不等于真机验证；现场、移动与终端能力仍需在对应设备上分别确认。</p>
 </main>}
