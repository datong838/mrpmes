import fs from 'node:fs';import path from 'node:path';import {pathToFileURL} from 'node:url';import assert from 'node:assert/strict';
const dir='/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/subcontracting',file=dir+'/verify-aux-native-hold-physical-source.mjs',raw=fs.readFileSync(file,'utf8');const prefix=raw.slice(0,raw.indexOf('const cases=[];')).replaceAll('import.meta.url',JSON.stringify(pathToFileURL(file).href)).replace(/from\s*(['"])(\.[^'"]+)\1/g,(_,q,s)=>'from'+JSON.stringify(pathToFileURL(path.resolve(dir,s)).href));const {auxNativeHoldPhysicalFixture:world}=await import('data:text/javascript;base64,'+Buffer.from(prefix).toString('base64'));
const clone=structuredClone,checks=[];
for(const kind of ['origins','original','registry','snapshot','replay']){
 function prepare(){const f=world();let reference=f.observe().historicalOpening.opening.reference;
  if(kind==='replay'){const p=f.post();f.source.recordPostedReturn({actualReturnId:p.returnRow.id});return{f,run:()=>f.source.recordPostedReturn({actualReturnId:p.returnRow.id})};}
  return{f,run:()=>kind==='origins'?f.observe():kind==='original'?f.source.readOriginal(reference,'urn:mrpmes:local:aux-native-hold-physical-source:opening.1'):kind==='registry'?f.source.registry():f.source.snapshot()};
 }
 let count=0;const stable=prepare();try{globalThis.structuredClone=(...a)=>{count++;return clone(...a);};stable.run();}finally{globalThis.structuredClone=clone;}
 const active=prepare();let calls=0,result,error;try{globalThis.structuredClone=(...a)=>{const r=clone(...a);if(++calls===count)active.f.env.epoch+=2;return r;};result=active.run();}catch(e){error=e.message;}finally{globalThis.structuredClone=clone;}
 assert.equal(active.f.env.epoch,2);assert.ok(calls>=count);
 if(kind==='origins')assert.equal(result.complete,false);else if(kind==='original')assert.equal(result,null);else if(kind==='registry')assert.deepEqual(result,[]);else assert.ok(error);
 checks.push({kind,cloneCount:count,result:'pass',returned:kind==='origins'?result.state:kind==='original'?'null':kind==='registry'?'[]':'throw'});
}
console.log(JSON.stringify({result:'pass',scope:'parent independent actual hold source last-output-clone reader/return/replay guards only; not Lineage/Main/full task',checks}));
