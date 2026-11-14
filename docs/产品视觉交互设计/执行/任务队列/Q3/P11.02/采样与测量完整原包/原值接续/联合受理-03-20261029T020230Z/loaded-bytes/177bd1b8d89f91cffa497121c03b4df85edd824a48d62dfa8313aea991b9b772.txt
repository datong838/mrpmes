import {types} from 'node:util';
import proposal from './proposal-and-source-deltas.json' with {type:'json'};
import localSchema from './normalized-result-input.local-proposal.schema.json' with {type:'json'};
import {validateSchema} from '../../originalValueSchema.mjs';
import {encodeBirthJSON,deepFreeze,birthContentCodec} from '../../../离线候选/本地出生内容/physicalBirthCodec.mjs';

const nativeSchema=proposal.selectedNativeRequest.node;
const nativeFields=['schemaVersion','idempotencyKey','businessDate','reason','payload'];
const localFields=['schemaVersion','requestSchemaVersion','requestWireVersion','requestProfileCode','requestCommandCode','normalizedPayload','requestDigest','requestDigestScope','requestDigestCodec','actualInspectorId'];
const anchors=Object.freeze({nativeSchemaVersion:'u22-operations437-native.design.1',wireVersion:'u22-operations437.44d238ec.1',profileCode:'inspection.submitResult--44d238ec',commandCode:'inspection.submitResult'});
const boundary=Object.freeze({stage:'proposed_LOCAL_encoding_only',pureData:true,finiteSchemaChecks:true,standardSchemaEngine:false,legacy271FiveFieldSchemaCompatible:false,originalJSONv1Adopted:false,legacyDigestRuleAdopted:false,sourceGuardAndBodyAdoptionComplete:false,schemaLifecycleRegistered:false,roleRegistered:false,writerImplemented:false,inputIdentityAllocated:false,normalizedInputCreated:false,resultIdentityAllocated:false,resultSetSubmitted:false,SQL:false,global139:false});
const own=(x,k)=>Object.prototype.hasOwnProperty.call(x,k);
class CodecInputError extends Error{constructor(code,path,message){super(message);this.code=code;this.path=path;}}
const requireValue=(ok,code,path,message)=>{if(!ok)throw new CodecInputError(code,path,message);};
function plainData(v,path='',seen=new Set(),depth=0){
  requireValue(depth<=100,'DATA_DEPTH',path,'bounded plain JSON required');
  if(v===null||typeof v==='string'||typeof v==='boolean')return;
  if(typeof v==='number'){requireValue(Number.isSafeInteger(v),'EXACT_INTEGER',path,'safe integer metadata only; decimal values remain exact strings');return;}
  requireValue(v&&typeof v==='object'&&!types.isProxy(v),'PLAIN_DATA',path,'proxy, function, undefined and special values refused');
  requireValue(Array.isArray(v)||Object.getPrototypeOf(v)===Object.prototype,'PLAIN_DATA',path,'plain JSON prototype required');
  requireValue(!seen.has(v),'DATA_CYCLE',path,'cyclic data refused');seen.add(v);
  if(Array.isArray(v))requireValue(Object.keys(v).length===v.length,'DENSE_ARRAY',path,'sparse arrays refused');
  for(const k of Reflect.ownKeys(v)){
    if(Array.isArray(v)&&k==='length')continue;
    const d=Object.getOwnPropertyDescriptor(v,k);
    requireValue(typeof k==='string'&&d.enumerable&&own(d,'value'),'PLAIN_DATA',path,'accessor/symbol/nonenumerable fields refused');
    if(Array.isArray(v))requireValue(/^(?:0|[1-9][0-9]*)$/.test(k)&&Number(k)<v.length,'DENSE_ARRAY',path,'array properties refused');
    plainData(d.value,path+'/'+k,seen,depth+1);
  }
  seen.delete(v);
}
function exactObject(v,keys,path){requireValue(v&&typeof v==='object'&&!Array.isArray(v),'OBJECT_REQUIRED',path,'exact object required');requireValue(Object.keys(v).length===keys.length&&keys.every(k=>own(v,k)),'CLOSED_FIELDS',path,'exact fields required: '+keys.join(','));}
function assertSchemaDefinitions(){
  // Retain and admit the ORIGINAL title annotation without rewriting a Schema.
  // The old finite engine lacks title: check this root's complete vocabulary,
  // object/closed/required constraints here, then its five original properties.
  const keys=['type','additionalProperties','properties','required','$schema','title','$id'];
  requireValue(Object.keys(nativeSchema).every(k=>keys.includes(k))&&nativeSchema.type==='object'&&nativeSchema.additionalProperties===false,'NATIVE_SCHEMA_ROOT','','selected native root vocabulary changed');
  requireValue(nativeSchema.$schema==='https://json-schema.org/draft/2020-12/schema'&&nativeSchema.required.length===5&&nativeFields.every(k=>nativeSchema.required.includes(k))&&Object.keys(nativeSchema.properties).length===5,'NATIVE_SCHEMA_ROOT','','exact selected native five-field schema required');
  requireValue(nativeSchema.properties.schemaVersion.const===anchors.nativeSchemaVersion,'PROTOCOL_DEFINITION','','native schema version must not be wire version');
  requireValue(localSchema.$id==='urn:local:mrpmes:p11-02:result-submission-normalized-input.u22.1'&&localSchema.type==='object'&&localSchema.additionalProperties===false&&localSchema.required.length===10&&localFields.every(k=>localSchema.required.includes(k))&&Object.keys(localSchema.properties).length===10,'LOCAL_SCHEMA_ROOT','','exact ten-field new LOCAL proposal required');
  const p=localSchema.properties;
  requireValue(p.schemaVersion.const==='LOCAL.P11.02.result-submission-normalized-input.u22.1'&&p.requestSchemaVersion.const===anchors.nativeSchemaVersion&&p.requestWireVersion.const===anchors.wireVersion&&p.requestProfileCode.const===anchors.profileCode&&p.requestCommandCode.const===anchors.commandCode&&p.requestDigestScope.const==='LOCAL.complete-selected-native-request'&&p.requestDigestCodec.const===birthContentCodec.code,'LOCAL_PROTOCOL_DEFINITION','','new LOCAL protocol anchors differ');
  // Schema body equality here uses the same named LOCAL canonical codec,
  // independently checked against the original source nodes in the review.
  requireValue(encodeBirthJSON(p.normalizedPayload).canonicalText===encodeBirthJSON(nativeSchema.properties.payload).canonicalText,'PAYLOAD_SCHEMA_DEFINITION','','proposal payload differs from exact selected native payload');
  for(const [k,v]of Object.entries(anchors))requireValue(proposal.exactProtocolAnchors[k]===v,'PROTOCOL_DEFINITION','','proposal metadata protocol differs');
}
const summary=e=>({canonicalText:e.canonicalText,byteLength:e.byteLength,digest:e.digest,codec:e.codec});
function process(input,checkBody){
  const issues=[];
  const bad=()=>({ok:false,body:null,encoding:null,nativeRequestPreimage:null,schemaURI:localSchema.$id,issues,boundary});
  const schemaCheck=(schema,value,path)=>{const v=validateSchema(schema,value);for(const e of v.errors)issues.push({code:'ORIGINAL_SCHEMA_'+e.keyword,path:path+e.path,message:e.message});return v.valid;};
  try{
    plainData(input);exactObject(input,['nativeRequest','profileCode','wireVersion','commandCode',...(checkBody?['body']:[])],'');assertSchemaDefinitions();
    for(const k of ['profileCode','wireVersion','commandCode'])requireValue(input[k]===anchors[k],'PROTOCOL_MISMATCH','/'+k,'exact selected profile/wire/command required');
    exactObject(input.nativeRequest,nativeFields,'/nativeRequest');
    for(const k of nativeFields)schemaCheck(nativeSchema.properties[k],input.nativeRequest[k],'/nativeRequest/'+k);
    if(issues.length)return bad();
    // This is the complete EXACT FIVE-FIELD nativeRequest, including its key,
    // business day and reason. No normalized-body/self-hash fields are added.
    const nativeEncoding=encodeBirthJSON(input.nativeRequest);
    const expected={schemaVersion:localSchema.properties.schemaVersion.const,requestSchemaVersion:input.nativeRequest.schemaVersion,requestWireVersion:input.wireVersion,requestProfileCode:input.profileCode,requestCommandCode:input.commandCode,normalizedPayload:structuredClone(input.nativeRequest.payload),requestDigest:nativeEncoding.digest,requestDigestScope:localSchema.properties.requestDigestScope.const,requestDigestCodec:birthContentCodec.code,actualInspectorId:input.nativeRequest.payload.actualInspectorId};
    const body=checkBody?input.body:expected;
    if(!schemaCheck(localSchema,body,'/body'))return bad();
    if(checkBody){
      requireValue(encodeBirthJSON(body.normalizedPayload).canonicalText===encodeBirthJSON(input.nativeRequest.payload).canonicalText,'NORMALIZED_PAYLOAD_MISMATCH','/body/normalizedPayload','must equal complete exact selected native payload, including array order');
      requireValue(body.actualInspectorId===input.nativeRequest.payload.actualInspectorId,'ACTUAL_INSPECTOR_MISMATCH','/body/actualInspectorId','must equal exact payload inspector');
      requireValue(body.requestDigest===nativeEncoding.digest,'REQUEST_DIGEST_MISMATCH','/body/requestDigest','digest must cover complete five-field nativeRequest');
      requireValue(encodeBirthJSON(body).canonicalText===encodeBirthJSON(expected).canonicalText,'NORMALIZED_BODY_MISMATCH','/body','exact ten-field expected body required');
    }
    const encoded=encodeBirthJSON(body);
    return deepFreeze({ok:true,body:structuredClone(body),encoding:encoded,nativeRequestPreimage:summary(nativeEncoding),schemaURI:localSchema.$id,issues:[],boundary});
  }catch(e){issues.push({code:e.code??'CODEC_OR_SCHEMA_FAILURE',path:e.path??'',message:e.message});return bad();}
}

/** Pure proposed body+LOCAL UTF8 encoding only; never returns an input UUID. */
export function encodeProposedNormalizedInput(input){return process(input,false);}
/** Recheck an external candidate against the exact selected native preimage. */
export function checkProposedNormalizedInput(input){return process(input,true);}
export const proposedNormalizedInputBoundary=boundary;
