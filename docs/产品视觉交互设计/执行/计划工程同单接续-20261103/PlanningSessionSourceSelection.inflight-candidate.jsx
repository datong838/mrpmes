import React,{useEffect,useState} from 'react';
import {createPlanningEngineeringHandoff} from '../../交互原型/src/domains/productionSources/planningEngineeringHandoff.js';
import {inspectLocalOrderLifecycle} from '../../交互原型/src/domains/salesOrders/localOrderLifecycle.js';
import Panel from './PlanningSourceMatchPanel.v2.jsx';

// The enclosing app supplies its current-session entries, never serialized IDs.
// Selection only observes sources; it does not create or authorize a production order.
export default function PlanningSessionSourceSelection({engineeringEntries=[],orderEntries=[]}){
 const [engineeringEntry,setEngineeringEntry]=useState(null),[orderEntry,setOrderEntry]=useState(null);
 const engineeringIndex=engineeringEntries.indexOf(engineeringEntry),orderIndex=orderEntries.indexOf(orderEntry);
 const [selection,setSelection]=useState(null),[error,setError]=useState(''),[generation,setGeneration]=useState(0);
 const clear=()=>{setSelection(null);setError('');};
 useEffect(()=>{if(engineeringEntry&&engineeringIndex<0){setEngineeringEntry(null);setSelection(null);}if(orderEntry&&orderIndex<0){setOrderEntry(null);setSelection(null);}},[engineeringEntry,orderEntry,engineeringIndex,orderIndex]);
 function readSelected(){
  clear();
  const engineering=engineeringEntry;
  if(engineeringIndex<0||orderIndex<0||engineering?.grant?.purpose!=='planning_basis'||!engineering.reader||!orderEntry?.handle){setError('请分别选择本会话交给计划岗的工程资料和订单原事项。');return;}
  const handoff=createPlanningEngineeringHandoff(engineering.reader);
  if(!handoff.ok){setError('工程资料当前不可用于计划核对，请回工程交接处重新读取并确认。');return;}
  const order=inspectLocalOrderLifecycle(orderEntry.handle);
  if(order.state!=='readable'||!order.reader||order.pending||order.inflight||order.order?.state!=='confirmed'||!Array.isArray(order.lines)||!Array.isArray(order.records)){
   setError('订单原事项当前不可读或尚未确认，请回订单责任岗核对原结果。');return;
  }
  const confirmed=order.records.filter(r=>r.command==='confirm'&&r.response?.command==='order.confirm'&&r.response?.result?.orderId===order.order.id&&r.response.result.orderVersion===order.order.version);
  if(confirmed.length!==1){setError('订单确认原结果未核齐，请回原订单按原键查询。');return;}
  const confirmedIds=confirmed[0].response.result.confirmedLineIds;
  if(!Array.isArray(confirmedIds)){setError('订单确认行原结果未核齐，请回原订单核对。');return;}
  const lines=order.lines.filter(line=>confirmedIds.includes(line.id)).map((line,i)=>({id:line.id,label:`${order.order.customerOrderNo||'已确认订单'} · 第${order.lines.indexOf(line)+1}行 · ${line.quantity?.value??'数量待核'} · 单位待核`}));
  if(!lines.length){setError('该原结果没有可核对的确认订单行。');return;}
  setSelection({engineering,orderEntry,reader:engineering.reader,owner:orderEntry.handle,lines});setGeneration(x=>x+1);
 }
 return <section aria-label="选择本会话生产来源"><h2>选择本会话来源</h2><p>分别选择工程交接和已确认订单，再读取当前原件。每次办理前都要重新核对。</p>
  <label>工程交接<select value={engineeringIndex<0?'':String(engineeringIndex)} onChange={e=>{setEngineeringEntry(e.target.value===''?null:engineeringEntries[Number(e.target.value)]);clear();}}><option value="">请选择工程交接</option>{engineeringEntries.map((entry,i)=><option key={i} value={String(i)} disabled={entry?.grant?.purpose!=='planning_basis'}>工程交接 {i+1}{entry?.grant?.purpose!=='planning_basis'?'（非计划用途）':''}</option>)}</select></label>
  <label>订单原事项<select value={orderIndex<0?'':String(orderIndex)} onChange={e=>{setOrderEntry(e.target.value===''?null:orderEntries[Number(e.target.value)]);clear();}}><option value="">请选择订单原事项</option>{orderEntries.map((_,i)=><option key={i} value={String(i)}>订单原事项 {i+1}</option>)}</select></label>
  <button type="button" onClick={readSelected}>读取所选来源</button>{error&&<p role="alert">{error}</p>}
  {selection&&engineeringIndex>=0&&orderIndex>=0&&selection.engineering===engineeringEntry&&selection.orderEntry===orderEntry&&<Panel key={generation} planningReader={selection.reader} orderOwner={selection.owner} orderLines={selection.lines}/>}
 </section>;
}
