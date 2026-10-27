import fs from 'node:fs';
import path from 'node:path';
import {createRequire,Module} from 'node:module';
import assert from 'node:assert/strict';
const prototype=path.resolve('docs/产品视觉交互设计/交互原型');
const require=createRequire(path.join(prototype,'package.json'));
const esbuild=require('./node_modules/.pnpm/esbuild@0.25.12/node_modules/esbuild/lib/main.js');
const domain=path.join(prototype,'src/domains/materialConversion');
const init="const initialize=()=>({active:'kg',cases:{kg:createConversionAuthor('kg')},selectedKey:null});";
async function render(setup,selected='null'){
 const result=await esbuild.build({stdin:{contents:"import React from 'react';import {renderToString} from 'react-dom/server';import W from './ConversionDraftWorkspace.jsx';import {WorkspaceSessionProvider} from '../../shared/WorkspaceSession.jsx';export const html=renderToString(<WorkspaceSessionProvider><W/></WorkspaceSessionProvider>);",loader:'jsx',resolveDir:domain},bundle:true,write:false,platform:'node',format:'cjs',external:['react','react-dom/server'],loader:{'.css':'empty'},plugins:[{name:'local-case-in-real-provider',setup(build){build.onLoad({filter:/ConversionDraftWorkspace\.jsx$/},args=>{let source=fs.readFileSync(args.path,'utf8');assert(source.includes(init));source=source.replace(init,`const initialize=()=>{${setup};return {active:'kg',cases:{kg:s},selectedKey:${selected}};};`);return{contents:source,loader:'jsx'};});}}]});
 const filename=path.join(prototype,'q4-author-in-memory.cjs'),m=new Module(filename);m.filename=filename;m.paths=Module._nodeModulePaths(prototype);m._compile(result.outputFiles[0].text,filename);return m.exports.html.replace(/<!--.*?-->/g,'');
}
const cases=[];
async function test(name,setup,check,selected){try{const html=await render(setup,selected);check(html);cases.push({name,result:'pass'});}catch(e){cases.push({name,result:'fail',error:e.message});}}
await test('初始协调岗九字段本地编制',"let s=createConversionAuthor('kg')",h=>{assert(h.includes('保存完整新稿'));assert(h.includes('plannedInputQuantity'));assert(h.includes('schemaRevisionId'));});
await test('复核岗不读协调岗未保存候选',"let s=saveConversionAuthor(createConversionAuthor('kg'));s={...s,role:'reviewer',body:{...s.body,orderNo:'SECRET_UNSAVED_ORDER'}}",h=>{assert(!h.includes('SECRET_UNSAVED_ORDER'));assert(h.includes('DEMO-CONVERSION-KG'));});
await test('复核岗尚无原记录时不提供候选B',"let s={...createConversionAuthor('kg'),role:'reviewer'}",h=>{assert(!h.includes('displayedBusinessPreview'));assert(h.includes('正文当前不可展示'));});
await test('旧P1观察不标当前未知P2',"let s=saveConversionAuthor(createConversionAuthor('kg'),{lost:true});const stale=s;s=readConversionAuthorOriginal(s);s=saveConversionAuthor({...s,body:{...s.body,plannedInputQuantity:'90'}},{lost:true});s=stale",h=>{assert(!h.includes('当前本地保存回显未知'));assert(!h.includes('当前未知 v1'));assert(h.includes('旧观察'));});
await test('失owner旧未知保定位但不标当前',"let s=saveConversionAuthor(createConversionAuthor('kg'),{lost:true});s={...s,ownerId:'MISSING-OWNER'}",h=>{assert(!h.includes('当前本地保存回显未知'));assert(!h.includes('displayedBusinessPreview'));assert(h.includes('旧观察'));});
await test('仓储只接力，不含正文/技术包',"let s=saveConversionAuthor(createConversionAuthor('kg'));s={...s,role:'warehouse',body:{...s.body,orderNo:'SECRET_ORDER'}}",h=>{assert(!h.includes('SECRET_ORDER'));assert(!h.includes('displayedBusinessPreview'));assert(h.includes('正文当前不可展示'));});
await test('deny遮正文并保未知定位',"let s=saveConversionAuthor(createConversionAuthor('kg'),{lost:true});s=setConversionAuthorCondition(s,'denied')",h=>{assert(!h.includes('displayedBusinessPreview'));assert(h.includes('Q4-CONVERSION-LOCAL-'));assert(h.includes('当前岗位/读取条件不展示正文'));});
await test('已选历史v1时不查询当前未知',"let s=saveConversionAuthor(createConversionAuthor('kg'));const first=s.history[0].key;s=saveConversionAuthor({...s,body:{...s.body,plannedInputQuantity:'90'}},{lost:true})",h=>{assert(h.includes('正在查看历史v1'));assert(/<button[^>]*disabled=""[^>]*>只读回当前原键<\/button>/.test(h));},'first');
console.log(JSON.stringify({scope:'同bundle真实WorkspaceSessionProvider有限SSR，非浏览器或正式IAM',result:cases.every(x=>x.result==='pass')?'pass':'fail',cases},null,2));if(cases.some(x=>x.result==='fail'))process.exitCode=1;
