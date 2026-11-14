// Audit-only import substitutions; actual gateway control flow unmodified.
import {types} from 'node:util';
import {encodeBirthJSON} from 'file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E6%89%A7%E8%A1%8C/%E4%BB%BB%E5%8A%A1%E9%98%9F%E5%88%97/Q3/P11.02/%E9%87%87%E6%A0%B7%E4%B8%8E%E6%B5%8B%E9%87%8F%E5%AE%8C%E6%95%B4%E5%8E%9F%E5%8C%85/%E7%A6%BB%E7%BA%BF%E5%80%99%E9%80%89/%E6%9C%AC%E5%9C%B0%E5%87%BA%E7%94%9F%E5%86%85%E5%AE%B9/physicalBirthCodec.mjs';
import * as N from './syntheticN.mjs';
import proposal from 'file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E6%89%A7%E8%A1%8C/%E4%BB%BB%E5%8A%A1%E9%98%9F%E5%88%97/Q3/P11.02/%E9%87%87%E6%A0%B7%E4%B8%8E%E6%B5%8B%E9%87%8F%E5%AE%8C%E6%95%B4%E5%8E%9F%E5%8C%85/%E5%8E%9F%E5%80%BC%E6%8E%A5%E7%BB%AD/%E7%BB%93%E6%9E%9C%E9%9B%86%E6%8E%A5%E7%BB%AD%E8%AF%BB%E6%A0%B8/u22%E8%A7%84%E8%8C%83%E8%BE%93%E5%85%A5%E5%85%B7%E5%90%8DLOCAL%E6%8F%90%E6%A1%88/proposal-and-source-deltas.json' with {type:'json'};

const freeze=x=>{if(x&&typeof x==='object'){Object.values(x).forEach(freeze);Object.freeze(x);}return x;};
const basis=compiled=>compiled?.draftComplete?{
  businessDate:compiled.business.businessDate,reason:compiled.business.reason,payload:compiled.payload
}:null;
const digest=compiled=>{const value=basis(compiled);return value?encodeBirthJSON(value).digest:null;};
const keys=['type','key','expectedRevision','expectedCompiledBasisDigest','acknowledged'];
function direct(command){
  if(!command||typeof command!=='object'||types.isProxy(command)||Array.isArray(command)||Object.getPrototypeOf(command)!==Object.prototype)return false;
  const own=Reflect.ownKeys(command);
  return own.length===keys.length&&keys.every(k=>own.includes(k))&&own.every(k=>{
    const d=Object.getOwnPropertyDescriptor(command,k);return typeof k==='string'&&d.enumerable&&Object.hasOwn(d,'value');
  });
}
// Composition of the actual retained controller/registry only. This facade is
// not a public proof of arbitrary controller ownership, a submit grant or writer.
export function createNormalizedDraftGateway({draftController,registry}){
  N.readNormalizedInputSchema(registry); // genuine registry brand/read gate
  let last=null;
  const boundary=freeze({trustedRetainedControllerTupleOnly:true,preparedDataOnly:true,
    normalizedInputCreated:false,submissionReceiptCreated:false,resultSetSubmitted:false,
    submitReady:false,qualityReleaseAllowed:false,formalMESBackend:false,SQL:false});
  function project(view){
    if(!view.readable)return freeze({...view,normalizedPreparation:{readable:false,prepared:null,boundary}});
    try{
      const schema=N.readNormalizedInputSchema(registry),compiledBasisDigest=digest(view.compiled);
      let currentPreparationQualified=false;
      if(last&&view.role==='inspector'){
        try{N.validatePreparedNormalizedInput(registry,last.token);currentPreparationQualified=true;}catch{}
      }
      const prepared=last?{
        key:last.key,frame:N.readPreparedNormalizedInput(registry,last.token),
        sourceCurrent:currentPreparationQualified&&view.compiled?.sourceCurrent===true&&view.compiled?.stale!==true&&last.sourceRevision===view.sourceRevision,
        compiledBasisMatches:compiledBasisDigest===last.basisDigest,preparedDataOnly:true
      }:null;
      return freeze({...view,normalizedPreparation:{readable:true,schemaState:schema.schemaState,
        schemaVersion:schema.schemaVersion,schemaURI:schema.schemaRecord?.schemaURI??null,
        policyStatement:schema.policy.body.statement,compiledBasisDigest,prepared,
        currentPreparationQualified,boundary}});
    }catch{
      return freeze({...view,normalizedPreparation:{readable:false,prepared:null,
        notice:'当前规范输入准备来源不可读；保留原键，恢复具名来源后重新读取。',boundary}});
    }
  }
  function read(){return project(draftController.read());}
  function forward(command){
    const result=draftController.dispatch(command);
    return {...result,view:project(result?.view??draftController.read())};
  }
  function dispatch(command){
    // Only this one new action is interpreted here. The existing controller's
    // strict primitive/JSON admission and all prior private CAS state remain.
    if(command&&typeof command==='object'&&types.isProxy(command))return {ok:false,error:'invalid_normalized_preparation',view:read()};
    if(!command||typeof command!=='object'||Array.isArray(command))return forward(command);
    const descriptor=Object.getOwnPropertyDescriptor(command,'type');
    if(descriptor&&!Object.hasOwn(descriptor,'value'))return {ok:false,error:'invalid_normalized_preparation',view:read()};
    if(!descriptor||descriptor.value!=='prepareNormalizedDraft')return forward(command);
    if(!direct(command)||command.acknowledged!==true||typeof command.key!=='string'||
      [...command.key].length<1||[...command.key].length>128||typeof command.expectedRevision!=='string'||
      typeof command.expectedCompiledBasisDigest!=='string')return {ok:false,error:'invalid_normalized_preparation',view:read()};
    try{
      const view=draftController.read(),compiled=view.compiled,compiledBasisDigest=digest(compiled);
      if(!view.readable||view.role!=='inspector'||!compiled?.draftComplete||compiled.sourceCurrent!==true||compiled.stale===true)
        return {ok:false,error:'current_compiled_draft_required',view:read()};
      if(command.expectedRevision!==view.revision)return {ok:false,error:'revision_conflict',view:read()};
      if(command.expectedCompiledBasisDigest!==compiledBasisDigest)return {ok:false,error:'compiled_basis_conflict',view:read()};
      const nativeRequest={schemaVersion:proposal.exactProtocolAnchors.nativeSchemaVersion,
        idempotencyKey:command.key,...basis(compiled)};
      const token=N.prepareNormalizedInput(registry,{key:command.key,nativeRequest,
        profileCode:proposal.exactProtocolAnchors.profileCode,wireVersion:proposal.exactProtocolAnchors.wireVersion,
        commandCode:proposal.exactProtocolAnchors.commandCode});
      // Retain successful preparation before any further source observation.
      // A lost response cannot turn it into an input receipt or change its key.
      last={key:command.key,token,basisDigest:compiledBasisDigest,sourceRevision:view.sourceRevision};
      N.validatePreparedNormalizedInput(registry,token);
      return {ok:true,preparedDataOnly:true,normalizedInputCreated:false,view:read()};
    }catch{
      return {ok:false,error:'normalized_preparation_not_confirmed',view:read()};
    }
  }
  return Object.freeze({read,dispatch,boundary});
}
