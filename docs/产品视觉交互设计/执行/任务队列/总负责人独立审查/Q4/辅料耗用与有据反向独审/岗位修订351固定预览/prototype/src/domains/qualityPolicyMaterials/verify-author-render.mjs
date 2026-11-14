import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
const here=path.dirname(fileURLToPath(import.meta.url)),req=createRequire(path.resolve(here,'../../../package.json'));
const {build}=req('./node_modules/.pnpm/esbuild@0.25.12/node_modules/esbuild/lib/main.js');
const b=await build({stdin:{contents:"export*as M from './materialModel.js';export {default as Workspace,QualityPolicyMaterialsView as View} from './QualityPolicyMaterialsWorkspace.jsx';export {WorkspaceSessionProvider as Provider} from '../../shared/WorkspaceSession.jsx';export {default as React} from 'react';export {renderToStaticMarkup as render} from 'react-dom/server';",resolveDir:here,loader:'jsx'},bundle:true,write:false,platform:'node',format:'cjs',loader:{'.css':'empty'}});
const mod={exports:{}};new Function('module','exports','require',b.outputFiles[0].text)(mod,mod.exports,req);
const {M,Workspace,View,Provider,React:R,render}=mod.exports,results=[];
const draw=s=>render(R.createElement(Provider,null,R.createElement(View,{state:s,dispatch:()=>{}}))),act=(s,type,rest={})=>M.materialReducer(s,{type,...rest});
async function check(name,fn){try{await fn();results.push({name,passed:true});}catch(e){results.push({name,passed:false,error:e.message});}}
await check('real default Workspace with Provider initially has no invented saved result',()=>{const h=render(R.createElement(Provider,null,R.createElement(Workspace)));assert(h.includes('质量完整材料'));assert(!h.includes('receiptId'));});
for(const family of M.FAMILIES){let s=M.initialMaterialState();if(s.selected!==family)s=act(s,'SELECT_FAMILY',{family});s=act(s,'INSTALL_SOURCES',{prepared:await M.prepareSources(s)});
 await check(family+' full actual typed form and identifiable evidence',()=>{const h=draw(s);assert(h.includes('完整材料内容'));assert(h.includes('适用范围'));assert(h.includes(family==='qualityObligation'?'企业检验义务原文':'免检政策参数编制原文'));assert(!h.includes('maxlength="2000"'));});
 await check(family+' inline confirmation is a region',()=>{s=act(s,'OPEN_CONFIRM');const h=draw(s);assert(h.includes('role="region"'));assert(h.includes('tabindex="-1"'));assert(!h.includes('aria-modal'));s=act(s,'ACK',{value:true});s=act(s,'SAVE');assert.equal(M.current(s).history.length,1);});
 await check(family+' known result read-only after write lost',()=>{s=act(s,'WRITE_PERMISSION',{value:false});const h=draw(s);assert(h.includes(M.current(s).history[0].response.receipt.receiptId));assert(M.readCurrentMaterial(s).readable);s=act(s,'WRITE_PERMISSION',{value:true});});
 await check(family+' pending headline keeps last confirmed history, not future receipt',()=>{s=act(s,'CONTINUE_REVISION');s=act(s,'OPEN_CONFIRM');s=act(s,'ACK',{value:true});s=act(s,'SAVE_UNKNOWN');const h=draw(s);assert(h.includes('当前原结果未知'));assert(h.includes('最后已确认第1版'));assert.equal(M.current(s).history.length,1);});
 await check(family+' read denied and caller clone conceal original receipt',()=>{const receipt=M.current(s).history[0].response.receipt.receiptId,old=s;s=act(s,'READ_PERMISSION',{value:false});assert(!draw(s).includes(receipt));assert(!draw(old).includes(receipt));assert(!draw(JSON.parse(JSON.stringify(old))).includes(receipt));s=act(s,'READ_PERMISSION',{value:true});assert(draw(s).includes(receipt));});
}
const report={kind:'AUTHOR_RENDER_SSR_NOT_CLIENT_FOCUS_OR_STRICTMODE',total:results.length,passed:results.filter(x=>x.passed).length,failed:results.filter(x=>!x.passed).length,results};
console.log(JSON.stringify(report,null,2));if(process.argv.includes('--save'))fs.writeFileSync(path.resolve(here,'../../../../领域/质量/政策组合接续/QPOL-AUTHOR-ROOT-1作者呈现最终证据.json'),JSON.stringify(report,null,2)+'\n');assert.equal(report.failed,0);
