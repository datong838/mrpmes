import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),m=require('./末稿角色核查.bundle.cjs');
const base='/Users/ddt/work/projects/aiagent/mrpmes/',data=JSON.parse(fs.readFileSync(base+'docs/产品视觉交互设计/执行/准确方法新草稿续审-20261030/真实新草稿与完整修订.json'));
const encode=m.encodeSamplingMethodSourceRow161,checks=[];
const fixture=(record,table)=>({table,wireRows:(table==='domain_draft_revision'?[record.head.revision]:record.head.instrumentSources).map(x=>encode(table,x)),schemaWireRows:record.contractRegistry.schemas.map(x=>encode('contract_schema_revision',x))});
for(const [name,r] of Object.entries(data).filter(([k])=>['first','second'].includes(k)))for(const table of ['domain_draft_revision','domain_draft_line']){
 const result=m.validateSamplingMethodJsonRoles161(fixture(r,table));assert.equal(result.checks.length,table==='domain_draft_revision'?1:r.head.instrumentSources.length);assert.equal(result.checkerPassed,false);checks.push(name+':'+table);
}
const original=fixture(data.first,'domain_draft_revision');
function reject(name,mutate){const f=structuredClone(original);mutate(f);assert.throws(()=>m.validateSamplingMethodJsonRoles161(f),undefined,name);checks.push(name);}
reject('missing original schema',f=>{f.schemaWireRows=[];});
reject('cross tenant schema',f=>{f.schemaWireRows.forEach(x=>x.tenant_id='00000000-0000-0000-0000-000000000001');});
reject('schema digest mismatch',f=>{f.schemaWireRows[0].schema_digest='wrong';});
reject('unpublished schema',f=>{f.schemaWireRows[0].published_at=null;});
reject('unvalidated schema',f=>{f.schemaWireRows[0].validation_status='draft';});
reject('wrong draft schema ID',f=>{f.wireRows[0].schema_revision_id=data.first.contractRegistry.line.id;});
reject('content digest mismatch',f=>{f.wireRows[0].content_digest='wrong';});
reject('invalid body preserved not coerced',f=>{const x=JSON.parse(f.wireRows[0].payload);x.methodName=22;f.wireRows[0].payload=JSON.stringify(x);});
reject('duplicate schema identity',f=>{f.schemaWireRows.push(structuredClone(f.schemaWireRows[0]));});
reject('schema unresolved reference',f=>{const row=f.schemaWireRows.find(x=>x.id===f.wireRows[0].schema_revision_id),doc={$schema:'https://json-schema.org/draft/2020-12/schema',$ref:'https://missing.invalid/original'};row.schema_document=JSON.stringify(doc);row.schema_digest=m.engineeringDigest(doc);});
reject('unsupported JSON role never guessed',f=>{f.table='quality_sampling_method_revision';});
// A new revision reusing a URI must not replace the explicitly selected old ID.
const historic=structuredClone(original),old=historic.schemaWireRows.find(x=>x.id===historic.wireRows[0].schema_revision_id),other=structuredClone(old),doc=JSON.parse(other.schema_document);other.id='00000000-0000-0000-0000-000000000002';doc.required=[...doc.required,'futureRequired'];other.schema_document=JSON.stringify(doc);other.schema_digest=m.engineeringDigest(doc);historic.schemaWireRows.push(other);
assert.equal(m.validateSamplingMethodJsonRoles161(historic).checks.length,1);checks.push('historical original ID survives later same URI schema');
historic.wireRows[0].schema_revision_id=other.id;assert.throws(()=>m.validateSamplingMethodJsonRoles161(historic));checks.push('new schema actually demands its new field');

// Synthetic type witnesses check archive/parameter role dispatch, not provenance.
const catalog=JSON.parse(fs.readFileSync(base+'docs/产品视觉交互设计/交互原型/src/domains/quality/samplingMethodSourceColumns161.json'));
let sequence=100;const id=()=> '00000000-0000-0000-0000-'+String(sequence++).padStart(12,'0');
const tenant=data.first.head.revision.tenant_id;
function row(table){return Object.fromEntries(catalog.tables[table].columns.map(c=>[c.name,c.nullable?null:c.type==='uuid'?id():c.type==='timestamptz'?'2026-10-30T00:00:00.000000Z':c.type==='bigint'?'1':c.type==='integer'?1:c.type==='boolean'?false:c.type==='date'?'2026-10-30':c.type==='jsonb'?{}:c.type==='bytea'?'':'witness']));}
for(const [table,fields]of Object.entries({draft_validation_dependency_set:[['parameters','parameter_schema_id','parameter_digest']],validation_checker_capture:[['capture_body','capture_schema_id','capture_digest']],validation_checker_outcome:[['comparison_body','comparison_schema_id','comparison_digest'],['result_body','result_schema_id','result_digest']],rule_resolution_binding_transition:[['scope_source_body','scope_source_schema_id',null]]})){
 const r=row(table),s=structuredClone(data.first.contractRegistry.body),doc={$schema:'https://json-schema.org/draft/2020-12/schema',type:'object',required:['archiveRole'],properties:{archiveRole:{const:table}},additionalProperties:false};
 s.id=id();s.schema_document=doc;s.schema_digest=m.engineeringDigest(doc);r.tenant_id=tenant;
 for(const [field,fk,hash]of fields){r[field]={archiveRole:table};r[fk]=s.id;if(hash)r[hash]=m.engineeringDigest(r[field]);}
 const f={table,wireRows:[encode(table,r)],schemaWireRows:[encode('contract_schema_revision',s)]};assert.equal(m.validateSamplingMethodJsonRoles161(f).checks.length,fields.length);
 const bad=structuredClone(f);bad.wireRows[0][fields[0][0]]='{"archiveRole":"current-draft-is-not-original"}';assert.throws(()=>m.validateSamplingMethodJsonRoles161(bad));checks.push(table+':original role and wrong role rejection');
}
console.log(JSON.stringify({passed:true,total:checks.length,checks},null,2));
