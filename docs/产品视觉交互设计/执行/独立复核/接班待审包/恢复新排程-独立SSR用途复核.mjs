import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {initialRemainderState,remainderReducer} from '../../../交互原型/src/domains/productionRemainder/remainderModel.js';
import {readRecoveryHandoff} from '../../../交互原型/src/shared/recoveryTaskRead.js';
import {initialRecoveryPlanning,recoveryPlanningCommand as run} from '../../../交互原型/src/shared/recoveryPlanningModel.js';
const app=fileURLToPath(new URL('../../../交互原型/',import.meta.url)),req=createRequire(path.join(app,'package.json'));
const {build}=req('./node_modules/.pnpm/esbuild@0.25.12/node_modules/esbuild/lib/main.js');
const approval=JSON.parse(fs.readFileSync(path.join(app,'src/shared/recoveryPlanningApproval.json')));
let r=initialRemainderState();for(const e of [{type:'select',id:'reopen'},{type:'read'},{type:'ack',value:true},{type:'submit'}])r=remainderReducer(r,e);
const handoff=readRecoveryHandoff(r.cases.reopen).value;
const start=initialRecoveryPlanning(handoff),frozen=await run(start,'freeze'),simulated=await run(frozen,'simulate');simulated.role='executor';
const released=await run(simulated,'release',approval),unknown=await run(simulated,'releaseUnknown',approval),reader=await run({...released,role:'reader'},'readAssignments');
const b=await build({stdin:{contents:"export {default as Workspace} from './src/shared/RecoveryPlanningWorkspace.jsx';",resolveDir:app,loader:'jsx'},bundle:true,write:false,format:'cjs',platform:'node',external:['react','react-dom','react-dom/server'],loader:{'.css':'empty'},plugins:[{name:'isolated-task-context',setup(p){p.onLoad({filter:/TaskJourney\.jsx$/},()=>({contents:'export const useTaskJourney=()=>globalThis.__auditRecoveryJourney;',loader:'jsx'}));}}]});
assert.equal(b.warnings.length,0);const m={exports:{}};new Function('module','exports','require',b.outputFiles[0].text)(m,m.exports,req);
const React=req('react'),{renderToString}=req('react-dom/server');
const cases=[['no-handoff',null,null],['handoff-loading',handoff,null],['initial',handoff,start],['frozen',handoff,frozen],['simulated',handoff,simulated],['released',handoff,released],['read',handoff,reader],['unknown',handoff,unknown],['revoked',handoff,{...released,current:{...released.current,access:false}}]];
for(const[name,h,planning]of cases){globalThis.__auditRecoveryJourney={handoff:h,planning,setPlanning:()=>{}};const html=renderToString(React.createElement(m.exports.Workspace));
 if(name==='no-handoff')assert(html.includes('先取得同一恢复结果'));
 else if(name==='handoff-loading')assert(html.includes('正在读取本次新意图'));
 else if(name==='unknown'){assert(html.includes('本次采纳结果待核'));assert(!html.includes('DEMO-RECOVERY5-ASSIGNMENT-1'));assert(!html.includes('本次已采纳5支'));}
 else if(name==='revoked'){assert(html.includes('当前范围不可读取'));for(const text of ['DEMO-RECOVERY5','陆正','林舟','方衡','林舟','原R及真实'])assert(!html.includes(text));}
 else{assert(html.includes('把本次5支排成3支与2支'));if(name==='released'||name==='read')assert(html.includes('本次已采纳5支'));if(name==='read')assert(html.replaceAll('<!-- -->','').includes('安排1'));}
 console.log(name,html.length,'characters');
}
console.log('9 isolated planning SSR branches passed; zero bundle warnings. No browser, effect/lifecycle or focus/layout validation.');
