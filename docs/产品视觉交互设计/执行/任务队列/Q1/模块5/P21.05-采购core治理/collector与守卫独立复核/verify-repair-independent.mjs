import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const here=path.dirname(fileURLToPath(import.meta.url));
let root=here; while(!fs.existsSync(path.join(root,'HANDOFF.md'))) root=path.dirname(root);
const domain=path.join(root,'docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance');
const load=(n,opts)=>import(pathToFileURL(path.join(domain,n)).href,opts);
const {coreCanonical,coreCopy,coreDigest}=await load('corePurchaseCodec.js');
const {createCoreDraftCollector}=await load('coreDraftCollector.js');
const {guardPurchaseCheckEvidence,purchaseCandidateSetDigest,purchaseCandidateShapeIssues,PURCHASE_CHECKS}=await load('corePurchaseCheckGuards.js');
const checker=(await load('corePurchaseCheckerCatalog.json',{with:{type:'json'}}));
const cat=checker.default;
const rowCat=JSON.parse(fs.readFileSync(path.join(domain,'coreDraftRowCatalog.json'),'utf8'));
const id=n=>`f5000000-0000-4000-8000-${String(n).padStart(12,'0')}`;
const h='a'.repeat(64),stamp='2026-10-27T12:00:00+08:00';
const findings=[],controls=[];
function frame(){
 const tables={};let next=100;
 for(const [name,entry]of Object.entries(rowCat.tables)){
  const row={};
  for(const c of entry.definition.columns)row[c.name]=c.nullable?null:c.type==='uuid'?id(next++):c.type==='timestamptz'?stamp:c.type==='integer'?1:c.type==='bigint'?'9':c.type==='jsonb'?{}:'fixture';
  row.tenant_id=id(1);tables[name]=[row];
 }
 Object.assign(tables.domain_draft[0],{id:id(2),current_revision_id:id(3),state:'draft'});
 Object.assign(tables.domain_draft_revision[0],{id:id(3),draft_id:id(2),content_digest:h});
 Object.assign(tables.domain_draft_line[0],{id:id(4),draft_revision_id:id(3),line_digest:h,line_kind:'flat'});
 Object.assign(tables.business_subject[0],{id:id(5),subject_kind:'item'});
 Object.assign(tables.domain_draft_reference[0],{draft_revision_id:id(3),draft_line_id:id(4),subject_id:id(5),reference_path:'/lines/0/item',reference_kind:'item',target_kind:'item',reference_mode:'cas',expected_version:'9'});
 Object.assign(tables.draft_reference_kind_mode[0],{subject_kind:'item',reference_mode:'cas',version_column:'row_version',publisher_manifest_digest:h});
 return {context:{tenantId:id(1),actorId:id(10),employeeId:id(11),purposeCode:'independent-review',capturedAt:stamp},tables};
}
const selector=()=>({draftId:id(2),draftRevisionId:id(3),expectedVersion:'9'});
function evidence(){
 const parameters={draftId:id(2),draftRevisionId:id(3),targetCommandRevisionId:id(9),tenantId:id(1),siteId:id(6),legalEntityId:id(7)};
 const refs=Object.fromEntries(['sourceCommandRevision','sourceSchemaRevision','targetCommandRevision','targetSchemaRevision','validationPolicyRevision','draftPolicyRevision'].map((k,i)=>[k,{id:k==='targetCommandRevision'?id(9):id(20+i),digest:h}]));
 const capture={checkerRevisionId:id(30),algorithmRevisionId:id(31),...refs,schemaManifestDigest:h,parameters,canonicalDraftBytes:'{}',canonicalBusinessBytes:'{}',context:{actorId:id(10),employeeId:id(11),purposeCode:'independent-review',tenantId:id(1),siteId:id(6),legalEntityId:id(7),capturedAt:stamp,authorizationDigest:h},sourceSets:PURCHASE_CHECKS.map(checkCode=>({checkCode,parameters:coreCopy(parameters),completeness:'complete',notApplicablePolicyRevisionId:null,emptyEvidence:'complete_predicate_empty',rows:[],members:[],setDigest:h,capturedAt:stamp,reasonCodes:[]}))};
 const comparison={checkerRevisionId:id(30),algorithmRevisionId:id(31),parameters:coreCopy(parameters),...coreCopy(refs),canonicalBusinessBytes:'{}',scopeDigest:h,sourceSetDigests:[]};
 const result={outcome:'passed',checks:PURCHASE_CHECKS.map(checkCode=>({checkCode,result:'passed',completeness:'complete',reasonCodes:[]})),issues:[],comparisonDigest:h};
 return refresh({capture,comparison,result});
}
function refresh(e){
 for(const set of e.capture.sourceSets)set.setDigest=purchaseCandidateSetDigest(set);
 e.comparison.sourceSetDigests=e.capture.sourceSets.map(({checkCode,setDigest})=>({checkCode,setDigest}));
 e.result.comparisonDigest=coreDigest('comparison',e.comparison);return e;
}
const run=e=>guardPurchaseCheckEvidence(e.capture,e.comparison,e.result);

const tests=[];
const test=(name,fn)=>{fn();tests.push({name,passed:true});};
const pins=()=>Object.fromEntries(['coreDraftCollector.js','corePurchaseCheckGuards.js','coreDraftRows.js','corePurchaseCodec.js','corePurchaseCheckerCatalog.json','buildCorePurchaseCheckerCatalog.py'].map(name=>[name,createHash('sha256').update(fs.readFileSync(path.join(domain,name))).digest('hex')]));
const before=pins();
const guard=e=>{const v=run(e);assert.equal(v.reportAuthorized,false);assert.equal(v.authorSourcesComplete,false);return v;};
const reject=(e,code)=>{const v=guard(e);assert.equal(v.evidenceConsistent,false);if(code)assert(v.issues.some(x=>x.code===code));};
test('baseline shape consistency cannot authorize report or source',()=>{assert(guard(evidence()).evidenceConsistent);});
for(const role of ['bad','constructor','__proto__','toString',null,{}])test('unknown role '+String(role),()=>assert.deepEqual(purchaseCandidateShapeIssues(role,{}),['unregistered_schema_role']));
test('shared imported schema mutations cannot alter adopted finite vocabulary',()=>{
 const s=cat.inputs['checker-result.schema.json'].value,old={...s};
 try{s.not={};s.additionalProperties=true;s.required=[];const e=evidence();e.result.extra=true;assert(purchaseCandidateShapeIssues('result',e.result).length);reject(e,'candidate_shape');}
 finally{for(const k of Object.keys(s))delete s[k];Object.assign(s,old);}
});
for(const target of ['capture','comparison','result'])test('eight checks exact '+target,()=>{const e=evidence();if(target==='capture')e.capture.sourceSets[7]=coreCopy(e.capture.sourceSets[0]);if(target==='comparison')e.comparison.sourceSetDigests[7]=coreCopy(e.comparison.sourceSetDigests[0]);if(target==='result')e.result.checks[7]=coreCopy(e.result.checks[0]);reject(e,'required_check_set_not_exact');});
for(const k of ['checkerRevisionId','algorithmRevisionId','parameters','sourceCommandRevision','sourceSchemaRevision','targetCommandRevision','targetSchemaRevision','validationPolicyRevision','draftPolicyRevision','canonicalBusinessBytes'])test('role mismatch '+k,()=>{const e=evidence();if(k==='parameters')e.comparison.parameters.draftId=id(99);else if(k==='canonicalBusinessBytes')e.comparison[k]='{"different":true}';else if(typeof e.comparison[k]==='object')e.comparison[k].id=id(99);else e.comparison[k]=id(99);e.result.comparisonDigest=coreDigest('comparison',e.comparison);reject(e,'capture_comparison_role_mismatch');});
for(const mutate of [e=>e.capture.parameters.siteId=id(99),e=>e.capture.targetCommandRevision.id=id(99),e=>e.capture.sourceSets[0].capturedAt='2026-10-27T12:00:01+08:00',e=>e.capture.sourceSets[0].setDigest='b'.repeat(64),e=>e.comparison.sourceSetDigests[0].setDigest='b'.repeat(64),e=>e.result.comparisonDigest='b'.repeat(64),e=>e.result.outcome='failed'])test('cross evidence mutation '+tests.length,()=>{const e=evidence();mutate(e);reject(e);});
function memberEvidence(member){const e=evidence(),s=e.capture.sourceSets[0];s.completeness='incomplete';s.emptyEvidence='read_incomplete';s.reasonCodes=['unavailable'];s.members=[{subjectId:id(40),sourceSchemaId:id(41),versionMode:'mutable',observedVersion:'9',observedDigest:h,observedAt:stamp,...member}];e.result.checks[0]={checkCode:s.checkCode,result:'incomplete',completeness:'incomplete',reasonCodes:['unavailable']};e.result.outcome='incomplete';return refresh(e);}
for(const m of [{observedVersion:null},{observedVersion:'0'},{observedVersion:'9223372036854775808'},{observedVersion:'9\n'},{observedDigest:null},{versionMode:'immutable',observedVersion:'1'}])test('503 member rejection '+JSON.stringify(m),()=>reject(memberEvidence(m)));
for(const m of [{},{versionMode:'immutable',observedVersion:null},{versionMode:'unknown',observedVersion:null,observedDigest:null}])test('explicit valid incomplete member '+JSON.stringify(m),()=>assert(guard(memberEvidence(m)).evidenceConsistent));
test('unknown member cannot be complete',()=>{const e=memberEvidence({versionMode:'unknown',observedVersion:null,observedDigest:null});e.capture.sourceSets[0].completeness='complete';e.capture.sourceSets[0].emptyEvidence='complete_predicate_empty';e.result.checks[0].completeness='complete';e.result.checks[0].result='passed';e.result.outcome='passed';refresh(e);reject(e,'unknown_member_requires_incomplete');});
test('immutable cannot invent observedVersion',()=>reject(memberEvidence({versionMode:'immutable',observedVersion:'99'}),'dependency_version_mode_null_guard'));
test('mutable member timestamp must be same frame',()=>reject(memberEvidence({observedAt:'2026-10-27T12:00:01+08:00'}),'torn_member_frame'));
test('failed must retain real blocking issue',()=>{const e=evidence();e.result.checks[0].result='failed';e.result.checks[0].reasonCodes=['violation'];e.result.outcome='failed';reject(e,'failed_check_without_blocking_issue');});
test('blocking cannot coexist passed',()=>{const e=evidence();e.result.issues=[{checkCode:PURCHASE_CHECKS[0],severity:'blocking',reasonCode:'violation'}];e.result.outcome='failed';reject(e,'blocking_issue_contradicts_check');});
test('source row malformed envelope cannot self-declare valid',()=>{const e=evidence();const s=e.capture.sourceSets[0];s.rows=[{table:'tenant',modelPointer:'/tables/0',canonicalRowBytes:'{}',rowDigest:h}];s.emptyEvidence='not_empty';refresh(e);reject(e,'raw_row_decode_failed');});
test('clone owner, revoked read, read copies and current reader callback stay private',()=>{
 let f=frame(),allowed=true,calls=0;
 const c=createCoreDraftCollector({readSourceFrame:()=>{calls++;return f;},authorizePrivateRead:ctx=>{ctx.actorId=id(99);return allowed;}});
 const a=c.capture(selector());assert(a.token);assert.equal(Object.keys(a.token).length,0);assert.equal(a.summary.sourceCaptureComplete,false);assert.equal(a.summary.reportAuthorized,false);
 const original=c.readPrivate(a.token);assert.equal(original.data.context.actorId,id(10));
 assert.equal(c.readPrivate({...a.token}).data,null);assert.equal(createCoreDraftCollector({readSourceFrame:frame,authorizePrivateRead:()=>true}).readPrivate(a.token).data,null);
 const copied=c.readPrivate(a.token);copied.data.rows.domain_draft[0].state='converted';f.tables.domain_draft[0].state='cancelled';assert.deepEqual(c.readPrivate(a.token),original);
 allowed=false;assert.deepEqual(c.readPrivate(a.token),{status:'unavailable',reason:'current_private_read_denied',data:null});allowed=true;assert.deepEqual(c.readPrivate(a.token),original);assert.equal(calls,1);
 assert(!JSON.stringify(a.summary).includes(original.data.rows.domain_draft[0].create_key));
});
test('no default read permission or async source frame acceptance',()=>{const c=createCoreDraftCollector({readSourceFrame:frame});assert.equal(c.readPrivate(c.capture(selector()).token).data,null);assert.equal(createCoreDraftCollector({readSourceFrame:()=>Promise.resolve(frame())}).capture(selector()).token,null);});
const jsonCol=rowCat.tables.domain_draft_revision.definition.columns.find(c=>c.type==='jsonb').name;
for(const margin of [0,32,256,1024,2048,2656,2688,2720,2752,4096])test('collector exact size wrapper boundary margin '+margin,()=>{
 let f=frame();const c=createCoreDraftCollector({readSourceFrame:()=>f,authorizePrivateRead:()=>true});const old=c.capture(selector());const beforeOld=c.readPrivate(old.token);
 f=frame();f.tables.domain_draft_revision[0][jsonCol]={large:''};const baseBytes=new TextEncoder().encode(coreCanonical(f)).length;f.tables.domain_draft_revision[0][jsonCol].large='x'.repeat(2*1024*1024-baseBytes-margin);
 const incoming=coreCanonical(f);assert.equal(new TextEncoder().encode(incoming).length,2*1024*1024-margin);
 const a=c.capture(selector());if(a.token){assert.equal(c.readPrivate(a.token).status,'captured');}else{assert(a.summary.issues.some(x=>x.code==='assembled_frame_budget_exceeded'));assert.equal(c.readPrivate(a.token).data,null);}
 assert.deepEqual(c.readPrivate(old.token),beforeOld);
});
const after=pins();assert.deepEqual(after,before);
fs.writeFileSync(path.join(here,'修复后独立复核.json'),JSON.stringify({scope:'independent finite evidence guard and private six-table collector only; no algorithm/source completeness/report authority',sourcePins:before,tests,passed:tests.length,authorSourcesComplete:false,reportAuthorized:false,standardValidatorCompile:false},null,2)+'\n');
console.log(JSON.stringify({passed:tests.length,sourcePins:before,reportAuthorized:false}));
