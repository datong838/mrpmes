import React from 'react';
import {useWorkspaceSnapshot,useWorkspaceState} from '../../shared/WorkspaceSession';
import ExecutionWorkspace from './ExecutionWorkspace';
import ReworkDispositionIntake from './ReworkDispositionIntake';
import '../../shared/workspaceSourceSwitch.css';

export default function ExecutionEntry(){
  const offer=useWorkspaceSnapshot('production.quality-rework.offer');
  const [mode,setMode]=useWorkspaceState('production.entry.mode','existing');
  return <><div className="inventory-source-switch"><label>本次生产办理来源<select aria-label="本次生产办理来源" value={mode} onChange={e=>setMode(e.target.value)}>{offer&&<option value="quality-rework">本会话原质量决定 · 指定返工接手</option>}<option value="existing">原生产单现场与独立执行案例</option></select></label><small>返工沿原质量决定；独立现场案例的派工、占用或产出不能借给本批。</small></div>{mode==='quality-rework'?<ReworkDispositionIntake key={offer?.decisionId||'missing'} offer={offer}/>:<ExecutionWorkspace/>}</>;
}
