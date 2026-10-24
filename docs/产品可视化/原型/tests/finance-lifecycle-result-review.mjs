import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {createServer} from 'vite';
const root=path.resolve('../../..'),defs=JSON.parse(fs.readFileSync('src/finance-lifecycle-result-definitions.json')),guides=JSON.parse(fs.readFileSync('public/data/result-guides.json')).actions;
const resolve=(doc,p)=>p.split('/').slice(1).reduce((n,k)=>n[k.replace(/~1/g,'/').replace(/~0/g,'~')],doc);
const server=await createServer({server:{middlewareMode:true},appType:'custom'});let count=0;
try{
 const mod=await server.ssrLoadModule('/src/finance-lifecycle-result-presentation.js'),ui=await server.ssrLoadModule('/src/FinanceLifecycleResultBusinessReader.jsx');
 assert.equal(defs.variants.length,25);
 const pages=new Set();
 for(const v of defs.variants){
  const selectedRaw=fs.readFileSync(path.join(root,v.selectionSource.path));assert.equal(createHash('sha256').update(selectedRaw).digest('hex'),v.selectionSource.sha256);const selected=resolve(JSON.parse(selectedRaw),v.selectionSource.pointer);assert.equal(selected.unitKey,v.unit);assert.equal(selected.actionVariantKey,v.av);assert.equal(selected.commandCode,v.code);assert.equal(selected.pageId,v.pageId);
  const raw=fs.readFileSync(path.join(root,v.rootSource.path));assert.equal(createHash('sha256').update(raw).digest('hex'),v.rootSource.sha256);const schema=JSON.parse(raw);assert.deepEqual(resolve(schema,v.rootSource.pointer),v.rawRoot);
  const g=guides.find(g=>g.unit===v.unit),before=JSON.stringify(g),plan=mod.financeLifecycleResultPlan(g);assert.ok(plan,v.code);pages.add(plan.page);assert.equal(plan.actualResultRead,false);assert.deepEqual(plan.groups.flatMap(g=>g.keys).sort(),v.fields.map(f=>f.name).sort());
  for(const detail of v.details){const rawDef=resolve(schema,detail.source.pointer);assert.deepEqual(Object.keys(rawDef.properties),detail.fields.map(f=>f.name));for(const f of detail.fields)assert.deepEqual(resolve(schema,f.source.pointer),f.schema);}
  for(const branch of v.resultBranches||[]){const rawBranch=resolve(schema,branch.source.pointer);assert.deepEqual(branch.required,rawBranch.required||[]);for(const f of branch.fields)assert.deepEqual(resolve(schema,f.source.pointer),f.schema);}
  for(const key of ['unit','av','code','selection'])assert.equal(mod.financeLifecycleResultPlan({...g,[key]:'WRONG'}),null);
  for(const key of ['path','sha256','pointer'])assert.equal(mod.financeLifecycleResultPlan({...g,rootSource:{...g.rootSource,[key]:'WRONG'}}),null);
  if(g.fields.length){const changed=structuredClone(g);changed.fields[0].required=!changed.fields[0].required;assert.equal(mod.financeLifecycleResultPlan(changed),null);const changedPointer=structuredClone(g);changedPointer.fields[0].source.pointer+='/incorrect';assert.equal(mod.financeLifecycleResultPlan(changedPointer),null);}
  assert.equal(mod.financeLifecycleResultPlan({...g,businessSection:{fields:[]}}),null);
  const html=renderToStaticMarkup(React.createElement(ui.FinanceLifecycleResultBusinessReader,{guide:g,source:()=>{}}));assert.ok(html.includes('实际结果尚未读取'));assert.ok(html.includes('不换键重做'));assert.ok(html.includes('页面可见不授操作许可'));assert.ok(!html.includes('模拟提交'));assert.equal(renderToStaticMarkup(React.createElement(ui.FinanceLifecycleResultBusinessReader,{guide:{...g,av:'WRONG'},source:()=>{}})),'');
  for(const f of [...v.fields,...(v.resultBranches||[]).flatMap(b=>b.fields),...v.details.flatMap(d=>d.fields)]){const e=mod.financeLifecycleResultEvidence(f);assert.equal(e.content.definitionOnly,true);assert.deepEqual(e.reference,f.source);assert.ok(e.title);}
  assert.equal(JSON.stringify(g),before);count++;
 }
 assert.equal(pages.size,2);
 const initial=JSON.parse(fs.readFileSync('src/finance-result-definitions.json'));assert.equal(defs.variants.filter(v=>initial.variants.some(old=>old.unit===v.unit)).length,0);
 const cash=defs.variants.find(v=>v.code==='cashAccount.create');assert.ok(cash.rawRoot.properties.openingFactId);const handover=defs.variants.find(v=>v.code==='cashAccount.transferCustody');assert.equal(handover.rawRoot.properties.accountVersion,undefined);
 const split=defs.variants.find(v=>v.code==='bill.split');assert.equal(split.rawRoot.properties.parentStillSpendable.const,false);assert.equal(split.rawRoot.properties.splitMode.const,'reissued_instruments');
 for(const v of defs.variants.filter(v=>v.code.startsWith('expense.')&&v.fields.length===10)){assert.equal(v.rawRoot.properties.physicalPaymentOrRefundSent.const,false);assert.equal(v.rawRoot.properties.secondCommandDispatched.const,false);}
 console.log(JSON.stringify({passed:true,variants:count,workspaceReadings:pages.size,topPositions:defs.variants.reduce((n,v)=>n+v.fields.length,0),nestedPositions:defs.variants.reduce((n,v)=>n+v.details.reduce((x,d)=>x+d.fields.length,0),0),scope:'定义与SSR有限核查，不是完整财务业务或浏览器验收'}));
}finally{await server.close()}
