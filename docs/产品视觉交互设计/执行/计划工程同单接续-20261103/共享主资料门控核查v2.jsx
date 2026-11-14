import React,{useCallback,useState} from 'react';
import {createRoot} from 'react-dom/client';
import Gate from './PlanningSourceInvalidationGate.v2.jsx';
import {subscribeAllInvalidations} from './subscribeAllInvalidations.candidate.mjs';
import {createSharedLocalMaster,createSharedLocalMasterReader,setSharedLocalMasterRead,subscribeSharedLocalMasterInvalidation} from './sharedLocalMasterInvalidation.candidate.mjs';
const master=createSharedLocalMaster({tenantId:'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',itemCode:'I',itemName:'合成型材',customerCode:'C',customerName:'合成客户',uomCode:'P',uomName:'支',currencyCode:'CNY',paymentTermsDays:30}),reader=createSharedLocalMasterReader(master.owner);
function App(){const [enabled,setEnabled]=useState(true);const watch=useCallback(fn=>subscribeAllInvalidations([notify=>subscribeSharedLocalMasterInvalidation(reader,notify)],fn),[]);return <main><h1>共享主资料失效门控</h1><p>仅连接隔离合成主资料作者；工程、订单及期限未接入。</p><button onClick={()=>{setSharedLocalMasterRead(master.owner,!enabled);setEnabled(!enabled);}}>{enabled?'撤销共享主资料读权':'恢复共享主资料读权'}</button><Gate watch={watch} engineeringEntries={[]} orderEntries={[]}/></main>}
createRoot(document.getElementById('root')).render(<App/>);
