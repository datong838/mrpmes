import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {createServer} from 'vite';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
const root=process.cwd(),repo=path.resolve(root,'../../..'),product=JSON.parse(fs.readFileSync('public/data/product.json','utf8'));
const server=await createServer({root,configFile:false,server:{hmr:false,middlewareMode:true},optimizeDeps:{noDiscovery:true},appType:'custom'});
let checks=0;const check=(v,n)=>{assert.ok(v,n);checks++};
try{
const m=await server.ssrLoadModule('/src/field-task-reading.js'),life=await server.ssrLoadModule('/src/terminal-lifecycle-review.js'),ui=await server.ssrLoadModule('/src/FieldTaskReadingReview.jsx'),lui=await server.ssrLoadModule('/src/TerminalLifecycleReview.jsx');
const pointer=(obj,p)=>p.split('/').slice(1).reduce((o,k)=>o?.[k.replace(/~1/g,'/').replace(/~0/g,'~')],obj),cache=new Map();
function source(ref){const file=path.join(repo,ref.path);let data=cache.get(file);if(!data){const bytes=fs.readFileSync(file);data={sha:crypto.createHash('sha256').update(bytes).digest('hex'),text:bytes.toString()};cache.set(file,data)}check(data.sha===ref.sha256,'SHA '+ref.path);if(ref.pointer)check(pointer(JSON.parse(data.text),ref.pointer)!==undefined,'pointer '+ref.pointer)}
for(const s of m.fieldTaskReadingSources.sources)source(s);
for(const r of m.fieldTaskReadingSources.rows){source(r.source);source(r.inputRoot);for(const f of r.inputPositions)source(f.source)}
const rows=m.fieldTaskReadingSources.rows;check(rows.length===86,'86 identities');check(rows.filter(r=>r.terminal.touch).length===54,'54 touch');let allowedTotal=0,workspaceCases=0;
for(const client of ['mobile','touch'])for(const page of product.pages){
const actions=page.actualActions.map(x=>product.actions.find(a=>a.unit===x.unit)).filter(a=>a&&['interactive_main','interactive_subtask'].includes(a.caller)&&page.actualActions.find(x=>x.unit===a.unit)?.exposedAsButton===true&&a.code!=='mold.receiveCustodyTransfer');
const plan=m.fieldTaskReadingPlan({page,client,actions,product});if(!plan)continue;workspaceCases++;
const html=renderToStaticMarkup(React.createElement(ui.FieldTaskReadingReview,{page,client,actions,product}));check(html.includes('本端任务与交接阅读'),'SSR reader');check((html.match(/data-field-task-unit=/g)||[]).length===plan.allowed.length,'intersection cards');
for(const a of plan.allowed){allowedTotal++;let called=null;check(m.fieldTaskAction(plan,a.unit,(actual,mode)=>called={actual,mode},'result'),'result callback');check(called.actual===a&&called.mode.mode==='result'&&called.mode.definitionOnly,'exact original action result contract');let opened=null;check(m.fieldTaskSource(plan,a.unit,x=>opened=x),'input source');check(typeof opened.reference.pointer==='string'&&opened.content.actualValuesRead===false,'accurate input no values');
for(const field of ['av','code','caller','source']){const copy=structuredClone(a);copy[field]=field==='source'?{...copy.source,sha256:'wrong'}:'wrong';const changed=m.fieldTaskReadingPlan({page,client,actions:actions.map(x=>x.unit===a.unit?copy:x),product});check(!changed.allowed.some(x=>x.unit===a.unit),'reject '+field)}
const changedPage=structuredClone(page);changedPage.actualActions.find(x=>x.unit===a.unit).exposedAsButton=false;check(!m.fieldTaskReadingPlan({page:changedPage,client,actions,product}).allowed.some(x=>x.unit===a.unit),'actual exposure');}
check(!m.fieldTaskAction(plan,'NOT-VISIBLE',()=>{throw Error('bad callback')}),'reject invisible action');check(!m.fieldTaskSource(plan,'NOT-VISIBLE',()=>{throw Error('bad source')}),'reject invisible source');check(m.fieldTaskReadingPlan({page,client,actions,product:{...product,model:{...product.model,sha256:'wrong'}}})===null,'model guard');}
check(rows.every(r=>r.code!=='mold.receiveCustodyTransfer'),'no mobile receiver');check(m.fieldTaskFamilies.find(f=>f.id==='quality').zones.length===5,'five quality zones');let lifecycleCases=0;
for(const client of ['desktop','web','mobile','touch','edge','management'])for(const c of life.terminalLifecycleCases){const d=life.terminalLifecycleSnapshot(c[0],client),html=renderToStaticMarkup(React.createElement(lui.TerminalLifecycleReview,{client,initialCase:c[0]}));lifecycleCases++;check(!d.actualStateRead&&d.actualCapabilityManifest===null&&d.actualOutputResult===null,'no real evidence');check(d.commandsExecuted.length===0&&d.attemptKeysGenerated===0&&!d.actualQueueChanged&&d.offlineFormalAllowlist.length===0,'no execution');check(html.includes('data-terminal-lifecycle-case="'+c[0]+'"'),'SSR lifecycle');d.commandsExecuted.push('mutated');check(life.terminalLifecycleSnapshot(c[0],client).commandsExecuted.length===0,'fresh snapshot');}
check(life.terminalLifecycleSnapshot('missing','desktop')===null,'reject scene');check(life.terminalLifecycleSnapshot('compatible','other')===null,'reject terminal');check(fs.readFileSync('src/FieldTaskReadingReview.jsx','utf8').includes('export function FieldTaskActionReading'),'stable module component');
for(const file of ['src/field-task-reading.js','src/terminal-lifecycle-review.js','src/FieldTaskReadingReview.jsx','src/TerminalLifecycleReview.jsx'])check(!/sessionStorage|localStorage|fetch\(|randomUUID|Date\.now/.test(fs.readFileSync(file,'utf8')),'no storage/network/keys');
console.log(JSON.stringify({passed:true,finiteChecks:checks,taskFamilies:m.fieldTaskFamilies.length,candidateIdentities:86,mobileCandidates:86,touchCandidates:54,workspaceClientCases:workspaceCases,intersectionOccurrences:allowedTotal,lifecycleCases,independentLifecycleScenes:life.terminalLifecycleCases.length,configFile:false,hmr:false,noDiscovery:true,browserExecuted:false,buildExecuted:false},null,2));
}finally{await server.close()}
