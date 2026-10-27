import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const app=fileURLToPath(new URL('../../../交互原型/',import.meta.url));
const req=createRequire(path.join(app,'package.json')),{build}=req('./node_modules/.pnpm/esbuild@0.25.12/node_modules/esbuild/lib/main.js');
const b=await build({stdin:{contents:"export * from './src/domains/improvementCases/caseModel.js';export {ACTORS,ORIGINAL} from './src/domains/improvementCases/caseFixtures.js';export {CASE_IDENTITIES} from './src/domains/improvementCases/caseIdentities.js';",resolveDir:app,loader:'js'},bundle:true,write:false,format:'cjs',platform:'node'});
const mod={exports:{}};new Function('module','exports','require',b.outputFiles[0].text)(mod,mod.exports,req);const M=mod.exports;
let assertions=0;const check=(actual,expected,message)=>{assert.deepEqual(actual,expected,message);assertions++;};
const initial=(id='CASE-P',actor='coordinator')=>({...M.initialState(),selected:id,actor});
const run=(s,a)=>{const r=M.runAction(s,a);check(r.cases[r.selected].history.length,s.cases[s.selected].history.length+1,r.message);return r;};
const unresolved=(s,a)=>M.runAction(s,a,{unknown:true});
const ready=()=>{let s=run(initial(),'publishPlan');s=run(s,'offerResponsibility');s.actor='owner';s=run(s,'acceptResponsibility');for(const measure of ['M1','M2','M3']){s.form.measure=measure;s=run(s,'submitMeasureResult');if(measure==='M1')s=run(s,'linkDomainResult');}return run(s,'recordMetricComparison');};
const badOriginal=(p)=>{let s=ready();p(s.cases[s.selected]);const r=M.runAction(s,'submitForVerification');check(r.cases,s.cases,'损坏关联不出生验证输入');};
for(const field of Object.keys(M.ORIGINAL))badOriginal(c=>c.links[0].original[field]='BROKEN-'+field);
for(const field of ['plan','measure','result'])badOriginal(c=>c.links[0][field]='OTHER');
badOriginal(c=>delete c.links[0].id);badOriginal(c=>{delete c.results[0].id;delete c.links[0].result;});badOriginal(c=>delete c.links[0].original);badOriginal(c=>c.links[0].validity='effective_but_untrusted');
for(const mutate of [p=>p.key='OTHER',p=>p.command='improvement.close',p=>p.unit='OTHER',p=>p.av='OTHER',p=>p.caller='OTHER',p=>p.actor='owner',p=>p.employee='OTHER',p=>p.taskId='OTHER',p=>p.taskVersion++,p=>p.taskCycle++,p=>p.form.objective='OTHER',p=>p.fingerprint='0',p=>p.packet.after.title='OTHER',p=>p.packet.record.key='OTHER',p=>p.packet.request.input.reason='OTHER',p=>delete p.packet,p=>delete p.seal,p=>{p.packet.after.title='OTHER';p.seal='MGT02-SYNTHETIC-ATTEMPT-FAKE-'+M.digest(p.packet);p.fingerprint=M.digest(p.packet.request);}]){
 const s=unresolved(initial(),'publishPlan');mutate(s.cases[s.selected].pending);const r=M.resolveOriginal(s);check(r.cases,s.cases,'损坏原请求/包/自签seal必须保原unknown');
}
// Revoking a write function is not revoking read access: original close remains readable.
{
 let s=initial('CASE-C');s.form.reason='三项措施及独立验证已核齐';s=unresolved(s,'close');const key=s.cases[s.selected].pending.key,functions=M.ACTORS.coordinator.functions;
 try{M.ACTORS.coordinator.functions=[];s.environment='reversed';s.form.reason='今天新表单';const r=M.resolveOriginal(s);check(r.cases[s.selected].state,'closed');check(r.cases[s.selected].history.at(-1).key,key);check(r.cases[s.selected].receipts.at(-1).key,key);check(r.form.reason,'今天新表单');check(r.environment,'reversed');const again=M.resolveOriginal(r);check(again.cases,r.cases,'二次查询不追加、不执行');}finally{M.ACTORS.coordinator.functions=functions;}
}
{
 let s=unresolved(initial(),'publishPlan');const c=s.cases[s.selected];c.version=19;c.cycle=2;c.state='active';c.plan='LATER-PLAN';c.title='后来标题';c.reviewRequired=true;c.reviewReason='后来真实事件';const expected=M.clone(c);delete expected.pending;const key=c.pending.key,r=M.resolveOriginal(s),after=r.cases[s.selected];
 check(after.pending,null);for(const field of ['version','cycle','state','plan','title','reviewRequired','reviewReason'])check(after[field],expected[field]);check(after.history.at(-1).key,key);check(after.receipts.at(-1).key,key);check(after.history.at(-1).state,'registered','原发布回执状态独立于当前active头');
}
// A same-employee alternate account really has verification duty in the UI
// preview, so rejection must come from independence, not a missing function.
check(M.ACTORS.ownerAlt.employee,M.ACTORS.owner.employee);
check(M.ACTORS.ownerAlt.functions.includes('verify'),true);
check(M.ACTORS.ownerAlt.label.includes('兼有验证职责'),true);
{const s=run(ready(),'submitForVerification');s.actor='ownerAlt';const r=M.runAction(s,'verify');check(r.cases,s.cases);check(r.message.includes('换账号无效'),true);check(r.message.includes('没有此项办理职责'),false);}
// Each of the fifteen legal actions resolves the retained validated result,
// rather than recreating the action. Compare its complete case to a known result.
const actionInputs=[];
actionInputs.push(['register',initial('NEW')]);
actionInputs.push(['createPlanDraft',initial('CASE-X')]);
actionInputs.push(['revisePlanDraft',initial()]);
actionInputs.push(['publishPlan',initial()]);
let offered=run(initial(),'publishPlan');actionInputs.push(['offerResponsibility',offered]);offered=run(offered,'offerResponsibility');offered.actor='owner';
actionInputs.push(['acceptResponsibility',M.clone(offered)],['declineResponsibility',M.clone(offered)]);
let active=run(M.clone(offered),'acceptResponsibility');actionInputs.push(['submitMeasureResult',M.clone(active)]);
active=run(active,'submitMeasureResult');actionInputs.push(['linkDomainResult',active]);
actionInputs.push(['recordMetricComparison',initial('CASE-X','owner')]);
const complete=ready();actionInputs.push(['submitForVerification',complete]);const waiting=run(complete,'submitForVerification');waiting.actor='verifier';actionInputs.push(['verify',waiting]);
for(const [action,id,reason] of [['close','CASE-C','三项措施及独立验证已核齐'],['cancel','CASE-X','范围调整，未完义务移交车次管理岗'],['reopen','CASE-R','复发，按新周期重新验证']]){const s=initial(id);s.form.reason=reason;actionInputs.push([action,s]);}
check(actionInputs.length,15);
for(const [action,state]of actionInputs){const direct=run(state,action),pending=unresolved(state,action);assert(pending.cases[pending.selected].pending,pending.message);const restored=M.resolveOriginal(pending),c=M.clone(restored.cases[restored.selected]);delete c.resolvedOriginalKey;check(c,direct.cases[direct.selected],action+'恢复须与当时合法结果完整一致');}
// Previously successful replay identities are exactly the selected fifteen, no invented action.
check(Object.keys(M.CASE_IDENTITIES).sort(),[...M.COMMANDS].sort());
for(const action of M.COMMANDS)check(M.CASE_IDENTITIES[action].command,'improvement.'+action);
console.log(JSON.stringify({ok:true,assertions,scope:'原键/准确身份/独立seal/冻结validated包/原头与今天头/完整ORIGINAL及plan-measure-result链；非服务签名、浏览器或根验'},null,2));
