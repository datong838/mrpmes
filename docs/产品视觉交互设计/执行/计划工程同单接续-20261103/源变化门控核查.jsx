import React,{useCallback,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import Gate from './PlanningSourceInvalidationGate.candidate.jsx';
function App(){const listener=useRef(null),[available,setAvailable]=useState(true);const watch=useCallback(fn=>{listener.current=fn;return()=>{if(listener.current===fn)listener.current=null;};},[]);return <main><h1>来源变化门控核查</h1><p>仅使用受控通知桩和无效句柄，不代表真实来源已接通。</p><button onClick={()=>listener.current?.()}>发送来源变化通知</button><button onClick={()=>setAvailable(x=>!x)}>切换通知接口</button><Gate watch={available?watch:null} engineeringEntries={[]} orderEntries={[]}/></main>}
createRoot(document.getElementById('root')).render(<App/>);
