import React,{useRef,useState} from 'react';
import EngineeringBundleTaskPanel from './EngineeringBundleTaskPanel';
import {useWorkspaceState} from '../../shared/WorkspaceSession';
import {DesignTool} from '../../shared/DesignReviewTools';
import {createSpecEngineeringReader} from '../productSpecification/specDraftSessionModel.js';
import {createLocalEngineeringCohortMaterialReader} from './localEngineeringCohortMaterials.js';
import {bindLocalEngineeringCohortQualityParticipation,createLocalEngineeringCohortReader,readLocalEngineeringCohortQualityPublicationInput,createLocalEngineeringCohortSource,prepareLocalEngineeringCohort,selectLocalEngineeringCohortRole,reviewLocalEngineeringCohort,commitLocalEngineeringCohort,readLocalEngineeringCohortOriginal,inspectLocalEngineeringCohort} from './localEngineeringCohortSource.js';
const labels={spec:'技术规格',route:'工艺路线',bom:'用料清单',quality:'检验标准'};
const messages={current_adopted_issuer_required:'请由签发岗核对当前已采用的四稿。',same_quality_issued_participation_required:'未取得本版检验标准对应的已签发适用规则，请返回检验标准核对；不能采用其它稿或归档规则。',invalid_reason:'请填写有效的采用业务日期和1至2000字的采用说明。',denied:'当前不能读取采用来源，原方案与结果保留，恢复原读权后再核对。',current_same_parent_materials_required:'工程依据或检验方法来源尚未核齐，请先完成本工程的原依据签发与检验标准。',same_parent_complete_sources_required:'当前四份工程稿、主资料或其来源不一致，请分别核对原稿。',source_capture_incomplete:'本次仍有未齐的固定来源，未生成采用方案。请按逐稿依据清单补齐后重核。',source_unavailable:'当前四稿或其依据已变化，请核原版本；已有方案和结果保留。',prepared_source_changed:'采用方案所据来源已变化，请由编制岗重新核对。',author_required:'请由工程编制岗核对并编制采用方案。',reviewer_required:'请由独立审核岗办理本方案审核。',issuer_required:'请由签发岗执行已批准的采用方案。',review_or_source_changed:'原批准或来源已变化，本次未采用。',owner_ended:'原采用会话已结束，不能用归档记录恢复办理。',pending_original:'原采用结果尚未收到，请按原请求查询结果。'};
export default function CohortAdoptionPanel({sessions,productSpecSource}){
 const [saved,setSaved]=useWorkspaceState('engineering.cohort.adoption.'+sessions.bomSession.owner,()=>({owner:null,businessDate:new Date().toLocaleDateString('en-CA'),reason:'核准产品规格主资料与本工程四份原稿的采用关系',reviewReason:'',key:null,pending:null,summary:null,role:'author'}));
 const [busy,setBusy]=useState(false),[error,setError]=useState(''),[raw,setRaw]=useState(null),running=useRef(false);
 const ready=!!productSpecSource&&!!sessions.specSession&&!!sessions.routeSession&&!!sessions.bomSession&&!!sessions.methodTask&&!!sessions.qualityMaterialReader&&!!sessions.qualityOwner;
 const run=async action=>{if(running.current)return;running.current=true;setBusy(true);setError('');setRaw(null);try{await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));let owner=saved.owner,result;
  if(action==='prepare'){
   if(!owner){const sources=createLocalEngineeringCohortMaterialReader(sessions.methodTask,sessions.qualityMaterialReader);if(!sources.ok){setError(messages[sources.state]||'本工程来源尚未核齐。');return;}const made=createLocalEngineeringCohortSource(createSpecEngineeringReader(sessions.specSession),sessions.routeSession,sessions.bomSession,sources.reader,sessions.qualityOwner,productSpecSource);if(!made.ok){setError(messages[made.state]||'请核对四稿和主资料。');return;}owner=made.owner;setSaved(x=>({...x,owner}));}
   result=prepareLocalEngineeringCohort(owner,saved.businessDate,saved.reason);
  }else if(action==='approve'||action==='reject')result=reviewLocalEngineeringCohort(owner,action,saved.reviewReason);
  else if(action==='adopt'){const key=saved.key||crypto.randomUUID();setSaved(x=>({...x,key}));result=commitLocalEngineeringCohort(owner,key);}
  else if(action==='recover'){const p=saved.pending,record=p&&readLocalEngineeringCohortOriginal(owner,p.command,p.key,p.requestDigest);result=record?{ok:true,state:'received'}:{ok:false,state:'pending_original'};}
  else if(action==='policy'){
   result=bindLocalEngineeringCohortQualityParticipation(owner,sessions.qualityParticipationOwner);
   if(result.ok){const input=readLocalEngineeringCohortQualityPublicationInput(createLocalEngineeringCohortReader(owner),result.applicabilityPolicyRevisionId);if(!input)result={ok:false,state:'same_quality_issued_participation_required'};else setSaved(x=>({...x,participation:{revisionId:input.originalQualityInput.applicabilityPolicy.revisionId,qualityRevisionId:input.originalQualityInput.qualityRevisionId,sourceCount:Object.keys(input.originalQualityInput.applicability.selections).length}}));}
  }else if(action==='read')result={ok:true};
  if(!result?.ok)setError(messages[result?.state]||'本次未完成，请核对当前岗位、输入和完整来源。');
  if(result?.pending)setSaved(x=>({...x,pending:result.pending}));
  const view=inspectLocalEngineeringCohort(owner);if(view.state==='owner_ended'||view.state==='denied'){setSaved(x=>({...x,summary:null}));setError(messages[view.state]);return;}const intent=view.prepared?.intent;
  const summary={state:view.state,current:view.current,review:view.review?.decision||null,members:view.head?.members.map(m=>({role:m.role,version:m.draftObservation.expectedVersion}))||null,mappings:intent?Object.keys(labels).map(role=>({role,count:intent.adoptionMappings.filter(m=>m.role===role).length})):null};
  setSaved(x=>({...x,summary,pending:view.pending||null,role:view.role||x.role}));
 }catch{setError('当前结果未能核回，请保留原方案，重新核对当前结果，不重复采用。');}finally{running.current=false;setBusy(false);}};
 const chooseRole=role=>{const result=selectLocalEngineeringCohortRole(saved.owner,role);if(result.ok)setSaved(x=>({...x,role}));else setError('原采用会话不可用，请核对原结果。');};
 const adopted=!!saved.summary?.members,locked=busy||!!saved.pending;
 return <section className="emt-card cohort-adoption" aria-label="产品主资料与四稿采用"><h3>确认主资料与四份工程稿的采用关系</h3><details><summary>采用前核什么</summary><p>核对本产品主资料、技术规格、工艺路线、用料清单和检验标准。采用方案逐项保留原版本及引用，由不同岗位编制、审核和签发；采用后再办理整包校验与发布。</p></details>
 {!ready&&<p role="status">请先取得同一规格、路线、用料和检验标准的完整已签发依据，再编制采用方案。</p>}
 <div className="emt-form"><label className="emt-field"><span>采用业务日期</span><input type="date" value={saved.businessDate} disabled={locked||adopted||!!saved.summary?.mappings||saved.role!=='author'} onChange={e=>setSaved(x=>({...x,businessDate:e.target.value}))}/></label><label className="emt-field"><span>采用说明</span><textarea value={saved.reason} maxLength={2000} disabled={locked||adopted||!!saved.summary?.mappings||saved.role!=='author'} onChange={e=>setSaved(x=>({...x,reason:e.target.value}))}/></label></div>
 <button disabled={locked||adopted||!ready||saved.role!=='author'||!saved.reason.trim()} onClick={()=>run('prepare')}>核四稿来源并编制采用方案</button>
 {saved.summary?.mappings&&!adopted&&saved.role==='author'&&<button disabled={locked} onClick={()=>setSaved(x=>({...x,summary:null}))}>修改采用输入并重新核对</button>}
 {saved.summary?.mappings&&<div className="emt-table-scroll"><table><thead><tr><th>工程原稿</th><th>本次采用引用数</th></tr></thead><tbody>{saved.summary.mappings.map(m=><tr key={m.role}><td>{labels[m.role]}</td><td>{m.count}</td></tr>)}</tbody></table></div>}
 {saved.summary?.mappings&&!adopted&&<><label className="emt-field"><span>采用审核意见</span><textarea value={saved.reviewReason} maxLength={2000} disabled={locked||saved.role!=='reviewer'} onChange={e=>setSaved(x=>({...x,reviewReason:e.target.value}))}/></label><div className="emt-actions"><button disabled={locked||saved.role!=='reviewer'||!saved.reviewReason.trim()} onClick={()=>run('approve')}>独立批准采用方案</button><button disabled={locked||saved.role!=='reviewer'||!saved.reviewReason.trim()} onClick={()=>run('reject')}>退回采用方案</button><button disabled={locked||saved.role!=='issuer'||saved.summary.review!=='approve'} onClick={()=>run('adopt')}>执行已批准的四稿采用</button></div></>}
 {saved.pending&&<button disabled={busy} onClick={()=>run('recover')}>查询原四稿采用结果</button>}
 {adopted&&<p role="status">已收到四稿采用结果。{saved.summary.current?'当前来源一致，继续办理整包校验与独立审查。':'当前来源待核；已采用原记录保留。'}</p>}
 {saved.owner&&<button disabled={busy} onClick={()=>run('read')}>重新核对本次采用结果</button>}{busy&&<p role="status">正在核对来源与办理结果，请稍候。</p>}{error&&<p role="alert">{error}</p>}
 {adopted&&<div className="emt-actions"><button disabled={locked||saved.role!=='issuer'||!sessions.qualityParticipationOwner} onClick={()=>run('policy')}>核对本版检验要求适用规则</button>{!sessions.qualityParticipationOwner&&<p role="status">请先返回检验标准，完成本版检验要求适用规则的独立审核与签发。</p>}{saved.participation&&<p role="status">已核本版{saved.participation.sourceCount}条检验要求的适用规则，尚须整包校验、独立审查和发布。</p>}</div>}
 <EngineeringBundleTaskPanel cohortOwner={saved.owner} qualityPolicyRevisionId={saved.participation?.revisionId} workspaceKey={sessions.bomSession.owner} ready={adopted&&!!saved.participation&&saved.summary.current}/>
 <DesignTool title="四稿采用原记录与岗位验证">{saved.owner&&<><label className="emt-field"><span>本地采用责任席</span><select value={saved.role} disabled={busy} onChange={e=>chooseRole(e.target.value)}><option value="author">工程编制岗</option><option value="reviewer">独立审核岗</option><option value="issuer">签发岗</option></select></label><button disabled={busy} onClick={()=>setRaw(inspectLocalEngineeringCohort(saved.owner))}>读取采用方案及完整原结果</button>{raw&&<pre>{JSON.stringify(raw,null,2)}</pre>}</>}<p>实际LOCAL来源按各自原合同接收，接收方新建格式记录不冒生产方历史登记；本地岗位验证不授正式权限。未实现企业原生M5准入或真实数据库写入。</p></DesignTool>
 </section>;
}
