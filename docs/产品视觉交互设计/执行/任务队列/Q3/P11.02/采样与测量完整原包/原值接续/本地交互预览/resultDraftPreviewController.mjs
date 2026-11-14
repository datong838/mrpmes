import {types} from 'node:util';
import * as D from '../resultDeclarationSource.mjs';
import * as R from '../receivedMeasurementOriginals.v2.mjs';
import * as P from '../measurementPhysicalReader.v3.mjs';
import {assembleResultDraft} from '../结果集接续读核/resultDraftAssembler.mjs';
import {parseBirthJSON} from '../../离线候选/本地出生内容/physicalBirthCodec.mjs';
import * as ActualRoot from '../../离线候选/本地测量工作单元3/physicalMeasurementUnit.mjs';

const V='LOCAL.P11.02.result-draft-preview.1';
const must=(ok,message)=>{if(!ok)throw Error(message);};
const copy=x=>structuredClone(x);
const freeze=x=>{if(x&&typeof x==='object'){Object.values(x).forEach(freeze);Object.freeze(x);}return x;};
const text=(x,max)=>typeof x==='string'&&[...x].length>0&&[...x].length<=max;
function closed(x,keys){
  must(x&&typeof x==='object'&&!types.isProxy(x)&&!Array.isArray(x)&&Object.getPrototypeOf(x)===Object.prototype,'plain closed command required');
  const actual=Reflect.ownKeys(x);must(actual.length===keys.length&&keys.every(k=>Object.hasOwn(x,k)),'exact command fields required');
  for(const k of actual){const d=Object.getOwnPropertyDescriptor(x,k);must(typeof k==='string'&&d.enumerable&&Object.hasOwn(d,'value'),'own command data required');}
}
const shapes={selectRole:['role'],declareMissing:['key','json'],compile:['json'],readOriginal:['kind','id']};
export function createResultDraftPreviewController({prefix,Root}){
  must(Root===ActualRoot&&prefix.resultCandidateBridge&&prefix.resultDeclarationSource?.ready,'actual retained result sources required');
  const bridge=prefix.resultCandidateBridge,decl=prefix.resultDeclarationSource,reception=prefix.retainedFixedMethodReception;
  const physicalReader=reception.physicalReader,anchor=P.readMeasurementPhysicalContext(physicalReader);
  P.verifyMeasurementPhysicalContext(physicalReader,anchor);
  const actualHead=Root.readLocalBornHead(prefix.state,anchor.birthCommandKey);Root.verifyLocalBornHead(prefix.state,actualHead);
  must(actualHead.aggregate.inspection.id===anchor.inspectionId&&actualHead.aggregate.collection.id===anchor.collectionId&&actualHead.aggregate.attempt.id===anchor.attemptId,'actual retained Root parent required');
  R.readReceivedMeasurementSchemas(reception.receiver.owner);
  R.inspectReceivedMeasurementRuntime(reception.receiver.authority);
  let revision='0',role='reader',notice='',compiled=null,observed=null,lastDeclaration=null,lastDeclarationAttemptKey=null;
  function purpose(name){return name==='responsible'?'declare_missing':name==='inspector'?'inspect_result_draft':'read_result_declarations';}
  function actor(name){
    const p=purpose(name),reader=decl.readers[p],context=D.readResultDeclarationContext(reader,p);
    must(context.tenantId===anchor.tenantId&&context.siteId===anchor.siteId&&context.inspectionId===anchor.inspectionId&&context.attemptId===anchor.attemptId,'current responsibility purpose belongs to a different physical root');
    return context;
  }
  function metadata(frame){
    const sources=[...new Set(frame.physical.facts.flatMap(f=>f.coverage.map(c=>c.criterionSourceId)))];
    const labels=new Map(frame.labels.map(x=>[x.pieceId,x.label]));
    return frame.physical.facts.map(f=>({pieceId:f.pieceId,label:labels.get(f.pieceId)??f.sampleCode,eligible:f.physicalSourceEligible,issues:copy(f.physicalSourceIssues),coverage:f.coverage.map(c=>({sampleUseId:c.sampleUseId,criterionSourceId:c.criterionSourceId,requirementSampleNo:c.sampleUse.requirementSampleNo,required:c.requirement.required,sourceLabel:'来源 '+(sources.indexOf(c.criterionSourceId)+1)}))}));
  }
  function read(){
    try{
      const frame=bridge.read();observed=frame;
      const physical=P.readMeasurementPhysicalContext(physicalReader);P.verifyMeasurementPhysicalContext(physicalReader,physical);
      must(JSON.stringify(physical)===JSON.stringify(frame.physical),'candidate display cannot replace the genuine current physical context');
      actor('reader');
      const counts=R.inspectReceivedMeasurementRuntime(reception.receiver.authority);
      must(!counts.pending&&frame.originalPackets.length===counts.inputCount&&frame.originalPackets.length===counts.receiptCount&&frame.originalPackets.length===counts.sourceKeyCount&&new Set(frame.originalPackets.map(p=>p.key)).size===frame.originalPackets.length,'complete actual retained R2 counts required');
      for(const packet of frame.originalPackets){
        must(typeof packet.key==='string','actual candidate operation key required');
        const fresh=R.readReceivedMeasurementByKey(reception.receiver.owner,packet.key);
        must(fresh.status==='completed'&&JSON.stringify(fresh)===JSON.stringify(packet),'displayed candidate cannot substitute an unregistered original or receipt');
        must(fresh.original.tenantId===physical.tenantId&&fresh.original.siteId===physical.siteId&&fresh.original.sourceChecks.every(x=>x.physical.inspectionId===physical.inspectionId&&x.physical.collectionId===physical.collectionId&&x.physical.attemptId===physical.attemptId),'candidate original physical parent mismatch');
      }
      const actualDirectory=D.readResultDeclarationDirectory(decl.readers.read_result_declarations);
      must(JSON.stringify(actualDirectory)===JSON.stringify(frame.directory),'displayed missing/identity/policy directory must be the actual declaration source');
      const localCharacteristic=reception.method.bodies.characteristic;
      const characteristic={id:localCharacteristic.characteristicId,revisionId:localCharacteristic.characteristicRevisionId,valueKind:localCharacteristic.valueKind,numberDomain:localCharacteristic.numberDomain,uomId:localCharacteristic.uomId};
      must(JSON.stringify(characteristic)===JSON.stringify(frame.characteristic),'current explicit characteristic source required; no inferred numeric domain');
      if(compiled&&compiled.sourceRevision!==frame.revision){
        compiled=freeze({...compiled,sourceCurrent:false,currentlyUsable:false,stale:true});
        notice='来源或缺测声明目录已变化；旧草稿仅供回看，须沿当前来源重新核对。';
      }
      let responsibility=null,inspector=null,roleAvailable=true;
      try{const c=actor('responsible');responsibility={employeeId:c.identity.body.employeeId,roleId:c.role.id,name:c.identity.body.displayName,roleName:c.role.body.name};}catch{}
      try{const c=actor('inspector');inspector={employeeId:c.identity.body.employeeId,name:c.identity.body.displayName};}catch{}
      try{actor(role);}catch{roleAvailable=false;}
      const candidates=frame.originalPackets.flatMap(p=>p.original.body.items.map(i=>({inputRevisionId:p.original.id,recordKey:i.recordKey,pieceId:p.original.sourceChecks.find(x=>x.recordKey===i.recordKey).physical.pieceId,sourceKey:p.original.body.sourceKey,sourceSystem:p.original.body.sourceSystem,receivedAt:p.original.receivedAt,measurement:copy(i.measurement)})));
      const missingOriginals=frame.directory.missingOriginals.map(d=>{
        const item=d.body.item,f=frame.physical.facts.find(f=>item.unmeasuredOrigins.every(o=>o.pieceOutcomeId===f.pieceOutcomeId));
        must(f,'missing original does not identify this actual physical sample');
        const person=frame.directory.identities.find(x=>x.id===d.body.declaredByIdentityId),responsibleRole=frame.directory.roles.find(x=>x.id===d.body.roleOriginalId);
        must(person&&responsibleRole,'missing original responsibility source unavailable');
        return{id:d.id,pieceId:f.pieceId,item:copy(item),declaredBy:person.body.displayName,roleName:responsibleRole.body.name};
      });
      const found=lastDeclarationAttemptKey?frame.directory.missingOriginals.find(d=>d.receipt.key===lastDeclarationAttemptKey):null;
      const declarationLookup=lastDeclarationAttemptKey?{key:lastDeclarationAttemptKey,state:found?'completed':'not_found',...(found?{inputId:found.id,receiptId:found.receipt.id}:{})}:null;
      return freeze({version:V,revision,sourceRevision:frame.revision,readable:true,restricted:false,role,roleAvailable,pieces:metadata(frame),candidates,missingOriginals,responsibility,inspector,notice,lastDeclaration:copy(lastDeclaration),declarationLookup,compiled:copy(compiled),boundary:{completeThisRetainedR2Namespace:true,trustedRetainedTupleOnly:true,arbitraryOwnerAuthorityPairProven:false,allExternalCandidatesComplete:false,initialResultHistoryProven:false,submissionInputCreated:false,inspectionSubmitAllowed:false,resultSetSubmitted:false,qualityReleaseAllowed:false,newLOCALResponsibilityPolicy:true,enterpriseIAM:false},remainingSourceGates:['本次初始结果集及前选择完整历史尚待独立来源','完整跨来源候选与选用政策及批准尚待核对','当前u22请求与旧u21规范输入须具名映射','submit专用准入、规范输入、writer与完整B/R尚未形成']});
    }catch{
      observed=null;compiled=null;
      return freeze({version:V,revision,readable:false,restricted:true,role,notice:'当前来源不可读或候选全集尚未闭合。保留原资料，恢复对应来源资格后重新读取。',compiled:null});
    }
  }
  function dispatch(command){
    try{
      must(command&&typeof command==='object'&&!types.isProxy(command),'plain command required');
      const type=Object.getOwnPropertyDescriptor(command,'type');
      must(type&&Object.hasOwn(type,'value')&&typeof type.value==='string'&&Object.hasOwn(shapes,type.value),'known primitive command type required');
      closed(command,['type','expectedRevision','expectedSourceRevision',...shapes[type.value]]);
      must(typeof command.expectedRevision==='string'&&/^(?:0|[1-9][0-9]*)$/.test(command.expectedRevision)&&text(command.expectedSourceRevision,128),'exact observation revisions required');
      if(command.expectedRevision!==revision)return{ok:false,error:'revision_conflict',view:read()};
      must(observed&&command.expectedSourceRevision===observed.revision,'source_revision_conflict');
    }catch(error){return{ok:false,error:error.message==='source_revision_conflict'?'source_revision_conflict':'invalid_command',view:read()};}
    let result=null,error=null;
    try{
      const frame=observed;bridge.verify(frame);
      if(command.type==='selectRole'){
        must(typeof command.role==='string'&&['reader','responsible','inspector'].includes(command.role),'known explicit LOCAL role required');
        actor(command.role);role=command.role;notice='已显式切换本地演练职责；不取得正式结果提交或放行权限。';
      }else if(command.type==='declareMissing'){
        must(role==='responsible','请先显式切换缺测声明责任岗');
        must(text(command.key,128)&&typeof command.json==='string','stable declaration key and exact JSON required');
        lastDeclarationAttemptKey=command.key;
        const input=parseBirthJSON(command.json);closed(input,['pieceId','reasonCode','reason','attemptedAt','clientObservationKey','sampleNo']);
        const fact=frame.physical.facts.find(f=>f.pieceId===input.pieceId);
        must(fact&&!fact.physicalSourceEligible,'此准备流程只为当前两件待核物理来源登记明确缺测声明');
        const c=actor('responsible');
        const item={characteristicId:frame.characteristic.id,reasonCode:input.reasonCode,reason:input.reason,attemptedAt:input.attemptedAt,scope:'sample',sampleNo:input.sampleNo,clientObservationKey:input.clientObservationKey,valueOrigin:{kind:'manual_entry'},actualResponsibleEmployeeId:c.identity.body.employeeId,responsibleRoleId:c.role.id,unmeasuredOrigins:fact.coverage.map(o=>({kind:'linked',criterionSourceId:o.criterionSourceId,sampleUseId:o.sampleUseId,attemptCoverageId:o.attemptCoverageId,pieceOutcomeId:fact.pieceOutcomeId}))};
        const original=D.declareMissingResultOriginal(decl.readers.declare_missing,{key:command.key,item});
        lastDeclaration={key:command.key,inputId:original.id,receiptId:original.receipt.id};
        compiled=null;notice='缺测原声明已登记并保留实际责任及原物理引用；未修改物理未知状态，未提交检验结果。';result={original};
      }else if(command.type==='compile'){
        must(role==='inspector','请先显式切换检验结果草稿核对岗');const inspectorContext=actor('inspector');
        must(typeof command.json==='string','exact assembly JSON required');const input=parseBirthJSON(command.json);
        closed(input,['selectedValues','missingSelections','useSelections','submission']);
        must(Array.isArray(input.selectedValues)&&Array.isArray(input.missingSelections)&&Array.isArray(input.useSelections),'explicit selection arrays required');
        const selectedValues=input.selectedValues.map(x=>{
          closed(x,['pieceId','inputRevisionId','recordKey','clientObservationKey','sampleNo']);
          const packet=frame.originalPackets.find(p=>p.original.id===x.inputRevisionId);
          const known=packet?.original.body.items.find(i=>i.recordKey===x.recordKey);
          must(known,'必须显式选中实际受理候选中的原input及recordKey');
          const physical=packet.original.sourceChecks.find(i=>i.recordKey===x.recordKey)?.physical;must(physical?.pieceId===x.pieceId,'所选原值与当前样件不符');
          const item=R.readReceivedMeasurementItem(reception.receiver.owner,x.inputRevisionId,x.recordKey);R.verifyReceivedMeasurementItem(reception.receiver.owner,item);
          return{...copy(x),measurement:copy(item.measurement)};
        });
        const missingDeclarations=input.missingSelections.map(x=>{
          closed(x,['pieceId','inputId','clientObservationKey','sampleNo']);
          const d=frame.directory.missingOriginals.find(i=>i.id===x.inputId);must(d,'必须显式选中实际缺测声明原件');
          const original=D.readMissingResultOriginal(decl.readers.read_result_declarations,d.id);D.verifyMissingResultOriginal(decl.readers.read_result_declarations,original);
          const fact=frame.physical.facts.find(f=>f.pieceId===x.pieceId);must(fact&&d.body.item.unmeasuredOrigins.every(o=>o.pieceOutcomeId===fact.pieceOutcomeId),'所选缺测原件与当前样件不符');
          const declaration=copy(d.body.item);delete declaration.unmeasuredOrigins;declaration.clientObservationKey=x.clientObservationKey;declaration.sampleNo=x.sampleNo;
          return{pieceId:x.pieceId,declaration};
        });
        must(input.submission?.actualInspectorId===inspectorContext.identity.body.employeeId,'actualInspector must be the explicit current LOCAL inspection-draft identity');
        const assembled=assembleResultDraft({physicalContext:copy(frame.physical),characteristic:copy(frame.characteristic),selectedValues,missingDeclarations,useSelections:input.useSelections,submission:input.submission});
        bridge.verify(frame);D.verifyResultDeclarationContext(decl.readers.inspect_result_draft,inspectorContext);
        compiled=freeze({...assembled,actualMissingSourceIds:input.missingSelections.map(x=>x.inputId),selectedOriginalLocators:input.selectedValues.map(x=>({inputRevisionId:x.inputRevisionId,recordKey:x.recordKey,pieceId:x.pieceId})),sourceRevision:frame.revision,sourceCurrent:true,currentlyUsable:false});
        notice=assembled.draftComplete?'本集草稿字段与本地关系已核齐；规范输入、提交准入和结果写入仍待后续核验。':'草稿仍有缺项；保留原资料，逐项补齐后再核对。';
        result={compiled};
      }else if(command.type==='readOriginal'){
        must(typeof command.kind==='string'&&text(command.id,128),'known original kind/id required');
        if(command.kind==='measurement'){
          const packet=frame.originalPackets.find(x=>x.original.id===command.id);must(packet,'当前受理候选目录没有该原件');
          result=R.readReceivedMeasurementByKey(reception.receiver.owner,packet.key);must(result.status==='completed','原值原件尚未确认');
        }else{
          must(command.kind==='missing'&&frame.directory.missingOriginals.some(x=>x.id===command.id),'当前缺测声明目录没有该原件');
          result=D.readMissingResultOriginal(decl.readers.read_result_declarations,command.id);D.verifyMissingResultOriginal(decl.readers.read_result_declarations,result);
        }
        bridge.verify(frame);notice='已实际读取原件及回执；原声明、物理效果与候选选择均未被改写。';
      }
    }catch(e){error=e.message||'当前操作未完成';}
    revision=String(BigInt(revision)+1n);
    const view=read();
    if(!view.readable)return{ok:false,error:'source_unavailable',view};
    return error?{ok:false,error:'command_rejected',message:error,view}:{ok:true,result,view};
  }
  return Object.freeze({read,dispatch});
}
