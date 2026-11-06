import React,{useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {WorkspaceSessionProvider} from '../shared/WorkspaceSession.jsx';
import {DesignReviewProvider,DesignTool} from '../shared/DesignReviewTools.jsx';
import ComposeSourceReadiness from '../domains/engineeringBundle/ComposeSourceReadiness.jsx';
import {createEngineeringWithdrawalCase} from './createEngineeringWithdrawalCase.js';
import {createEngineeringProfileBundleCase} from './createEngineeringProfileBundleCase.js';
import {createQualityMethodMaterials} from '../domains/engineeringBundle/qualityMethodMaterials.js';
import '../styles.css';
function Check(){
 const [state,setState]=useState({phase:'idle'}),[access,setAccess]=useState({reader:true,revision:0}),[basis,setBasis]=useState('none'),[other,setOther]=useState(null),[basisError,setBasisError]=useState(''),lock=useRef(false),params=new URLSearchParams(location.search),enabled=params.get('designReview')==='1',mixed=enabled&&params.get('mixed')==='1';
 async function prepare(){if(!enabled||lock.current||state.phase!=='idle')return;lock.current=true;setState({phase:'preparing',message:'准备同父原稿'});const prepareCase=mixed?createEngineeringProfileBundleCase:createEngineeringWithdrawalCase;const result=await prepareCase(message=>setState(x=>({...x,message})),mixed?{actualMethodSources:true,sharedSampling:true,mixedExemption:true,adoptionFormOnly:true}:{adoptionFormOnly:true});setState(result.ok?{phase:'ready',context:result.context}:{phase:'failed',message:result.error});lock.current=false;}
 const c=state.context;
 function changeReader(reader){if(!c||reader===access.reader)return;const result=c.api.qm.setLocalEngineeringQualityAccess(c.qualityOwner,'reader',reader);if(result.ok)setAccess({reader,revision:result.accessEpoch});}
 function prepareOther(){if(!mixed||!c||other)return;const result=createQualityMethodMaterials({task:c.methodSources.task,specSession:c.spec,routeSession:c.route,bomSession:c.bom});if(result.ok){setOther(result.reader);setBasisError('');}else setBasisError('另一套同父依据暂不可创建：'+result.state);}
 const qualityMaterialReader=basis==='actual'?c?.methodSources?.qualityReader:basis==='other'?other:null;
 return <DesignReviewProvider><main className="workspace emt" style={{maxWidth:1180,margin:'32px auto',padding:'0 20px'}}><h1>同父质量原稿核对</h1>{c?<ComposeSourceReadiness sessions={{specSession:c.spec,routeSession:c.route,bomSession:c.bom,qualityOwner:c.qualityOwner,qualityObservationKey:access.revision,methodTask:mixed?c.methodSources.task:null,qualityMaterialReader}}/>:<p role="status">{state.phase==='preparing'?'正在准备同父原稿及其依据，请稍候。':state.phase==='failed'?'准备未完成：'+state.message:'尚未准备本次原稿。'}</p>}<DesignTool title="独立核查输入"><p>本入口由实际 LOCAL 作者准备同父四稿及依据，可分别检查不接依据、原稿依据和另一套同父依据；不办理四稿采用、校验或发布。</p><button disabled={!enabled||state.phase!=='idle'} onClick={prepare}>准备同父四稿原件</button><p role="status">{state.message}</p>{c&&<label>质量原稿读取场景<select value={access.reader?'allowed':'denied'} onChange={e=>changeReader(e.target.value==='allowed')}><option value="allowed">可以读取质量原稿</option><option value="denied">撤销质量原稿读取</option></select></label>}{c&&mixed&&<><button disabled={!!other} onClick={prepareOther}>准备另一套同父质量依据读取器</button>{basisError&&<p role="alert">{basisError}</p>}<label>质量依据来源场景<select value={basis} onChange={e=>setBasis(e.target.value)}><option value="none">暂不关联质量依据</option><option value="actual">质量原稿实际依据</option><option value="other" disabled={!other}>另一套同父质量依据</option></select></label></>}</DesignTool></main></DesignReviewProvider>;
}
createRoot(document.getElementById('root')).render(<WorkspaceSessionProvider><Check/></WorkspaceSessionProvider>);
