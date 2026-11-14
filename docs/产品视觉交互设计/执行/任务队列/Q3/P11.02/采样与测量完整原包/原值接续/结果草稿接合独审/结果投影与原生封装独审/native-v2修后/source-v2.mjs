import contract from '../完整五角色与B-R-native.json' with {type:'json'};
import {validateSchema} from '../../originalValueSchema.mjs';
import {encodeBirthJSON,deepFreeze} from '../../../离线候选/本地出生内容/physicalBirthCodec.mjs';

const responseSchema=contract.nativeInnerRoles[1].node,eventSchema=contract.nativeInnerRoles[2].node;
const must=(condition,message)=>{if(!condition)throw Error(message);};
const copy=x=>structuredClone(x);
const protocol='u22-operations437-native.design.1';
const boundary=deepFreeze({version:'LOCAL.QLT02.native-packet-candidate.2',existingCriterionParentsProtected:true,purePacketCandidateOnly:true,committed:false,actualReceiptIssued:false,
  domainRowsPublished:false,inspectionCASVerified:false,submitPermissionVerified:false,
  sourceGuardAndBodyAdoptionComplete:false,formalJSONv1Adopted:false,
  standardSchemaEngine:false,SQL:false,global139:false});

// The original root title annotation is unsupported by the preserved finite
// validator. Check the exact original closed root, then validate every complete
// original field Schema, without modifying the source or ignoring constraints.
function originalFields(schema,value){
  const allowed=['type','additionalProperties','properties','required','$schema','title','$id'];
  must(Object.keys(schema).every(k=>allowed.includes(k))&&schema.type==='object'&&
    schema.additionalProperties===false&&schema.required.length===Object.keys(schema.properties).length&&
    schema.required.every(k=>Object.hasOwn(schema.properties,k)),'original native closed root changed');
  must(value&&typeof value==='object'&&!Array.isArray(value)&&
    Object.keys(value).length===schema.required.length&&schema.required.every(k=>Object.hasOwn(value,k)),
    'exact native field set required');
  for(const [key,field]of Object.entries(schema.properties)){
    const result=validateSchema(field,value[key]);
    must(result.valid,'original native field '+key+' rejected: '+JSON.stringify(result.errors));
  }
}
function unique(values,label){must(new Set(values).size===values.length,label+' must be unique');}
function relations(result,receiptId,eventId){
  unique(result.resultIds,'resultIds');
  const observations=new Map(),uses=new Map(),links=[],choices=[];
  for(const o of result.observationMappings){
    must(!observations.has(o.clientObservationKey),'duplicate client observation key');
    observations.set(o.clientObservationKey,o);
    for(const origin of o.origins){
      links.push(origin.kind==='measured'?origin.measuredLinkId:origin.unmeasuredOriginId);
      if(origin.sampleUseId===null)continue;
      must(!uses.has(origin.sampleUseId),'one real use cannot map to multiple observations/origins');
      uses.set(origin.sampleUseId,{observation:o,origin});
    }
  }
  unique([...observations.values()].map(o=>o.observationId),'observation mapping IDs');
  must(result.resultIds.length===observations.size&&
    result.resultIds.every(id=>[...observations.values()].some(o=>o.observationId===id)),
    'resultIds must equal all unified observation IDs');
  const selected=new Set();
  for(const c of result.choiceMappings){
    const parent=uses.get(c.sampleUseId),o=observations.get(c.clientObservationKey);
    must(parent&&o===parent.observation&&o.observationId===c.observationId&&!selected.has(c.sampleUseId),
      'choice must map exactly one actual use to its same observation/key');
    selected.add(c.sampleUseId);choices.push(c.choiceId);
  }
  must(selected.size===uses.size,'complete non-null physical use choices required');
  unique([result.submissionInputRevisionId,result.resultSetRevisionId,...result.resultIds,...links,...choices,receiptId,eventId],
    'distinct new input/set/observation/link/choice/receipt/event identities');
  const newIds=[result.submissionInputRevisionId,result.resultSetRevisionId,...result.resultIds,...links,...choices,receiptId,eventId];
  const existingParents=new Set([result.inspectionId,...uses.keys(),
    ...result.observationMappings.flatMap(o=>o.origins.map(origin=>origin.criterionSourceId))]);
  must(newIds.every(id=>!existingParents.has(id)),
    'new identities cannot reuse any visible existing inspection, criterion source or sample use parent');
}
export function buildInitialNativePacketCandidate(request){
  try{
    // The strict LOCAL codec admits own JSON data and refuses getters/proxies,
    // unsafe numbers and non-JSON values before any semantic field is read.
    const input=JSON.parse(encodeBirthJSON(request).canonicalText);
    const keys=['idempotencyKey','completedAt','receiptId','eventId','sequence','result'];
    must(Object.keys(input).length===keys.length&&keys.every(k=>Object.hasOwn(input,k)),'exact packet candidate inputs required');
    const nativeResponse={schemaVersion:protocol,status:'completed',receipt:{
      receiptId:input.receiptId,commandCode:'inspection.submitResult',idempotencyKey:input.idempotencyKey,
      resultKind:'recorded',completedAt:input.completedAt,replayed:false,
      affectedObjects:[{objectType:'inspection',objectId:input.result.inspectionId,
        revisionRef:{kind:'cas',committedVersion:input.result.inspectionVersion}}]
    },result:copy(input.result)};
    const nativeEvent={eventId:input.eventId,eventType:'quality.inspection.recorded',schemaVersion:protocol,
      receiptId:input.receiptId,sequence:input.sequence,occurredAt:input.completedAt,result:copy(input.result)};
    originalFields(responseSchema,nativeResponse);originalFields(eventSchema,nativeEvent);
    relations(input.result,input.receiptId,input.eventId);
    return deepFreeze({ok:true,candidate:{nativeResponse,nativeEvent,
      responseEncoding:encodeBirthJSON(nativeResponse),eventEncoding:encodeBirthJSON(nativeEvent),boundary},issues:[],boundary});
  }catch(error){return deepFreeze({ok:false,candidate:null,issues:[{code:'NATIVE_PACKET_CANDIDATE_REJECTED',message:String(error.message??error)}],boundary});}
}
