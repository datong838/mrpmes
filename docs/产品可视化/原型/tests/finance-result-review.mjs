import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {createServer} from 'vite';
const root=path.resolve('../../..'),defs=JSON.parse(fs.readFileSync('src/finance-result-definitions.json')),guides=JSON.parse(fs.readFileSync('public/data/result-guides.json')).actions;
const resolve=(doc,p)=>p.split('/').slice(1).reduce((n,k)=>n[k.replace(/~1/g,'/').replace(/~0/g,'~')],doc);
const server=await createServer({server:{middlewareMode:true},appType:'custom'});let count=0;
try{
 const mod=await server.ssrLoadModule('/src/finance-result-presentation.js'),ui=await server.ssrLoadModule('/src/FinanceResultBusinessReader.jsx');
 assert.equal(defs.variants.length,15);
 const pages=new Set();
 for(const v of defs.variants){
  const selectedRaw=fs.readFileSync(path.join(root,v.selectionSource.path));assert.equal(createHash('sha256').update(selectedRaw).digest('hex'),v.selectionSource.sha256);const selected=resolve(JSON.parse(selectedRaw),v.selectionSource.pointer);assert.equal(selected.unitKey,v.unit);assert.equal(selected.actionVariantKey,v.av);assert.equal(selected.commandCode,v.code);assert.equal(selected.pageId,v.pageId);
  const raw=fs.readFileSync(path.join(root,v.rootSource.path));assert.equal(createHash('sha256').update(raw).digest('hex'),v.rootSource.sha256);const schema=JSON.parse(raw);assert.deepEqual(resolve(schema,v.rootSource.pointer),v.rawRoot);
  const g=guides.find(g=>g.unit===v.unit),before=JSON.stringify(g),plan=mod.financeResultPlan(g);assert.ok(plan,v.code);pages.add(plan.page);assert.equal(plan.actualResultRead,false);assert.deepEqual(plan.groups.flatMap(g=>g.keys).sort(),v.fields.map(f=>f.name).sort());
  for(const detail of v.details){const rawDef=resolve(schema,detail.source.pointer);assert.deepEqual(Object.keys(rawDef.properties),detail.fields.map(f=>f.name));for(const f of detail.fields)assert.deepEqual(resolve(schema,f.source.pointer),f.schema);}
  for(const branch of v.resultBranches){const rawBranch=resolve(schema,branch.source.pointer);assert.deepEqual(branch.required,rawBranch.required||[]);for(const f of branch.fields)assert.deepEqual(resolve(schema,f.source.pointer),f.schema);}
  for(const key of ['unit','av','code','selection'])assert.equal(mod.financeResultPlan({...g,[key]:'WRONG'}),null);
  for(const key of ['path','sha256','pointer'])assert.equal(mod.financeResultPlan({...g,rootSource:{...g.rootSource,[key]:'WRONG'}}),null);
  if(g.fields.length){const changed=structuredClone(g);changed.fields[0].required=!changed.fields[0].required;assert.equal(mod.financeResultPlan(changed),null);const changedPointer=structuredClone(g);changedPointer.fields[0].source.pointer+='/incorrect';assert.equal(mod.financeResultPlan(changedPointer),null);}
  assert.equal(mod.financeResultPlan({...g,businessSection:{fields:[]}}),null);
  const html=renderToStaticMarkup(React.createElement(ui.FinanceResultBusinessReader,{guide:g,source:()=>{}}));assert.ok(html.includes('实际结果尚未读取'));assert.ok(html.includes('not_found不授权换键再做'));assert.ok(!html.includes('模拟提交'));assert.equal(renderToStaticMarkup(React.createElement(ui.FinanceResultBusinessReader,{guide:{...g,av:'WRONG'},source:()=>{}})),'');
  for(const f of [...v.fields,...v.resultBranches.flatMap(b=>b.fields),...v.details.flatMap(d=>d.fields)]){const e=mod.financeResultEvidence(f);assert.equal(e.content.definitionOnly,true);assert.deepEqual(e.reference,f.source);assert.ok(e.title);}
  assert.equal(JSON.stringify(g),before);count++;
 }
 assert.equal(pages.size,7);
 const calc=defs.variants.find(v=>v.code==='cost.calculateDraft');assert.equal(calc.resultBranches[1].fields.find(f=>f.name==='createsCalculation').schema.const,false);
 const observation=defs.variants.find(v=>v.av==='AV458-2bc6da05921cd82d157b');assert.equal(observation.rawRoot.properties.admissionId.type,'null');assert.equal(observation.rawRoot.properties.fundsAllocationCreated.const,false);
 console.log(JSON.stringify({passed:true,variants:count,workspaceReadings:pages.size,topPositions:defs.variants.reduce((n,v)=>n+v.fields.length,0),branchPositions:defs.variants.reduce((n,v)=>n+v.resultBranches.reduce((x,b)=>x+b.fields.length,0),0),nestedPositions:defs.variants.reduce((n,v)=>n+v.details.reduce((x,d)=>x+d.fields.length,0),0),scope:'定义与SSR有限核查，不是完整财务业务或浏览器验收'}));
}finally{await server.close()}
