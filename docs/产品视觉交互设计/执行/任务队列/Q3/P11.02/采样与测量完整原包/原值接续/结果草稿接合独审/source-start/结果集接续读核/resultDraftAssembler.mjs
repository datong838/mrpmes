import {types} from 'node:util';
import catalog from './schema-catalog.json' with {type:'json'};
import {validateSchema} from '../originalValueSchema.mjs';
import {utc6,instant} from '../../离线候选/physicalCodec.mjs';

const VERSION='LOCAL.P11.02.result-draft-assembly.1';
const prefix='urn:mrpmes:u21:engineering-policy-capabilities/sampling-source-design/physical-lifecycle-design/measurement-origin-design/';
const roles={measurement:catalog.registry[prefix+'modern_measurement.item.schema.json'],missing:catalog.registry[prefix+'modern_missing.item.schema.json'],choice:catalog.registry[prefix+'sample_result_choice.request.schema.json']};
const businessSchema=catalog.registry['urn:mrpmes:operations437:business.inspection.submitResult--44d238ec'].properties.business;
const payloadSchema=businessSchema.properties.payload;
const clone=x=>structuredClone(x);
const uuid=x=>typeof x==='string'&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(x);
const bigint=x=>typeof x==='string'&&/^[1-9][0-9]*$/.test(x)&&x.length<=19&&BigInt(x)<=9223372036854775807n;
const canonical=x=>x===null||typeof x!=='object'?JSON.stringify(x):Array.isArray(x)?'['+x.map(canonical).join(',')+']':'{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canonical(x[k])).join(',')+'}';
const same=(a,b)=>canonical(a)===canonical(b);
const setSame=(a,b)=>a.length===b.length&&new Set(a).size===a.length&&new Set(b).size===b.length&&a.every(x=>b.includes(x));
class DraftError extends Error{constructor(code,path,message){super(message);this.code=code;this.path=path;}}
const need=(ok,code,path,message)=>{if(!ok)throw new DraftError(code,path,message);};
function data(x,path='',seen=new Set(),depth=0){
  need(depth<64,'DATA_DEPTH',path,'bounded plain input required');
  if(x===null||typeof x==='string'||typeof x==='boolean')return;
  if(typeof x==='number'){need(Number.isSafeInteger(x),'EXACT_VALUE',path,'integer metadata only; decimal values remain strings');return;}
  need(x&&typeof x==='object'&&!types.isProxy(x),'PLAIN_DATA',path,'no proxy, function, undefined or special input');
  need(Array.isArray(x)||Object.getPrototypeOf(x)===Object.prototype,'PLAIN_DATA',path,'plain JSON prototype required');
  need(!seen.has(x),'DATA_CYCLE',path,'cyclic input rejected');seen.add(x);
  if(Array.isArray(x))need(Object.keys(x).length===x.length,'ARRAY_SHAPE',path,'dense arrays required');
  for(const k of Reflect.ownKeys(x)){
    if(Array.isArray(x)&&k==='length')continue;
    const d=Object.getOwnPropertyDescriptor(x,k);
    need(typeof k==='string'&&d.enumerable&&Object.hasOwn(d,'value'),'PLAIN_DATA',path,'no accessor/symbol/nonenumerable input');
    if(Array.isArray(x))need(/^(?:0|[1-9][0-9]*)$/.test(k)&&Number(k)<x.length,'ARRAY_SHAPE',path,'array metadata not allowed');
    data(d.value,path+'/'+k,seen,depth+1);
  }
  seen.delete(x);
}
function closed(x,required,optional=[],path=''){
  need(x&&typeof x==='object'&&!Array.isArray(x),'OBJECT_REQUIRED',path,'object required');
  need(required.every(k=>Object.hasOwn(x,k)),'FIELDS_MISSING',path,'required fields: '+required.join(','));
  need(Object.keys(x).every(k=>required.includes(k)||optional.includes(k)),'UNEXPECTED_FIELD',path,'unexpected fields rejected');
}
const contextFields=['version','tenantId','siteId','collectionId','inspectionId','birthCommandKey','worldRevision','attemptId','attemptControlId','attemptVersion','originalExecutionKey','methodRevisionId','attemptStatus','inspectionVersion','facts','allPhysicalSourcesEligible','valueReceptionProven','methodAndCalibrationAdmissionProven','actualMeasurerQualificationProven','resultSetSubmitted','globalIssued','sql'];
const factFields=['attemptPieceId','pieceId','sampleCode','pieceOutcomeId','pieceOutcomeRevisionNo','physicalEffect','operatorIdentityState','actualOperatorId','actualReporterId','startedAt','finishedAt','observedAt','originInputRevisionId','receiptId','completedPhysicalAttempts','physicalSourceEligible','physicalSourceIssues','coverage'];
const requirementFields=['characteristicId','characteristicRevisionId','collectionId','compatibilityDigest','criterionSourceId','destructive','groupId','id','inspectionId','lotId','measurementUnitMode','measurementUomId','methodBindingId','methodControlObservedVersion','methodRevisionId','minimumSampleSize','planItemId','planRevisionId','plannedGroupKey','required','samplePieceUomId','samplingPolicyRevisionId','valueKind','windowEnd','windowStart'];
const useFields=['collectionId','criterionSourceId','groupId','id','inspectionId','pieceId','requirementId','requirementSampleNo'];
function physicalIndex(p){
  closed(p,contextFields,[],'/physicalContext');
  need(p.version==='LOCAL.QLT02.original-value-physical-context.1','PHYSICAL_VERSION','/physicalContext/version','exact current physical reader shape required');
  for(const k of ['tenantId','siteId','collectionId','inspectionId','attemptId','attemptControlId','methodRevisionId'])need(uuid(p[k]),'PHYSICAL_ID','/physicalContext/'+k,'existing UUID required');
  need(bigint(p.inspectionVersion)&&bigint(p.attemptVersion),'PHYSICAL_VERSION','/physicalContext','exact current CAS strings required');
  for(const k of ['valueReceptionProven','methodAndCalibrationAdmissionProven','actualMeasurerQualificationProven','resultSetSubmitted','globalIssued','sql'])need(p[k]===false,'UNPROVEN_SCOPE','/physicalContext/'+k,'reader boundary must not be promoted');
  need(Array.isArray(p.facts)&&p.facts.length>0&&p.facts.length<=500,'PHYSICAL_MEMBERS','/physicalContext/facts','complete bounded member set required');
  const pieces=new Map(),uses=new Map(),coverageIds=new Set(),requirements=new Map();
  for(const [i,f]of p.facts.entries()){
    const path='/physicalContext/facts/'+i;closed(f,factFields,[],path);
    for(const k of ['pieceId','attemptPieceId','pieceOutcomeId','originInputRevisionId','receiptId'])need(uuid(f[k]),'PHYSICAL_ID',path+'/'+k,'existing exact physical ID required');
    need(!pieces.has(f.pieceId)&&![...pieces.values()].some(x=>x.attemptPieceId===f.attemptPieceId||x.pieceOutcomeId===f.pieceOutcomeId),'PHYSICAL_DUPLICATE',path,'duplicate physical member/outcome');
    need(['none','consumed','damaged','unknown'].includes(f.physicalEffect)&&['confirmed','unknown'].includes(f.operatorIdentityState),'PHYSICAL_STATE',path,'current outcome state required');
    need((f.actualOperatorId===null||uuid(f.actualOperatorId))&&uuid(f.actualReporterId)&&utc6(f.observedAt),'PHYSICAL_STATE',path,'actual operator/report source shape required');
    for(const k of ['startedAt','finishedAt'])need(f[k]===null||utc6(f[k]),'PHYSICAL_TIME',path+'/'+k,'NULL or exact UTC6 required');
    const eligible=['none','consumed','damaged'].includes(f.physicalEffect)&&f.operatorIdentityState==='confirmed'&&uuid(f.actualOperatorId)&&utc6(f.startedAt)&&utc6(f.finishedAt)&&instant(f.startedAt)<=instant(f.finishedAt);
    need(typeof f.physicalSourceEligible==='boolean'&&f.physicalSourceEligible===eligible,'PHYSICAL_ELIGIBILITY',path,'eligibility cannot replace actual effect/identity/interval checks');
    need(Number.isSafeInteger(f.completedPhysicalAttempts)&&f.completedPhysicalAttempts>=0&&Number.isSafeInteger(f.pieceOutcomeRevisionNo)&&f.pieceOutcomeRevisionNo>0,'PHYSICAL_COUNT',path,'exact nonnegative count/positive revision required');
    need(Array.isArray(f.coverage)&&f.coverage.length>0,'COVERAGE_MISSING',path+'/coverage','complete coverage required');
    for(const [j,c]of f.coverage.entries()){
      const cp=path+'/coverage/'+j;closed(c,['attemptCoverageId','sampleUseId','requirementId','criterionSourceId','requirement','sampleUse'],[],cp);
      closed(c.requirement,requirementFields,[],cp+'/requirement');closed(c.sampleUse,useFields,[],cp+'/sampleUse');
      const r=c.requirement,u=c.sampleUse;
      need([c.attemptCoverageId,c.sampleUseId,c.requirementId,c.criterionSourceId,r.characteristicId,r.characteristicRevisionId,r.planRevisionId,r.planItemId].every(uuid),'COVERAGE_ID',cp,'existing coverage/source/plan IDs required');
      need(!uses.has(c.sampleUseId)&&!coverageIds.has(c.attemptCoverageId),'COVERAGE_DUPLICATE',cp,'one complete member per sampleUse/coverage');
      need(u.id===c.sampleUseId&&u.pieceId===f.pieceId&&u.requirementId===c.requirementId&&r.id===c.requirementId&&u.criterionSourceId===c.criterionSourceId&&r.criterionSourceId===c.criterionSourceId&&u.groupId===r.groupId,'COVERAGE_PARENT',cp,'coverage/use/requirement/source/member mismatch');
      need(r.collectionId===p.collectionId&&u.collectionId===p.collectionId&&r.inspectionId===p.inspectionId&&u.inspectionId===p.inspectionId&&r.methodRevisionId===p.methodRevisionId,'COVERAGE_ROOT',cp,'one original root/method required');
      need(typeof r.required==='boolean'&&typeof r.destructive==='boolean'&&Number.isSafeInteger(u.requirementSampleNo)&&u.requirementSampleNo>0,'REQUIREMENT_VALUE',cp,'false preserved; true positive per-source number required');
      need(utc6(r.windowStart)&&utc6(r.windowEnd)&&instant(r.windowStart)<instant(r.windowEnd),'SOURCE_WINDOW',cp,'original half-open window required');
      need(['numeric','text','boolean','evidence'].includes(r.valueKind)&&((r.measurementUnitMode==='numeric'&&r.valueKind==='numeric'&&uuid(r.measurementUomId))||(r.measurementUnitMode==='unitless'&&r.valueKind!=='numeric'&&r.measurementUomId===null)),'SOURCE_UNIT',cp,'exact value-kind/unit mode required');
      const previous=requirements.get(r.id);need(!previous||same(previous,r),'REQUIREMENT_CONFLICT',cp,'same requirement ID has different bodies');requirements.set(r.id,r);
      uses.set(u.id,{fact:f,coverage:c});coverageIds.add(c.attemptCoverageId);
    }
    pieces.set(f.pieceId,f);
  }
  need(p.allPhysicalSourcesEligible===p.facts.every(f=>f.physicalSourceEligible),'PHYSICAL_ELIGIBILITY','/physicalContext','aggregate eligibility differs from members');
  for(const r of requirements.values()){
    const members=[...uses.values()].filter(v=>v.coverage.requirementId===r.id);
    const numbers=members.map(v=>v.coverage.sampleUse.requirementSampleNo);
    need(Number.isSafeInteger(r.minimumSampleSize)&&r.minimumSampleSize>0&&members.length>=r.minimumSampleSize,'SOURCE_MINIMUM_COVERAGE','/physicalContext','missing actual members cannot be hidden below the declared source requirement');
    need(new Set(numbers).size===numbers.length,'REQUIREMENT_SAMPLE_DUPLICATE','/physicalContext','per-source sample ordinals must remain distinct, separate from observation sampleNo');
  }
  const signatures=new Set([...requirements.values()].map(r=>canonical([r.characteristicId,r.characteristicRevisionId,r.valueKind,r.measurementUomId,r.planRevisionId,r.groupId,r.compatibilityDigest,r.samplePieceUomId,r.destructive])));
  need(signatures.size===1,'BOUNDED_CHARACTERISTIC_SCOPE','/physicalContext','this assembler supports one fixed characteristic revision per shared group; no cross-characteristic merge');
  return{pieces,uses,representative:[...requirements.values()][0]};
}

/** Pure shape/relationship assembly, never source admission or a submit writer.
 * selectedValues require explicit source locator AND this submission key/number.
 * Missing declarations supply all raw271 fields except unmeasuredOrigins, which
 * are derived in original full coverage order from the provided physical data.
 * All returned IDs come from input. No UUID allocator or private context exists.
 */
export function assembleResultDraft(input){
  const issues=[],measurements=[],missingItems=[],resultChoices=[],byPiece=new Map(),byKey=new Map();
  const issue=(code,path,message)=>issues.push({code,path,message});
  const attempt=(fn)=>{try{return fn();}catch(e){issue(e.code??'INVALID_INPUT',e.path??'',e.message);return null;}};
  const schemaOK=(schema,value,path)=>{
    const v=validateSchema(schema,value,{registry:catalog.registry});
    for(const e of v.errors)issue('ORIGINAL_SCHEMA_'+e.keyword,path+e.path,e.message);
    return v.valid;
  };
  let idx=null,p=null,characteristic=null;
  attempt(()=>{
    data(input);closed(input,['physicalContext','selectedValues','missingDeclarations','useSelections','submission'],['characteristic']);
    for(const k of ['selectedValues','missingDeclarations','useSelections'])need(Array.isArray(input[k]),'ARRAY_REQUIRED','/'+k,'explicit array required');
    p=input.physicalContext;idx=physicalIndex(p);
    if(!Object.hasOwn(input,'characteristic'))issue('CHARACTERISTIC_SOURCE_REQUIRED','/characteristic','physical requirements do not carry numberDomain; provide actual fixed characteristic observation');
    else{
      const c=input.characteristic,r=idx.representative;closed(c,['id','revisionId','valueKind','numberDomain','uomId'],[],'/characteristic');
      need(uuid(c.id)&&uuid(c.revisionId)&&c.id===r.characteristicId&&c.revisionId===r.characteristicRevisionId&&c.valueKind===r.valueKind&&c.uomId===r.measurementUomId,'CHARACTERISTIC_PARENT','/characteristic','fixed characteristic does not match all original requirements');
      need(c.valueKind==='numeric'?['nonnegative','signed'].includes(c.numberDomain)&&uuid(c.uomId):c.numberDomain===null&&c.uomId===null,'CHARACTERISTIC_DOMAIN','/characteristic','exact numeric domain or nonnumeric NULLs required');characteristic=c;
    }
  });
  const add=(piece,observation,kind,path)=>{
    need(!byPiece.has(piece),'DUPLICATE_PIECE_OBSERVATION',path,'one observation per piece in this bounded characteristic group');
    need(!byKey.has(observation.clientObservationKey),'DUPLICATE_CLIENT_KEY',path,'client key unique across all measured/missing observations');
    need(![...byKey.values()].some(v=>v.observation.sampleNo===observation.sampleNo),'DUPLICATE_SAMPLE_NO',path,'sampleNo unique globally for this result-set characteristic, not per requirement');
    const record={pieceId:piece,observation,kind};byPiece.set(piece,record);byKey.set(observation.clientObservationKey,record);
  };
  if(idx){
    for(const [i,s]of input.selectedValues.entries())attempt(()=>{
      const path='/selectedValues/'+i;closed(s,['pieceId','inputRevisionId','recordKey','measurement','clientObservationKey','sampleNo'],[],path);
      need(uuid(s.inputRevisionId)&&typeof s.recordKey==='string'&&[...s.recordKey].length>0&&[...s.recordKey].length<=128,'RECEIVED_LOCATOR',path,'explicit existing input and exact recordKey required');
      const f=idx.pieces.get(s.pieceId);need(f,'FOREIGN_PIECE',path,'selected piece not in provided original root');
      need(f.physicalSourceEligible,'UNKNOWN_CANNOT_MEASURE',path,'unknown effect/identity/interval cannot be a measured observation');
      if(!schemaOK(roles.measurement,s.measurement,path+'/measurement'))return;
      const m=s.measurement,r=idx.representative;
      need(m.characteristicId===r.characteristicId&&m.valueKind===r.valueKind,'VALUE_KIND_PARENT',path,'selected value differs from fixed characteristic');
      need(m.physicalOrigin.attemptPieceId===f.attemptPieceId&&m.physicalOrigin.pieceOutcomeId===f.pieceOutcomeId&&setSame(m.physicalOrigin.attemptCoverageIds,f.coverage.map(c=>c.attemptCoverageId)),'VALUE_PHYSICAL_PARENT',path,'received item must reference this original member/outcome and full coverage set');
      need(instant(f.startedAt)<=instant(m.measuredAt)&&instant(m.measuredAt)<=instant(f.finishedAt),'MEASURED_INTERVAL',path,'measuredAt outside actual physical interval');
      for(const c of f.coverage)need(instant(c.requirement.windowStart)<=instant(m.measuredAt)&&instant(m.measuredAt)<instant(c.requirement.windowEnd),'MEASURED_WINDOW',path,'measuredAt outside original source half-open window');
      if(m.valueKind==='numeric'){
        need(m.uomId===r.measurementUomId,'MEASUREMENT_UNIT',path,'no implicit unit conversion');
        if(characteristic)need(Object.hasOwn(m,characteristic.numberDomain==='signed'?'signedNumericValue':'numericValue'),'NUMERIC_DOMAIN',path,'original numeric field must match the true fixed domain');
      }
      const assembled={...clone(m),clientObservationKey:s.clientObservationKey,sampleNo:s.sampleNo,valueOrigin:{kind:'received_input',inputRevisionId:s.inputRevisionId,recordKey:s.recordKey}};
      if(!schemaOK(roles.measurement,assembled,path+'/assembled'))return;
      add(s.pieceId,assembled,'measured',path);measurements.push(assembled);
    });
    for(const [i,d]of input.missingDeclarations.entries())attempt(()=>{
      const path='/missingDeclarations/'+i;closed(d,['pieceId','declaration'],[],path);
      const f=idx.pieces.get(d.pieceId);need(f,'FOREIGN_PIECE',path,'missing declaration is not for a real member');
      closed(d.declaration,['characteristicId','reasonCode','reason','attemptedAt','scope','sampleNo','clientObservationKey','valueOrigin','actualResponsibleEmployeeId','responsibleRoleId'],['evidenceRevisionIds'],path+'/declaration');
      need(d.declaration.characteristicId===idx.representative.characteristicId&&d.declaration.scope==='sample','MISSING_SCOPE',path,'existing physical member requires exact characteristic and sample/linked missing');
      need(typeof d.declaration.reason==='string'&&d.declaration.reason.trim().length>0,'MISSING_REASON',path,'genuine explicit missing reason required');
      const assembled={...clone(d.declaration),unmeasuredOrigins:f.coverage.map(c=>({kind:'linked',criterionSourceId:c.criterionSourceId,sampleUseId:c.sampleUseId,attemptCoverageId:c.attemptCoverageId,pieceOutcomeId:f.pieceOutcomeId}))};
      if(!schemaOK(roles.missing,assembled,path+'/assembled'))return;
      add(d.pieceId,assembled,'missing',path);missingItems.push(assembled);
    });
    for(const pieceId of idx.pieces.keys())if(!byPiece.has(pieceId))issue('PIECE_DECLARATION_MISSING','/pieces/'+pieceId,'explicit selected original or complete genuine missing declaration required; no automatic missing/NA');
    const selectedUses=new Set();
    for(const [i,c]of input.useSelections.entries())attempt(()=>{
      const path='/useSelections/'+i;if(!schemaOK(roles.choice,c,path))return;
      need(c.selectionReason.trim().length>0,'CHOICE_REASON',path,'selection reason must satisfy original607 nonblank CHECK');
      const entry=idx.uses.get(c.sampleUseId);need(entry,'FOREIGN_SAMPLE_USE',path,'choice use not in original complete root');
      need(!selectedUses.has(c.sampleUseId),'DUPLICATE_SAMPLE_USE',path,'one choice per original use');
      const observation=byKey.get(c.clientObservationKey);
      need(observation&&observation.pieceId===entry.fact.pieceId,'CHOICE_OBSERVATION_PARENT',path,'choice must select the same actual piece and this submission observation');
      need(observation.kind==='measured'?c.selectionAction!=='record_missing':['record_missing','retain_original'].includes(c.selectionAction),'CHOICE_KIND',path,'choice action differs from modern measured or linked-missing origin');
      selectedUses.add(c.sampleUseId);resultChoices.push(clone(c));
    });
    for(const id of idx.uses.keys())if(!selectedUses.has(id))issue('USE_CHOICE_MISSING','/uses/'+id,'every original use needs explicit selection intent, including shared-source uses');
  }
  let payload=null,business=null;
  if(idx)attempt(()=>{
    const h=input.submission;closed(h,['actualInspectorId','businessDate','inspectedAt','reason','submissionMode'],['correctionRef'],'/submission');
    const candidate={inspection:{id:p.inspectionId,expectedVersion:p.inspectionVersion},planRevisionId:idx.representative.planRevisionId,inspectedAt:h.inspectedAt,actualInspectorId:h.actualInspectorId,submissionMode:h.submissionMode,measurements:clone(measurements),missingItems:clone(missingItems),notApplicableItems:[],resultChoices:clone(resultChoices),...(Object.hasOwn(h,'correctionRef')?{correctionRef:clone(h.correctionRef)}:{})};
    const candidateBusiness={businessDate:h.businessDate,reason:h.reason,payload:candidate};
    schemaOK(payloadSchema,candidate,'/payload');
    // The original business node has a title annotation unsupported by the
    // existing finite engine. Closed fields are constructed above; validate
    // each original leaf without changing or stripping any original Schema.
    schemaOK(businessSchema.properties.businessDate,h.businessDate,'/business/businessDate');
    schemaOK(businessSchema.properties.reason,h.reason,'/business/reason');
    if(measurements.length+missingItems.length>500)issue('WHOLE_RESULT_BUDGET','/payload','native resultIds/observationMappings maximum500 applies to whole set');
    if(issues.length===0){payload=candidate;business=candidateBusiness;}
  });
  return {version:VERSION,measurements,missingItems,notApplicableItems:[],resultChoices,payload,business,issues,draftComplete:issues.length===0&&payload!==null,
    counts:{measured:measurements.length,missing:missingItems.length,observations:measurements.length+missingItems.length,measuredLinks:measurements.reduce((n,m)=>n+m.physicalOrigin.attemptCoverageIds.length,0),unmeasuredOrigins:missingItems.reduce((n,m)=>n+m.unmeasuredOrigins.length,0),choices:resultChoices.length},
    boundary:{pureDataAssembly:true,opaqueFramesVerified:false,receivedLocatorVerified:false,missingDeclarationSourceVerified:false,methodPersonnelCalibrationAdmissionVerified:false,previousChoiceAndApprovalVerified:false,allProviderCandidatesVerified:false,sourceGuardAndBodyAdoptionComplete:false,normalizedInputMaterialized:false,resultSetSubmitted:false,submitReady:false,UUIDsAllocated:false,SQL:false,global139:false},
    submitBlockers:['Original271 normalized-input requestSchemaVersion u21-physical-result.1 versus selected u22 operations/native requires exact adopted mapping or a separately named LOCAL role.','Pure data cannot verify opaque current physical/item/method/role/approval grants, complete candidate universe, actual inspector/missing responsibility, or genuine command and schema lifecycle.','No writer, normalized input, result IDs, choices, CAS, receipt, snapshot, outbox or domain effect has been produced.']};
}
