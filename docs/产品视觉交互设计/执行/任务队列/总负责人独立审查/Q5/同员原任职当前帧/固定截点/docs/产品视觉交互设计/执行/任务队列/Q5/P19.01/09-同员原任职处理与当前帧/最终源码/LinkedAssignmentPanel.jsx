import React,{useState} from 'react';
import {useWorkspaceState} from '../../shared/WorkspaceSession';
import * as a from './assignmentCase.mjs';
import {captureAssignmentMaterialSeed} from './assignmentMaterialCase.mjs';
import AssignmentResolutionPanel from './AssignmentResolutionPanel';
import {hasAssignmentResolution} from './assignmentResolutionCase.mjs';
export default function LinkedAssignmentPanel({material,flow,busy,perform,resultsOnly=false}){
 const [s,set]=useWorkspaceState('hr01-linked-assignment-'+material.caseId,()=>null),[p,setPrepared]=useWorkspaceState('hr01-linked-assignment-prepared-'+material.caseId,()=>null),[loseResponse,setLoseResponse]=useState(true);
 const owned=s&&a.ownsAssignment(s),current=owned?a.assignmentCurrent(s):null,transferred=owned&&hasAssignmentResolution(s.caseId),attempt=owned?s.attempts[0]:null;
 return <section aria-label="同员首次任职登记"><h4>核完整准备，再登记此员工的首次任职</h4><p>只使用上方当前材料和本地独立复核意图。完整登记由本例固定模型形成控制、事件和全帧；不替企业正式授权，也不授账号、工资或开工。</p>
 {!s&&!resultsOnly&&<button className="button" disabled={busy} onClick={()=>perform(async()=>set(a.createAssignmentFromMaterialSeed(captureAssignmentMaterialSeed(material,flow))))}>领取已复核材料的首次任职任务</button>}
 {s&&!owned&&<p role="status">原任职任务当前不可达，保留原结果；不从归档或相同材料重建。</p>}
 {owned&&<><p>员工：{s.employee.label} · 档案版本 {s.employee.version}。当前任职：{current.kind==='unknown'?'原结果待核，仅查原键':current.assignmentCount?(transferred?'首次登记时已完成；当前处理见下方任务':'本地首次任职已登记'):'确证本地旧集合为空，尚未登记'}。</p>
 {!attempt&&!resultsOnly&&<><button className="button" disabled={busy} onClick={()=>perform(async()=>setPrepared(await a.prepareAssignment(s,'register',a.initialAssignmentInput(s))))}>核完整首次任职准备</button>{p&&<><p>已核完整经营日、原因及12项必需字段，首次控制为确证缺行；本次准备不带未来控制ID或0版本。</p><details><summary>完整登记业务输入与用源</summary><pre className="people-flow-assignment-prepared">{JSON.stringify(p,null,2)}</pre></details><label className="assignment-check"><input type="checkbox" checked={loseResponse} disabled={busy} onChange={e=>setLoseResponse(e.target.checked)}/>演示提交后响应丢失，随后只查原键</label><button className="button primary" disabled={busy} onClick={()=>perform(async()=>set(await a.executeAssignment(s,p,{loseResponse})))}>登记此员工的本地首次任职</button></>}</>}
 {attempt&&<><p>{attempt.status==='unknown'?'本次原键结果未知，不换键补做、不显示成功。':'已沿原键取得本地任职登记结果；原员工档案、合同和历史劳动工资保持。'}</p><button className="button" disabled={busy} onClick={()=>perform(async()=>set(a.lookupAssignment(s,attempt.key)))}>沿此次任职原键查询</button><details><summary>本次任职完整原输入与结果</summary><pre className="people-flow-assignment-original">{JSON.stringify(attempt,null,2)}</pre></details></>}
 <details><summary>首次登记时的控制与全帧</summary><pre className="people-flow-assignment-current">{JSON.stringify(current,null,2)}</pre></details>{attempt?.status==='recorded'&&<AssignmentResolutionPanel registration={s} material={material} flow={flow} busy={busy} perform={perform} resultsOnly={resultsOnly}/>}</>}
 </section>;
}
