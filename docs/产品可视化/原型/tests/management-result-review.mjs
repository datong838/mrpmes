import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {createServer} from 'vite';
const root=path.resolve('../../..'),data=JSON.parse(fs.readFileSync('src/management-result-definitions.json')),guides=JSON.parse(fs.readFileSync('public/data/result-guides.json')).actions,product=JSON.parse(fs.readFileSync('public/data/product.json'));
const at=(v,p)=>p?p.split('/').slice(1).reduce((x,k)=>x[k.replace(/~1/g,'/').replace(/~0/g,'~')],v):v,cache=new Map();
function read(r){if(!cache.has(r.path)){const b=fs.readFileSync(path.join(root,r.path));cache.set(r.path,{sha:createHash('sha256').update(b).digest('hex'),value:JSON.parse(b)});}const x=cache.get(r.path);assert.equal(x.sha,r.sha256,r.path);return at(x.value,r.pointer);}
const server=await createServer({server:{middlewareMode:true,hmr:false},appType:'custom'});
try{
 const mod=await server.ssrLoadModule('/src/management-result-presentation.js'),ui=await server.ssrLoadModule('/src/ManagementResultBusinessReader.jsx');assert.equal(data.variants.length,20);let top=0,nested=0,conditions=0;
 for(const v of data.variants){const g=guides.find(g=>g.unit===v.unit),before=JSON.stringify(g),p=mod.managementResultPlan(g);assert.ok(p,v.code);assert.equal(p.actualResultRead,false);assert.equal(p.exposedAsButton,true);const a=read(v.actionSource);assert.equal(a.commandCode,v.code);assert.equal(a.unitKey,v.unit);assert.equal(a.actionVariantKey,v.av);assert.deepEqual(Object.keys(read(v.rootSource).properties),g.fields.map(f=>f.name));assert.deepEqual(p.groups.flatMap(g=>g.fields.map(f=>f.name)).sort(),v.fields.map(f=>f.name).sort());assert.equal(v.pending.length,0);
 for(const n of v.nodes){const raw=read(n.source);assert.deepEqual(Object.keys(raw.properties),n.fields.map(f=>f.name));assert.deepEqual(raw.required||[],n.required);for(const f of n.fields){assert.ok(mod.managementResultLabel(f),f.name);assert.deepEqual(read(f.source),f.schema);assert.equal(mod.managementResultEvidence(f).content.definitionOnly,true);nested++;}}
 for(const c of v.conditions){assert.deepEqual(read(c.source),c.schema);conditions++;}
 for(const f of g.fields){assert.ok(mod.managementResultLabel(f),f.name);top++;}
 const html=renderToStaticMarkup(React.createElement(ui.ManagementResultBusinessReader,{guide:g,source:()=>{}}));assert.ok(html.includes('实际结果尚未读取'));assert.ok(html.includes('不换键重做'));assert.ok(html.includes('页面可见不授执行权'));assert.ok(!html.includes('模拟提交'));assert.equal(renderToStaticMarkup(React.createElement(ui.ManagementResultBusinessReader,{guide:{...g,av:'WRONG'},source:()=>{}})),'');
 for(const k of ['unit','av','code','selection'])assert.equal(mod.managementResultPlan({...g,[k]:'WRONG'}),null);
 for(const k of ['actionSource','rootSource'])for(const q of ['path','sha256','pointer'])assert.equal(mod.managementResultPlan({...g,[k]:{...g[k],[q]:'WRONG'}}),null);
 for(const k of ['type','required','constraints','source']){const clone=structuredClone(g);clone.fields[0][k]=k==='required'?!clone.fields[0][k]:k==='source'?{...clone.fields[0].source,pointer:'WRONG'}:k==='constraints'?{const:'WRONG'}:'WRONG';assert.equal(mod.managementResultPlan(clone),null);}
 assert.equal(mod.managementResultPlan({...g,branches:[{kind:'WRONG'}]}),null);assert.equal(mod.managementResultPlan({...g,businessSection:g.businessSection?{...g.businessSection,fields:[] }:{fields:[]}}),null);assert.equal(JSON.stringify(g),before);
 if(v.code.startsWith('improvement.')){const raw=read(v.rootSource);assert.equal(raw.properties.domainCommandsExecuted.const,false);assert.equal(raw.properties.domainFactsReversed.const,false);const task=v.nodes.find(n=>n.path==='task');assert.ok(task.fields.some(f=>f.name==='cycle'));assert.ok(task.fields.some(f=>f.name==='reviewRequired'));}
 const entry=product.entries.find(e=>e.unitKey===v.unit);assert.equal(entry.pageId,v.pageId);const pg=product.pages.find(p=>p.pageId===v.pageId);assert.equal(pg.actualActions.find(a=>a.unit===v.unit).exposedAsButton,v.exposedAsButton);
 }
 assert.ok(mod.managementResultPlan(guides.find(g=>g.code==='improvement.verify')).boundary.includes('无法确定仍待验证'));assert.ok(mod.managementResultPlan(guides.find(g=>g.code==='improvement.reopen')).groups[0].text.includes('明确清空'));assert.ok(mod.managementResultPlan(guides.find(g=>g.code==='improvement.linkDomainResult')).boundary.includes('不重付银行款'));
 const exposure=data.variants.find(v=>v.code==='exposure.publishSnapshot');assert.ok(exposure.rootSource.path.includes('/exposure373/'));assert.ok(exposure.nodes.some(n=>n.fields.some(f=>f.name==='riskGroups')));assert.ok(exposure.nodes.some(n=>n.fields.some(f=>f.name==='knowledgeCutAt')));
 console.log(JSON.stringify({passed:true,variants:data.variants.length,topPositions:top,nestedPositions:nested,conditionGroups:conditions,scope:'准确来源/完整主字段/已展开嵌套/篡改拒绝与SSR；非实际业务或浏览器验收'}));
}finally{await server.close()}
