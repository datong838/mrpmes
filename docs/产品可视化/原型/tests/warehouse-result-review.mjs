import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {createServer} from 'vite';
const repo=path.resolve('../../..'), data=JSON.parse(fs.readFileSync('public/data/result-guides.json','utf8')),expected=JSON.parse(fs.readFileSync('src/warehouse-result-definitions.json','utf8'));
const server=await createServer({server:{middlewareMode:true},appType:'custom'});
const at=(o,p)=>p.split('/').slice(1).reduce((s,k)=>s[k.replace(/~1/g,'/').replace(/~0/g,'~')],o);
const sources=new Map();
function read(ref){const bytes=fs.readFileSync(path.join(repo,ref.path));assert.equal(createHash('sha256').update(bytes).digest('hex'),ref.sha256);sources.set(ref.path,ref.sha256);return ref.path.endsWith('.md')?bytes.toString('utf8'):at(JSON.parse(bytes),ref.pointer);}
const checks=[];function check(name,f){f();checks.push(name);}
try{
 const {warehouseResultPlan,warehouseResultLabel}=await server.ssrLoadModule('/src/warehouse-result-presentation.js');
 const {WarehouseResultBusinessReader}=await server.ssrLoadModule('/src/WarehouseResultBusinessReader.jsx');
 check('28准确身份、258主位置与34内层位置沿真实源核型/约束且完整分组',()=>{
  assert.equal(expected.length,28);assert.equal(expected.reduce((n,d)=>n+d.fields.length,0),258);assert.equal(expected.flatMap(d=>d.collections).flatMap(c=>c.fields).length,34);
  for(const e of expected){
   const g=data.actions.find(g=>g.unit===e.unit);assert.ok(g);assert.equal(g.av,e.av);assert.equal(g.code,e.code);const original=JSON.stringify(g);const plan=warehouseResultPlan(g);assert.ok(plan,'missing plan '+e.code);assert.equal(plan.actualResultRead,false);
   assert.deepEqual(plan.groups.flatMap(g=>g.fields.map(f=>f.name)).sort(),g.fields.map(f=>f.name).sort());const root=read(g.rootSource);assert.deepEqual(Object.keys(root.properties).sort(),g.fields.map(f=>f.name).sort());
   for(const f of g.fields){const raw=read(f.source);read(f.declaredSource);const type=raw.type||('properties'in raw?'object':['oneOf','anyOf'].some(k=>k in raw)?'union':'$ref'in raw?'reference':'unspecified');assert.equal(f.type,type,e.code+' '+f.name);assert.equal(f.required,root.required.includes(f.name));assert.deepEqual(f.constraints,Object.fromEntries(['const','enum','format','minItems','maxItems','minimum','maximum'].filter(k=>Object.hasOwn(raw,k)).map(k=>[k,raw[k]])));assert.ok(warehouseResultLabel(f));}
   for(const c of e.collections)for(const f of c.fields){assert.deepEqual(read(f.source),f.definition);assert.ok(warehouseResultLabel(f));}
   assert.equal(JSON.stringify(g),original);
  }
 });
 check('精确身份、根指纹、选择、类型、约束、必需项、字段指针及分支任一漂移均回退',()=>{
  for(const e of expected){const base=data.actions.find(g=>g.unit===e.unit);const mutate=[g=>{g.unit+='x'},g=>{g.av+='x'},g=>{g.code+='x'},g=>{g.rootSource.sha256='0'.repeat(64)},g=>{g.rootSource.path+='x'},g=>{g.rootSource.pointer+='/x'},g=>{g.selection='same-name-guess'},g=>{g.fields[0].type='made-up'},g=>{g.fields[0].source.pointer+='/x'},g=>{g.fields[0].source.sha256='1'.repeat(64)},g=>{g.fields[0].required=!g.fields[0].required},g=>{g.fields[0].constraints.const='fabricated'},g=>{g.fields.push({...g.fields[0],name:'newField'})},g=>{g.branches.push({kind:'oneOf',count:1})},g=>{g.businessSection={at:'result'}},g=>{g.status='pending_current_delta'}];
   for(const change of mutate){const g=structuredClone(base);change(g);assert.equal(warehouseResultPlan(g),null,e.code);assert.equal(renderToStaticMarkup(React.createElement(WarehouseResultBusinessReader,{guide:g,source:()=>{}})),'');}
  }
  assert.equal(warehouseResultPlan(null),null);const unrelated=data.actions.find(g=>g.code==='supplier.reviewQuotation');assert.equal(warehouseResultPlan(unrelated),null);for(const code of ['inventory.reconcileDimensionAvailability','delivery.postPieceShipment'])assert.equal(warehouseResultPlan(data.actions.find(g=>g.code===code)),null);
 });
 check('SSR28阶段专业分组、逐行定义折叠及未知边界，无输入/提交或伪结果',()=>{
  for(const e of expected){const g=data.actions.find(g=>g.unit===e.unit),before=JSON.stringify(g),html=renderToStaticMarkup(React.createElement(WarehouseResultBusinessReader,{guide:g,source:()=>{throw new Error('render must not invoke source')}}));assert.ok(html.includes('data-warehouse-result-business="'+e.code+'"'));assert.ok(html.includes('实际结果尚未读取'));assert.ok(html.includes('not_found不授权换键重做'));assert.ok(html.includes('核对本组结果字段'));assert.ok(!/<(?:input|select|form)\b/.test(html));assert.ok(!html.includes('模拟提交'));assert.ok(!html.includes('DEMO-fcfc'));assert.equal(JSON.stringify(g),before);if(e.collections.length){assert.ok(html.includes('逐行与内层结果如何对应'));assert.ok(html.includes('不是实际返回行'));}}
  const html=code=>renderToStaticMarkup(React.createElement(WarehouseResultBusinessReader,{guide:data.actions.find(g=>g.code===code),source:()=>{}}));assert.ok(html('receipt.confirmActual').includes('父残60与子40只计100'));assert.ok(html('return.receiveIsolated').includes('质量权利来源完整性'));assert.ok(html('return.receiveIsolated').includes('净签分类仍未知'));assert.ok(html('delivery.reopenClosedNotice').includes('不复活旧通知'));assert.ok(html('inventory.postCountAdjustment').includes('两轴零不造allocation或CAS'));assert.ok(html('delivery.postShipment').includes('custody-only库存txn可明确NULL'));
 });
 check('292依据按钮逐个点击仅交准确原定义，不产生实际结果值或更改guide',()=>{
  let count=0;
  for(const e of expected){const guide=data.actions.find(g=>g.unit===e.unit),before=JSON.stringify(guide),calls=[];
   function visit(node){if(!node||typeof node!=='object')return;if(Array.isArray(node)){node.forEach(visit);return;}if(typeof node.type==='function'){visit(node.type(node.props));return;}if(node.type==='button')node.props.onClick();visit(node.props?.children);}
   visit(WarehouseResultBusinessReader({guide,source:x=>calls.push(x)}));const fields=[...guide.fields,...e.collections.flatMap(c=>c.fields)],fieldCalls=calls.filter(c=>c.content.field),proseCalls=calls.filter(c=>c.content.readingKind==='prose_semantics_only');assert.equal(fieldCalls.length,fields.length);assert.equal(proseCalls.length,warehouseResultPlan(guide).proseAuthorities.length);for(const call of proseCalls){assert.equal(call.content.definitionOnly,true);read(call.reference);}
   for(const call of fieldCalls){assert.equal(call.content.definitionOnly,true);assert.ok(fields.some(f=>JSON.stringify(f)===JSON.stringify(call.content.field)));assert.deepEqual(call.reference,call.content.field.source);assert.ok(!Object.hasOwn(call.content,'values'));read(call.reference);count++;}assert.equal(JSON.stringify(guide),before);
  }
  assert.equal(count,292);
 });
 check('结果依据按钮仅传准确引用及definitionOnly，组件无外部请求/尝试存储/真实副作用',()=>{
  const src=fs.readFileSync('src/WarehouseResultBusinessReader.jsx','utf8');assert.ok(src.includes('reference:field.source'));assert.ok(src.includes('definitionOnly:true'));assert.ok(!/fetch\(|sessionStorage|localStorage|onChange|openAction|submit\(/.test(src));
  const css=fs.readFileSync('src/warehouse-result-business.css','utf8');assert.ok(css.includes('@media(max-width:420px)'));assert.ok(css.includes('minmax(0,1fr)'));assert.ok(css.includes('overflow-wrap:anywhere'));
 });
 console.log(JSON.stringify({passed:true,checks:checks.length,names:checks,actions:expected.length,topPositions:258,nestedPositions:34,pinnedSources:sources.size,browserVerified:false},null,2));
}finally{await server.close();}
