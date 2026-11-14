import * as Root from '../离线候选/本地测量工作单元3/physicalMeasurementUnit.mjs';
import {encodeBirthJSON} from '../离线候选/本地出生内容/physicalBirthCodec.mjs';

const readers=new WeakMap(),frames=new WeakMap();
const must=(ok,message)=>{if(!ok)throw Error(message);};
const copy=x=>structuredClone(x);
const freeze=x=>{if(x&&typeof x==='object'){Object.values(x).forEach(freeze);Object.freeze(x);}return x;};
const same=(a,b)=>encodeBirthJSON(a).canonicalText===encodeBirthJSON(b).canonicalText;
const unique=(items,label)=>{
  must(Array.isArray(items),label+' complete array required');
  const out=new Map();
  for(const x of items){must(x&&typeof x.id==='string'&&!out.has(x.id),label+' duplicate/missing identity');out.set(x.id,x);}
  return out;
};
const boundary=freeze({
  actualCurrentBornRootRead:true,completeThisBornPlanSourceArray:true,
  resultHistoryComplete:false,allExternalCandidatesComplete:false,
  businessCalendarVerified:false,submitPurposeIssued:false,
  initialSelectionApprovalExemptionIssued:false,resultSetSubmitted:false,
  enterpriseIAM:false,full161Qualification:false,SQL:false,global139:false
});

// A direct official Root read supplies these values. There is no DTO/callback,
// authority pair, archived-source import or replacement business owner.
export function createResultFoundationReader(state,birthKey){
  const boundState=Object.freeze({owner:state?.owner});
  const head=Root.readLocalBornHead(boundState,birthKey);
  Root.verifyLocalBornHead(boundState,head);
  const reader=Object.freeze(Object.create(null));
  readers.set(reader,{state:boundState,birthKey});
  return reader;
}
function readActual(s){
  const head=Root.readLocalBornHead(s.state,s.birthKey);
  Root.verifyLocalBornHead(s.state,head);
  const view=Root.localPhysicalBirthView(s.state);
  must(view.readable&&view.rawReadable&&view.source&&!view.pending,'current complete Root source read unavailable');
  const source=view.source,a=head.aggregate,plan=source.plan?.body?.plan;
  const inspection=source.inspection?.body?.inspection,handling=source.handling?.body?.handling;
  must(plan&&inspection&&handling,'actual registered plan/inspection/handling originals required');
  for(const original of [source.plan,source.inspection,source.handling]){
    const encoded=encodeBirthJSON(original.body);
    must(encoded.canonicalText===original.bodyBytes&&encoded.digest===original.bodyDigest,'Root original body bytes/digest mismatch');
  }
  must(plan.id===a.collection.planRevisionId&&inspection.planRevisionId===plan.id&&
    inspection.id===a.inspection.id&&head.currentInspection.id===inspection.id,
    'same real inspection and born plan required');
  for(const k of ['tenantId','siteId','legalEntityId','partnerId','itemId']){
    must(plan[k]===inspection[k]&&handling[k]===inspection[k]&&
      head.currentInspection[k]===inspection[k],'exact original scope mismatch: '+k);
  }
  must(plan.status==='published','this LOCAL reader requires the original published plan');
  const sources=unique(plan.sources,'plan sources'),requirements=unique(a.requirements,'born sampling requirements');
  const uses=unique(a.uses,'born sample uses'),pieces=unique(a.pieces,'born pieces');
  const included=plan.sources.filter(x=>x.decision==='include');
  must(included.length===requirements.size,'included source and born requirement sets differ');
  for(const src of sources.values()){
    must(src.planRevisionId===plan.id&&typeof src.required==='boolean'&&
      Number.isSafeInteger(src.sampleSize)&&src.sampleSize>0,'explicit original source scope/required/sample size required');
  }
  for(const src of included){
    const reqs=[...requirements.values()].filter(r=>r.criterionSourceId===src.id);
    must(reqs.length===1,'included criterion source requires exactly one born requirement');
    const r=reqs[0],actualUses=[...uses.values()].filter(u=>u.requirementId===r.id);
    must(r.characteristicId===src.characteristicId&&r.methodRevisionId===src.methodRevisionId,
      'born requirement characteristic/method differs from fixed source');
    must(actualUses.length===src.sampleSize,'born source use count differs from original sample size');
    must(actualUses.every(u=>u.criterionSourceId===src.id&&pieces.has(u.pieceId))&&
      new Set(actualUses.map(u=>u.pieceId)).size===actualUses.length,'source use/piece parents differ');
  }
  must([...uses.values()].every(u=>requirements.has(u.requirementId)&&sources.has(u.criterionSourceId)),
    'extra use outside complete born source set');
  must([...pieces.values()].every(p=>p.handlingPolicyRevisionId===handling.id),
    'piece handling policy differs from fixed actual source');
  // O's private source gate is re-run inside both official Root operations.
  Root.verifyLocalBornHead(s.state,head);
  return {head,source,plan,inspection,handling};
}
export function readResultFoundation(reader){
  const s=readers.get(reader);must(s,'actual bound result foundation reader required');
  const {head,source,plan,inspection,handling}=readActual(s);
  const value=freeze({
    version:'LOCAL.QLT02.result-foundation-reader.1',
    tenantId:inspection.tenantId,siteId:inspection.siteId,
    inspectionId:inspection.id,inspectionVersion:head.currentInspection.version,
    planRevisionId:plan.id,worldRevision:head.worldRevision,
    planOriginal:copy(source.plan),inspectionOriginal:copy(source.inspection),
    currentInspection:copy(head.currentInspection),handlingOriginal:copy(source.handling),
    sources:copy(plan.sources),requirements:copy(head.aggregate.requirements),
    pieces:copy(head.aggregate.pieces),uses:copy(head.aggregate.uses),
    boundary
  });
  frames.set(value,{reader,head,sourceDigest:encodeBirthJSON({
    plan:source.plan,inspection:source.inspection,handling:source.handling
  }).digest});
  return value;
}
export function verifyResultFoundation(reader,value){
  const proof=frames.get(value),s=readers.get(reader);
  must(s&&proof?.reader===reader,'original same-reader foundation frame required');
  Root.verifyLocalBornHead(s.state,proof.head);
  const current=readActual(s);
  must(encodeBirthJSON({plan:current.source.plan,inspection:current.source.inspection,
    handling:current.source.handling}).digest===proof.sourceDigest,'fixed source originals changed');
  must(same(current.head.currentInspection,value.currentInspection)&&
    same(current.head.aggregate.requirements,value.requirements)&&
    same(current.head.aggregate.pieces,value.pieces)&&same(current.head.aggregate.uses,value.uses),
    'current born parent state changed');
  return value;
}
