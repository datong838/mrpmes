import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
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
const base=evidence();assert.equal(run(base).evidenceConsistent,true);controls.push({name:'baseline finite structure, no source truth/report claim',actual:run(base)});
// Positive/null/version controls remain within one incomplete set; guard must
// validate observedVersion even though the aggregate algorithm cannot pass.
function mutableEvidence(version){const e=evidence(),s=e.capture.sourceSets[0];s.completeness='incomplete';s.emptyEvidence='read_incomplete';s.reasonCodes=['independent-source-unavailable'];s.members=[{subjectId:id(40),sourceSchemaId:id(41),versionMode:'mutable',observedVersion:version,observedDigest:h,observedAt:stamp}];e.result.checks[0]={checkCode:s.checkCode,result:'incomplete',completeness:'incomplete',reasonCodes:['independent-source-unavailable']};e.result.outcome='incomplete';return refresh(e);}
for(const v of ['9',null,'0','9223372036854775808']) controls.push({name:'mutable-version-control',value:v,actual:run(mutableEvidence(v))});
const newline=mutableEvidence('9\n');findings.push({id:'G1',name:'mutable observedVersion with final newline remains evidenceConsistent',input:newline,actual:run(newline),expected:'evidenceConsistent=false: positive canonical bigint must not contain whitespace'});
const source=frame();source.tables.domain_draft[0].version='9\n';const sel={...selector(),expectedVersion:'9\n'};const collector=createCoreDraftCollector({readSourceFrame:()=>source,authorizePrivateRead:()=>true});const captured=collector.capture(sel);findings.push({id:'C1',name:'collector accepts trailing-newline CAS and raw bigint',selector:sel,sourceFrame:source,actual:captured.summary,expected:'invalid_closed_selector or finite row version rejection'});
// Caller mutation through the shared JSON module changes the schemas after the
// one-time inspect; never mutate any disk source or reviewed policy contents.
const resultSchema=cat.inputs['checker-result.schema.json'].value;
const savedNot=resultSchema.not;resultSchema.not={};
const shapeAfterUnsupported= purchaseCandidateShapeIssues('result',base.result);
const unsupportedActual=run(base);
if(savedNot===undefined)delete resultSchema.not;else resultSchema.not=savedNot;
findings.push({id:'G2',name:'shared mutable schema accepts uninspected unsupported not keyword after module initialization',mutation:'resultSchema.not = {} on imported JSON object, memory-only',actual:{shapeIssues:shapeAfterUnsupported,verdict:unsupportedActual},expected:'frozen original catalog or fail-closed reinspection; not:{} cannot be silently ignored'});
// Size budgets apply to incoming frame and all private record/hash wrappers.
const overheadFrame=frame();const jsonCol=rowCat.tables.domain_draft_revision.definition.columns.find(c=>c.type==='jsonb').name;
let sizeFound=null;
for(const extra of [2100000,2090000,2089000,2088000,2087000,2086000,2085000,2084000]){
 const f=frame();f.tables.domain_draft_revision[0][jsonCol]={large:'x'.repeat(extra)};
 let bytes;try{bytes=new TextEncoder().encode(coreCanonical(f)).length;}catch{continue;}
 try{const c=createCoreDraftCollector({readSourceFrame:()=>f,authorizePrivateRead:()=>true});const a=c.capture(selector());c.readPrivate(a.token);}catch(error){sizeFound={extra,incomingBytes:bytes,column:jsonCol,error:String(error)};break;}
}
findings.push({id:'C2',name:'collector size-boundary unhandled exception search',actual:sizeFound,expected:'capture/readPrivate should return unavailable at budget boundary rather than throw'});
const report={scope:'independent finite controls and counterexamples, no report/source completeness authorization',findings,controls};
fs.writeFileSync(path.join(here,'首轮独立复核.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({findings:findings.map(({id,name,actual})=>({id,name,actual})),controls:controls.map(x=>({name:x.name,value:x.value,evidenceConsistent:x.actual.evidenceConsistent}))},null,2));
