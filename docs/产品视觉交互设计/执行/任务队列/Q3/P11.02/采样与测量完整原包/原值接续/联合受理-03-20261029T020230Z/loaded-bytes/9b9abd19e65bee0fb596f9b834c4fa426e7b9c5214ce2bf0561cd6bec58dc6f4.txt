import {randomUUID} from 'node:crypto';
import {bindFixedMethodOriginal,verifyFixedMethodOriginalBinding} from './fixedMethodOriginalBridge.mjs';
import catalog from './准确合同读核/原值接续六角色全文.json' with {type:'json'};
import {parseBirthJSON,encodeBirthJSON} from '../离线候选/本地出生内容/physicalBirthCodec.mjs';
import {clone,freeze,same} from '../离线候选/physicalCodec.mjs';
import {validateSchema} from './originalValueSchema.mjs';
import {readMeasurementPhysicalContext,captureMeasurementPhysicalHistoricalProof,verifyMeasurementPhysicalHistoricalAccess} from './measurementPhysicalReader.v3.mjs';
import {bindPhysicalObservation,verifyPhysicalObservationBinding} from './physicalObservationBinding.mjs';
import {readMeasurementReceiverContext,verifyMeasurementReceiverContext,
  readMeasurementMethodAdmission,verifyMeasurementMethodAdmission} from './方法与人员来源/measurementMethodSource.mjs';

const V='LOCAL.QLT02.received-original-values.1';
const owners=new WeakMap(),authorities=new WeakMap(),itemFrames=new WeakMap();
const must=(ok,message)=>{if(!ok)throw Error(message);};
const object=properties=>({type:'object',additionalProperties:false,properties,required:Object.keys(properties)});
const text=max=>({type:'string',minLength:1,maxLength:max});
const uuid={type:'string',format:'uuid'};
const measured=catalog.roots.find(e=>e.path.endsWith('/modern_measurement.item.schema.json')).node;
const schema={$id:'urn:local:qlt02:received-original-values:input.1',...object({
  schemaVersion:{const:V},tenantId:uuid,sourceSystem:text(64),sourceKey:text(128),reason:text(2000),
  items:{type:'array',minItems:1,maxItems:500,items:object({recordKey:text(128),measurement:measured})}})};
const keySchema=text(128);
const receiptSchema={$id:'urn:local:qlt02:received-original-values:receipt.1',...object({
  schemaVersion:{const:V+'/receipt'},contentSchemaRevisionId:uuid,receiptId:uuid,key:text(128),
  inputRevisionId:uuid,inputDigest:{type:'string',pattern:'^[0-9a-f]{64}$'},
  recordKeys:{type:'array',minItems:1,maxItems:500,uniqueItems:true,items:text(128)},
  receivedAt:{type:'string',format:'date-time',pattern:'^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}\\.\\d{6}Z$'},
  actualReceiverEmployeeId:uuid,receivedByAccountId:uuid,resultSetSubmitted:{const:false},globalIssued:{const:false}})};
const get=owner=>{const s=owners.get(owner);must(s,'真实原值受理owner必需，归档不能恢复');return s;};
const keyOK=key=>must(validateSchema(keySchema,key).valid,'受理原键必需且最长128字符');
const proofFor=(s,id)=>{const proof=s.inputProofs.get(id);must(proof,'原值缺少真实物理历史读取证明');return proof;};
const context=(s,purpose)=>{
  verifyMeasurementPhysicalHistoricalAccess(s.physicalReader);
  const reader=purpose==='receive_original_value'?s.receiveMethodReader:s.readMethodReader;
  const c=readMeasurementReceiverContext(reader,purpose);
  verifyMeasurementReceiverContext(reader,c);
  if(s.scope)must(c.tenantId===s.scope.tenantId&&c.siteId===s.scope.siteId,'当前原值职责超出本受理源固定租户/站点');
  if(s.sourcePolicyId)must(c.grant.body.policyOriginalId===s.sourcePolicyId,'当前原值职责来自另一来源政策，不能代替原凭据');
  return c;
};

export const receivedMeasurementBoundary=freeze({version:V,localOriginalReception:true,
  resultSubmissionInput:false,resultSetSubmitted:false,globalIssued:false,sql:false,
  methodProvider:'separate branded LOCAL author, independent review, purpose and current reader required'});

export function createReceivedMeasurementRuntime({physicalReader,fixedMethodReader,receiveMethodReader,readMethodReader}){
  const s={physicalReader,fixedMethodReader,receiveMethodReader,readMethodReader,schemas:{version:'0',state:'undeclared',history:[]},
    commands:new Map(),inputs:new Map(),inputProofs:new Map(),sourceIndex:new Map(),pending:null,mode:'normal'};
  const receiver=context(s,'receive_original_value'),reader=context(s,'read_original');
  must(receiver.tenantId===reader.tenantId&&receiver.siteId===reader.siteId,'受理和读取凭据不是同一租户/站点');
  must(receiver.grant.body.policyOriginalId===reader.grant.body.policyOriginalId,'双用途凭据必须来自同一真实来源政策');
  const physical=readMeasurementPhysicalContext(physicalReader);
  must(physical.tenantId===receiver.tenantId&&physical.siteId===receiver.siteId,'受理源与真实物理Root不是同一租户/站点');
  s.scope=freeze({tenantId:receiver.tenantId,siteId:receiver.siteId});
  s.sourcePolicyId=receiver.grant.body.policyOriginalId;
  const owner=Object.freeze(Object.create(null)),authority=Object.freeze(Object.create(null));
  owners.set(owner,s);authorities.set(authority,s);return{owner,authority};
}

export function transitionReceivedMeasurementSchema(owner,{action,expectedVersion}){
  const s=get(owner),c=context(s,'receive_original_value');
  must(s.schemas.version===expectedVersion,'受理Schema生命周期版本已变化');
  const next={undeclared:'declare',declared:'check',checked:'activate'};
  must(next[s.schemas.state]===action,'Schema必须声明、完整词汇核对再激活');
  if(action==='check'){
    for(const roleSchema of [schema,receiptSchema]){
      const admission=validateSchema(roleSchema,{});
      must(!admission.errors.some(e=>e.keyword==='schema-or-value-admission'),'原件/回执Schema包含不支持的原词汇');
    }
  }
  verifyMeasurementReceiverContext(s.receiveMethodReader,c);
  if(action==='declare'){
    s.schemas.id=randomUUID();s.schemas.receiptSchemaId=randomUUID();
    s.schemas.declarations=[{id:s.schemas.id,role:'input',schema:clone(schema),...encodeBirthJSON(schema)},
      {id:s.schemas.receiptSchemaId,role:'receipt',schema:clone(receiptSchema),...encodeBirthJSON(receiptSchema)}];
  }
  s.schemas.version=String(BigInt(expectedVersion)+1n);
  s.schemas.state={declare:'declared',check:'checked',activate:'active_local'}[action];
  s.schemas.history.push({action,version:s.schemas.version,at:c.observedAt,accountId:c.accountId,
    employeeId:c.employeeId,schemaDigest:encodeBirthJSON(schema).digest});
  return clone(s.schemas);
}

function matchReceived(s,observation){
  const origin=observation.valueOrigin;
  if(origin.kind==='manual_entry')return;
  context(s,'read_original');
  const original=s.inputs.get(origin.inputRevisionId);
  must(original,'received_input所指原件未在本受理源实际登记，不能假设外域已收到');
  verifyMeasurementPhysicalHistoricalAccess(s.physicalReader,proofFor(s,original.id));
  const item=original.body.items.find(i=>i.recordKey===origin.recordKey);
  must(item,'受控recordKey没有精确命中原条目');
  // clientObservationKey/sampleNo belong to the current submission mapping.
  // Preserve them in the stored original but do not turn them into permanent
  // physical value identities across later result sets.
  const facts=value=>{
    const result={};
    for(const field of ['characteristicId','valueKind','numericValue','signedNumericValue','textValue',
      'booleanValue','uomId','measuredAt','instrumentId','calibrationRevisionId',
      'evidenceRevisionIds','actualMeasurerId','physicalOrigin'])if(Object.hasOwn(value,field))result[field]=clone(value[field]);
    result.physicalOrigin.attemptCoverageIds.sort();return result;
  };
  must(same(facts(item.measurement),facts(observation)),
    '来稿值、人、时间、单位或物理身份与精确原条目不相符');
}

export function receiveMeasurementOriginal(owner,{key,json}){
  const s=get(owner);keyOK(key);
  const body=parseBirthJSON(json),encoded=encodeBirthJSON(body);
  const prior=s.commands.get(key);
  if(prior){must(prior.requestDigest===encoded.digest,'原受理键不能替换不同内容');return readReceivedMeasurementByKey(owner,key);}
  const c=context(s,'receive_original_value');
  must(!s.pending,'已有待核原受理键，只查原回执，不另开受理');
  must(s.schemas.state==='active_local','完整原值受理Schema尚未激活');
  const validation=validateSchema(schema,body);
  must(validation.valid,'原值受理内容不符合完整LOCAL Schema：'+JSON.stringify(validation.errors));
  must(body.tenantId===c.tenantId,'原值原件租户与真实受理职责不一致');
  must(new Set(body.items.map(i=>i.recordKey)).size===body.items.length,'同原件recordKey必须唯一');
  const sourceKey=JSON.stringify([body.tenantId,body.sourceSystem,body.sourceKey]);
  must(!s.sourceIndex.has(sourceKey),'同来源稳定键已有原件，不能换业务键重复受理');
  const physical=readMeasurementPhysicalContext(s.physicalReader);
  must(physical.tenantId===c.tenantId&&physical.siteId===c.siteId,'物理源与受理职责租户/站点不一致');
  const checks=body.items.map(item=>{
    const binding=bindPhysicalObservation(s.physicalReader,physical,JSON.stringify(item.measurement));
    matchReceived(s,item.measurement);
    const observation=item.measurement;
    const request={methodRevisionId:binding.methodRevisionId,
      characteristicRevisionId:binding.characteristicRevisionId,actualMeasurerId:observation.actualMeasurerId,
      measuredAt:observation.measuredAt,valueKind:observation.valueKind,purpose:'receive_original_value'};
    if(observation.valueKind==='numeric'){
      request.numericDomain=Object.hasOwn(observation,'numericValue')?'nonnegative':'signed';
      request.numericValue=Object.hasOwn(observation,'numericValue')?observation.numericValue:observation.signedNumericValue;
    }
    for(const key of ['instrumentId','calibrationRevisionId','uomId'])if(Object.hasOwn(observation,key))request[key]=observation[key];
    const admission=readMeasurementMethodAdmission(s.receiveMethodReader,request);
    verifyMeasurementMethodAdmission(s.receiveMethodReader,admission);
    const fixedBinding=bindFixedMethodOriginal(s.fixedMethodReader,s.receiveMethodReader,admission);
    const parent=fixedBinding.physicalParent;
    must(parent.birthCommandKey===physical.birthCommandKey&&parent.collectionId===physical.collectionId&&
      parent.inspectionId===physical.inspectionId&&parent.attemptId===physical.attemptId&&parent.worldRevision===physical.worldRevision,
      '固定方法父桥与原值物理源不属于同一真实Root/当前world');
    return{recordKey:item.recordKey,binding,admission,fixedBinding};
  });
  const historicalProof=captureMeasurementPhysicalHistoricalProof(s.physicalReader,physical);
  // Final fence before the single publication point. Failure adds no input,
  // receipt or source-key reservation. The original physical world is read only.
  verifyMeasurementReceiverContext(s.receiveMethodReader,c);
  for(const check of checks){verifyPhysicalObservationBinding(s.physicalReader,check.binding);verifyMeasurementMethodAdmission(s.receiveMethodReader,check.admission);verifyFixedMethodOriginalBinding(s.fixedMethodReader,s.receiveMethodReader,check.fixedBinding);}
  const inputId=randomUUID(),receiptId=randomUUID();
  const original=freeze({id:inputId,contentSchemaRevisionId:s.schemas.id,body:clone(body),
    bodyBytes:encoded.canonicalText,bodyDigest:encoded.digest,
    receivedAt:c.observedAt,actualReceiverEmployeeId:c.employeeId,receivedByAccountId:c.accountId,
    receivingPersonId:c.personId,tenantId:c.tenantId,siteId:c.siteId,receiptId,
    sourceChecks:checks.map(x=>({recordKey:x.recordKey,physical:clone(x.binding),methodAdmission:clone(x.admission),fixedMethodOriginalBridge:clone(x.fixedBinding)})),
    boundary:receivedMeasurementBoundary});
  const receipt=freeze({schemaVersion:V+'/receipt',contentSchemaRevisionId:s.schemas.receiptSchemaId,receiptId,key,inputRevisionId:inputId,
    inputDigest:encoded.digest,recordKeys:body.items.map(i=>i.recordKey),receivedAt:c.observedAt,
    actualReceiverEmployeeId:c.employeeId,receivedByAccountId:c.accountId,
    resultSetSubmitted:false,globalIssued:false});
  must(validateSchema(receiptSchema,receipt).valid,'完整原受理回执不符合本地准确Schema');
  const command=freeze({key,requestDigest:encoded.digest,original,receipt});
  s.inputs.set(inputId,original);s.inputProofs.set(inputId,historicalProof);s.sourceIndex.set(sourceKey,inputId);s.commands.set(key,command);
  if(s.mode==='lost'){s.pending=key;return{status:'unknown',key,receivedOriginalNotYetConfirmed:true};}
  return{status:'completed',key,original:clone(original),receipt:clone(receipt)};
}

export function readReceivedMeasurementByKey(owner,key){
  const s=get(owner);keyOK(key);context(s,'read_original');
  if(s.mode==='notfound'&&s.pending===key)return{status:'unknown',key,recordAvailable:false};
  const command=s.commands.get(key);
  if(!command)return{status:'not_found',key,recordAvailable:false};
  verifyMeasurementPhysicalHistoricalAccess(s.physicalReader,proofFor(s,command.original.id));
  if(s.pending===key)s.pending=null;
  return{status:'completed',key,original:clone(command.original),receipt:clone(command.receipt)};
}

export function readReceivedMeasurementItem(owner,inputRevisionId,recordKey){
  const s=get(owner);context(s,'read_original');
  const original=s.inputs.get(inputRevisionId);must(original,'原受理inputRevisionId不存在');
  verifyMeasurementPhysicalHistoricalAccess(s.physicalReader,proofFor(s,original.id));
  must(s.pending===null||s.commands.get(s.pending)?.original.id!==inputRevisionId,'本次受理尚待核原回执');
  const item=original.body.items.find(i=>i.recordKey===recordKey);must(item,'原条目recordKey不存在');
  const frame=freeze({inputRevisionId,recordKey,measurement:clone(item.measurement),
    contentSchemaRevisionId:original.contentSchemaRevisionId,
    contentDigest:original.bodyDigest,receiptId:original.receiptId,
    boundary:receivedMeasurementBoundary});
  itemFrames.set(frame,{owner,original,recordKey});return frame;
}

export function verifyReceivedMeasurementItem(owner,frame){
  const s=get(owner),proof=itemFrames.get(frame);
  must(proof?.owner===owner,'真实原受理条目帧必需，复制/归档/跨owner不能代入');
  context(s,'read_original');
  must(s.inputs.get(proof.original.id)===proof.original,'原受理来源已不可达');
  verifyMeasurementPhysicalHistoricalAccess(s.physicalReader,proofFor(s,proof.original.id));
  must(s.pending===null||s.commands.get(s.pending)?.original.id!==proof.original.id,'本次受理尚待核原回执');
  return frame;
}

export function readReceivedMeasurementSchemas(owner){
  const s=get(owner);context(s,'read_original');return clone(s.schemas);
}

export function setReceivedMeasurementTransport(authority,mode){
  const s=authorities.get(authority);must(s&&['normal','lost','notfound'].includes(mode),'真实本地传输演练authority/模式必需');s.mode=mode;
}

export function inspectReceivedMeasurementRuntime(authority){
  const s=authorities.get(authority);must(s,'真实原值受理controller必需');
  return{inputCount:s.inputs.size,receiptCount:s.commands.size,sourceKeyCount:s.sourceIndex.size,
    pending:s.pending!==null,schemaVersion:s.schemas.version,schemaState:s.schemas.state,
    resultSetSubmitted:false,globalIssued:false};
}

export function renewReceivedMeasurementReaders(owner,{receiveMethodReader,readMethodReader}){
  const s=get(owner);
  verifyMeasurementPhysicalHistoricalAccess(s.physicalReader);
  const receive=readMeasurementReceiverContext(receiveMethodReader,'receive_original_value');
  const read=readMeasurementReceiverContext(readMethodReader,'read_original');
  for(const [reader,c]of [[receiveMethodReader,receive],[readMethodReader,read]]){
    verifyMeasurementReceiverContext(reader,c);
    must(c.tenantId===s.scope.tenantId&&c.siteId===s.scope.siteId&&c.grant.body.policyOriginalId===s.sourcePolicyId,
      '新凭据须是原租户/站点/来源政策真实重发，不能接另一issuer绕过撤权');
  }
  s.receiveMethodReader=receiveMethodReader;s.readMethodReader=readMethodReader;
  return{renewed:true,originalsPreserved:true,pending:s.pending!==null};
}

export function renewReceivedMeasurementReadAccess(owner,readMethodReader){
  const s=get(owner);verifyMeasurementPhysicalHistoricalAccess(s.physicalReader);
  const c=readMeasurementReceiverContext(readMethodReader,'read_original');
  verifyMeasurementReceiverContext(readMethodReader,c);
  must(c.tenantId===s.scope.tenantId&&c.siteId===s.scope.siteId&&c.grant.body.policyOriginalId===s.sourcePolicyId,
    '新历史读凭据须来自原租户/站点/来源政策');
  s.readMethodReader=readMethodReader;
  return{historicalReadRenewed:true,receivePermissionChanged:false,originalsPreserved:true,pending:s.pending!==null};
}
