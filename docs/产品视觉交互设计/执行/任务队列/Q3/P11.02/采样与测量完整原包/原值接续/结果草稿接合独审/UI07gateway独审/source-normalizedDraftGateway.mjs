import {types} from 'node:util';
import {encodeBirthJSON} from '../../离线候选/本地出生内容/physicalBirthCodec.mjs';
import * as N from '../结果集接续读核/u22规范输入具名LOCAL提案/normalizedInputRegistry.mjs';
import proposal from '../结果集接续读核/u22规范输入具名LOCAL提案/proposal-and-source-deltas.json' with {type:'json'};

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
