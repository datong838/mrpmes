import React,{useState} from 'react';
import {createRoot} from 'react-dom/client';
import Selection from './PlanningSessionSourceSelection.v2.jsx';
const first={grant:{purpose:'planning_basis'},reader:{}},second={grant:{purpose:'planning_basis'},reader:{}},order={handle:{}};
function App(){const [entries,setEntries]=useState([first,second]);return <main><h1>来源列表变化核查</h1><p>仅使用无效句柄检查选择指向，不建立业务原件。</p><button onClick={()=>setEntries([second,first])}>重排工程交接</button><button onClick={()=>setEntries([first])}>移除第二份交接</button><button onClick={()=>setEntries([first,second])}>恢复第二份交接</button><Selection engineeringEntries={entries} orderEntries={[order]}/></main>}
createRoot(document.getElementById('root')).render(<App/>);
