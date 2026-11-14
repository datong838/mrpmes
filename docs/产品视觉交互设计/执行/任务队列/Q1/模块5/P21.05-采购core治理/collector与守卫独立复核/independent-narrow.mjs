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

const jsonCol=rowCat.tables.domain_draft_revision.definition.columns.find(c=>c.type==='jsonb').name;
const MAX=2*1024*1024;
const f=frame();f.tables.domain_draft_revision[0][jsonCol]={large:''};
const baseBytes=new TextEncoder().encode(coreCanonical(f)).length;
const observations=[];
for(const margin of Array.from({length:48},(_,i)=>2048+i*32)){
 const extra=MAX-baseBytes-margin;
 f.tables.domain_draft_revision[0][jsonCol].large='x'.repeat(extra);
 const incomingBytes=new TextEncoder().encode(coreCanonical(f)).length;
 const c=createCoreDraftCollector({readSourceFrame:()=>f,authorizePrivateRead:()=>true});
 let attempt,read,error,phase='capture';
 try{attempt=c.capture(selector());phase='readPrivate';read=c.readPrivate(attempt.token);}catch(e){error=String(e);}
 const observation={margin,extra,incomingBytes,column:jsonCol,phase,error:error||null,summary:attempt?.summary,privateStatus:read?.status};observations.push(observation);
 if(error&&!fs.existsSync(path.join(here,'collector边界首红帧.json')))fs.writeFileSync(path.join(here,'collector边界首红帧.json'),coreCanonical(f)+'\n');
}
const sourceFiles=['coreDraftCollector.js','corePurchaseCheckGuards.js','coreDraftRows.js','corePurchaseCodec.js','corePurchaseCheckerCatalog.json'];
const sourcePins=sourceFiles.map(name=>({name,sha256:coreDigest('input',{text:fs.readFileSync(path.join(domain,name),'utf8')})}));
fs.writeFileSync(path.join(here,'collector窄区间追加复核.json'),JSON.stringify({scope:'independent exact 2MiB source-frame boundary; digest fields are local coreDigest wrappers, not raw file SHA',baseBytes,observations,sourcePins},null,2)+'\n');
console.log(JSON.stringify({baseBytes,observations},null,2));
