import React,{useState} from 'react';
import {createRoot} from 'react-dom/client';
import ReconciliationEndPurpose from '../ReconciliationEndPurpose.jsx';

// Deliberately non-UUID layout DTOs. No business constructor, producer, private
// owner, approval authority, worker or service is imported by this preview.
const samplePieces = Array.from({length:5},(_,index)=>({
  attemptPieceId:'LAYOUT_ONLY_PIECE_'+index,
  sampleCode:'布局样件 '+(index+1),
  physicalEffect:['consumed','none','unknown','none','damaged'][index],
  operatorIdentityState:index===1||index===2?'unknown':'confirmed',
  completedPhysicalAttempts:index===2?0:1,
  custodyStatus:'in_storage',
  needsEvidence:index===1||index===2,
}));
function Preview(){
  const[end,setEnd]=useState('mobile'),[restricted,setRestricted]=useState(false),[pending,setPending]=useState(true),[message,setMessage]=useState('');
  const view={end,stage:pending?'pending':'original',restricted,sourceReadable:!restricted,summaryReadable:!restricted,locatorReadable:!restricted,busy:false,pieces:samplePieces,
    history:[{kind:'outcome',key:'LAYOUT_ONLY_CONFIRMED_SOURCE'}],pending:pending?{key:'LAYOUT_ONLY_PENDING_OPERATION'}:null,
    summary:restricted?{collectionStatus:'unavailable'}:{collectionStatus:'layout_only',pending,originalCount:4},
  };
  const observe=()=>setMessage('已选择只读入口。此布局样例不连接业务服务，任务状态未改变。');
  return <main>
    <aside className="preview-boundary"><h1>端内任务布局 · 独立候选</h1><p>仅用于检查布局和交互。使用明显标记的合成界面资料，不创建业务实例、签发批准或查询原结果，不是六端业务验收证据。</p></aside>
    <div className="preview-controls">
      <label>查看端内任务<select value={end} onChange={e=>{setEnd(e.target.value);setMessage('');}}>
        <option value="web">Web协同</option><option value="mobile">移动核对</option><option value="touch">触摸工位</option><option value="management">管理摘要</option><option value="deviceSync">设备观察</option><option value="desktop">桌面接续说明</option>
      </select></label>
      <label><input type="checkbox" checked={restricted} onChange={e=>setRestricted(e.target.checked)}/>演练：当前读取资料不可用</label>
      <label><input type="checkbox" checked={pending} onChange={e=>setPending(e.target.checked)}/>布局样例存在待核原键</label>
    </div>
    {end==='desktop'?<section><h2>专业桌面接续</h2><p>完整办理沿原工作区；本页不复制它的实例或原结果。</p><button onClick={()=>setEnd('mobile')}>返回移动核对布局</button></section>:<ReconciliationEndPurpose view={view} onReadOriginal={observe} onQueryOriginal={observe} onReturnDesktop={()=>setEnd('desktop')}/>}
    {message&&<p role="status">{message}</p>}
  </main>;
}
createRoot(document.getElementById('root')).render(<Preview/>);
