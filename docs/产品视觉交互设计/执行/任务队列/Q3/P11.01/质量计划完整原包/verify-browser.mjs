import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {digest,bodyProjection} from '../../../../../交互原型/src/domains/inspectionStandards/planCodec.js';
import {payloadIssues} from '../../../../../交互原型/src/domains/inspectionStandards/planSchema.js';
const here=path.dirname(fileURLToPath(import.meta.url));
const records=JSON.parse(fs.readFileSync(path.join(here,'browser-actual-BR.json'))).records;
const results=[];
function check(name,fn){try{fn();results.push({name,passed:true});}catch(e){results.push({name,passed:false,error:e.message});}}
const result=r=>r.R.result.nativeResult.nativeResponse.result;
for(const r of records){
 const p=r.B.business.business.payload,rr=result(r),ss=p.groups[0].standards;
 check(r.kind+' actual payload finite source schema',()=>assert.deepEqual(payloadIssues(r.kind,p),[]));
 check(r.kind+' exact typed values and group counts',()=>{assert.equal(ss.length,10);assert.equal(ss[4].expectedText,'');assert.equal(ss[7].expectedBoolean,false);assert.equal(ss[7].required,false);assert.equal(ss[2].upperLimit,'99999999999999.999999');assert.equal(rr.groupCount,2);assert.equal(rr.inspectGroupCount,1);assert.equal(rr.exemptGroupCount,1);});
 check(r.kind+' full body digest and response',()=>{assert.equal(rr.contentDigest,digest(bodyProjection(p)));assert.equal(rr.state,'draft');assert.equal(rr.bodyContractCode,'engineering.quality.workflow-set.4');assert.equal(rr.qualityStructureKind,'workflow_plan_set');assert.equal(rr.contentContractCode,'engineering.quality.workflow-set.4');assert.equal(r.R.status,'completed');});
}
check('same owner original revise keeps old digest and increments actual draft',()=>{const[a,b]=records;assert.equal(b.B.business.business.payload.contentDigest,result(a).contentDigest);assert.notEqual(result(b).contentDigest,result(a).contentDigest);assert.equal(result(a).draftVersion,'1');assert.equal(result(b).draftVersion,'2');assert.equal(result(a).draftId,result(b).draftId);assert.notEqual(result(a).draftRevisionId,result(b).draftRevisionId);assert.equal(b.B.business.business.payload.draft.expectedVersion,'1');assert.equal(b.B.idempotencyKey.replace(/-2$/,''),a.B.idempotencyKey.replace(/-1$/,''));});
check('unknown and notfound retain v1 and exact key, revoke hides original body',()=>{for(const file of ['browser-revise-unknown.ax.txt','browser-revise-notfound.ax.txt']){const s=fs.readFileSync(path.join(here,file),'utf8');assert(s.includes('本地已确认稿： v1'));assert(s.includes(records[1].B.idempotencyKey));assert(!s.includes('"draftVersion": "2"'));}const revoked=fs.readFileSync(path.join(here,'browser-revise-revoked.ax.txt'),'utf8');assert(revoked.includes(records[1].B.idempotencyKey));assert(!revoked.includes('mes.logical-replay.design.428.1'));assert(!revoked.includes('STD-1'));});
check('publish remains explicitly incomplete with no invented successful result',()=>{const s=fs.readFileSync(path.join(here,'browser-publish-incomplete.ax.txt'),'utf8');assert(s.includes('发布尚缺独立准入原件'));assert(s.includes('不生成report/approval占位UUID或成功R'));assert(!s.includes('"qualityPlanRevisionId"'));});
fs.writeFileSync(path.join(here,'browser-verification.json'),JSON.stringify({scope:'实际AX两原包的有限验证；不代完整Schema引擎、发布、六实机或整原子波验收',results},null,2)+'\n');
console.log(JSON.stringify({passed:results.filter(x=>x.passed).length,total:results.length,failed:results.filter(x=>!x.passed)},null,2));
if(results.some(x=>!x.passed))process.exitCode=1;
