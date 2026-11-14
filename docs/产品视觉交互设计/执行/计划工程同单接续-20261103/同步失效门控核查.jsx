import React,{useCallback,useState} from 'react';
import {createRoot} from 'react-dom/client';
import Gate from './PlanningSourceInvalidationGate.v2.jsx';
import {subscribeAllInvalidations} from './subscribeAllInvalidations.candidate.mjs';
let registrations=0,cleanups=0;
function App(){const [valid,setValid]=useState(false),[count,setCount]=useState('');const watch=useCallback(fn=>subscribeAllInvalidations([notify=>{registrations++;if(!valid)notify();return()=>{cleanups++;};}],fn),[valid]);return <main><h1>注册同步失效核查</h1><p>仅用受控通知桩；不代表真实来源。</p><button onClick={()=>setCount(`${registrations}/${cleanups}`)}>读取注册次数</button><p role="status">{count}</p><button onClick={()=>setValid(true)}>恢复通知源</button><Gate watch={watch} engineeringEntries={[]} orderEntries={[]}/></main>}
createRoot(document.getElementById('root')).render(<App/>);
