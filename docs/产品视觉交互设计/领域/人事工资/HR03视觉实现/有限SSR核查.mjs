import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {initial,prepare,start} from '../../../交互原型/src/domains/payrollSettlement/settlementModel.js';
const here=path.dirname(fileURLToPath(import.meta.url)),repo=path.resolve(here,'../../../../..'),app=path.resolve(here,'../../../交互原型'),modules=fs.realpathSync(path.join(repo,'docs/产品可视化/原型/node_modules'));
const req=createRequire(fs.realpathSync(path.join(modules,'vite/package.json'))),{build}=req('esbuild');
const input=`import React from 'react';import {renderToStaticMarkup} from 'react-dom/server';import Workspace from './src/domains/payrollSettlement/PayrollSettlementWorkspace.jsx';export default ()=>renderToStaticMarkup(React.createElement(Workspace));`;
const bundle=await build({stdin:{contents:input,resolveDir:app,loader:'jsx'},bundle:true,write:false,format:'cjs',platform:'node',nodePaths:[modules],plugins:[{name:'isolated-fixture-only',setup(b){b.onLoad({filter:/WorkspaceSession\.jsx$/},()=>({contents:"import {useState} from 'react';export function useWorkspaceState(){return useState(()=>globalThis.__hr03fixture);}",loader:'jsx',resolveDir:app}));b.onLoad({filter:/\.css$/},()=>({contents:'',loader:'js'}));}}]});
const mod={exports:{}};new Function('require','module','exports',bundle.outputFiles[0].text)(req,mod,mod.exports);
const render=s=>{globalThis.__hr03fixture=s;return mod.exports.default();};
for(const task of ['publication','adjustment','payment']){const s={...initial(),task};const html=render(s);assert(html.includes('原结果与下一责任'));assert(html.includes('先核目的与原义务'));assert(html.includes('读回当前原源与条件'));}
let s=start({...prepare(initial()),read:{intent:true}});s.results[0].reason='PRIVATE-WORKER-REASON';s.message='PRIVATE-WORKER-MESSAGE';s.pending={key:'PRIVATE-PENDING-KEY',av:'PRIVATE-AV',unit:'PRIVATE-UNIT',query:0};s.detail=`result:${s.results[0].key}`;
for(const actor of ['self','represented','hr','worker'])for(const access of ['allowed','denied']){
 if(actor==='worker'&&access==='allowed')continue;const html=render({...s,actor,access});for(const forbidden of ['PRIVATE-WORKER','PRIVATE-PENDING','RUN-REPLACE-85','员工乙','员工丙','SCOPE-PAY-','ALLOCATION-ORIGINAL20'])assert(!html.includes(forbidden),`${actor}/${access} leaked ${forbidden}`);if(access==='allowed'&&['self','represented'].includes(actor))assert(html.includes('85.0000'));
}
for(const task of ['publication','adjustment','payment']){const html=render({...s,task,actor:'hr',access:'allowed',detail:'source'});assert(!html.includes('PUBSOURCE-'));assert(!html.includes('PRIVATE-'));}
console.log('Isolated in-memory hook SSR: three normal task roots render; private history/detail/pending/message hidden from self/represented/HR/revoked; self published whitelist survives. Not actual Provider/remount/browser/IAM validation.');
const actual=await build({stdin:{contents:`import React from 'react';import {renderToStaticMarkup} from 'react-dom/server';import {WorkspaceSessionProvider} from './src/shared/WorkspaceSession.jsx';import Workspace from './src/domains/payrollSettlement/PayrollSettlementWorkspace.jsx';export default ()=>renderToStaticMarkup(React.createElement(WorkspaceSessionProvider,null,React.createElement(Workspace)));`,resolveDir:app,loader:'jsx'},bundle:true,write:false,format:'cjs',platform:'node',nodePaths:[modules],plugins:[{name:'css-only',setup(b){b.onLoad({filter:/\.css$/},()=>({contents:'',loader:'js'}));}}]});
assert.equal(actual.warnings.length,0);const providerModule={exports:{}};new Function('require','module','exports',actual.outputFiles[0].text)(req,providerModule,providerModule.exports);assert(providerModule.exports.default().includes('正式责任发布'));console.log('Actual shared Provider initial SSR renders with 0 bundle warnings; route remount, first-paint clearing, focus/hover remain browser checks.');
