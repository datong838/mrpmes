import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {createServer} from 'vite';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
const repo=path.resolve('../../..'),data=JSON.parse(fs.readFileSync('src/people-result-definitions.json')),guides=JSON.parse(fs.readFileSync('public/data/result-guides.json')).actions,product=JSON.parse(fs.readFileSync('public/data/product.json'));
const cache=new Map();
function readSource(s){let item=cache.get(s.path);if(!item){const bytes=fs.readFileSync(path.join(repo,s.path));item={sha:crypto.createHash('sha256').update(bytes).digest('hex'),data:s.path.endsWith('.md')?bytes.toString():JSON.parse(bytes)};cache.set(s.path,item);}assert.equal(item.sha,s.sha256);return s.pointer?s.pointer.split('/').slice(1).reduce((n,k)=>n[Array.isArray(n)?Number(k):k.replaceAll('~1','/').replaceAll('~0','~')],item.data):item.data;}
let checks=0;const server=await createServer({server:{middlewareMode:true},appType:'custom'});
try{
 const {peopleResultPlan,peopleResultLabel}=await server.ssrLoadModule('/src/people-result-presentation.js'),{PeopleResultBusinessReader}=await server.ssrLoadModule('/src/PeopleResultBusinessReader.jsx');
 const expected=product.pages.filter(p=>p.pageId.startsWith('HR-')).flatMap(p=>p.actualActions.map(a=>a.unit));assert.deepEqual(data.variants.map(v=>v.guard.unit).sort(),expected.sort());checks++;
 for(const v of data.variants){
  const guide=guides.find(g=>g.unit===v.guard.unit),original=structuredClone(guide),plan=peopleResultPlan(guide),root=readSource(v.mainSource),entry=readSource(guide.actionSource);assert(plan,v.guard.unit);assert.equal(entry.unitKey,guide.unit);assert.equal(entry.actionVariantKey,guide.av);assert.equal(plan.actualResultRead,false);assert.equal(plan.actualCurrentState,null);assert.deepEqual(plan.groups.flatMap(g=>g.fields.map(f=>f.name)).sort(),Object.keys(root.properties).sort());
  for(const f of v.mainFields){assert.deepEqual(readSource(f.source),f.schema);assert.equal(f.required,root.required.includes(f.name));assert(peopleResultLabel(f));}
  for(const layer of v.layers){const raw=readSource(layer.source);assert.deepEqual(layer.fields.map(f=>f.name),Object.keys(raw.properties));for(const f of layer.fields)assert.deepEqual(readSource(f.source),f.schema);}
  for(const detail of v.details){const raw=readSource(detail.source);assert.deepEqual(detail.fields.map(f=>f.name),Object.keys(raw.properties));for(const f of detail.fields){assert.deepEqual(readSource(f.source),f.schema);assert.equal(f.required,raw.required.includes(f.name));assert(peopleResultLabel(f));}}checks++;
  const html=renderToStaticMarkup(React.createElement(PeopleResultBusinessReader,{guide,source:()=>{}}));assert(html.includes('真实响应尚未读取'));assert(html.includes('未找到不授权换键补薪'));assert(html.includes('本人允许解释'));assert(html.includes('data-people-result-business="'+guide.unit+'"'));assert(!html.includes('disabled=""'));assert(!html.includes('<input'));checks++;
  const mutations=[g=>g.unit+='x',g=>g.av+='x',g=>g.code+='x',g=>g.selection+='x',g=>g.status='fake',g=>g.rootSource.sha256='wrong',g=>g.rootSource.pointer+='x',g=>g.actionSource.pointer+='x',g=>g.fields[0].source.sha256='wrong',g=>g.fields[0].name='fake',g=>g.fields.push(g.fields[0]),g=>g.businessSection?g.businessSection.fields[0].source.pointer+='x':g.businessSection={fields:[]},g=>g.branches=[{fake:true}]];
  for(const mutate of mutations){const bad=structuredClone(guide);mutate(bad);assert.equal(peopleResultPlan(bad),null);assert.equal(renderToStaticMarkup(React.createElement(PeopleResultBusinessReader,{guide:bad,source:()=>{}})),'');}checks++;
  const calls=[],element=PeopleResultBusinessReader({guide,source:v=>calls.push(v)});function walk(n){if(!n||typeof n!=='object')return;if(Array.isArray(n)){n.forEach(walk);return;}if(n.type==='button')n.props.onClick();walk(n.props?.children);}walk(element);assert.equal(calls.length,v.mainFields.length+v.details.reduce((n,d)=>n+d.fields.length,0)+v.layers.length+2);for(const c of calls){assert.equal(c.content.definitionOnly,true);assert(c.title);readSource(c.reference);}assert.deepEqual(guide,original);checks++;
 }
 const find=code=>data.variants.filter(v=>v.guard.code===code);
 for(const v of find('payroll.adjust')){const fields=Object.fromEntries(v.mainFields.map(f=>[f.name,f.schema]));assert.equal(fields.kind.const,'adjustment_draft_registered');assert.equal(fields.liabilityBasisChanged.const,false);assert.equal(fields.requiresIndependentPublish.const,true);assert.deepEqual(fields.mode.enum,['adjustment','replacement']);}checks++;
 for(const v of find('payroll.publishApproved')){assert.equal(v.mainFields.find(f=>f.name==='kind').schema.const,'liability_published');assert.equal(v.details.find(d=>d.name==='statements').fields.length,9);}checks++;
 const reconcile=find('payroll.reconcilePayment')[0];assert.equal(reconcile.layers.length,3);assert.equal(reconcile.layers[2].fields.find(f=>f.name==='recipientOutcome').name,'recipientOutcome');assert.equal(reconcile.mainFields.find(f=>f.name==='kind').schema.const,'actual_payment_reconciled');assert.equal(reconcile.details[0].fields.length,13);checks++;
 assert.equal(peopleResultPlan({code:'payroll.adjust'}),null);assert.equal(peopleResultPlan(guides.find(g=>g.code==='payment.allocate')),null);checks++;
 console.log(JSON.stringify({passed:true,finiteChecks:checks,accurateActions:data.variants.length,mainPositions:data.variants.reduce((n,v)=>n+v.mainFields.length,0),nestedPositions:data.variants.reduce((n,v)=>n+v.details.reduce((m,d)=>m+d.fields.length,0),0),browserVerified:false,actualResultRead:false},null,2));
}finally{await server.close();}
