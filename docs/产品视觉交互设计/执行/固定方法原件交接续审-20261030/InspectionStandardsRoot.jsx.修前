import React from 'react';
import {useWorkspaceSnapshot,useWorkspaceState} from '../../shared/WorkspaceSession';
import {readProductionPlanIntake} from '../productionSources/productionPlanIntake';
import SameOrderInspectionTask from '../quality/SameOrderInspectionTask';
import InspectionStandardsWorkspace from './InspectionStandardsWorkspace';
export default function InspectionStandardsRoot(){
 const production=useWorkspaceSnapshot('pln01-production-sources-v1'),intake=readProductionPlanIntake(production),order=intake.productionOrderId||'unavailable',report=useWorkspaceSnapshot('pln07-actual-report:'+order);
 const[mode,setMode]=useWorkspaceState('quality.source.mode.v1',()=>report?.receipts?.length?'same-order':'independent');
 return <><div className="inventory-source-switch"><label>本次质量任务来源<select value={mode} onChange={e=>setMode(e.target.value)}><option value="same-order">本会话挤压产出 · 待检任务</option><option value="independent">独立标准、方法与检验准备案例</option></select></label><small>同单任务沿原实际产出；标准编制与其他独立案例各保原记录。</small></div>{mode==='same-order'?<SameOrderInspectionTask key={order} order={order}/>:<InspectionStandardsWorkspace/>}</>;
}
