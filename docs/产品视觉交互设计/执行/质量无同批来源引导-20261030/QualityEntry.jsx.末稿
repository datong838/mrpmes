import '../../shared/workspaceSourceSwitch.css';
import React from 'react';
import {useWorkspaceSnapshot,useWorkspaceState} from '../../shared/WorkspaceSession';
import QualityWorkspace from './QualityWorkspace';
import StandardResultDispositionIntake from './StandardResultDispositionIntake';
export default function QualityEntry(){
 const offer=useWorkspaceSnapshot('quality.standard-result.disposition.offer');
 const [mode,setMode]=useWorkspaceState('quality.disposition.source.mode','independent');
 return <><div className="inventory-source-switch"><label>本次质量处置来源<select aria-label="本次质量处置来源" value={mode} onChange={e=>setMode(e.target.value)}>{offer&&<option value="same-result">本会话本批不通过结果 · 处置交接</option>}<option value="independent">独立隔离品与不合格处置案例</option></select></label><small>{offer?'本批结果沿原任务读取；独立案例的库存、批准或放行不能借给本批。':'本会话尚无检验不通过结果交接；当前展示独立处置案例。'}</small>{!offer&&<a href="#inspection">前往采样、原值与检验结果</a>}</div>{mode==='same-result'?<StandardResultDispositionIntake offer={offer}/>:<QualityWorkspace/>}</>;
}
