import '../../shared/workspaceSourceSwitch.css';
import MethodStandardVisualExampleWorkspace from './MethodStandardVisualExampleWorkspace.jsx';
import MethodStandardVisualWorkspace from './MethodStandardVisualWorkspace.jsx';
import FixedMethodHandoff from '../quality/FixedMethodHandoff.jsx';
import React from 'react';
import {useWorkspaceSnapshot,useWorkspaceState} from '../../shared/WorkspaceSession';
import {readProductionPlanIntake} from '../productionSources/productionPlanIntake';
import SameOrderInspectionTask from '../quality/SameOrderInspectionTask';
import InspectionStandardsWorkspace from './InspectionStandardsWorkspace';
export default function InspectionStandardsRoot(){
 const methodVisualHandoff=useWorkspaceSnapshot('quality.method-standard.visual-handoff');
 const production=useWorkspaceSnapshot('pln01-production-sources-v1'),intake=readProductionPlanIntake(production),order=intake.productionOrderId||'unavailable',report=useWorkspaceSnapshot('pln07-actual-report:'+order);
 const[mode,setMode]=useWorkspaceState('quality.source.mode.v1',()=>report?.receipts?.length?'same-order':'independent');
 return <><div className="inventory-source-switch"><label>本次质量任务来源<select value={mode} onChange={e=>setMode(e.target.value)}>{methodVisualHandoff&&<option value="method-standard-visual">本会话新固定方法 · 标准编制演练</option>}<option value="standard-visual-example">独立数值标准 · 完整交互样例</option><option value="same-order">本会话挤压产出 · 待检任务</option><option value="method-original">本会话已签发固定方法 · 原件核对</option><option value="independent">独立标准、方法与检验准备案例</option></select></label><small>同单任务沿原实际产出；标准编制与其他独立案例各保原记录。</small></div>{mode==='standard-visual-example'?<MethodStandardVisualExampleWorkspace/>:mode==='method-standard-visual'&&methodVisualHandoff?<MethodStandardVisualWorkspace handoff={methodVisualHandoff}/>:mode==='same-order'?<SameOrderInspectionTask key={order} order={order}/>:mode==='method-original'?<FixedMethodHandoff/>:<InspectionStandardsWorkspace/>}</>;
}
