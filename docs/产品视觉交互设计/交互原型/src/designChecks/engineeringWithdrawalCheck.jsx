import {App} from '../App.jsx';
import {TaskJourneyProvider} from '../shared/TaskJourney.jsx';
import React,{useEffect,useRef,useState} from 'react';
import EngineeringPublishedBasisInbox from '../domains/engineeringBundle/EngineeringPublishedBasisInbox.jsx';
import {createRoot} from 'react-dom/client';
import {WorkspaceSessionProvider,useWorkspaceState} from '../shared/WorkspaceSession.jsx';
import {DesignReviewProvider,DesignTool} from '../shared/DesignReviewTools.jsx';
import EngineeringBundleTaskPanel from '../domains/engineeringBundle/EngineeringBundleTaskPanel.jsx';
import CohortAdoptionPanel from '../domains/engineeringBundle/CohortAdoptionPanel.jsx';
import QualityMethodDraftTask from '../domains/engineeringBundle/QualityMethodDraftTask.jsx';
import {readLocalEngineeringMethodTaskFixedProof} from '../domains/engineeringBundle/localEngineeringMethodTask.js';
import {createEngineeringWithdrawalCase} from './createEngineeringWithdrawalCase.js';
import {createEngineeringProfileBundleCase} from './createEngineeringProfileBundleCase.js';
import '../styles.css';
import '../domains/engineeringBundle/localEngineeringMethodTask.css';
// A read-only return in the isolated check entry. The actual original task is
// retained in this page; no task/reader/writer is reconstructed from an archive.
function MethodOriginal({task,onReturn}){
 const[,refresh]=useState(0),heading=useRef(null),proof=readLocalEngineeringMethodTaskFixedProof(task);
 useEffect(()=>heading.current?.focus(),[]);
 return <section className="emt-card" aria-label="本次已发布检验方法原稿"><h2 tabIndex={-1} ref={heading}>已发布检验方法原稿</h2>{proof?<><p>方法名称：{proof.row.method_name}</p><p>方法编码：{proof.row.method_code}</p><p>固定版本：第{proof.row.revision_no}版</p><p>共用样件许可：{proof.row.sharing_allowed===true?'允许在相容条件满足时共用':proof.row.sharing_allowed===false?'不允许共用':'待核对'}</p><p>破坏性采样：{proof.row.destructive===true?'是':proof.row.destructive===false?'否':'待核对'}</p><p role="status">{proof.pending?'原方法发布结果待核，请接原任务查询。':!proof.current?'方法来源已变化，请重新核对。':proof.available?'本次核对时方法可用。':'本次核对时方法不可用于新的执行。'}</p><details><summary>查看方法与操作规程版本编号</summary><p>方法：<code>{proof.row.id}</code></p><p>操作规程：<code>{proof.row.sop_document_revision_id}</code></p></details></>:<p role="status">当前不能读取原方法，请恢复原读取条件后重核，不另建方法。</p>}<div className="emt-actions"><button onClick={()=>refresh(x=>x+1)}>重新核对方法原稿</button><button onClick={onReturn}>返回本工程检验标准</button></div></section>;
}
function Check(){
 const [recipientRoute,setRecipientRoute]=useState(location.hash);
 useEffect(()=>{const change=()=>setRecipientRoute(location.hash);window.addEventListener('hashchange',change);return()=>window.removeEventListener('hashchange',change);},[]);
 const[s,set]=useWorkspaceState('engineering.withdrawal.check.setup',()=>({state:'not_started',phase:'',result:null,methodView:false})),busy=useRef(false),params=new URLSearchParams(location.search),enabled=params.get('designReview')==='1',methodSources=params.get('methodSources')==='1',profileSources=methodSources||params.get('profileSources')==='1',qualityMode=enabled&&methodSources&&params.get('qualitySources')==='1',adoptionMode=enabled&&methodSources&&!qualityMode&&params.get('adoptionForm')==='1';
 async function prepare(){
  if(!enabled||busy.current||s.state!=='not_started')return;busy.current=true;set({state:'preparing',phase:'准备独立来源',result:null,methodView:false});
  const result=await(profileSources?createEngineeringProfileBundleCase:createEngineeringWithdrawalCase)(phase=>set(x=>({...x,phase})),{actualMethodSources:methodSources,qualityFormOnly:qualityMode,sharedSampling:methodSources&&params.get('sharedSampling')==='1',mixedExemption:methodSources&&params.get('mixedExemption')==='1',formulaInput:methodSources&&params.get('formulaInput')==='1',childInput:methodSources&&params.get('childInput')==='1',adoptionFormOnly:adoptionMode});
  set({state:result.ok?'ready':'failed',phase:result.ok?(qualityMode?'方法来源已发布，可编检验标准':adoptionMode?'同父原稿和依据已准备，采用尚未办理':'来源及当前送审已准备'):result.error,result,methodView:false});busy.current=false;
 }
 if(enabled&&params.get('productShell')==='1'&&recipientRoute&&recipientRoute!=='#engineering-bundle')return <TaskJourneyProvider><App/></TaskJourneyProvider>;
 if(enabled&&['#production-sources','#inspection-standards'].includes(recipientRoute))return <main className="workspace emt" style={{maxWidth:1180,margin:'32px auto',padding:'0 20px'}}><a href="#engineering-bundle">返回工程发布资料</a><EngineeringPublishedBasisInbox purpose={recipientRoute==='#production-sources'?'planning_basis':'quality_standard'}/></main>;
 return <DesignReviewProvider><main className="workspace emt" style={{maxWidth:1180,margin:'32px auto',padding:'0 20px'}}><h1>{qualityMode?'工程检验标准':'工程整包'}</h1>
 {s.result?.ok?(adoptionMode?<CohortAdoptionPanel sessions={{specSession:s.result.context.spec,routeSession:s.result.context.route,bomSession:s.result.context.bom,methodTask:s.result.context.methodSources.task,qualityMaterialReader:s.result.context.methodSources.qualityReader,qualityOwner:s.result.context.qualityOwner,qualityParticipationOwner:s.result.context.participationOwner}} productSpecSource={s.result.context.productSource}/>:qualityMode?(s.methodView?<MethodOriginal task={s.result.context.methodSources.task} onReturn={()=>set(x=>({...x,methodView:false}))}/>:<QualityMethodDraftTask task={s.result.context.methodSources.task} specSession={s.result.context.spec} routeSession={s.result.context.route} bomSession={s.result.context.bom} onReturn={()=>set(x=>({...x,methodView:true}))}/>):<EngineeringBundleTaskPanel cohortOwner={s.result.cohortOwner} qualityPolicyRevisionId={s.result.qualityPolicyRevisionId} workspaceKey={s.result.workspaceKey} ready initialOwner={s.result.bundleOwner}/>):<p role="status">{s.state==='preparing'?(qualityMode?'正在核对规格、路线、用料和固定方法，请稍候。':'正在准备当前整包，请稍候。'):s.state==='failed'?'本次来源准备未完成，原准备记录保留。':qualityMode?'尚未开始编制检验标准。':'暂无待办理整包。'}</p>}
 <DesignTool title="工程资料独立核查输入"><p>{adoptionMode?'本入口实际准备同父原稿及依据后停在采用前；采用面使用产品组件，由当前岗位实际操作，不恢复归档拥有者。':qualityMode?'本入口只准备本表单所需的同一规格、路线、用料与实际已发布方法，不自动编制质量依据或工程送审。原件经实际生产者办理，不恢复旧JSON拥有者。':'仅此验收入口准备独立LOCAL四稿，全部来源经实际生产者编制、独审及签发；不会恢复旧JSON拥有者。正式产品入口不含此准备控件。'}</p><button disabled={!enabled||s.state!=='not_started'} onClick={prepare}>{adoptionMode?'准备同父原稿并进入采用':qualityMode?'准备已发布方法与同一工程原稿':methodSources?'准备配置和方法均已发布的整包':profileSources?'准备已发布参数配置来源的整包':'准备独立核查四稿并送审'}</button><p role="status">{s.phase}</p>{profileSources&&<p>本入口先实际保存参数配置，由工艺和工程两岗审核后发布，再以该版真实成员建立同租户规格、路线和用料。核查输入明确为出口温度480摄氏度、表面状态正常；保留可选成员false。</p>}{methodSources&&<p>本入口另实际建立方法单位与SOP、两件器具、方法校验与独立批准，再发布固定方法。{qualityMode?'检验依据和标准由本页实际编制；共用样件仍须核已发布方法的许可。':'厚度9至11微米及URL明确选择的采样计划是本核查输入（默认独立，sharedSampling=1为每工序两条标准2/5件的共享候选）。'}不代表已测量或放行。</p>}{params.get('mixedExemption')==='1'&&<p>本独立核查输入增加同路线第二步骤，按独立审签的合成免检依据标记免检；批次资格仍须另核。</p>}{params.get('childInput')==='1'&&<p>本核查输入采用用料草稿的合成固定子清单分支；完整层级及发布资格仍须按实际来源核对。</p>}{params.get('formulaInput')==='1'&&<p>本核查输入采用用料草稿的合成公式分支；原程序及正式发布资格仍须按实际来源核对。</p>}<p>发生准备错误后保留当前上下文，不另起重复来源。</p></DesignTool></main></DesignReviewProvider>;
}
createRoot(document.getElementById('root')).render(<WorkspaceSessionProvider><Check/></WorkspaceSessionProvider>);
