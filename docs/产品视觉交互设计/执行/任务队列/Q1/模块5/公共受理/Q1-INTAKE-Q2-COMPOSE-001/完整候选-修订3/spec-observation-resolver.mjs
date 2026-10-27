// DESIGN-ONLY finite physical-field resolver. No application import or writer.
// Only this folder's amendment3 source projection is interpreted here. A passing
// observation never proves the complete source/codec/permission/transaction gates.
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
const HERE=path.dirname(fileURLToPath(import.meta.url));let ROOT=HERE;while(!fs.existsSync(path.join(ROOT,'HANDOFF.md')))ROOT=path.dirname(ROOT);
const tables=JSON.parse(fs.readFileSync(path.join(HERE,'161出生字段与约束.json'),'utf8'));
const spec=tables.tables.product_spec,pin=spec.pin;
const rawModel=fs.readFileSync(path.join(ROOT,pin.path));
if(createHash('sha256').update(rawModel).digest('hex')!==pin.sha256||pin.pointer!=='/tables/17')throw Error('actual model pin mismatch');
const actualTable=JSON.parse(rawModel).tables[17];
if(JSON.stringify(actualTable)!==JSON.stringify(spec.definition)||actualTable.name!=='product_spec')throw Error('physical table changed');
const columns=actualTable.columns.map(c=>c.name),sourceSchema=JSON.parse(fs.readFileSync(path.join(HERE,'source.schema.json'),'utf8'));
if(!columns.includes('row_version')||columns.includes('version'))throw Error('unexpected product_spec version columns');
const exact=(p,x)=>typeof x==='string'&&p.exec(x)?.[0]===x;
const uuid=x=>exact(/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i,x);
const uidEqual=(a,b)=>uuid(a)&&uuid(b)&&a.toLowerCase()===b.toLowerCase();
const positive=x=>exact(/^[1-9][0-9]{0,18}$/,x)&&BigInt(x)<=9223372036854775807n;
const closed=(x,keys)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k));
// Strict local JSON copying is a bounded tool transport, not an engineering
// canonical-json-v1 or receipt codec compatibility assertion.
function canon(value,depth=0,ancestors=new Set()){
 if(depth>64)throw Error('depth budget');
 if(value===null)return 'null';
 if(typeof value==='boolean')return String(value);
 if(typeof value==='string'){
  if(value.includes('\0'))throw Error('NUL');
  for(let i=0;i<value.length;i++){const c=value.charCodeAt(i);if(c>=0xd800&&c<=0xdbff){const n=value.charCodeAt(++i);if(!(n>=0xdc00&&n<=0xdfff))throw Error('lone surrogate');}else if(c>=0xdc00&&c<=0xdfff)throw Error('lone surrogate');}
  return JSON.stringify(value);
 }
 if(typeof value==='number'){if(!Number.isSafeInteger(value)||Object.is(value,-0))throw Error('unsafe local JSON number');return String(value);}
 if(!value||typeof value!=='object'||ancestors.has(value))throw Error('non JSON/cycle');
 if(!Array.isArray(value)&&![Object.prototype,null].includes(Object.getPrototypeOf(value)))throw Error('non plain JSON');
 ancestors.add(value);const keys=Reflect.ownKeys(value),descriptors=Object.getOwnPropertyDescriptors(value);
 if(keys.some(k=>typeof k!=='string'))throw Error('symbol');
 for(const k of keys){if(Array.isArray(value)&&k==='length')continue;if(!('value'in descriptors[k])||!descriptors[k].enumerable)throw Error('accessor/hidden');}
 let text;
 if(Array.isArray(value)){if(keys.length!==value.length+1||keys.some(k=>k!=='length'&&(!/^(?:0|[1-9][0-9]*)$/.test(k)||Number(k)>=value.length)))throw Error('sparse/extra array');text='['+Array.from({length:value.length},(_,i)=>canon(descriptors[i].value,depth+1,ancestors)).join(',')+']';}
 else text='{'+keys.sort().map(k=>JSON.stringify(k)+':'+canon(descriptors[k].value,depth+1,ancestors)).join(',')+'}';
 ancestors.delete(value);return text;
}
function copy(x){const text=canon(x);if(Buffer.byteLength(text,'utf8')>2*1024*1024)throw Error('copy budget');return JSON.parse(text);}
const same=(a,b)=>canon(a)===canon(b);
const verdict=(issues,version=null)=>Object.freeze({observationConsistent:issues.length===0,observedSpecVersion:issues.length?null:version,issues:Object.freeze([...issues]),physicalTable:'product_spec',physicalVersionColumn:'row_version',modelPointer:'/tables/17',sourceComplete:false,issuerAuthorized:false,reportAuthorized:false,writerImplemented:false,wholeSourceShapeChecked:false,codecCompatibilityProven:false,scope:'finite spec field/frame/identity witness only; no full CHECK/FK/IAM/source qualification'});

export function createComposeSpecObservationResolver({readCurrentFrame}){
 if(typeof readCurrentFrame!=='function')throw Error('independent current-frame reader required');
 function resolveSpecSlice(input){
  let source,frame;
  try{source=copy(input);}catch{return verdict(['input_not_strict_local_json']);}
  if(!source||typeof source!=='object'||Array.isArray(source)||Object.keys(source).some(k=>!Object.hasOwn(sourceSchema.properties,k)))return verdict(['unregistered_source_field']);
  for(const key of ['candidateSelectionKey','candidateAmendment','frameId','capturedAt','trustedContext','frozenB','specOriginal','specObservation'])if(!Object.hasOwn(source,key))return verdict(['required_spec_slice_missing']);
  if(source.candidateSelectionKey!=='Q1-COMPOSE-FORMULA.local.1'||source.candidateAmendment!==3)return verdict(['wrong_candidate_amendment']);
  // Frame is always freshly and synchronously read. No caller-supplied frame,
  // raw row clone or DTO can replace this independently owned observation.
  try{frame=copy(readCurrentFrame());}catch{return verdict(['current_frame_unavailable']);}
  if(!closed(frame,['frameId','capturedAt','tenantId','actorId','productSpecs'])||typeof frame.frameId!=='string'||!frame.frameId||typeof frame.capturedAt!=='string'||!uuid(frame.tenantId)||!uuid(frame.actorId)||!Array.isArray(frame.productSpecs))return verdict(['current_frame_shape']);
  const obs=source.specObservation,b=source.frozenB,expected=b?.business?.payload?.spec,ctx=source.trustedContext,original=source.specOriginal,issues=[];
  if(!closed(obs,['kind','table','modelPointer','physicalVersionColumn','projection','frameId','capturedAt'])||obs.kind!=='product_spec.physical-observation.local.2'||obs.table!=='product_spec'||obs.modelPointer!=='/tables/17'||obs.physicalVersionColumn!=='row_version'||!closed(obs.projection,['id','tenant_id','row_version']))return verdict(['closed_physical_observation_required']);
  if(!closed(expected,['id','expectedVersion'])||!uuid(expected.id)||!positive(expected.expectedVersion))return verdict(['invalid_B_spec_observation']);
  if(!ctx||!uidEqual(ctx.tenantId,frame.tenantId)||!uidEqual(b.tenantId,frame.tenantId)||!uidEqual(ctx.actorId,frame.actorId)||!uidEqual(b.actorId,frame.actorId))issues.push('trusted_frame_tenant_actor_mismatch');
  if(source.frameId!==frame.frameId||source.capturedAt!==frame.capturedAt||obs.frameId!==frame.frameId||obs.capturedAt!==frame.capturedAt)issues.push('stale_or_torn_spec_frame');
  const selected=frame.productSpecs.filter(row=>row&&uidEqual(row.id,expected.id)&&uidEqual(row.tenant_id,frame.tenantId));
  if(selected.length!==1)return verdict([...issues,'physical_spec_not_uniquely_captured']);
  const row=selected[0];
  if(!closed(row,columns)||!positive(row.row_version))return verdict([...issues,'physical_row_columns_or_version_invalid']);
  if(!uidEqual(obs.projection.id,row.id)||!uidEqual(obs.projection.tenant_id,row.tenant_id))issues.push('projection_identity_or_tenant_mismatch');
  if(!positive(obs.projection.row_version)||obs.projection.row_version!==row.row_version)issues.push('projection_not_actual_row_version');
  if(expected.expectedVersion!==row.row_version)issues.push('B_spec_version_conflict');
  if(!closed(original,['table','modelPointer','canonicalRowBytes','rowDigest'])||original.table!=='product_spec'||original.modelPointer!=='/tables/17'||!exact(/^[0-9a-f]{64}$/,original.rowDigest)||typeof original.canonicalRowBytes!=='string')issues.push('original_spec_envelope_invalid');
  else{
   try{
    const parsed=JSON.parse(original.canonicalRowBytes);
    // This exact local transport profile rejects noncanonical/duplicate keys;
    // it does not rewrite the stored original bytes or certify the old codec.
    if(canon(parsed)!==original.canonicalRowBytes||!same(parsed,row))issues.push('original_spec_not_current_same_row');
   }catch{issues.push('original_spec_bytes_invalid');}
  }
  return verdict(issues,row.row_version);
 }
 return Object.freeze({resolveSpecSlice});
}
