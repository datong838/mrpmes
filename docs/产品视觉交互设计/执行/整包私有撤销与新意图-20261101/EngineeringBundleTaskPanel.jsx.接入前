import React,{useEffect,useRef,useState} from 'react';
import {useWorkspaceState} from '../../shared/WorkspaceSession';
import {DesignTool} from '../../shared/DesignReviewTools';
import {createLocalEngineeringCohortReader,createLocalEngineeringCohortWorkflowWriter} from './localEngineeringCohortSource.js';
import * as lifecycle from './localEngineeringBundleLifecycle.js';
import {engineeringBundleWindowState} from './engineeringBundleWindowState.js';
import './engineeringBundleTask.css';
const roles={policy_author:'规则编制岗',policy_reviewer:'规则独立审核岗',policy_issuer:'规则签发岗',compiler:'工程编制岗',checker:'工程校验岗',submitter:'提交岗',reviewer:'独立审查岗',publisher:'发布岗'};
const states={not_composed:'待组合',prepared:'待校验',submitted:'待独立审查',approved:'独审已批准，尚未发布',returned:'已退回',rejected:'已拒绝',pending_original:'办理结果待查询'};
const checks={identity:'产品与四稿身份',route_graph:'工序路线关系',bom_graph:'用料组成关系',quality_standard:'检验标准',spec_requirements:'规格要求'};
const originalNames={compose:'四稿组合',validate:'五项校验',submit:'四稿冻结提交',createEvidence:'独立审查意见',review:'独立审查决定'};
const outcomes={passed:'通过',failed:'不通过',incomplete:'资料不完整'};
const errors={current_private_cohort_required:'请先核对已采用的四稿与当前来源。',same_private_source_writer_required:'未取得本次四稿对应的提交权限，请由采用签发岗核对。',current_unfrozen_four_drafts_required:'当前四稿已进入后续办理或版本变化，请核原整包。',policy_author_required:'请由规则编制岗填写完整编制说明。',policy_reviewer_required:'请由独立审核岗核对规则并填写意见。',policy_source_changed:'规则所据来源已变化，请重新核对。',policy_issuer_required:'请由规则签发岗签发已独立批准的规则。',compiler_or_input_required:'请核对编制岗位、生效时间和办理说明。',source_or_policy_scope_changed:'业务日期或四稿来源与已签规则不一致。',current_fixed_quality_publication_input_required:'本版检验要求适用规则不可用，请回检验标准核对。',source_snapshot_changed:'本整包所据来源已变化，已有原结果保留，请核对原版本。',source_or_actor_changed:'来源或当前权限在办理期间变化，请重新核对原结果。',pending_original:'上一操作结果尚未收到，请查询原办理结果。',original_already_exists_read_original:'该操作已有原结果，请查询原办理结果，不能另起请求。',current_original_passed_report_required:'当前五项校验报告未通过、已过期或来源有变化，请核对原报告。',actual_current_owned_decision_evidence_required:'请先保存本次独立审查意见，不能用其它文件代替。',bundle_policy_or_control_conflict:'整包版本或规则已变化，请重新读取当前状态。',review_scope_or_cas_conflict:'审查范围或版本已变化，请重新读取当前状态。'};
const versions=v=>Object.fromEntries(Object.entries(v.drafts).map(([r,row])=>[r,{id:row.id,expectedVersion:row.version}]));
export default function EngineeringBundleTaskPanel({cohortOwner,qualityPolicyRevisionId,workspaceKey,ready}){
 const [saved,setSaved]=useWorkspaceState('engineering.bundle.task.'+workspaceKey,()=>({owner:null,view:null,reason:'核本产品四份工程稿的完整来源与适用范围',policyOpinion:'',reviewOpinion:'',decision:'approve',effectiveTime:'12:00',keys:{},delivery:'known'}));
 const [busy,setBusy]=useState(false),[error,setError]=useState(''),[policyPreview,setPolicyPreview]=useState(null),running=useRef(false);
 const readPolicy=()=>{const original=lifecycle.inspectLocalEngineeringBundle(saved.owner);if(original.state==='denied'||original.state==='owner_ended'){setPolicyPreview(null);setError('当前不能读取本次整包规则，请核对原权限。');return;}const document=original.policies||original.policyDraft;if(document)setPolicyPreview({id:document.id,contentDigest:document.contentDigest,body:document.body});};
 const run=async action=>{if(running.current)return;running.current=true;setBusy(true);setError('');try{
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  let owner=saved.owner,result;
  if(action==='start'){
   const reader=createLocalEngineeringCohortReader(cohortOwner),writer=createLocalEngineeringCohortWorkflowWriter(cohortOwner,reader);
   if(!writer){setError('请由四稿采用签发岗核对当前来源及整包提交权限。');return;}
   result=lifecycle.createLocalEngineeringBundleLifecycle(reader,writer);if(result.ok){owner=result.owner;setSaved(s=>({...s,owner}));}
  }else if(action==='read')result={ok:true};
  else if(action.startsWith('role:'))result=lifecycle.selectLocalEngineeringBundleRole(owner,action.slice(5));
  else{
   const v=lifecycle.readLocalEngineeringBundleTask(owner);if(!v.readAllowed){setSaved(s=>({...s,view:v}));setError('当前无法读取本整包，请核对原权限；原结果保留。');return;}
   const key=saved.keys[action]||crypto.randomUUID();setSaved(s=>({...s,keys:{...s.keys,[action]:key}}));
   const base={businessDate:v.scope.businessDate,reason:saved.reason};
   const payload={bundleControl:v.control?{id:v.control.id,expectedVersion:v.control.version}:null,bundleRevisionId:v.bundle?.id,bundleContentContractCode:'engineering.bundle.content.formula.1',targetPublishCommandRevisionId:v.policies?.targetPublishCommandRevisionId};
   if(action.startsWith('download:')){
    const ref=v.originals[Number(action.slice(9))],record=ref&&lifecycle.readLocalEngineeringBundleOriginal(owner,ref.command,ref.key,ref.requestDigest);
    if(record){const url=URL.createObjectURL(new Blob([JSON.stringify(record)],{type:'application/json'})),link=document.createElement('a');link.href=url;link.download='工程整包-'+(originalNames[ref.command.split('.').at(-1)]||'办理')+'-原记录.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);result={ok:true};}else result={ok:false,state:'source_or_actor_changed'};
   }
   if(action==='draftPolicy')result=lifecycle.draftLocalEngineeringBundlePolicies(owner,saved.reason);
   if(action==='approvePolicy'||action==='rejectPolicy')result=lifecycle.reviewLocalEngineeringBundlePolicies(owner,action==='approvePolicy'?'approve':'reject',saved.policyOpinion);
   if(action==='issuePolicy')result=lifecycle.issueLocalEngineeringBundlePolicies(owner);
   if(action==='compose'){
    result=lifecycle.prepareLocalEngineeringBundleSource(owner,v.scope.businessDate,v.scope.businessDate+'T'+saved.effectiveTime+':00+08:00',saved.reason,qualityPolicyRevisionId);
    if(result.ok)result=lifecycle.composeLocalEngineeringBundle(owner,key,saved.delivery);
   }
   if(action==='validate')result=lifecycle.validateLocalEngineeringBundle(owner,JSON.stringify({...base,payload:{...payload,validationPolicyRevisionId:v.policies.validationRevisionId}}),key,saved.delivery);
   if(action==='submit')result=lifecycle.submitLocalEngineeringBundle(owner,JSON.stringify({...base,payload:{...payload,draftVersions:versions(v),validationReportId:v.validation.id,workflowPolicyRevisionId:v.policies.workflowRevisionId}}),key,saved.delivery);
   if(action==='evidence')result=lifecycle.createLocalEngineeringDecisionEvidence(owner,JSON.stringify({...base,title:'工程整包独立审查意见',payload:{decision:saved.decision,opinion:saved.reviewOpinion,findings:[]}}),key,saved.delivery);
   if(action==='review'){
    const evidence=v.decisionEvidence.filter(e=>e.current&&e.decision===saved.decision&&e.opinion===saved.reviewOpinion);
    result=lifecycle.reviewLocalEngineeringBundle(owner,JSON.stringify({...base,payload:{...payload,submissionResolutionId:v.submission.id,draftVersions:versions(v),validationReportId:v.submission.validationReportId,approvalRequest:{id:v.submission.approvalRequest.id,expectedVersion:v.submission.approvalRequest.version},approvalStep:{id:v.submission.approvalStep.id,expectedVersion:v.submission.approvalStep.version},decision:saved.decision,decisionComment:saved.reviewOpinion,decisionEvidenceRevisionIds:evidence.map(e=>e.documentRevisionId)}}),key,saved.delivery);
   }
   if(action==='recover'){
    const p=v.pending,record=p&&lifecycle.readLocalEngineeringBundleOriginal(owner,p.command,p.key,p.requestDigest);result=record?{ok:true}:{ok:false,state:'pending_original'};
   }
   // Rejected calls do not create a new request on the next click. Input edits
   // explicitly clear only keys for uncommitted calls; unknown results stay locked.
  }
  if(!result?.ok)setError(errors[result?.state]||'本次未办理完成。请核对当前岗位、来源、版本与输入，再查询原结果。');
  if(owner)setSaved(s=>({...s,view:lifecycle.readLocalEngineeringBundleTask(owner)}));
 }catch{setError('当前结果未能读取，请保留本次输入并重新核对原结果，不重复提交。');}finally{running.current=false;setBusy(false);}};
 const [observedNow,setObservedNow]=useState(()=>Date.now());
 // Presentation only: no source reads, receipt writes or approval renewal.
 // Recheck the clock on return from a throttled background tab.
 useEffect(()=>{
  const tick=()=>setObservedNow(previous=>Math.max(previous,Date.now()));
  tick();
  const boundaries=[saved.view?.validation?.completedAt,saved.view?.validation?.expiresAt,saved.view?.approvalBinding?.startsAt,saved.view?.approvalBinding?.expiresAt].map(Date.parse).filter(x=>Number.isFinite(x)&&x>observedNow);
  const timer=boundaries.length?setTimeout(tick,Math.min(2147483647,Math.max(1,Math.min(...boundaries)-Date.now()+1))):null;
  window.addEventListener('focus',tick);document.addEventListener('visibilitychange',tick);
  return()=>{if(timer!==null)clearTimeout(timer);window.removeEventListener('focus',tick);document.removeEventListener('visibilitychange',tick);};
 },[saved.view,observedNow]);
 const windowState=engineeringBundleWindowState(saved.view,Math.max(observedNow,Date.now()));
 const v=saved.view,role=v?.role,locked=busy||!!v?.pending,canWrite=v?.readAllowed&&v.writeAllowed&&v.currentSource;
 const edit=(field,value)=>setSaved(s=>({...s,[field]:value,keys:v?.pending?s.keys:{}}));
 const evidence=v?.decisionEvidence?.some(e=>e.current&&e.decision===saved.decision&&e.opinion===saved.reviewOpinion);
 return <section className="emt-card engineering-bundle-task" aria-label="工程整包校验与独立审查">
  <header><h3>整包校验与独立审查</h3><span>{v?.readAllowed?(v.state==='approved'&&windowState.approval==='expired'?'批准期限已到，尚未发布':states[v.state]||'待核对'):'待接收四稿'}</span></header>
  {!saved.owner?<><details><summary>整包办理说明</summary><p>技术规格、工艺路线、用料清单和检验标准采用后，按同一产品与业务日期组合，完成五项校验后提交独立审查。</p></details><button disabled={busy||!ready} onClick={()=>run('start')}>接收四稿并开始整包办理</button>{!ready&&<p role="status">请先完成四稿采用，并核对本版检验要求适用规则。</p>}</>:<>
   <div className="emt-actions"><p>当前岗位：{roles[role]||'待核对'}</p><button disabled={busy} onClick={()=>run('read')}>核对整包当前状态</button></div>
   {v?.readAllowed?<>
    <p role="status">{v.currentSource?'四稿来源当前一致。':'当前来源已变化，原办理记录保留；请先核对来源。'}{v.pending?' 上一操作结果未收到，请查询原结果后继续。':''}</p>
    <div className="emt-form"><label className="emt-field"><span>整包业务日期</span><input readOnly value={v.scope.businessDate}/></label><label className="emt-field"><span>生效时间（北京时间）</span><input type="time" value={saved.effectiveTime} disabled={locked||!!v.bundle||role!=='compiler'} onChange={e=>edit('effectiveTime',e.target.value)}/></label><label className="emt-field"><span>办理说明</span><textarea maxLength={2000} value={saved.reason} disabled={locked} onChange={e=>edit('reason',e.target.value)}/></label></div>
    {(v.policyDraft||v.policies)&&<section aria-label="本次整包规则原文"><button disabled={busy} onClick={readPolicy}>查看本次整包规则</button>{policyPreview&&(policyPreview.id===v.policyDraft?.id||policyPreview.id===v.policies?.id)&&<details open><summary>本次规则的具体要求</summary><div className="emt-table-scroll"><table className="eb-policy-table"><thead><tr><th>规则事项</th><th>本次要求</th></tr></thead><tbody><tr><td>产品与业务日期</td><td>{v.scope.productSpecCode} · {policyPreview.body.scope.businessDate}</td></tr><tr><td>校验项目</td><td>{policyPreview.body.validation.checkers.map(x=>checks[x]||x).join('、')}</td></tr><tr><td>资料缺失与违规</td><td>资料缺失：{outcomes[policyPreview.body.validation.missingSourceOutcome]}；已知违规：{outcomes[policyPreview.body.validation.knownViolationOutcome]}</td></tr><tr><td>校验报告有效期</td><td>{policyPreview.body.validation.reportLifetimeSeconds/60}分钟</td></tr><tr><td>批准最长有效期</td><td>{policyPreview.body.workflow.approvalLifetimeSeconds/60}分钟，且不得超过报告剩余有效期</td></tr><tr><td>提交与独立审核</td><td>{policyPreview.body.workflow.freezeAllFourOnlyAtSubmit?'提交时冻结四份工程稿':'须核冻结规则'}；{policyPreview.body.workflow.independentReviewerRequired?'由独立审查岗审核':'须核审查责任'}</td></tr><tr><td>每次办理前核对</td><td>{policyPreview.body.workflow.currentSourceEveryAction?'重新核对当前来源':'须核来源规则'}；{policyPreview.body.workflow.targetPublishMustMatch?'发布目标须与批准一致':'须核批准目标'}</td></tr><tr><td>发布与结果未收到</td><td>{policyPreview.body.publication.atomicFourRoots?'四类工程结果须一并发布':'须核原子范围'}；{policyPreview.body.publication.unknownOriginalOnly?'结果未收到时只查询原办理结果':'须核恢复规则'}</td></tr></tbody></table></div><DesignTool title="本次整包规则固定原文"><pre>{JSON.stringify(policyPreview,null,2)}</pre></DesignTool></details>}</section>}
    {!v.policies&&<details open><summary>编制、审核与签发整包规则</summary><p>五项检查均须完成；提交时冻结四份原稿，由独立审查岗办理。校验报告和批准均受有效期限制。</p><button disabled={locked||!canWrite||role!=='policy_author'||!saved.reason.trim()} onClick={()=>run('draftPolicy')}>编制本次整包规则</button>{v.policyDraft&&<><label className="emt-field"><span>整包规则审核意见</span><textarea maxLength={2000} value={saved.policyOpinion} disabled={locked||role!=='policy_reviewer'} onChange={e=>edit('policyOpinion',e.target.value)}/></label><div className="emt-actions"><button disabled={locked||!canWrite||role!=='policy_reviewer'||!saved.policyOpinion.trim()} onClick={()=>run('approvePolicy')}>批准整包规则</button><button disabled={locked||!canWrite||role!=='policy_reviewer'||!saved.policyOpinion.trim()} onClick={()=>run('rejectPolicy')}>不予批准整包规则</button><button disabled={locked||!canWrite||role!=='policy_issuer'||v.policyReview?.decision!=='approve'} onClick={()=>run('issuePolicy')}>签发已批准的整包规则</button></div></>}</details>}
    {v.policies&&<p>本次整包规则已签发。校验报告有效{v.policies.reportLifetimeSeconds/60}分钟，批准有效期不超过报告剩余有效期。</p>}
    <div className="emt-actions"><button disabled={locked||!canWrite||role!=='compiler'||!v.policies||!!v.bundle||!saved.effectiveTime||!saved.reason.trim()} onClick={()=>run('compose')}>组合本产品四份工程稿</button><button disabled={locked||!canWrite||role!=='checker'||!['prepared','returned'].includes(v.state)||!saved.reason.trim()} onClick={()=>run('validate')}>执行整包五项校验</button><button disabled={locked||!canWrite||role!=='submitter'||!windowState.reportUsable||!['prepared','returned'].includes(v.state)||!saved.reason.trim()} onClick={()=>run('submit')}>冻结四稿并提交独立审查</button></div>
    {v.validation&&<><h4>整包校验结果：{outcomes[v.validation.outcome]}</h4><p>{windowState.reportUsable?'本次核对时报告有效，后续办理仍须重核来源与权限。':windowState.report==='expired'?'本报告已到期，原五项校验结果保留，不能用于后续批准或发布。':'当前报告不能用于后续办理，请核有效期、来源和权限。'} 有效至 {new Date(v.validation.expiresAt).toLocaleString('zh-CN')}。</p><div className="emt-table-scroll"><table><thead><tr><th>检查内容</th><th>结果</th><th>待处理问题</th></tr></thead><tbody>{v.validation.checks.map(c=><tr key={c.code}><td>{checks[c.code]||c.code}</td><td>{outcomes[c.outcome]}</td><td>{c.issues.length?c.issues.map((x,i)=><p key={i}>{x.message}</p>):'无'}</td></tr>)}</tbody></table></div></>}
    {v.state==='submitted'&&<><h4>独立审查</h4><label className="emt-field"><span>审查决定</span><select value={saved.decision} disabled={locked||role!=='reviewer'} onChange={e=>edit('decision',e.target.value)}><option value="approve">批准</option><option value="return">退回修改</option><option value="reject">拒绝</option></select></label><label className="emt-field"><span>独立审查意见</span><textarea maxLength={2000} value={saved.reviewOpinion} disabled={locked||role!=='reviewer'} onChange={e=>edit('reviewOpinion',e.target.value)}/></label><div className="emt-actions"><button disabled={locked||role!=='reviewer'||!saved.reviewOpinion.trim()||!saved.reason.trim()} onClick={()=>run('evidence')}>保存本次独立审查意见</button><button disabled={locked||role!=='reviewer'||!evidence||!saved.reason.trim()||saved.decision==='approve'&&!windowState.reportUsable} onClick={()=>run('review')}>提交本次审查决定</button></div></>}
    {v.state==='approved'&&<p role="status">本整包独立审查已批准，尚未发布。{windowState.approval==='expired'?'批准期限已到，不能据此发布；原批准记录保留。':windowState.approval==='not_started'?'批准执行期限尚未开始，当前不能发布。':windowState.approval==='within_window'?'批准时间尚在期限内，发布前仍须核对来源、权限与四稿版本。':'当前批准的可执行条件未能确认，请核对原批准。'}</p>}
    {['submitted','approved'].includes(v.state)&&windowState.report==='expired'&&!v.pending&&<section className="eb-expiry-guidance" aria-label="整包到期处理"><h4>报告到期后怎样继续</h4><p>本次技术规格、工艺路线、用料清单和检验标准仍保持{v.state==='approved'?'已批准':'送审冻结'}状态。到期不会自动撤销批准或解冻四稿。</p><ol><li>{v.state==='approved'?'由获授权岗位按当前撤销规则办理发布前撤销；需要独立批准时，另取本次撤销批准。':'由获授权岗位退回或撤回当前送审。'}</li><li>整包处置成功、四稿解冻后，重新核对来源，形成新整包并校验、送审。</li><li>取得本次新批准后，再核对发布条件；旧批准和报告继续保留。</li></ol><p>当前页面尚未接通{v.state==='approved'?'发布前撤销':'送审撤回'}办理，不能在此续期或重新送审。</p></section>}
    {v.originals.length>0&&<details><summary>完整办理原记录（{v.originals.length}份）</summary><p>每次下载重新核对原读取权限，不用页面摘要替代原件。</p><div className="emt-actions">{v.originals.map((r,i)=><button key={r.command+r.key} disabled={busy} onClick={()=>run('download:'+i)}>下载第{i+1}份{originalNames[r.command.split('.').at(-1)]||'办理'}原记录</button>)}</div></details>}
    {v.pending&&<button disabled={busy} onClick={()=>run('recover')}>查询原整包办理结果</button>}
   </>:<p role="alert">当前无法读取整包或来源。原结果保留，请恢复原读权后核对。</p>}
  </>}
  {busy&&<p role="status">正在核对四稿来源并办理，请稍候。</p>}{error&&<p role="alert">{error}</p>}
  <DesignTool title="工程整包责任席与异常验证">{saved.owner&&<><label className="emt-field"><span>整包办理责任席</span><select value={role||'policy_author'} disabled={busy} onChange={e=>run('role:'+e.target.value)}>{Object.entries(roles).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label><label className="emt-field"><span>整包结果送达验证</span><select value={saved.delivery} disabled={locked} onChange={e=>setSaved(s=>({...s,delivery:e.target.value}))}><option value="known">正常收到</option><option value="unknown">结果未收到</option></select></label></>}<p>此处责任席仅核本地设计，不授真实业务权限。完整原件仍由各自生产者保留；页面只读当前摘要。原子发布与批准过期再核路径尚未接通，不将独审批准显示成发布成功。</p></DesignTool>
 </section>;
}
