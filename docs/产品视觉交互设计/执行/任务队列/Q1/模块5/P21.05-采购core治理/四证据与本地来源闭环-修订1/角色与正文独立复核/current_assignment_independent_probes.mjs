import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createHash, randomUUID } from 'node:crypto';
import assert from 'node:assert/strict';
const here = path.dirname(fileURLToPath(import.meta.url));
let root = here;
while (!fs.existsSync(path.join(root, 'HANDOFF.md'))) root = path.dirname(root);
const domain = path.join(root, 'docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance');
const factory = path.join(here, '../四正文/create-registered-content-case.mjs');
const hash = text => createHash('sha256').update(text).digest('hex');
const canonical = x => x === null || typeof x !== 'object' ? JSON.stringify(x) : Array.isArray(x)
  ? '[' + x.map(canonical).join(',') + ']'
  : '{' + Object.keys(x).sort().map(k => JSON.stringify(k) + ':' + canonical(x[k])).join(',') + '}';
const files = ['corePurchaseEvidenceBodies.js', 'corePurchaseEvidenceRuntime.js', 'corePurchaseRoleRegistry.js'].map(n => path.join(domain,n)).concat(factory);
const sourcePins = Object.fromEntries(files.map(p => [path.relative(root,p),hash(fs.readFileSync(p))]));
for (const p of files) {
  const sha = sourcePins[path.relative(root,p)], snapshot = path.join(here,`assignment-repair-source-${path.basename(p)}-${sha}.txt`);
  if (!fs.existsSync(snapshot)) fs.writeFileSync(snapshot,fs.readFileSync(p),{flag:'wx'});
}
const E = await import(pathToFileURL(path.join(domain,'corePurchaseEvidenceBodies.js')));
const modelPath = path.join(root,'docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json');
const modelBytes = fs.readFileSync(modelPath), model = JSON.parse(modelBytes);
for (const [table,index] of [['access_authority_event',761],['access_assignment_revision',773]]) {
  assert.equal(model.tables[index].name,table);
  assert.equal(E.PURCHASE_EVIDENCE_INCREMENTAL_DEFINITIONS[table].pointer,'/tables/'+index);
  assert.equal(canonical(E.PURCHASE_EVIDENCE_INCREMENTAL_DEFINITIONS[table].definition),canonical(model.tables[index]),'incremental original full definition must exactly equal selected161');
}
const {createPurchaseRoleRegistry} = await import(pathToFileURL(path.join(domain,'corePurchaseRoleRegistry.js')));
const {createRegisteredPurchaseEvidenceContentCase} = await import(pathToFileURL(factory));
const registry = createPurchaseRoleRegistry();
const sourceCase = createRegisteredPurchaseEvidenceContentCase({roleRegistry:registry,registeredAt:'2026-10-28T05:00:00.000001Z'});
const frame = {...sourceCase.context,frameId:randomUUID(),ownerId:randomUUID()};
const captured = sourceCase.captureEvidenceBodies(frame),baseline = captured.authorization;
const set = (source,table) => source.sourceSets.find(s => s.table === table);
const rows = (source,table) => set(source,table).rows.map(e=>JSON.parse(e.canonicalRowBytes));
const sameId = (a,b) => typeof a==='string' && typeof b==='string' && a.toLowerCase()===b.toLowerCase();
function envelope(table,modelPointer,row) {
  return {table,modelPointer,canonicalRowBytes:canonical(row),rowDigest:hash(canonical({codec:'q1.purchase.core.canonical.1',role:'input',projection:{profile:'q1.purchase.source-row.candidate.1',table,modelPointer,row}}))};
}
function change(source,table,predicate,fn) {
  const selected=set(source,table),i=selected.rows.findIndex(e=>predicate(JSON.parse(e.canonicalRowBytes)));
  assert(i>=0,'independent input must identify an actual full-row template: '+table);
  const original=selected.rows[i],row=JSON.parse(original.canonicalRowBytes);fn(row);
  selected.rows[i]=envelope(table,original.modelPointer,row);return row;
}
const assignment=rows(baseline.source,'access_role_assignment')[0];
const control=rows(baseline.source,'access_authority_control').find(c=>sameId(c.id,assignment.assignment_control_id));
const current=rows(baseline.source,'access_assignment_revision').find(r=>sameId(r.id,control.current_assignment_revision_id));
assert(current,'current revision must actually be captured from named table773 before this round can start');
const result=[];
function run(name,mutate,expectedZeroGap=false) {
  const body=structuredClone(baseline);mutate?.(body.source);
  const before=canonical(body),inspection=E.inspectPurchaseEvidenceBody(E.PURCHASE_EVIDENCE_CODES.authorization,body);
  assert.equal(canonical(body),before,'inspector must not mutate captured original');
  const actualZeroGap=inspection.shapeValid && inspection.semanticConsistent && inspection.issues.length===0 && inspection.gaps.length===0;
  result.push({name,expectedZeroGap,actualZeroGap,matched:actualZeroGap===expectedZeroGap,inspection,input:body});
}
const rootRow=(source,fn)=>change(source,'access_role_assignment',r=>sameId(r.id,assignment.id),fn);
const revision=(source,fn)=>change(source,'access_assignment_revision',r=>sameId(r.id,current.id),fn);
const assignmentControl=(source,fn)=>change(source,'access_authority_control',r=>sameId(r.id,control.id),fn);
run('baseline actual captured current773 and stable766 root',null,true);
run('expired original766 history does not override valid current773',s=>rootRow(s,r=>{r.valid_from='2026-01-01T00:00:00.000001Z';r.valid_until='2026-10-28T05:00:00.000000Z';}),true);
run('unknown original766 history does not override valid current773',s=>rootRow(s,r=>{r.validity_mode='unknown';r.valid_until=null;}),true);
run('expired current773 cannot borrow still-open original766',s=>revision(s,r=>{r.valid_from='2026-01-01T00:00:00.000001Z';r.valid_until='2026-10-28T05:00:00.000000Z';}));
run('future current773 start cannot borrow original766',s=>revision(s,r=>{r.valid_from='2026-10-28T05:00:00.000002Z';r.valid_until='2027-01-01T00:00:00.000001Z';}));
run('unknown current773 is not an unlimited active grant',s=>revision(s,r=>{r.validity_mode='unknown';r.valid_until=null;}));
run('773 wrong stable assignment parent',s=>revision(s,r=>{r.assignment_id=randomUUID();}));
run('773 wrong beneficiary user',s=>revision(s,r=>{r.user_id=randomUUID();}));
run('773 wrong role despite correct assignment',s=>revision(s,r=>{r.role_id=randomUUID();}));
run('773 missing current scope cannot use initial766 scope',s=>revision(s,r=>{r.scope_revision_id=randomUUID();}));
run('760 parent must be766.id rather than historical user_role_id',s=>assignmentControl(s,r=>{assert(!sameId(assignment.id,assignment.user_role_id));r.assignment_id=assignment.user_role_id;}));
run('760 current pointer to766 is not a773 revision',s=>assignmentControl(s,r=>{r.current_assignment_revision_id=assignment.id;}));
run('missing actual773 set stays incomplete',s=>{s.sourceSets=s.sourceSets.filter(x=>x.table!=='access_assignment_revision');});
run('773 exact UUID self predecessor fails physical CHECK',s=>revision(s,r=>{r.previous_revision_id=r.id;}));
run('773 UUID-equivalent uppercase self predecessor also fails physical CHECK',s=>revision(s,r=>{assert(/[a-f]/i.test(r.id));r.previous_revision_id=r.id.toUpperCase();}));
run('current assignment control revoked blocks current773',s=>assignmentControl(s,r=>{r.state='revoked';}));
run('761 current event wrong state cannot bless active760',s=>{
 const events=rows(s,'access_authority_event'),event=events.find(e=>sameId(e.control_id,control.id));assert(event,'actual current assignment event required');
 change(s,'access_authority_event',r=>sameId(r.id,event.id),r=>{r.operation='revoke';r.to_state='revoked';});
});
for(const p of files)assert.equal(hash(fs.readFileSync(p)),sourcePins[path.relative(root,p)],'source drift in independent round');
const shapeCases=[];
for(const [role,body] of Object.entries(captured)) {
  const controls=[['full actual private capture',x=>{}],['missing required schemaCode',x=>{delete x.schemaCode;}],['closed extra property',x=>{x.independentExtra=true;}],['frame owner UUID trailing LF',x=>{x.frame.ownerId+='\n';}],['frame epoch boolean',x=>{x.frame.epoch=true;}],['frame invalid February30',x=>{x.frame.observedAt='2026-02-30T05:00:00.000001Z';}],['frame year0 standard format domain',x=>{x.frame.observedAt='0000-01-01T05:00:00.000001Z';}]];
  for(const [name,mutate]of controls){const value=structuredClone(body);mutate(value);const inspection=E.inspectPurchaseEvidenceBody(body.schemaCode,value);shapeCases.push({role,name,schemaCode:body.schemaCode,value,finiteShapeValid:inspection.shapeValid});}
}
const actualBodySchemas=Object.fromEntries(Object.values(captured).map(body=>[body.schemaCode,{$schema:'https://json-schema.org/draft/2020-12/schema',$id:'urn:mrpmes:local:'+body.schemaCode,...structuredClone(E.PURCHASE_EVIDENCE_SCHEMAS[body.schemaCode])}]));
for(const p of files)assert.equal(hash(fs.readFileSync(p)),sourcePins[path.relative(root,p)],'source drift through shape controls');
assert.equal(hash(fs.readFileSync(modelPath)),hash(modelBytes),'original161 changed during round');
const report={scope:'Independent finite captured-content semantic mutations of actual controlled source; not issuer/enterprise/DB/source qualification and not public caller/store bypass',sourcePins,selectedModelSHA256:hash(modelBytes),incrementalOriginalDefinitionsExact:['/tables/761','/tables/773'],scriptSHA256:hash(fs.readFileSync(fileURLToPath(import.meta.url))),frame,assignment,current,control,cases:result,matched:result.filter(r=>r.matched).length,red:result.filter(r=>!r.matched).length,actualBodySchemas,shapeCases,shapeScope:'Exact runtime wrapper uses explicit2020-12 dialect. Shape results are distinct from finite semantic/current-source qualification.'};
const output=path.join(here,`current-assignment-independent-${randomUUID()}.json`);fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify({sourcePins,cases:result.length,matched:report.matched,red:report.red,redNames:result.filter(r=>!r.matched).map(r=>r.name),output}));
