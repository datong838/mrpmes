import {createSharedLocalMaster,createSharedLocalMasterReader} from '../sharedLocalMasterCandidate.mjs';
import * as profile from '../domains/parameterProfiles/profileModel.js';
import {createEngineeringWithdrawalCase} from './createEngineeringWithdrawalCase.js';

// Isolated, explicit design-check input. Execute the existing profile save,
// two independent review seats and publication, then use its real read handle.
// Never install a JSON publication or rebind any existing engineering owner.
export async function createEngineeringProfileBundleCase(onProgress,{actualMethodSources=false,sharedSampling=false,qualityFormOnly=false,mixedExemption=false,formulaInput=false,childInput=false,adoptionFormOnly=false,sharedMaster=false}={}){
 let state=profile.initialProfileState();
 const act=action=>{state=profile.profileReducer(state,action);const error=profile.current(state).error;if(error)throw Error(error);};
 const execute=()=>{act({type:'read'});act({type:'open'});act({type:'ack',value:true});act({type:'submit'});};
 try{
  onProgress('保存当前工序参数配置原稿');execute();act({type:'read'});act({type:'submitReview'});
  for(const role of ['processReviewer','engineeringReviewer']){onProgress(role==='processReviewer'?'工艺岗位独立审核参数配置':'工程岗位独立复核参数配置');act({type:'role',role});act({type:'read'});act({type:'reviewStep',decision:'approve',comment:'核本次实际原稿、定义修订、完整成员与必填原值'});}
  onProgress('按本稿独立批准发布参数配置');act({type:'role',role:'publisher'});execute();
  const reader=profile.captureProfilePublicationReader(state),original=profile.readProfilePublication(reader);
  if(original.state!=='fixed_received')throw Error('profile_publication_not_received');
  let shared=null;if(sharedMaster){const m=createSharedLocalMaster({tenantId:original.content.profile.tenant_id,itemCode:'LOCAL-SHARED-ITEM',itemName:'合成型材',customerCode:'LOCAL-SHARED-CUSTOMER',customerName:'合成客户',uomCode:'PCS',uomName:'支',currencyCode:'CNY',paymentTermsDays:30});if(!m.ok)throw Error(m.state);shared={...m,reader:createSharedLocalMasterReader(m.owner)};}
  const result=await createEngineeringWithdrawalCase(onProgress,{profileReader:reader,sharedMasterReader:shared?.reader||null,actualMethodSources,sharedSampling,qualityFormOnly,mixedExemption,formulaInput,childInput,adoptionFormOnly,routeParameterValues:{[profile.uuid(201)]:{numberValue:'480'},[profile.uuid(203)]:{textValue:'正常'}}});
  return {...result,sharedMasterContext:shared,profileContext:{state,reader,original},scope:'independent LOCAL published profile and same-tenant engineering draft inputs; no enterprise issuance'};
 }catch(error){return {ok:false,error:error.message,profileContext:{state}};}
}
