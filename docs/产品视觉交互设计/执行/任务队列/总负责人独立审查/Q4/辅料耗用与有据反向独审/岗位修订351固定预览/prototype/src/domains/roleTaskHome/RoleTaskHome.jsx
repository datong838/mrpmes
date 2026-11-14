import React from'react';
import data from'./roleViews.json';
import{useWorkspaceState}from'../../shared/WorkspaceSession';
import{TaskEntryCard}from'../../shared/TaskJourney';
import Hint from'../../shared/ContextHint';
import'./roleTaskHome.css';
const modes=[['tasks','要办的事'],['objects','已有任务'],['workspaces','专业工作区']];
export default function RoleTaskHome(){
 const[prefs,setPrefs]=useWorkspaceState('role-task-home-presentation-v1',()=>({role:'ROLE-06',mode:'tasks',query:''}));
 const role=data.roles.find(r=>r.id===prefs.role)||data.roles[5],set=(key,value)=>setPrefs(p=>({...p,[key]:value})),continuous=['ROLE-06','ROLE-07','ROLE-08'].includes(role.id),pages=role.pages.filter(p=>p.name.includes(prefs.query.trim()));
 return <section className="role-home"><header className="role-home-heading"><div><p className="role-home-kicker">从具体事情开始</p><h1>我的工作</h1><p>核清这次目标，沿原对象继续，再交给下一责任岗。</p></div><label>岗位视图<select value={role.id} onChange={e=>setPrefs(p=>({...p,role:e.target.value,query:''}))}>{data.roles.map(r=><option key={r.id} value={r.id}>{r.name}</option>)}</select><small>岗位用于整理入口，办理仍按本人身份、对象与用途核权。</small></label></header>
 <nav className="role-home-modes" aria-label="我的工作入口">{modes.map(([key,label])=><button key={key} aria-pressed={prefs.mode===key} onClick={()=>set('mode',key)}>{label}</button>)}</nav>
 {prefs.mode==='tasks'&&<><section className="surface role-home-goal"><p className="role-home-kicker">本岗办理准备</p><h2>{role.goal}</h2><p>{role.preparation}</p><details><summary>开始前，看清准备与责任</summary><dl><div><dt>这次先核什么</dt><dd>{role.preparation}</dd></div><div><dt>效力怎样区分</dt><dd>{role.boundary}</dd></div><div><dt>选定原对象后</dt><dd>按该对象的完整路线、实际原结果及当前权限继续；不凭提醒或步骤勾选认定完成。</dd></div></dl><p>本卡是办事入口，不是已经受派的本人待办。先进入专业页选择具名对象，再核完整步骤与本岗剩余责任。</p></details><div className="role-home-links">{role.pages.map(p=><Hint key={p.id} text={`打开${p.name}，先核具体对象、原来源及本人职责。各专业页仍保自己的独立案例与覆盖范围。`}><a className="button" href={p.href}>{p.name}<span aria-hidden="true"> ↗</span></a></Hint>)}</div></section>{continuous&&<TaskEntryCard/>}<section className="surface role-home-reading"><h2>本人待办与未完责任</h2><p>本人待办来源尚未接入，不能据此判断没有待办。已有任务请从原对象和原结果继续。</p><button className="button" onClick={()=>set('mode','objects')}>查看已有任务入口</button></section></>}
 {prefs.mode==='objects'&&<section className="role-home-objects"><h2>沿已有任务继续</h2>{continuous?<><p>以下具名合成任务读取同一次应用内的原结果，不重新创建排程或现场事实。</p><TaskEntryCard/></>:<section className="surface role-home-reading"><h3>本岗位的连续对象来源尚未接入</h3><p>可先在专业工作区选择原对象。独立案例不表示其他岗位已替这次任务完成前序办理。</p><button className="button" onClick={()=>set('mode','workspaces')}>进入本岗专业工作区</button></section>}</section>}
 {prefs.mode==='workspaces'&&<section className="surface role-home-catalog"><header><div><h2>本岗专业工作区</h2><p>选择原对象，查看当前资料、办理条件和未完责任。</p></div><label>查找工作区<input value={prefs.query} onChange={e=>set('query',e.target.value)} placeholder="如：订单、检验、费用"/></label></header><ul>{pages.map(p=><li key={p.id}><div><strong>{p.name}</strong><small>进入后核原对象、版本和实际办理条件</small></div><Hint text={`${p.name}：专业页中的准确动作、批准、原结果和权限分别核对。`}><a className="button" href={p.href}>打开工作区</a></Hint></li>)}</ul>{!pages.length&&<p>没有匹配的本岗入口。<button className="link" onClick={()=>set('query','')}>清除筛选</button></p>}</section>}
 <section className="surface role-home-personal"><div><h2>跨岗位个人事项</h2><p>按费用来源、受益人与独立批准办理，支付情况另行核对。</p></div>{data.unassignedPages.map(p=><Hint key={p.id} text={`进入本人或获权代办的费用与报销，仍核当前用途和字段读取范围。`}><a className="button" href={p.href}>{p.name}</a></Hint>)}</section>
 <details className="role-home-basis"><summary>本页组织依据与当前范围</summary><p>25个岗位视图与80个工作区关联取自当前517选择；首个办事目标取自已选P02结构候选。它们整理导航，不是运行角色、端渠道许可或本人待办接口。</p><p>选岗位只改变本页呈现，不重置专业页草稿与原回执。六端身份切换隔离及全部岗位实际来源仍须逐项接续核验。</p></details>
 </section>;
}
