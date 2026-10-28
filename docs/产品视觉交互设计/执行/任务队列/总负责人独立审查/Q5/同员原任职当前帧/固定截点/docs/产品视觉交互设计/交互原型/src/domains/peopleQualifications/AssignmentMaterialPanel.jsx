import React,{useState} from 'react';
import {useWorkspaceState} from '../../shared/WorkspaceSession';
import * as m from './assignmentMaterialCase.mjs';
import LinkedAssignmentPanel from './LinkedAssignmentPanel';
const labels={businessDate:'经营日',reason:'任职办理原因',positionCode:'本地合成岗位代码',legalEntityCode:'本地合成雇主代码',contractFrom:'新本地合同开始日（含）',contractTo:'新本地合同结束日（含）',validFrom:'任职开始时刻（带时区）',validTo:'任职结束时刻（不含，带时区）'};
export default function AssignmentMaterialPanel({flow,taskId,busy,perform}){
 const [s,set]=useWorkspaceState('hr01-assignment-material-'+taskId,()=>null);
 const [input,setInput]=useWorkspaceState('hr01-assignment-material-form-'+taskId,()=>null);
 const [alias,setAlias]=useState(false);
 const view=s&&m.ownsAssignmentMaterials(s)?m.readAssignmentMaterials(s,flow):null;
 function begin(){const n=m.createAssignmentMaterialCase(flow,taskId);set(n);setInput(m.initialAssignmentMaterialInput(n,flow));}
 return <section aria-label="同员任职材料任务"><h4>继续补齐此员工的任职材料</h4><p>档案发布只确认身份。先核同一员工的合同、雇主和完整旧集合，再做任职准备；旧案例的合同不能借给此员工。</p>
 {!s&&<button className="button" disabled={busy} onClick={()=>perform(async()=>begin())}>建立此员工的本地任职材料任务</button>}
 {s&&!m.ownsAssignmentMaterials(s)&&<><p role="status">原材料任务当前不可达，保留原记录；不能用归档恢复原观察。</p><button className="button" disabled={busy} onClick={()=>perform(async()=>begin())}>另建本地材料任务（不恢复原观察）</button></>}
 {s&&m.ownsAssignmentMaterials(s)&&<details><summary>本地材料读取与办理职责演示</summary><div className="assignment-actions"><button className="button" disabled={busy} onClick={()=>perform(async()=>set(m.transitionAssignmentMaterials(s,s.permissions.read?'revoke_read':'restore_read')))}>{s.permissions.read?'演示撤回材料读取':'仅恢复材料读取'}</button><button className="button" disabled={busy||!s.permissions.read||s.permissions.write} onClick={()=>perform(async()=>set(m.transitionAssignmentMaterials(s,'restore_write')))}>另行恢复材料办理职责</button></div></details>}
 {view?.kind==='unavailable'&&<><p role="status">{view.message}。任职原结果按本例独立结果读取权保留，材料正文保持隐藏。</p>{s.localReview&&<LinkedAssignmentPanel material={s} flow={flow} busy={busy} perform={perform} resultsOnly/>}</>}
 {view&&view.kind!=='unavailable'&&<><p>员工：{view.employeeName} · 已读档案版本 {view.employee.expectedVersion}。原归口：{view.archiveDepartment.code} · 部门版本 {view.archiveDepartment.row_version}。</p>
 <p>{view.kind==='not_observed'?'任职控制、原集合和合同尚未观察；不能把未知当空集。':'已形成此员工的独立本地合成材料；任职办理在下方继续。'}</p>
 {view.kind==='not_observed'&&input&&<><p>以下创建本例明确的本地合成合同与任职来源。合同保留日期，任职保留精确时刻；结束日按本例+08:00日历转为次日不含边界，不重写历史日期精度。</p><div className="assignment-form-grid">{Object.entries(labels).map(([key,label])=><label className="assignment-field" key={key}><span>{label}</span>{key==='reason'?<textarea aria-label={label} disabled={busy||!s.permissions.write} value={input[key]} onChange={e=>setInput({...input,[key]:e.target.value})}/>:<input aria-label={label} type={['businessDate','contractFrom','contractTo'].includes(key)?'date':'text'} disabled={busy||!s.permissions.write} value={input[key]} onChange={e=>setInput({...input,[key]:e.target.value})}/>}</label>)}<label className="assignment-field"><span>任职类别</span><select aria-label="材料任职类别" disabled={busy||!s.permissions.write} value={input.assignmentKind} onChange={e=>setInput({...input,assignmentKind:e.target.value})}><option value="primary">主岗</option><option value="concurrent">兼岗</option><option value="temporary">临岗</option></select></label></div><button className="button primary" disabled={busy||!s.permissions.write} onClick={()=>perform(async()=>set(await m.observeLocalAssignmentMaterials(s,flow,input)))}>封存此员工的本地完整材料观察</button></>}
 {view.kind==='observed_local'&&<><p>本次材料观察时的完整集合：控制0、原任职0、事件0、当前片段0、历史帧0、冻结片段0、续签0、合同1。这些是本例具名合成来源中的确证计数，不代表正式系统记录。</p><p>后继责任：任职经办核完整输入，独立职责核本地准入与影响。正式办理授权和独立批准须另行核定；不授岗位、工资、资格或开工。</p>{!view.localReview?<><label className="assignment-field"><span>本地独立复核责任</span><select aria-label="任职材料独立责任" value={alias?'alias':'independent'} disabled={busy} onChange={e=>setAlias(e.target.value==='alias')}><option value="independent">三名独立自然人</option><option value="alias">批准账号不同但与作者同人（应拒）</option></select></label><button className="button" disabled={busy||!s.permissions.write} onClick={()=>perform(async()=>set(await m.simulateAssignmentMaterialReview(s,flow,alias?'19080000-0000-4000-8000-000000000104':'19080000-0000-4000-8000-000000000103')))}>演示独立职责核任职完整材料</button></>:<><p>本地三自然人已核此材料和完整意图；不是正式企业批准。</p><LinkedAssignmentPanel material={s} flow={flow} busy={busy} perform={perform}/></>}<details><summary>本地材料原文与来源边界</summary><pre className="people-flow-material">{JSON.stringify(view,null,2)}</pre></details></>}
 </>}
 </section>;
}
