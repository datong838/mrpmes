import React,{useState} from 'react';
import {useWorkspaceState} from '../../shared/WorkspaceSession';
import roleViews from '../roleTaskHome/roleViews.json';
import {ENTERPRISE, staff, staffOf, staffByRole, staffLabel, readLogin, writeLogin} from '../../shared/loginSession';
import {groupRoles} from '../../shared/roleGroups';
import './sessionPreview.css';

// 进入工作台：首次打开先登录，已登录再进来直接确认范围；登录只记人员/工厂/岗位，不做鉴权。
export default function SessionPreview(){
 const [,setHome]=useWorkspaceState('role-task-home-presentation-v1',()=>({role:'ROLE-06',mode:'tasks',query:''}));
 const saved=readLogin();
 const [step,setStep]=useState(saved?'context':'account');
 const [person,setPerson]=useState(saved?.person||staff[5].name);
 const [factory,setFactory]=useState(saved?.factory||'一号工厂');
 const [role,setRole]=useState(saved?.role||'ROLE-06');
 const roleName=roleViews.roles.find(item=>item.id===role)?.name||'计划员';
 // 一岗一人：换人选岗、换岗选人，两个下拉始终对应同一个人。
 const pickPerson=name=>{const holder=staffOf(name);setPerson(name);if(holder)setRole(holder.role);};
 const pickRole=id=>{setRole(id);const holder=staffByRole(id);if(holder)setPerson(holder.name);};
 const enter=()=>{
   writeLogin({person,factory,role,roleName});
   setHome(current=>({...current,role,mode:'tasks',query:'',previewPerson:person,previewFactory:factory}));
   window.location.hash='#workbench';
 };
 return <main className="session-preview">
  <div className="session-brand"><span>{ENTERPRISE} · 制造协同平台</span><h1>让每一项生产任务<br/>都有清晰的下一步</h1><p>从计划、现场到交付，在同一个工作台查看需要处理的事项。</p><div><b>生产计划</b><b>现场协同</b><b>质量交付</b></div><small>{ENTERPRISE}</small></div>
  <section className="session-card">
    {saved&&<a href="#workbench" className="session-close">返回工作台</a>}
    {step==='account'?<>
      <p className="session-kicker">欢迎使用{ENTERPRISE}制造协同平台</p>
      <h2>进入工作台</h2>
      <p>选择当前人员，继续确认企业与岗位。</p>
      <label>当前人员<select aria-label="当前人员" value={person} onChange={e=>pickPerson(e.target.value)}>{groupRoles(roleViews.roles).map(group=><optgroup key={group.id} label={group.label}>{group.items.map(item=>{const holder=staffByRole(item.id);return holder&&<option key={holder.name} value={holder.name}>{staffLabel(holder.name)}</option>;})}</optgroup>)}</select></label>
      <button type="button" className="session-primary" onClick={()=>setStep('context')}>下一步</button>
      <p className="session-note">登录后按所选岗位进入工作台，可在右上角随时切换人员与范围。</p>
    </>:<>
      <p className="session-kicker">你好，{person}</p>
      <h2>选择工作范围</h2>
      <p>确认企业与岗位后，进入工作台。</p>
      <label>企业<input value={ENTERPRISE} readOnly/></label>
      <label>工厂<select aria-label="工厂" value={factory} onChange={e=>setFactory(e.target.value)}><option>一号工厂</option><option>二号工厂</option><option>三号工厂</option></select></label>
      <label>岗位<select aria-label="岗位" value={role} onChange={e=>pickRole(e.target.value)}>{groupRoles(roleViews.roles).map(group=><optgroup key={group.id} label={group.label}>{group.items.map(item=>{const holder=staffByRole(item.id);return <option key={item.id} value={item.id}>{holder?`${item.name} · ${holder.name}`:item.name}</option>;})}</optgroup>)}</select></label>
      <div className="session-context"><span>本次选择</span><strong>{staffLabel(person)} · {factory}</strong><small>{roleName}</small></div>
      <button type="button" className="session-primary" onClick={enter}>进入工作台</button>
      <button className="session-back" type="button" onClick={()=>setStep('account')}>重新选择人员</button>
    </>}
  </section>
 </main>;
}
