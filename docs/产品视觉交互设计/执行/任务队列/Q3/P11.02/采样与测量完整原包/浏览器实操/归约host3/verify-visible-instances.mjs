import fs from 'node:fs';
import assert from 'node:assert/strict';
import {validateSchema} from '../../离线候选/编码/physicalSchema.mjs';
const root=new URL('./',import.meta.url);
const read=name=>JSON.parse(fs.readFileSync(new URL(name,root)));
const byteCheck=read('actual-visible-schema-byte-check.json');
assert.equal(byteCheck.passed,true);
const schemas=byteCheck.schemas.map(s=>read(s.file));
const checks=[];
for(const d of read('actual-visible-document-byte-check.json').documents){
  const schema=schemas.find(s=>s.id===d.contentSchemaRevisionId);
  assert.ok(schema);
  const doc=read(d.file);
  const result=validateSchema(schema.schema,doc.body,{registry:{...schema.closure,[schema.schemaUri]:schema.schema},base:schema.schemaUri});
  checks.push({kind:'registered-document',id:doc.id,role:doc.role,schemaId:schema.id,...result});
}
for(const old of read('actual-visible-five-role-check.json').checks){
  const s=schemas.find(s=>s.schemaUri===old.schema);assert.ok(s);
  const result=validateSchema(s.schema,read(old.file),{registry:{...s.closure,[s.schemaUri]:s.schema},base:s.schemaUri});
  checks.push({kind:'public-role',file:old.file,schemaId:s.id,...result});
}
const result={scope:'actual visible 20 bodies and five roles against their actual registered schemas and closure; finite keyword engine',
  passed:checks.every(c=>c.valid),checks,standardEngine:false,ownerRestored:false,fullCurrentBornHeadSerialized:false,
  domainAdmissionVerified:false,wholePackageComplete:false,global139:false,sql:false};
fs.writeFileSync(new URL('actual-visible-instance-check.json',root),JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify({passed:result.passed,checks:checks.length,failed:checks.filter(c=>!c.valid)}));
if(!result.passed)process.exitCode=1;
