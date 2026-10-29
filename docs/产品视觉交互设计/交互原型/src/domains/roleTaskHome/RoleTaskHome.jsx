import React from 'react';
import data from './roleViews.json';
import businessEntries from './businessEntryLabels.json';
import {useWorkspaceState} from '../../shared/WorkspaceSession';
import {useTaskJourney} from '../../shared/TaskJourney';
import Hint from '../../shared/ContextHint';
import './roleTaskHome.css';
const entryFor=p=>businessEntries[p.href.replace(/^#/, '')];
const modes=[['tasks','工作台'],['objects','已有任务'],['workspaces','专业工作区']];
export default function RoleTaskHome(){
 const[prefs,setPrefs]=useWorkspaceState('role-task-home-presentation-v1',()=>({role:'ROLE-06',mode:'tasks',query:''}));
 const {handoff,planning}=useTaskJourney();
 const role=data.roles.find(r=>r.id===prefs.role)||data.roles[5],set=(key,value)=>setPrefs(p=>({...p,[key]:value})),continuous=['ROLE-06','ROLE-07','ROLE-08'].includes(role.id),pages=role.pages.filter(p=>p.name.includes(prefs.query.trim()));
 const stage=planning?.unknown?'原采纳结果待核':planning?.onsite?.unknown?'原开始结果待核':Object.keys(planning?.onsite?.executions||{}).length?'首项已开始 · 另项未开始':planning?.assignmentsRead?'已接收两项新安排':planning?.release?'已采纳 · 待接收安排':planning?.simulation?'仿真已记录 · 待采纳':planning?.freeze?'已冻结 · 待仿真':handoff?'恢复结果已读取':'待办理原关闭恢复';
 const taskList=<section className="surface role-home-task-list"><header className="role-home-list-head"><div><h2>连续办理案例</h2><span className="role-home-local">合成案例 · 读取本会话实际结果</span></div><Hint text="本人待办接口尚未接入，此处展示具名合成任务，不表示本人已受派，也不表示没有真实待办。"><button className="button" type="button" onClick={()=>set('mode','workspaces')}>选择其他工作区</button></Hint></header>{continuous?<div className="role-home-table-scroll"><table><thead><tr><th>办理任务</th><th>当前状态</th><th>本次范围</th><th>操作</th></tr></thead><tbody><tr><td className="role-home-task-name"><strong>关闭余量恢复与重新排程</strong><small>原关闭 → 新排程 → 现场接收</small></td><td data-label="当前状态"><span className="role-home-state">{stage}</span></td><td data-label="本次范围">5支 · {planning?.release?'已采纳3＋2支':'拟拆分3＋2支'}</td><td className="role-home-row-action"><a className="button primary" href="#task-route?task=recovery-five">继续余量恢复与排程</a></td></tr></tbody></table></div>:<div className="role-home-empty"><strong>本岗位的连续任务来源尚未接入</strong><p>在下方选择要办理的业务，核对相应单据或任务后继续。</p></div>}<div className="role-home-source-note">本人待办来源未接入，不能据此判断没有待办。</div></section>;
 const catalog=<section className="surface role-home-catalog"><header><div><h2>本岗工作区</h2><small>{role.name} · {role.pages.length}个入口</small></div><label>查找业务功能<input value={prefs.query} onChange={e=>set('query',e.target.value)} placeholder="输入采购、检验、维修等名称"/></label></header><div className="role-home-table-scroll"><table><thead><tr><th>工作区</th><th>办理内容</th><th>操作</th></tr></thead><tbody>{pages.map(p=><tr key={p.id}><td className="role-home-entry-name"><strong>{p.name}</strong></td><td className="role-home-entry-description">{entryFor(p).description}</td><td className="role-home-row-action"><Hint text={entryFor(p).description}><a className="button" href={p.href}>{entryFor(p).action}</a></Hint></td></tr>)}</tbody></table></div>{!pages.length&&<p>没有匹配入口。<button className="link" onClick={()=>set('query','')}>清除筛选</button></p>}</section>;
 return <section className="role-home"><header className="role-home-heading"><div><p className="role-home-kicker">岗位工作台</p><h1>我的工作</h1><details className="product-page-intro"><summary>页面简介</summary><div><p>{role.goal}。准备：{role.preparation}。{role.boundary}</p><p>岗位选择只整理入口，不授予本人身份、权限或业务批准。</p></div></details></div><label>岗位视图<select value={role.id} onChange={e=>setPrefs(p=>({...p,role:e.target.value,query:''}))}>{data.roles.map(r=><option key={r.id} value={r.id}>{r.name}</option>)}</select></label></header>
 <nav className="role-home-modes" aria-label="我的工作入口">{modes.map(([key,label])=><button key={key} aria-pressed={prefs.mode===key} onClick={()=>set('mode',key)}>{label}</button>)}</nav>
 {prefs.mode==='tasks'&&<>{taskList}{catalog}</>}{prefs.mode==='objects'&&taskList}{prefs.mode==='workspaces'&&catalog}
 <section className="surface role-home-personal"><h2>个人事项</h2>{data.unassignedPages.map(p=><Hint key={p.id} text="按费用来源、受益人与独立批准办理；支付情况另行核对。"><a className="button" href={p.href}>{p.name}</a></Hint>)}</section>
 <details className="role-home-basis"><summary>组织依据与原型范围</summary><p>25个岗位视图与80个工作区关联取自当前517选择；整理导航，不代表运行身份或本人待办来源。各专业页保留独立案例，未连接正式MES。</p></details></section>;
}
