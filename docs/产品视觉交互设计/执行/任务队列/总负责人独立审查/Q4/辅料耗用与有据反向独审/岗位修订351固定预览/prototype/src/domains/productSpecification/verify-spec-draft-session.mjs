import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {initialSpecDraftSession,specDraftSources,specDraftAuthority,setSpecDraftAuthority,setSpecDraftSource,updateSpecDraftInput,markSpecDraftSourcesRead,confirmSpecDraftInput,setSpecDraftParameterEnabled,specDraftSessionIssue,submitSpecDraft,pendingSpecDraftAttempt,readSpecDraftOriginal,specDraftHistory,specDraftRecord,specDecimal} from './specDraftSessionModel.js';
import {shapeIssues} from '../configurationGovernance/schemaCheck.js';
const catalog=JSON.parse(fs.readFileSync(new URL('./specContractCatalog.json',import.meta.url)));
const checked=s=>confirmSpecDraftInput(markSpecDraftSourcesRead(s),true),edit=(s,fn)=>{const b=JSON.parse(s.bodyText);fn(b);return updateSpecDraftInput(s,{bodyText:JSON.stringify(b)});};
const canonical=x=>x===null||typeof x!=='object'?JSON.stringify(x):Array.isArray(x)?'['+x.map(canonical).join(',')+']':'{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canonical(x[k])).join(',')+'}';
const hash=x=>createHash('sha256').update(canonical(x)).digest('hex');
let checks=0,finiteProjections=0;const check=(condition,label)=>{assert.ok(condition,label);checks++;};
let s=await initialSpecDraftSession('metal');
for(const source of Object.values(specDraftSources(s)))check(hash(source.original)===source.digest,'actual source original SHA');
check(specDecimal('99999999999999.999999')===99999999999999999999n,'numeric20,6 exact maximum');check(specDecimal('0')===0n&&specDecimal('-5',true)===-5000000n,'zero and signed typed numeric distinct');
s=await submitSpecDraft(checked(s));check(s.draft.version==='1','create');const first=structuredClone(specDraftHistory(s)[0]);
check(first.head.body.spec.expectedVersion==='9007199254740993','source BIGINT text');
check(first.head.body.parameters.some(x=>x.booleanValue===false)&&first.head.body.parameters.some(x=>x.numberValue==='-5'),'false/negative preserved');
s=edit(s,b=>{b.lengthMm='6100';b.lengthToleranceMm='0';b.linearMassKgM='0';});s=updateSpecDraftInput(s,{delivery:'unknown'});s=await submitSpecDraft(checked(s));check(!!s.unknown&&s.draft.version==='1','unknown keeps delivered head');
const pending=structuredClone(pendingSpecDraftAttempt(s));check(!!(await submitSpecDraft(checked({...s,unknown:null}))).error,'private pending cannot be publicly cleared');
for(const change of [p=>p.key=first.locator.key,p=>p.requestDigest='a'.repeat(64),p=>p.identity=first.locator.identity,p=>delete p.logicalSchemaUri,p=>p.logicalSchemaVersion='invented']){const forged=structuredClone(pending);change(forged);const r=readSpecDraftOriginal({...s,unknown:forged});check(!!r.error&&r.unknown.key===pending.key,'full P2 locator retained after malformed or P1 query');}
s=setSpecDraftAuthority(s,{author:false});s=readSpecDraftOriginal({...s,unknown:pending});check(s.draft.version==='2'&&specDraftHistory(s).length===2,'lost writer may read original');
const duplicate=readSpecDraftOriginal({...s,unknown:pending});check(duplicate.draft.version==='2'&&specDraftHistory(duplicate).length===2,'duplicate read no new receipt');
const second=specDraftHistory(s)[1];check(second.input.nativeRequest.payload.contentDigest===first.head.digest,'revise input is prior fixed digest');check(second.nativeResponse.result.contentDigest!==first.head.digest&&second.nativeResponse.result.contentDigest===second.head.digest,'result is new content digest');check(!('draft'in second.head.body)&&!('contentDigest'in second.head.body),'new content excludes old controls');
const historical=readSpecDraftOriginal({...s,unknown:first.locator});check(historical.draft.version==='2'&&historical.selected===first.locator.key,'historical read not head rollback');
const old=structuredClone(s);s=setSpecDraftAuthority(s,{reader:false});check(specDraftSources(old)===null&&specDraftHistory(old).length===0&&specDraftRecord(old)===null,'current revoke overrides old snapshot');
s=setSpecDraftAuthority(s,{reader:true});check(!specDraftAuthority(s).author&&specDraftHistory(s).length===2,'restore reader no writer restoration');
s=setSpecDraftAuthority(s,{author:true});
const invalids=[b=>b.spec.expectedVersion=9007199254740992,b=>b.spec.expectedVersion='9007199254740992',b=>b.parameters=[],b=>b.drawingRevisionIds=[],b=>b.parameters[0].definitionRevisionId=b.parameters[1].definitionRevisionId,b=>b.parameters[0].uomId=b.parameters[4].uomId,b=>b.parameters[0].numberValue='10.0000001',b=>b.parameters[0].textValue='mixed',b=>b.parameters[1].textValue='随意颜色',b=>b.parameters[2].booleanValue='false',b=>b.parameters.push({...b.parameters[0]}),b=>b.drawingRevisionIds.push(b.drawingRevisionIds[0]),b=>b.lengthMm='0',b=>b.lengthToleranceMm='-1',b=>b.piecesPerPack='30',b=>b.engineeringSpecPolicyRevisionId=b.draftPolicyRevisionId,b=>b.newRequired=false];
for(const change of invalids){const example=await initialSpecDraftSession('metal');check(!!specDraftSessionIssue(checked(edit(example,change))),'invalid type/source/policy branch rejected');}
const date=updateSpecDraftInput(await initialSpecDraftSession(),{businessDate:'2026-02-30'});check(!!specDraftSessionIssue(checked(date)),'real calendar required');
const beforeStale=structuredClone(s);s=setSpecDraftSource(s,'stale');check(!!specDraftSessionIssue(checked(beforeStale))&&specDraftHistory(s).length===2,'private source stale blocks old ready but permits history');s=setSpecDraftSource(s,'current');
let zero=edit(await initialSpecDraftSession(),b=>{b.coatingUm='0';b.parameters[0].numberValue='0';});check(!specDraftSessionIssue(checked(zero)),'explicit zero accepted by exact local definition');
const parameterCase=await initialSpecDraftSession(),defs=specDraftSources(parameterCase).definitions.original,trace=defs.find(d=>d.valueType==='boolean');let partial=setSpecDraftParameterEnabled(parameterCase,trace.id,false);partial=setSpecDraftParameterEnabled(partial,trace.id,true);check(!('booleanValue'in JSON.parse(partial.bodyText).parameters.find(p=>p.definitionId===trace.id))&&!!specDraftSessionIssue(checked(partial)),'adding unknown boolean does not fabricate false');
let minimal=await initialSpecDraftSession('minimal');check(JSON.parse(minimal.bodyText).parameters.length===0&&JSON.parse(minimal.bodyText).drawingRevisionIds.length===0,'explicit empty source case');minimal=await submitSpecDraft(checked(minimal));check(minimal.draft.version==='1','policy-specific minimal create');
check(!!specDraftSessionIssue(checked(edit(s,b=>{b.engineeringSpecPolicyRevisionId=specDraftSources(minimal).specPolicy.original.id;}))),'cannot borrow other owner relaxed policy');
for(const state of [s,minimal])for(const record of specDraftHistory(state)){
 const action=record.sequence===1?'create':'revise',schemas=catalog.identities[action].schemas;
 for(const [role,value]of Object.entries({pureBusiness:record.input.pureBusiness,currentLogical509:record.input.logicalBusiness509,logical:record.input.logicalReplay428,nativeRequest:record.input.nativeRequest,nativeResponse:record.nativeResponse})){assert.deepEqual(shapeIssues(schemas[role],value),[],role);finiteProjections++;}
 assert.deepEqual(shapeIssues(catalog.contentCodec.contentSchema,record.head.body),[]);
 check(hash(record.head.body)===record.head.digest,'immutable body SHA');check(hash({logical:record.input.logicalBusiness509,idempotencyKey:record.locator.key})===record.locator.requestDigest,'original request SHA');
}
check(JSON.stringify(specDraftHistory(s)[0])===JSON.stringify(first),'first raw original immutable');
// Freeze at SHA boundaries and mutate caller frame/private observations.
for(const mutation of ['body','reason','ack','mode','sourceABA','authorityABA']){
 const a=checked(await initialSpecDraftSession()),digest=crypto.subtle.digest.bind(crypto.subtle);let release,started;
 const entered=new Promise(r=>started=r),gate=new Promise(r=>release=r);let calls=0;
 crypto.subtle.digest=async(...args)=>{if(++calls===1){started();await gate;}return digest(...args);};
 try{const running=submitSpecDraft(a);await entered;
  if(mutation==='body')a.bodyText=JSON.stringify({...JSON.parse(a.bodyText),lengthMm:'6200'});
  if(mutation==='reason')a.reason='await change';if(mutation==='ack')a.ack=false;if(mutation==='mode')a.mode='revise';
  if(mutation==='sourceABA'){setSpecDraftSource(a,'stale');setSpecDraftSource(a,'current');}
  if(mutation==='authorityABA'){setSpecDraftAuthority(a,{author:false});setSpecDraftAuthority(a,{author:true});}
  release();const result=await running;check(!!result.error&&specDraftHistory(a).length===0,'await '+mutation+' no partial commit');
 }finally{release();crypto.subtle.digest=digest;}
}
const one=checked(await initialSpecDraftSession()),both=await Promise.all([submitSpecDraft(one),submitSpecDraft(one)]);check(both.filter(x=>x.draft).length===1&&specDraftHistory(both.find(x=>x.draft)).length===1,'double evaluation writes once');
let generation=checked(await initialSpecDraftSession());const oldConfirmed=structuredClone(generation),oldBody=generation.bodyText;generation=edit(generation,b=>b.lengthMm='6200');check(!!(await submitSpecDraft(oldConfirmed)).error&&specDraftHistory(generation).length===0,'old confirmation cannot consume earlier generation');
generation=updateSpecDraftInput(generation,{bodyText:oldBody});check(!!(await submitSpecDraft({...oldConfirmed,inputRevision:generation.inputRevision})).error,'ABA plus forged current public generation does not revive private confirmation');
generation=checked(generation);check(!(await submitSpecDraft(generation)).error,'explicit current read and confirmation permits current generation');
const forged=await initialSpecDraftSession();check(!!(await submitSpecDraft({...forged,read:true,ack:true})).error,'public flags do not create private preparation');
console.log(JSON.stringify({scope:'specification inner local author and finite projections, not formal policy/file/writer acceptance',checks,finiteProjections,passed:true},null,2));
