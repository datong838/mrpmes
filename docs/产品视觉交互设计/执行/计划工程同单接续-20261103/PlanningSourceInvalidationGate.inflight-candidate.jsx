import React,{useEffect,useRef,useState} from 'react';
import Selection from './PlanningSessionSourceSelection.inflight-candidate.jsx';

// A host-owned watcher must report every relevant source/authority change and
// expiry. A notification invalidates the view; it never proves a source valid.
// This component does not itself supply that watcher or establish completeness.
export default function PlanningSourceInvalidationGate({watch,engineeringEntries,orderEntries}){
 const [status,setStatus]=useState('connecting'),[connectedWatch,setConnectedWatch]=useState(null),[connectedGeneration,setConnectedGeneration]=useState(-1),[opened,setOpened]=useState(false),[generation,setGeneration]=useState(0);
 const generationRef=useRef(0);
 useEffect(()=>{
  let active=true,registering=true,invalidatedDuringRegistration=false,unsubscribe;
  setOpened(false);setStatus('connecting');
  const invalidate=()=>{if(!active)return;setOpened(false);if(registering){invalidatedDuringRegistration=true;setStatus('unavailable');return;}generationRef.current++;setGeneration(generationRef.current);setStatus('changed');};
  if(typeof watch!=='function'){setStatus('unavailable');return()=>{active=false;};}
  try{unsubscribe=watch(invalidate);registering=false;if(invalidatedDuringRegistration||typeof unsubscribe!=='function'){if(typeof unsubscribe==='function')unsubscribe();setStatus('unavailable');return()=>{active=false;};}setConnectedWatch(()=>watch);setConnectedGeneration(generation);setStatus('ready');}catch{registering=false;setStatus('unavailable');}
  return()=>{active=false;if(typeof unsubscribe==='function')unsubscribe();};
 },[watch,generation]);
 return <section aria-label="生产来源变化监测">
  {status==='connecting'&&<p role="status">正在连接来源变化提示。</p>}
  {status==='unavailable'&&<><p role="alert">当前无法监测来源变化，请回原责任岗核对；本页暂不能读取来源。</p>{watch&&<button type="button" onClick={()=>{generationRef.current++;setGeneration(generationRef.current);}}>重新连接变化提示</button>}</>}
  {status==='changed'&&<p role="alert">来源或读取条件已变化，先前页面已关闭。请重新读取原件。</p>}
  {watch&&connectedWatch===watch&&connectedGeneration===generation&&(status==='ready'||status==='changed')&&!opened&&<button type="button" onClick={()=>{setOpened(true);setStatus('ready');}}>重新选择并读取来源</button>}
  {watch&&connectedWatch===watch&&connectedGeneration===generation&&status==='ready'&&opened&&<Selection key={generation} engineeringEntries={engineeringEntries} orderEntries={orderEntries}/>}
 </section>;
}
