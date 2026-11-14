import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {pathToFileURL} from 'node:url';
const P=path.resolve('docs/产品视觉交互设计/执行/任务队列/Q3/P11.02/采样与测量完整原包/原值接续');
const base=path.join(P,'结果集接续读核/u22规范输入具名LOCAL提案');
const N=await import(pathToFileURL(path.join(base,'normalizedInputRegistry.mjs')));
const C=await import(pathToFileURL(path.join(base,'proposedNormalizedInputCodec.mjs')));
const E=await import(pathToFileURL(path.join(P,'../离线候选/本地出生内容/physicalBirthCodec.mjs')));
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const checks=[];function check(name,ok,detail){checks.push({name,ok,detail});if(!ok)throw Error(name)}
function rejects(name,fn){let error;try{fn()}catch(e){error=e.message}check(name,!!error,error)}
// No registry, actor, Root or opaque business owner is created.
for(const [name,args] of [
 ['createNormalizedInputRegistry',[{inspectorReader:{},inspectorContext:{},declarationReader:{},declarationContext:{},policyStatement:'local',validUntil:'2026-10-29T00:00:00.000000Z'}]],
 ['reviewNormalizedRegistryPolicy',[{},{}]],['issueNormalizedSchemaActor',[{},{}]],['transitionNormalizedInputSchema',[{},{},{}]],['readNormalizedInputSchema',[{}]],['verifyNormalizedInputSchema',[{},{}]],['prepareNormalizedInput',[{},{}]],['readPreparedNormalizedInput',[{},{}]],['validatePreparedNormalizedInput',[{},{}]],['verifyPreparedNormalizedInput',[{},{}]],['renewNormalizedRegistryReadSource',[{},{}]],['renewNormalizedRegistryInspectorSource',[{},{}]]])rejects(name+' refuses unbranded arguments',()=>N[name](...args));
let calls=0;const accessor={inspectorContext:{},declarationReader:{},declarationContext:{},policyStatement:'x',validUntil:'2026-10-29T00:00:00.000000Z'};Object.defineProperty(accessor,'inspectorReader',{get(){calls++;throw Error('getter ran')},enumerable:true});rejects('constructor accessor rejected before source calls',()=>N.createNormalizedInputRegistry(accessor));check('getter never executed',calls===0,calls);
const actual=JSON.parse(fs.readFileSync(path.join(P,'联合受理-01/normalized-schema-actual-lifecycle.json'),'utf8'));
const S=JSON.parse(fs.readFileSync(path.join(base,'normalized-result-input.local-proposal.schema.json'),'utf8'));
const sr=actual.schema.schemaRecord;
check('actual declared schema exact complete local source',E.encodeBirthJSON(sr.schema).canonicalText===E.encodeBirthJSON(S).canonicalText);
check('actual schema bytes/hash exact',sr.schemaBytes===E.encodeBirthJSON(S).canonicalText&&sha(sr.schemaBytes)===sr.schemaDigest);
check('schema exact ten required own fields',Object.keys(S.properties).length===10&&S.required.length===10&&S.required.every(k=>Object.hasOwn(S.properties,k))&&S.additionalProperties===false);
check('actual three lifecycle steps CAS1-2-3',actual.schema.schemaState==='active_LOCAL'&&actual.schema.schemaVersion==='3'&&actual.schema.history.length===3&&actual.schema.history.every((d,i)=>d.body.committedSchemaVersion===String(i+1)&&d.body.action===['declare','check','activate'][i]&&d.body.schemaRevisionId===sr.id&&d.body.schemaDigest===sr.schemaDigest));
const docs=[actual.policyOriginal,actual.policyReview,...actual.purposeGrants,...actual.schema.history];
check('actual seven support documents independently full byte/hash',docs.length===7&&docs.every(d=>{const e=E.encodeBirthJSON(d.body);return e.canonicalText===d.bodyBytes&&e.digest===d.bodyDigest&&e.byteLength===d.byteLength}));
check('seven distinct support receipt identities',new Set(docs.map(d=>d.receipt.receiptId)).size===7);
check('policy review and two new grant parent exact',actual.policyReview.body.policyOriginalId===actual.policyOriginal.id&&actual.purposeGrants.every(g=>g.body.policyOriginalId===actual.policyOriginal.id&&g.body.policyReviewOriginalId===actual.policyReview.id)&&new Set(actual.purposeGrants.map(g=>g.body.purpose)).size===2);
check('observed people separate not human presence',actual.actualObservedAuthorPersonId!==actual.actualObservedReviewerPersonId&&actual.schema.boundary.humanLoginOrPresenceVerified===false);
const proposal=JSON.parse(fs.readFileSync(path.join(P,'联合受理-01/normalized-input-proposal-from-live-draft.json'),'utf8'));
const input={nativeRequest:proposal.nativeRequest,profileCode:'inspection.submitResult--44d238ec',wireVersion:'u22-operations437.44d238ec.1',commandCode:'inspection.submitResult'};
const encoded=C.encodeProposedNormalizedInput(input);check('archive native exact data encodes ten fields',encoded.ok&&Object.keys(encoded.body).length===10&&encoded.body.requestDigest===E.encodeBirthJSON(input.nativeRequest).digest);
for(const key of Object.keys(encoded.body)){const bad=structuredClone(encoded.body);delete bad[key];check('missing '+key+' rejected',!C.checkProposedNormalizedInput({...input,body:bad}).ok)}
for(const key of ['reason','idempotencyKey','businessDate']){const n=structuredClone(input.nativeRequest);n[key]=key==='businessDate'?'2026-10-29':n[key]+'changed';check('full native '+key+' binds digest',!C.checkProposedNormalizedInput({...input,nativeRequest:n,body:encoded.body}).ok)}
check('no commit publication exports',!Object.keys(N).some(k=>/commit|publish|submit/i.test(k)));
const out={scope:'Independent no-owner API rejection and actual scenario28 archive bytes/local-schema checks. Codec counterexamples use archived data only; no actual registry prepare, new business owner, prefix, HTTP, or formal permission tested.',sourcePin:sha(fs.readFileSync(path.join(base,'normalizedInputRegistry.mjs'))),checks,passed:checks.every(c=>c.ok),newBusinessOwner:false,actualPrepareTested:false,actualInspectionCASGranted:false};
fs.writeFileSync(new URL('./checks.json',import.meta.url),JSON.stringify(out,null,2)+'\n');console.log(JSON.stringify({checks:checks.length,passed:out.passed,sourcePin:out.sourcePin}));
