import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import {createRequire} from 'node:module';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';
const here=fileURLToPath(new URL('.',import.meta.url)),prototype=fileURLToPath(new URL('../../../../../交互原型/',import.meta.url)),domain=path.join(prototype,'src/domains/subcontracting');
const r=createRequire(path.join(prototype,'package.json')),esbuild=r('./node_modules/.pnpm/esbuild@0.25.12/node_modules/esbuild/lib/main.js'),Module=r('node:module');
const cases=[
 {name:'planned',key:'planned',has:['本次委托量','保存本地完整材料','尚未保存本地稿']},
 {name:'piece',key:'piece',has:['计划按件加工','按件']},
 {name:'length',key:'length',has:['计划按米加工','按长度']},
 {name:'perUom',key:'perUom',has:['非重量按所选单位','按所选单位']},
 {name:'forex-missing',key:'forexMissing',has:['币种变化缺本次方向','90.0000']},
 {name:'precision-missing',key:'precisionMissing',has:['12.50005678','舍入解释待补']},
 {name:'denied',key:'planned',condition:'denied',has:['原材料当前不可核读'],absent:['本次候选成交价','查看完整B字段']},
 {name:'unknown-v2',key:'piece',seed:'unknown',has:['当前本地最新尝试v2，回显未知','已有回显v1','Q4-SUB-LOCAL-SSR-piece-v2']},
 {name:'history-v1',key:'length',seed:'history',has:['v1历史只读','原原因：'],absent:['<form']},
 {name:'warehouse',key:'forexFixed',role:'warehouse',has:['本视图只接手范围与实物责任'],absent:['本次候选成交价','<pre','90.0000','7.20000000']},
 {name:'device',key:'forexFixed',mode:'device',has:['本视图只接手范围与实物责任'],absent:['<form','<pre','90.0000','7.20000000']},
 {name:'management',key:'planned',mode:'management',has:['<fieldset disabled','保存本地完整材料']},
 {name:'warehouse-history-reason',key:'planned',role:'warehouse',seed:'history',secret:true,has:['v1历史只读'],absent:['SECRET_COMMERCIAL_PRICE_9876.5432']},
 {name:'device-history-reason',key:'planned',role:'device',seed:'history',secret:true,has:['v1历史只读'],absent:['SECRET_COMMERCIAL_PRICE_9876.5432']},
 {name:'pending-select-v1',key:'planned',seed:'unknown-history',has:['v1历史只读','当前本地最新尝试v2'],absent:['<form']},
 {name:'warehouse-pending-no-query',key:'planned',role:'warehouse',seed:'unknown',has:['当前本地最新尝试v2'],absent:['沿当前原键核本地结果']},
 {name:'device-pending-no-query',key:'planned',mode:'device',seed:'unknown',has:['当前本地最新尝试v2'],absent:['沿当前原键核本地结果']},
 {name:'lost-owner-prior-success',key:'planned',seed:'owner-lost',has:['原材料当前不可核读','旧观察中的原键'],absent:['本地完整材料v2已保存','<form','<pre']},
];
const results=[];
for(const c of cases){
 const bundle=await esbuild.build({stdin:{contents:`import React from 'react';import {renderToString} from 'react-dom/server';import W from './SubcontractDraftWorkspace.jsx';import {WorkspaceSessionProvider} from '../../shared/WorkspaceSession.jsx';export const html=renderToString(<WorkspaceSessionProvider><W/></WorkspaceSessionProvider>);`,resolveDir:domain,loader:'jsx'},bundle:true,write:false,platform:'node',format:'cjs',loader:{'.css':'empty'},external:['react','react-dom/server'],plugins:[{name:'finite-ui-state-in-same-private-bundle',setup(build){build.onLoad({filter:/SubcontractDraftWorkspace\.jsx$/},args=>{
  let source=fs.readFileSync(args.path,'utf8').replace("useWorkspaceState('Q4.P13.01.author.expanded',false)","useWorkspaceState('Q4.P13.01.author.expanded',true)").replace("useWorkspaceState('Q4.P13.01.author.case','planned')",`useWorkspaceState('Q4.P13.01.author.case',${JSON.stringify(c.key)})`).replace("useWorkspaceState('Q4.P13.01.author.role','author')",`useWorkspaceState('Q4.P13.01.author.role',${JSON.stringify(c.role||'author')})`).replace("useWorkspaceState('Q4.P13.01.author.mode','desktop')",`useWorkspaceState('Q4.P13.01.author.mode',${JSON.stringify(c.mode||'desktop')})`);
  let seed='subcontractDraftInitial(k)';
  if(c.condition)seed=`setSubcontractDraftCondition(subcontractDraftInitial(k),${JSON.stringify(c.condition)})`;
  if(c.seed)seed=`(()=>{let a=saveSubcontractDraft(${c.secret?"(()=>{const z=subcontractDraftInitial(k);return {...z,form:{...z.form,reason:'SECRET_COMMERCIAL_PRICE_9876.5432'}};})()":'subcontractDraftInitial(k)'},{nonce:'SSR-'+k+'-v1'});a=saveSubcontractDraft({...a,form:{...a.form,reason:'SSR second complete body'}},{nonce:'SSR-'+k+'-v2',lost:${c.seed.startsWith('unknown')}});return ${c.seed.includes('history')?"{...a,selectedVersion:'1'}":'a'};})()`;
  if(c.seed==='owner-lost')seed=`(()=>{const old=${seed};return {...old,localOwnerId:'SSR-owner-unavailable'};})()`;
  source=source.replace('k=>[k,subcontractDraftInitial(k)]',`k=>[k,${seed}]`);
  return{contents:source,loader:'jsx'};
 });}}]});
 const mod=new Module(path.join(domain,'__finite_author_ssr.cjs'));mod.paths=Module._nodeModulePaths(domain);mod._compile(bundle.outputFiles[0].text,mod.filename=path.join(domain,'__finite_author_ssr.cjs'));
 const html=mod.exports.html,rendered=html.replace(/<!--[\s\S]*?-->/g,'');fs.writeFileSync(path.join(here,c.name+'-真实Provider.html'),html);
 try{for(const text of c.has||[])assert(rendered.includes(text),c.name+' missing '+text);for(const text of c.absent||[])assert(!rendered.includes(text),c.name+' leaked '+text);results.push({name:c.name,pass:true,htmlLength:html.length});}catch(e){results.push({name:c.name,pass:false,error:e.message});}
}
const sourceFiles=['SubcontractDraftWorkspace.jsx','subcontractDraftModel.js','subcontractDraftFixtures.js'];
const output={scope:'真实活源同bundle私有模型+WorkspaceSessionProvider；只在内存改具名初始选择/条件供有限SSR，不改源，非layoutEffect/事件/浏览器证明',pass:results.filter(x=>x.pass).length,fail:results.filter(x=>!x.pass).length,pins:sourceFiles.map(name=>({name,sha256:createHash('sha256').update(fs.readFileSync(path.join(domain,name))).digest('hex')})),results};fs.writeFileSync(path.join(here,'活源真实Provider18项.json'),JSON.stringify(output,null,2)+'\n');console.log(JSON.stringify(output,null,2));if(output.fail)process.exitCode=1;
