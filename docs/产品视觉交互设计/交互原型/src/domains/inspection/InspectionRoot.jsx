import '../../shared/workspaceSourceSwitch.css';
import React from 'react';
import {useWorkspaceSnapshot,useWorkspaceState} from '../../shared/WorkspaceSession';
import {readProductionPlanIntake} from '../productionSources/productionPlanIntake';
import SameOrderSamplingCollection from '../quality/SameOrderSamplingCollection';
import InspectionWorkspace from './InspectionWorkspace';
import PublishedStandardInspection from './PublishedStandardInspection';
export default function InspectionRoot(){
 const offer=useWorkspaceSnapshot('quality.standard-inspection.offer');
 const production=useWorkspaceSnapshot('pln01-production-sources-v1'),intake=readProductionPlanIntake(production),order=intake.productionOrderId||'unavailable',task=useWorkspaceSnapshot('pln09-inspection-task:'+order);
 const[mode,setMode]=useWorkspaceState('quality.sampling.source.mode.v1',()=>task?.receipts?.some(x=>x.commandCode==='quality.openInspection')?'same-order':'independent');
 return <><div className="inventory-source-switch"><label>本次采样与测量来源<select value={mode} onChange={e=>setMode(e.target.value)}>{offer&&<option value="published-standard">本会话新发布标准 · 批次检验准备</option>}<option value="same-order">本会话原检验任务 · 实际样件</option><option value="independent">独立采样、物理测量与原值案例</option></select></label><small>本单实际样件与独立测量案例分别留原件，不互相补作已完成。</small></div>{mode==='published-standard'?<PublishedStandardInspection key={offer?.publicationId||'missing'} offer={offer}/>:mode==='same-order'?<SameOrderSamplingCollection key={order} order={order}/>:<InspectionWorkspace/>}</>;
}
