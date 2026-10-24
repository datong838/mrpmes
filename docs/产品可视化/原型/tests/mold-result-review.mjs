import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {createServer} from 'vite';
const root=path.resolve('../../..'),data=JSON.parse(fs.readFileSync('src/mold-result-definitions.json')),guides=JSON.parse(fs.readFileSync('public/data/result-guides.json')).actions,product=JSON.parse(fs.readFileSync('public/data/product.json'));
const at=(value,pointer)=>pointer?pointer.split('/').slice(1).reduce((n,k)=>n[k.replace(/~1/g,'/').replace(/~0/g,'~')],value):value;
const cache=new Map();function read(reference){if(!cache.has(reference.path)){const bytes=fs.readFileSync(path.join(root,reference.path));cache.set(reference.path,{sha:createHash('sha256').update(bytes).digest('hex'),doc:JSON.parse(bytes)});}const {sha,doc}=cache.get(reference.path);assert.equal(sha,reference.sha256,reference.path);return at(doc,reference.pointer);}
const server=await createServer({server:{middlewareMode:true,hmr:false},appType:'custom'});let count=0,nested=0,conditions=0;
try{
 const mod=await server.ssrLoadModule('/src/mold-result-presentation.js'),ui=await server.ssrLoadModule('/src/MoldResultBusinessReader.jsx');assert.equal(data.variants.length,23);const pages=new Set();
 const otherPlans=[];for(const [file,fn] of [['purchase','purchaseResultPlan'],['quality','qualityResultPlan'],['quality-release','qualityReleaseResultPlan'],['warehouse','warehouseResultPlan'],['finance','financeResultPlan'],['finance-lifecycle','financeLifecycleResultPlan'],['people','peopleResultPlan'],['sales-order','salesOrderResultPlan'],['planning-production','planningProductionResultPlan']])otherPlans.push((await server.ssrLoadModule('/src/'+file+'-result-presentation.js'))[fn]);
 for(const v of data.variants){
  const g=guides.find(g=>g.unit===v.unit),a=product.actions.find(a=>a.unit===v.unit),e=product.entries.find(e=>e.unitKey===v.unit),before=JSON.stringify(g),plan=mod.moldResultPlan(g);assert.ok(plan,v.code+' '+v.av);assert.ok(!otherPlans.some(fn=>fn(g)),'accurate unit overlap '+v.unit);pages.add(plan.page);assert.equal(plan.actualResultRead,false);assert.equal(e.pageId,plan.page);assert.ok(e.futureMode.startsWith('interactive'));assert.deepEqual(a.source,v.actionSource);
  const selected=read(v.selectionSource);assert.equal(selected.unitKey,v.unit);assert.equal(selected.actionVariantKey,v.av);assert.equal(selected.commandCode,v.code);assert.equal(selected.pageId,v.pageId);
  const action=read(v.actionSource);assert.equal(action.unitKey,v.unit);assert.equal(action.actionVariantKey,v.av);assert.equal(action.commandCode,v.code);const raw=read(v.rootSource);assert.deepEqual(Object.keys(raw.properties||{}).sort(),v.fields.map(f=>f.name).sort());assert.deepEqual(plan.groups.flatMap(g=>g.keys).sort(),v.fields.map(f=>f.name).sort());
  for(const n of v.nodes){const original=read(n.source);assert.deepEqual(Object.keys(original.properties),n.fields.map(f=>f.name));assert.deepEqual(original.required||[],n.required);for(const f of n.fields){assert.deepEqual(read(f.source),f.schema);nested++;assert.equal(mod.moldResultEvidence(f).content.definitionOnly,true);}}
  for(const c of v.conditions){assert.deepEqual(read(c.source),c.schema);conditions++;}
  for(const vocabulary of v.sharedVocabularies){assert.equal(read(vocabulary.source).oneOf.length,vocabulary.branchCount);assert.equal(vocabulary.branchCount,860);}
  assert.equal(v.pending.length,0);
  for(const key of ['unit','av','code','selection'])assert.equal(mod.moldResultPlan({...g,[key]:'WRONG'}),null);
  for(const sourceKey of ['actionSource','rootSource'])for(const key of ['path','sha256','pointer'])assert.equal(mod.moldResultPlan({...g,[sourceKey]:{...g[sourceKey],[key]:'WRONG'}}),null);
  if(g.fields.length)for(const mutation of ['type','required','source','constraints']){const clone=structuredClone(g);clone.fields[0][mutation]=mutation==='source'?{...clone.fields[0].source,pointer:'WRONG'}:mutation==='constraints'?{const:'WRONG'}:mutation==='required'?!clone.fields[0].required:'WRONG';assert.equal(mod.moldResultPlan(clone),null);}
  assert.equal(mod.moldResultPlan({...g,businessSection:{fields:[]}}),null);assert.equal(mod.moldResultPlan({...g,branches:[{kind:'WRONG'}]}),null);
  const html=renderToStaticMarkup(React.createElement(ui.MoldResultBusinessReader,{guide:g,source:()=>{}}));assert.ok(html.includes('实际结果尚未读取'));assert.ok(html.includes('不换键重做'));assert.ok(html.includes('页面可见不授执行权'));assert.ok(!html.includes('模拟提交'));assert.equal(renderToStaticMarkup(React.createElement(ui.MoldResultBusinessReader,{guide:{...g,av:'WRONG'},source:()=>{}})),'');assert.equal(JSON.stringify(g),before);
  for(const key of ['physicalInstrumentCommandSent','paymentOrRefundSent','secondConsumptionPosted','physicalMachineCommandSent','secondStockIssuePosted','physicalWorkRestarted','secondEffect'])if(raw.properties?.[key])assert.equal(raw.properties[key].const,false);
  if(v.code==='energy.allocation.adjustValuation')assert.equal(raw.properties.quantityDelta.const,'0');
  if(v.code==='energy.counter.registerEpoch')assert.ok(!raw.properties.committedVersion);
  count++;
 }
 assert.equal(pages.size,3);const reassessment=data.variants.find(v=>v.code==='mold.reinstateRetired'),rr=read(reassessment.rootSource);assert.equal(rr.properties.newAssetState.const,'pending_qualification');assert.equal(rr.properties.technicalReady.const,false);assert.equal(rr.properties.furtherQualificationRequired.const,true);assert.equal(rr.properties.originalRetirementRecordKept.const,true);
 const receipt=data.variants.find(v=>v.code==='mold.receiveCustodyTransfer');assert.equal(receipt.clientRestriction,'desktop_only');
 const shop=await server.ssrLoadModule('/src/ShopWorkspace.jsx');for(const v of data.variants){const page=product.pages.find(p=>p.pageId===v.pageId),exposed=page.actualActions.find(a=>a.unit===v.unit);assert.equal(exposed.exposedAsButton,true);assert.equal(v.exposedAsButton,true);assert.equal(shop.shopVisibleActions(v.pageId,[product.actions.find(a=>a.unit===v.unit)]).length,1);}
 const expense=data.variants.find(v=>v.code==='mold.recordMaintenanceExpense'),er=read(expense.rootSource);assert.equal(er.oneOf.length,3);assert.equal(er.oneOf[0].properties.kind.const,'basis_recorded');assert.equal(er.oneOf[1].properties.kind.const,'expense_allocated');assert.equal(er.oneOf[2].properties.kind.const,'expense_reversed');
 console.log(JSON.stringify({passed:true,variants:count,workspaceReadings:pages.size,topPositions:data.variants.reduce((n,v)=>n+v.fields.length,0),nestedPositions:nested,conditionGroups:conditions,sharedVocabularyReferences:0,scope:'准确Schema/选择/行动源/完整业务嵌套/SSR有限核查；全23模具字段/分支，非实际值/浏览器/模具实际业务验收'}));
}finally{await server.close()}
