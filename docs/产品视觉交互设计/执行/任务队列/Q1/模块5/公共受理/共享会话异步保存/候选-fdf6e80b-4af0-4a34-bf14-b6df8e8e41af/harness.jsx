import React, {useState,useEffect} from 'react';
import {createRoot} from 'react-dom/client';
import * as before from './WorkspaceSession.before.jsx';
import * as candidate from './WorkspaceSession.candidate.jsx';
import './style.css';
// A private synthetic authority supplies the exact DTO. No source or business
// permission is implemented or inferred by this hook regression harness.
// Workspace identity must be stable across parent status/button rerenders.
function StableCase({api,label}) {
 const [shown,show]=useState(true),[pending,setPending]=useState(null),[notice,note]=useState('尚未开始');
 const [authority]=useState(()=>{let head=0;const owner=Object.freeze({}),key='LOCAL-UNMOUNT-'+crypto.randomUUID();let latest=Object.freeze({head,owner,originalKey:key});return {initial:()=>latest,current:()=>latest,commit(){return latest=Object.freeze({head:++head,owner,originalKey:key});}};});
 const [Workspace]=useState(()=>function Workspace(){
  const [value,set]=api.useWorkspaceState('case.1',authority.initial),[count,inc]=api.useWorkspaceState('counter.1',0),[red,dispatch]=api.useWorkspaceReducer('reducer.1',(s,a)=>a.value,authority.initial);
  const [stable]=useState(()=>({set,dispatch}));
  function start(setter,kind){let finish;const gate=new Promise(r=>finish=r);gate.then(()=>{const exact=authority.commit();setter(kind==='reducer'?{value:exact}:exact);note('异步操作已完成，私有 head '+exact.head+'；原键不变。');});setPending(()=>finish);note('异步已开始；请先卸载工作区，再完成原操作。');}
  return <div className="workspace"><p>状态 DTO head：<b>{value.head}</b>；原 DTO 引用：<b>{value===authority.current()?'一致':'落后'}</b>；原 owner：{value.owner===authority.current().owner?'一致':'不一致'}</p><p>原键：{value.originalKey}</p><button onClick={()=>start(set,'state')}>开始状态异步保存</button><button onClick={()=>start(dispatch,'reducer')}>开始 reducer 异步保存</button><p>reducer DTO head：{red.head}；原引用：{red===authority.current()?'一致':'落后'}</p><button onClick={()=>{inc(x=>x+1);inc(x=>x+1);inc(x=>x+1);}}>连续三次函数式更新</button><p>函数式计数：{count}；setter稳定：{stable.set===set&&stable.dispatch===dispatch?'是':'否'}</p></div>;
 });
 const Provider=api.WorkspaceSessionProvider;
 return <section aria-label={label}><h2>{label}</h2><Provider><div className="actions"><button onClick={()=>show(s=>!s)}>{shown?'卸载工作区':'重新进入工作区'}</button><button disabled={!pending} onClick={()=>{pending();setPending(null);}}>完成原异步操作</button></div><p role="status">{notice}</p>{shown?<Workspace/>:<p>工作区已真正卸载，Provider 与原 Map 保持。</p>}</Provider></section>;
}
createRoot(document.getElementById('root')).render(<React.StrictMode><main><h1>共享会话 · 卸载与原状态恢复</h1><p>隔离的合成技术核验。先开始异步、卸载、完成、再进入；另测先重入再完成。这里只保存同一对象，不授业务资格。</p><StableCase api={before} label="原实现（首红对照）"/><StableCase api={candidate} label="同步 Map 候选"/></main></React.StrictMode>);
