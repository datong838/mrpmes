import fs from 'node:fs';
import {createHash, randomUUID} from 'node:crypto';
import {types} from 'node:util';
import {custodyInstantMicros} from '../../../../../交互原型/src/domains/toolingCustody/custodyTime.js';

// A named local source-registration and reader candidate. It does not execute
// master.mold.publish, confer enterprise IAM, or assert full custody readiness.
const MODEL_SHA='46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63';
const modelURL=new URL('../../../../../../dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json',import.meta.url);
const authorities=new WeakMap(),readers=new WeakMap(),frames=new WeakMap();
const must=(ok,message)=>{if(!ok)throw Error(message);};
const sha=text=>createHash('sha256').update(text).digest('hex');
const uuid=x=>typeof x==='string'&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(x);
const canonical=value=>value===null||typeof value!=='object'?JSON.stringify(value):Array.isArray(value)?'['+value.map(canonical).join(',')+']':'{'+Object.keys(value).sort().map(k=>JSON.stringify(k)+':'+canonical(value[k])).join(',')+'}';
const immutable=value=>{if(value&&typeof value==='object'){for(const x of Object.values(value))immutable(x);Object.freeze(value);}return value;};
function model(){const bytes=fs.readFileSync(modelURL);must(sha(bytes)===MODEL_SHA,'current model pin changed');return JSON.parse(bytes);}
function authority(handle){const s=authorities.get(handle);must(s,'unknown/cloned local source authority');model();return s;}
function validRow(row,table){
  must(row&&!types.isProxy(row)&&Object.getPrototypeOf(row)===Object.prototype,'plain captured row required');
  must(Reflect.ownKeys(row).length===table.columns.length&&table.columns.every(c=>Object.hasOwn(row,c.name)),'complete exact current row columns required');
  must(Object.values(Object.getOwnPropertyDescriptors(row)).every(d=>Object.hasOwn(d,'value')&&d.enumerable),'captured rows must contain data properties only');
  for(const c of table.columns){const v=row[c.name];if(v===null){must(c.nullable,'NULL not allowed: '+c.name);continue;}
    if(c.type==='uuid')must(uuid(v),'UUID required: '+c.name);
    else if(c.type==='bigint')must(typeof v==='string'&&/^[1-9][0-9]*$/.test(v)&&BigInt(v)<=9223372036854775807n,'positive exact BIGINT required: '+c.name);
    else if(c.type==='integer')must(Number.isSafeInteger(v)&&v>0&&v<=2147483647,'positive integer required: '+c.name);
    else if(c.type==='timestamptz')must(typeof v==='string'&&/\.\d{6}Z$/.test(v)&&custodyInstantMicros(v)!==null,'UTC six-digit timestamp required: '+c.name);
    else if(c.type==='date')must(typeof v==='string'&&custodyInstantMicros(v+'T00:00:00Z')!==null,'actual calendar date required: '+c.name);
    else if(/^varchar\((\d+)\)$/.test(c.type)){const max=Number(c.type.match(/\d+/)[0]);must(typeof v==='string'&&[...v].length<=max,'bounded string required: '+c.name);}
    else throw Error('unsupported captured column type: '+c.type);
  }
  if(table.name==='mold')must(['pending_qualification','ready','in_use','repair','retired'].includes(row.status),'invalid actual mold status');
}
function document(kind,body){const canonicalText=canonical(body);return immutable({id:randomUUID(),schemaUri:'LOCAL.MOLD02.directory-origin.1/'+kind,body:structuredClone(body),canonicalText,sha256:sha(canonicalText)});}
function currentReader(handle,moldId){
  const r=readers.get(handle);must(r,'unknown/cloned local reader');model();
  must(!r.revoked&&r.epoch===r.state.permissionEpoch,'local reader revoked or stale');
  must(r.moldId===moldId&&r.state.now<r.until,'scope or current reader window unavailable');return r;
}
export function createMoldDirectoryAuthority({tenantId,observedAt}){
  must(uuid(tenantId),'tenant UUID required');const now=custodyInstantMicros(observedAt);must(now!==null,'actual local observed time required');model();
  const handle=Object.freeze({}),s={tenantId,now,nowText:observedAt,generation:0,permissionEpoch:0,rows:new Map(),registrations:new Map()};authorities.set(handle,s);
  return Object.freeze({authority:handle,boundary:immutable({version:'LOCAL.MOLD02.directory-origin.1',modelSHA256:MODEL_SHA,enterpriseIAM:false,actorIdentityVerified:false,parentFKVerified:false,full493Compatibility:false,custodyOrMoldPublicationExecuted:false})});
}
export function registerMoldDirectoryObservation(handle,{key,mold,businessSubject}){
  const s=authority(handle);must(typeof key==='string'&&key.trim()&&[...key].length<=128,'stable registration key required');
  const m=model(),mt=m.tables.find(t=>t.name==='mold'),st=m.tables.find(t=>t.name==='business_subject');validRow(mold,mt);validRow(businessSubject,st);
  must(mold.tenant_id===s.tenantId&&businessSubject.tenant_id===s.tenantId,'same captured tenant required');
  must(businessSubject.subject_kind==='mold'&&businessSubject.object_id===mold.id,'fixed mold kind must resolve to actual same-tenant mold row');
  must(custodyInstantMicros(mold.created_at)<=custodyInstantMicros(mold.updated_at)&&custodyInstantMicros(mold.updated_at)<=s.now&&custodyInstantMicros(businessSubject.created_at)<=s.now,'captured creation/update cannot be future source facts');
  const input=canonical({mold,businessSubject}),previous=s.registrations.get(key);
  if(previous){must(previous.input===input,'registration key reused with different original content');return previous.document;}
  must(!s.rows.has(mold.id),'registered identity cannot silently replace an existing mold');
  must(![...s.rows.values()].some(r=>r.mold.site_id===mold.site_id&&r.mold.code===mold.code),'same-tenant site/code already registered');
  must(![...s.rows.values()].some(r=>r.subject.id===businessSubject.id),'directory identity cannot redirect');
  const doc=document('registered-observation',{tenantId:s.tenantId,modelSHA256:MODEL_SHA,registrationKey:key,observedAt:s.nowText,mold,businessSubject,scope:'registered local observations; enterprise fact and custody readiness not asserted'});
  s.rows.set(mold.id,immutable({mold:structuredClone(mold),subject:structuredClone(businessSubject),document:doc}));s.registrations.set(key,{input,document:doc});s.generation++;return doc;
}
export function issueMoldDirectoryReader(handle,{actorId,moldId,purpose,expiresAt}){
  const s=authority(handle);must(uuid(actorId)&&s.rows.has(moldId),'actual registered mold and local actor reference required');
  must(['custody_preparation','historical_evidence'].includes(purpose),'unsupported field purpose');
  const until=custodyInstantMicros(expiresAt);must(until!==null&&until>s.now,'finite current reader window required');
  const owner=Object.freeze({}),grant=document('reader-grant',{actorId,moldId,purpose,expiresAt,issuedAt:s.nowText,tenantId:s.tenantId,permissionEpoch:s.permissionEpoch});
  readers.set(owner,{state:s,actorId,moldId,purpose,until,epoch:s.permissionEpoch,revoked:false,grant});return Object.freeze({reader:owner,grant});
}
export function readMoldDirectoryOrigin(handle,moldId){
  const r=currentReader(handle,moldId),row=r.state.rows.get(moldId);must(row,'registered mold row unavailable; missing is not an empty authoritative repository');
  const frame=immutable({version:'LOCAL.MOLD02.directory-origin-read.1',generation:r.state.generation,tenantId:r.state.tenantId,purpose:r.purpose,mold:row.mold,businessSubject:row.subject,sourceDocument:row.document,readerGrant:r.grant,custodyReadiness:'not_evaluated'});
  frames.set(frame,{reader:r,state:r.state,generation:r.state.generation,epoch:r.state.permissionEpoch});return frame;
}
export function verifyMoldDirectoryOrigin(handle,frame,expectedPurpose='custody_preparation'){
  const p=frames.get(frame);must(p,'unknown/cloned source frame');
  const r=currentReader(handle,p.reader.moldId);must(p.reader===r&&p.state===r.state&&p.generation===r.state.generation&&p.epoch===r.state.permissionEpoch,'cloned, cross-reader or stale source frame');
  must(r.purpose===expectedPurpose,'historical evidence reader cannot confer current preparation purpose');
  must(r.state.rows.get(frame.mold.id)?.document===frame.sourceDocument,'source registration changed');return frame;
}
export function revokeMoldDirectoryReader(handle,reader){const s=authority(handle),r=readers.get(reader);must(r?.state===s,'reader belongs to another authority');r.revoked=true;}
export function advanceMoldDirectoryTime(handle,observedAt){const s=authority(handle),now=custodyInstantMicros(observedAt);must(now!==null&&now>=s.now,'local source time cannot move backwards');s.now=now;s.nowText=observedAt;}
export function invalidateMoldDirectoryReaders(handle){authority(handle).permissionEpoch++;}
