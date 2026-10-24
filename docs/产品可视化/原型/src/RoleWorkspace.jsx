import React,{useState} from 'react';
import {clientLabels,navigate as go} from './router';
import {experiences} from './design';
import {reportDescriptions} from './report-design';
const layoutNames={schedule:'资源与时间轴',bom:'工程结构',allocation:'逐笔分配',measurement:'原值与测量',inspection:'检验与判定',quality:'质量用途',stock:'实物维度',custody:'交接责任',document:'受控修订',knowledge:'有效知识',output:'固定口径输出',period:'期间范围',compare:'原事实与变更',risk:'风险与缺项',dashboard:'指标与下钻',exposure:'经济来源与匹配'};
function Box({title,aside,children}){return <section className="card"><div className="section-head"><h2>{title}</h2>{aside}</div>{children}</section>}
export function RoleWorkspace({product,selected,onRoleChange,openTask,source,client}){
 const [tab,setTab]=useState('tasks');
 const roles=Object.entries(product.roles).map(([id,map])=>({id,...map,library:product.libraries.find(l=>l.libraryId===map.libraryId)}));
 const role=roles.find(r=>r.id===selected);
 const pages=role?product.pages.filter(p=>p.roleViews.includes(role.viewId)):[];
 if(!role)return <><div className="page-title"><div><p className="eyebrow">ROLE WORKSPACES</p><h1>从你的岗位开始</h1><p>25个岗位入口按真实工作区组织。选择岗位后查看演示任务、责任交接、资料与输出。</p></div></div><div className="catalogue-grid">{roles.map(r=><button className="workspace-card" key={r.id} onClick={()=>onRoleChange(r.id)}><small>{r.id} / {r.viewId}</small><h2>{r.library.name.replace('岗位知识库','')}</h2><p>{product.pages.filter(p=>p.roleViews.includes(r.viewId)).map(p=>p.name).join(' · ')}</p><footer>进入岗位工作台 →</footer></button>)}</div></>;
 const reports=[...new Set(pages.flatMap(p=>p.reports))].map(id=>product.reports.find(r=>r.reportId===id));
 const libraries=[...new Set([role.libraryId,...pages.flatMap(p=>p.knowledge)])].map(id=>product.libraries.find(l=>l.libraryId===id));
 const tasks=pages.slice(0,4).map((page,i)=>({id:'DEMO-'+role.id+'-'+String(i+1).padStart(3,'0'),pageId:page.pageId,objectKey:'DEMO-'+page.pageId+'-001',queryAsOf:'2026-10-21 09:00 +08:00',page,state:['待来源核对','待处理','待责任交接'][i%3]}));
 return <>
  <button className="back-link" onClick={()=>onRoleChange('all')}>全部岗位入口</button>
  <div className="page-title"><div><p className="eyebrow">{role.id} / {role.viewId}</p><h1>{role.library.name.replace('岗位知识库','')}工作台</h1><p>从待办进入具体对象，核对来源与前置条件，再交给下一责任岗。</p></div><button onClick={()=>source({title:'岗位入口与权限边界',reference:product.source.product,content:{当前采用:product.source.product,岗位:role.library,工作区:pages.map(p=>({pageId:p.pageId,name:p.name,source:p.pageSource})),权限:product.permission}})} data-drilldown-kind="source">岗位依据</button></div>
  <div className="workspace-brief"><span>评审岗位视图 · 工作区映射来自当前选择；按钮与角色名称不签发运行权限。</span><small>合成任务 / {clientLabels[client]||client}</small></div>
  <div className="stat-grid">{[[pages.length,'关联工作区'],[reports.length,'相关输出入口'],[libraries.length,'知识入口'],[tasks.length,'合成任务样例']].map(([n,t])=><div className="stat" key={t}><span>{t}</span><strong>{n}</strong><small>目录与演示统计，非企业待办实数</small></div>)}</div>
  <div className="tabs">{[['tasks','我的任务'],['handoff','岗位交接'],['resources','资料与输出']].map(([v,t])=><button key={v} className={tab===v?'active':''} onClick={()=>setTab(v)}>{t}</button>)}</div>
  {tab==='tasks'&&<>
   <Box title="演示待办与对象" aside={<span className="pill">未连接真实任务队列</span>}><div className="role-task-list">{tasks.map(t=><button className="role-task" key={t.id} onClick={()=>openTask(t)}><div className="role-task-badge">{t.pageId}</div><div><small>{t.id}</small><h3>{t.page.name}</h3><p>{t.objectKey} · 查询截至 {t.queryAsOf}</p></div><span className="pill">{t.state}</span><b>进入任务 →</b></button>)}</div></Box>
   <Box title="我的专业工作区"><div className="catalogue-grid">{pages.map(p=><button className="workspace-card" key={p.pageId} onClick={()=>openTask({pageId:p.pageId,objectKey:null,id:null})}><small>{p.pageId}</small><h2>{p.name}</h2><p>{layoutNames[experiences[p.pageId]?.[0]]||'对象、任务与准确责任动作'}</p><footer>{p.actualActions.length?'进入任务与责任流程':'查看任务来源与责任交接'}</footer></button>)}</div></Box>
  </>}
  {tab==='handoff'&&<Box title="责任边界与下一岗位">{pages.map(p=><div className="handoff-item" key={p.pageId}><h3>{p.name}</h3><p>{p.duty['状态与交接']||p.duty['岗位与状态边界']||p.duty['分权与事实边界']||'按当前准确动作核对本岗职责与真实回执。'}</p><button onClick={()=>openTask({pageId:p.pageId,objectKey:null,id:null})}>查看该岗位任务</button><button onClick={()=>source({title:p.name+'当前依据',reference:p.pageSource,content:{当前重点:p.domainSpecificReview,当前与历史:p.currentAndHistory,准确动作:p.actualActions,原岗位目录:p.duty}})} data-drilldown-kind="source">核对当前选择</button></div>)}</Box>}
  {tab==='resources'&&<div className="two-column"><Box title="相关报表与业务输出">{reports.map(r=><button className="list-link" key={r.reportId} onClick={()=>go('reports',r.reportId)}>{r.name}<small>{reportDescriptions[r.reportId]}</small></button>)}</Box><Box title="岗位与领域知识">{libraries.map(l=><button className="list-link" key={l.libraryId} onClick={()=>go('knowledge',l.libraryId)}>{l.name}<small>同一批准修订复用；文章和来源仍各核当前权限。</small></button>)}</Box></div>}
 </>;
}
