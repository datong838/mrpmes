import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {lookupJourneySourceDefinition as lookup} from '../src/journey-source-definitions.js';

const root=path.resolve('../../..');
const catalogue=JSON.parse(fs.readFileSync('src/journey-source-definitions.json'));
let checks=0;
const checked=condition=>{assert(condition);checks++;};
const equal=(a,b)=>{assert.deepEqual(a,b);checks++;};
const sha=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const files=new Map();
function read(ref){
 if(!files.has(ref.path)){
  const bytes=fs.readFileSync(path.join(root,ref.path));
  files.set(ref.path,{sha:sha(bytes),value:JSON.parse(bytes)});
 }
 const item=files.get(ref.path);equal(item.sha,ref.sha256);
 return (ref.pointer??'').split('/').slice(1).reduce((v,k)=>v[k.replaceAll('~1','/').replaceAll('~0','~')],item.value);
}
const state=JSON.parse(fs.readFileSync(path.join(root,'docs/project-memory/10-当前设计状态.json')));
equal(catalogue.modelSource.path,state.working_model.path);
equal(catalogue.modelSource.sha256,state.working_model.sha256);
equal(sha(fs.readFileSync(path.join(root,catalogue.modelSource.path))),catalogue.modelSource.sha256);
const seen=new Set();let uses=0,omitted=0,externalRefs=0,nullDefinitions=0,branchDefinitions=0;
function inspect(value){
 if(!value||typeof value!=='object')return;
 if(value.type==='null'||Object.hasOwn(value,'const')&&value.const===null)nullDefinitions++;
 if(['oneOf','anyOf','allOf','if','then','else'].some(k=>Object.hasOwn(value,k)))branchDefinitions++;
 if(typeof value.$ref==='string'&&!value.$ref.startsWith('#'))externalRefs++;
 for(const x of Object.values(value))inspect(x);
}
for(const entry of catalogue.entries){
 const r=entry.reference,k=JSON.stringify([r.path,r.sha256,Object.hasOwn(r,'pointer'),r.pointer]);
 checked(!seen.has(k));seen.add(k);uses+=entry.uses.length;
 const original=read(r);equal(entry.schema,original);equal(await lookup(r,catalogue.modelSource),original);
 inspect(original);
 equal(await lookup({...r,sha256:'0'.repeat(64)},catalogue.modelSource),null);
 equal(await lookup({...r,path:r.path+'/'},catalogue.modelSource),null);
 equal(await lookup({...r,pointer:'/not-a-pinned-node'},catalogue.modelSource),null);
 equal(await lookup({...r,pointer:null},catalogue.modelSource),null);
 equal(await lookup(r,{...catalogue.modelSource,sha256:'0'.repeat(64)}),null);
 equal(await lookup(r,{...catalogue.modelSource,path:catalogue.modelSource.path+'/'}),null);
 if(!Object.hasOwn(r,'pointer')){
  omitted++;equal(await lookup({...r,pointer:''},catalogue.modelSource),null);
 }else{
  const removed={...r};delete removed.pointer;
  equal(await lookup(removed,catalogue.modelSource),null);
 }
 for(const use of entry.uses){
  const originalRef=read(use.pinSource);
  equal(Object.fromEntries(Object.entries(originalRef).filter(([key])=>['path','sha256','pointer'].includes(key))),r);
 }
 const copy=await lookup(r,catalogue.modelSource);
 if(copy&&typeof copy==='object'){
  copy.__notOriginal='caller mutation';
  equal(await lookup(r,catalogue.modelSource),original);
 }
}
equal(uses,catalogue.counts.occurrences);equal(seen.size,catalogue.counts.uniqueReferences);
checked(omitted>0);checked(externalRefs>0);checked(nullDefinitions>0);checked(branchDefinitions>0);
equal(catalogue.excluded.length,8);
const excluded=new Set(catalogue.excluded.map(x=>x.unit));
checked(catalogue.entries.every(e=>e.uses.every(u=>!excluded.has(u.unit))));
for(const value of [undefined,null,{},[],{path:'x',sha256:'x'},'not-reference'])equal(await lookup(value,catalogue.modelSource),null);
for(const model of [undefined,null,{},[],{path:catalogue.modelSource.path},{sha256:catalogue.modelSource.sha256}])equal(await lookup(catalogue.entries[0].reference,model),null);
const helper=fs.readFileSync('src/journey-source-definitions.js','utf8');
checked(helper.includes("import('./journey-source-definitions.json'"));
checked(!/^import\s.+journey-source-definitions\.json/m.test(helper));
checked(!/\b(fetch|localStorage|sessionStorage|XMLHttpRequest|WebSocket|Date\.now|randomUUID)\b/.test(helper));
const report={status:'PASS',checks,scope:'原节点等值/精确查询与拒套/NULL分支外部引用保真/副本隔离；非浏览器或业务验收',
 counts:{...catalogue.counts,omittedPointerRootReferences:omitted,externalRefOccurrences:externalRefs,nullDefinitionOccurrences:nullDefinitions,branchDefinitionOccurrences:branchDefinitions},
 catalogueSha256:sha(fs.readFileSync('src/journey-source-definitions.json')),
 helperSha256:sha(Buffer.from(helper)),browserVerified:false,buildExecuted:false,realBusinessCalls:0,storageWrites:0};
fs.writeFileSync('../核查/VIS338-链路原定义阅读源有限验证.json',JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report));
