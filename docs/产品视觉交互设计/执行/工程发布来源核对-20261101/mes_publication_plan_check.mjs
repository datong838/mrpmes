import fs from 'node:fs';import{gunzipSync}from'node:zlib';import assert from'node:assert/strict';
import{planLocalEngineeringPublicationSources as plan}from'/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/engineeringBundle/localEngineeringPublicationPlan.js';
import{decodeEngineeringSourceArchive}from'/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/engineeringBundle/localEngineeringSourceArchive.js';
import{engineeringDigest as digest}from'/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/engineeringBundle/localEngineeringCodec.js';
const r='/Users/ddt/work/projects/aiagent/mrpmes/',d=r+'docs/产品视觉交互设计/执行/工程发布来源核对-20261101/',b=JSON.parse(gunzipSync(fs.readFileSync(r+'docs/产品视觉交互设计/执行/整包私有撤销与新意图-20261101/正式样式新整包四稿组合.json.gz'))),source=decodeEngineeringSourceArchive(b.sourceArchive).value.source;
const result=plan(b,source);assert.deepEqual(result.mappingCounts,{spec_parameter:5,route_step:2,bom_line:1,bom_resolution:1,quality_group:2,quality_group_plan:2,quality_standard:2});assert.equal(result.mappingCount,15);assert.equal(result.sourceCount,12);assert.equal(result.issues.length,3);assert.equal(result.publicationAuthorized,false);assert.equal(result.formalMappingCreated,false);const checks=['historical exact 12 source rows require 15 mappings in seven classes, no formal IDs or publication authority'];
function rowChange(s,role,index,fn){const m=s.members.find(m=>m.role===role),env=m.allLines[index],row=JSON.parse(env.canonicalRowBytes);fn(row);row.line_digest=digest(row.line_payload);env.canonicalRowBytes=JSON.stringify(row);env.rowDigest=digest(row);}
for(const[name,edit,expected]of[
 ['missing route row',s=>s.members.find(m=>m.role==='route').allLines.pop(),/complete_route_step_line_count/],
 ['duplicate source row',s=>s.members.find(m=>m.role==='spec').allLines.push(structuredClone(s.members[0].allLines[0])),/duplicate_source_line_identity/],
 ['wrong quality parent',s=>rowChange(s,'quality',1,row=>row.parent_line_id=crypto.randomUUID()),/complete_quality_standard_sources/],
 ['changed line body despite self recomputed digest',s=>rowChange(s,'bom',0,row=>row.line_payload.fixedQuantity='99'),/exact_bom_line/],
 ['wrong native line kind',s=>rowChange(s,'route',0,row=>row.line_kind='quality_standard'),/exact_route_step_line/],
 ['duplicate source ordinal',s=>rowChange(s,'route',1,row=>row.line_no=1),/positive_unique_source_line/],
 ['wrong tenant',s=>rowChange(s,'route',0,row=>row.tenant_id=crypto.randomUUID()),/source_line_scope/],
 ['tampered raw digest',s=>s.members[0].allLines[0].rowDigest='0'.repeat(64),/source_row_digest/],
 ['same count wrong role',s=>s.members[3].role='spec',/exact_four_source/],
]){const s=structuredClone(source);edit(s);assert.throws(()=>plan(b,s),expected,name);checks.push(name);}
fs.writeFileSync(d+'历史原件来源计划.json',JSON.stringify(result,null,2));fs.writeFileSync(d+'来源反例核查.json',JSON.stringify({passed:true,checks,scope:'historical browser originals, not current owner or permission; no formal publication'},null,2));console.log(JSON.stringify({passed:true,checks:checks.length,mappingCount:result.mappingCount,issues:result.issues}));
