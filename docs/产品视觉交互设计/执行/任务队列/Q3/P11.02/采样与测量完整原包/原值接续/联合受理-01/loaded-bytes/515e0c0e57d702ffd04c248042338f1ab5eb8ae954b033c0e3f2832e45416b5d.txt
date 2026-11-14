import * as Root from '../离线候选/本地测量工作单元3/physicalMeasurementUnit.mjs';
import {clone,freeze,same,inWindow,digest} from '../离线候选/physicalCodec.mjs';
import {encodeBirthJSON} from '../离线候选/本地出生内容/physicalBirthCodec.mjs';
import {verifyMeasurementMethodAdmission} from './方法与人员来源/measurementMethodSource.mjs';

const readers=new WeakMap(),bindings=new WeakMap();
const must=(ok,message)=>{if(!ok)throw Error(message);};
const sorted=a=>[...a].sort();
const original=value=>{
  must(value&&typeof value.id==='string'&&typeof value.role==='string','固定来源原件身份不完整');
  const bytes=encodeBirthJSON(value.body);
  must(bytes.canonicalText===value.bodyBytes&&bytes.digest===value.bodyDigest,'固定来源完整正文/字节/摘要不相符');
  return value;
};

export function createFixedMethodOriginalReader(state,birthKey){
  const bound=Object.freeze({owner:state?.owner});
  const head=Root.readLocalBornHead(bound,birthKey);Root.verifyLocalBornHead(bound,head);
  const reader=Object.freeze(Object.create(null));readers.set(reader,{bound,birthKey});return reader;
}

export function bindFixedMethodOriginal(reader,methodReader,admission){
  const r=readers.get(reader);must(r,'真实固定方法来源reader必需');
  verifyMeasurementMethodAdmission(methodReader,admission);
  const head=Root.readLocalBornHead(r.bound,r.birthKey);Root.verifyLocalBornHead(r.bound,head);
  const current=Root.localPhysicalBirthView(r.bound);
  must(current.rawReadable&&current.currentReadable!==false,'固定方法原字段当前不可读');
  const method=original(current.source.method),plan=original(current.source.plan);
  const fixed=method.body.method,local=admission.methodOriginal.body,request=admission.request;
  must(fixed.id===request.methodRevisionId&&fixed.tenantId===admission.tenantId&&fixed.siteId===admission.siteId,
    'LOCAL材料与固定方法不是同一引用/租户/站点');
  for(const [field,value]of Object.entries({destructive:fixed.destructive,sharingAllowed:fixed.sharingAllowed,
    samplePieceUomId:fixed.samplePieceUomId,requiresInstrument:fixed.requiresInstrument}))
    must(same(local[field],value),'LOCAL方法改变固定语义 '+field);
  must(same(sorted(local.applicableValueKinds),sorted(fixed.valueKinds)),'固定方法完整值种集合不一致');
  must(same(sorted(local.instrumentIds),sorted(fixed.instrumentIds)),'固定方法完整仪器成员集合不一致');
  must(inWindow(request.measuredAt,fixed.window.from,fixed.window.to),'原测量时点不在固定方法窗口');
  const sources=plan.body.sources.filter(s=>s.characteristicRevisionId===request.characteristicRevisionId&&s.methodRevisionId===fixed.id);
  must(sources.length>0,'固定计划没有该方法/指标修订来源');
  const characteristic=admission.characteristicOriginal.body;
  for(const source of sources)for(const [field,value]of Object.entries({characteristicId:source.characteristicId,
    characteristicRevisionId:source.characteristicRevisionId,valueKind:source.valueKind,
    numberDomain:source.numberDomain??null,uomId:source.valueKind==='numeric'?source.uomId:null}))
    must(same(characteristic[field],value),'LOCAL特性改变固定来源字段 '+field);
  const sop=method.body.evidence.find(e=>e.id===fixed.sop.id);
  must(sop&&sop.bodyBytes===encodeBirthJSON(sop.body).canonicalText&&sop.bodyDigest===encodeBirthJSON(sop.body).digest,
    '固定SOP完整原件/摘要不足');
  must(sop.body.body===fixed.sop.body&&digest(fixed.sop.body)===fixed.sop.byteDigest,
    '固定SOP正文不等其原摘要');
  must(admission.sopOriginal.body.statement===fixed.sop.body,'LOCAL支持正文不等固定SOP，不能以同UUID替代');
  const oldCalibration=method.body.instrument?.calibration;
  if(request.calibrationRevisionId===oldCalibration?.id){
    must(Array.isArray(oldCalibration.unitRanges),'旧校准缺少完整量程来源，不能用LOCAL定义补齐旧身份');
    must(same(oldCalibration.unitRanges,admission.calibrationOriginal.body.unitRanges),'旧校准量程与固定原文不一致');
  }
  Root.verifyLocalBornHead(r.bound,head);verifyMeasurementMethodAdmission(methodReader,admission);
  const binding=freeze({version:'LOCAL.QLT02.fixed-method-original-bridge.1',tenantId:admission.tenantId,siteId:admission.siteId,
    physicalParent:{birthCommandKey:r.birthKey,collectionId:head.aggregate.collection.id,
      inspectionId:head.aggregate.inspection.id,attemptId:head.aggregate.attempt.id,worldRevision:head.worldRevision},
    fixedMethodOriginal:{namespace:method.role,id:method.id,bodyDigest:method.bodyDigest,methodRevisionId:fixed.id,
      control:clone(fixed.control),window:clone(fixed.window)},
    fixedPlanOriginal:{namespace:plan.role,id:plan.id,bodyDigest:plan.bodyDigest},
    fixedSOPOriginal:{namespace:method.role+'/SOP',id:sop.id,bodyDigest:sop.bodyDigest,
      originalTextValueDigest:fixed.sop.byteDigest,textDigestCodec:'original physicalCodec canonical JSON string'},
    localMethodOriginal:{id:admission.methodOriginal.id,bodyDigest:admission.methodOriginal.bodyDigest},
    localSOPSupport:{id:admission.sopOriginal.id,bodyDigest:admission.sopOriginal.bodyDigest},
    fixedKnownProjection:{destructive:fixed.destructive,sharingAllowed:fixed.sharingAllowed,
      samplePieceUomId:fixed.samplePieceUomId,valueKinds:clone(fixed.valueKinds),
      requiresInstrument:fixed.requiresInstrument,instrumentIds:clone(fixed.instrumentIds),sources:clone(sources)},
    fixedKnownMethodProjectionVerified:true,sopOriginalBridgeVerified:true,
    calibrationRelationship:request.calibrationRevisionId===oldCalibration?.id?'same-complete-reference':'distinct-LOCAL-calibration-reference',
    fullFixedMethodOriginalAdopted:false,formal161MethodSourceVerified:false,
    sourceGuardAndBodyAdoptionComplete:false,resultSetSubmitted:false,globalIssued:false});
  bindings.set(binding,{reader,methodReader,admission,head});return binding;
}

export function verifyFixedMethodOriginalBinding(reader,methodReader,binding){
  const r=readers.get(reader),proof=bindings.get(binding);
  must(r&&proof?.reader===reader&&proof.methodReader===methodReader,'固定方法父桥克隆/跨reader不可采纳');
  Root.verifyLocalBornHead(r.bound,proof.head);verifyMeasurementMethodAdmission(methodReader,proof.admission);
  return binding;
}
