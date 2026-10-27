import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const root=process.cwd();
const dir=resolve(root,'docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/Q4/P12.01-首段独立核查');
const m=await import(pathToFileURL(resolve(root,'docs/产品视觉交互设计/交互原型/src/domains/procurement/requestDraftModel.js')));
const rows=[];const run=(name,fn)=>{try{fn();rows.push({name,passed:true});}catch(e){rows.push({name,passed:false,error:e.message});}};
const local=s=>m.saveLocal(s,{key:'Q4-INDEPENDENT-K1'});
const pending=()=>m.saveLocal(m.initialState(),{scenario:'lost',key:'Q4-INDEPENDENT-UNKNOWN-K1'});
run('三行两工单与维修行独立，不合并量纲',()=>{const b=m.bodyFromForm(m.initialState());assert.equal(b.lines.length,3);assert.notEqual(b.lines[0].productionOrder.id,b.lines[1].productionOrder.id);assert.equal(Object.hasOwn(b.lines[2],'productionOrder'),false);assert.notEqual(b.lines[0].quantity.uomId,b.lines[2].quantity.uomId);});
run('超过安全整数的引用版本按原字符串保留',()=>{const b=m.bodyFromForm(m.initialState());assert.equal(b.site.expectedVersion,'9007199254740993');assert.equal(b.lines[1].productionOrder.expectedVersion,'9007199254740995');});
run('定点最后微位和上界不丢精度',()=>{assert.equal(m.scaled('60.000001')+m.scaled('40.000002'),100000003n);assert.equal(m.scaled('99999999999999.999999'),99999999999999999999n);for(const v of ['1e3','-1','1.0000001','100000000000000'])assert.throws(()=>m.scaled(v));});
run('空参考价格与显式0有区别',()=>{const s=m.initialState();assert.equal(Object.hasOwn(m.bodyFromForm(s).lines[1],'requestedUnitPrice'),false);s.lines[1].price='0';s.lines[1].priceUomId=s.lines[1].uomId;assert.deepEqual(m.validate(s),[]);assert.equal(m.bodyFromForm(s).lines[1].requestedUnitPrice,'0');});
run('真实日期拒归一化坏日期，接受闰日',()=>{const s=m.initialState();s.businessDate='2026-02-30';assert.ok(m.validate(s).length);s.businessDate='2028-02-29';assert.deepEqual(m.validate(s),[]);});
run('128本地行键边界与2000原因码点边界',()=>{const s=m.initialState();s.lines[0].clientLineKey='😀'.repeat(128);s.reason='😀'.repeat(2000);assert.deepEqual(m.validate(s),[]);s.lines[0].clientLineKey+='😀';assert.ok(m.validate(s).length);});
run('完整正文摘要由独立Node crypto重算一致',()=>{const r=local(m.initialState()).saved[0];assert.equal(r.contentDigest,createHash('sha256').update(m.canonical(r.body),'utf8').digest('hex'));assert.equal(r.kind,'local-author-record-not-contract-R');assert.equal(r.formalObjectsCreated,false);});
run('原因及businessDate变化均dirty，正文摘要保持本来职责',()=>{const s=local(m.initialState());for(const update of [{reason:'另一原因'},{businessDate:'2026-10-28'},{requestedOn:'2026-10-28'}])assert.equal(m.hasUnsaved({...s,...update}),true);});
run('普通完整修订保旧字节和当前头，旧expectedVersion不保存',()=>{const s=local(m.initialState());const old=JSON.stringify(s.saved[0]);s.lines[0].quantity='61.000001';const t=m.saveLocal(s,{key:'Q4-INDEPENDENT-K2',expectedVersion:'1'});assert.equal(t.saved.length,2);assert.equal(JSON.stringify(t.saved[0]),old);assert.equal(t.saved[1].draftId,t.saved[0].draftId);assert.equal(t.saved[1].business.payload.draft.expectedVersion,'1');const bad=m.saveLocal(t,{key:'OLD-HEAD',expectedVersion:'1'});assert.equal(bad.saved.length,2);});
run('提交未伪造report/binding或submitted',()=>{const s=local(m.initialState());const reasons=m.submitReadiness(s).join(' ');assert.match(reasons,/校验报告/);assert.match(reasons,/approval_binding_id/);assert.equal(Object.hasOwn(s.saved[0].business.payload,'validationReportId'),false);});
run('missing/stale/conflict/offline/denied仅阻本地保存',()=>{for(const scenario of ['missing','stale','conflict','offline','denied'])assert.equal(m.saveLocal(m.initialState(),{scenario}).saved.length,0);});
run('合法unknown保原记录且查询不生成新版本，重复查询不追加',()=>{const s=pending();const before=JSON.stringify(s.pending.record);const q=m.queryOriginal(s);assert.equal(q.saved.length,1);assert.equal(JSON.stringify(q.saved[0]),before);assert.equal(q.pending,null);assert.equal(m.queryOriginal(q).saved.length,1);});
run('未知期间第二保存及撤读查询保持原包',()=>{const s=pending();const p=JSON.stringify(s.pending);assert.equal(JSON.stringify(m.saveLocal(s,{key:'NEW'}).pending),p);assert.equal(JSON.stringify(m.queryOriginal(s,false).pending),p);});
for(const [name,mutate] of [
 ['pending原键被替换',p=>{p.key='OTHER-ORIGINAL-KEY';}],
 ['pending原动作被替换',p=>{p.action='revise';}],
 ['pending原business被替换',p=>{p.business.reason='其它原意图';}],
 ['record正文被替换但摘要不变',p=>{p.record.body.lines[0].quantity='999';}],
 ['record身份被替换',p=>{p.record.identity={...m.identities.revise};}],
])run('原包一致性：'+name+'应保unknown不接受',()=>{const s=m.copy(pending());mutate(s.pending);const q=m.queryOriginal(s);assert.ok(q.pending,'损坏原包不应清除pending');assert.equal(q.saved.length,0,'损坏原包不应成为已保存历史');});
const pins=JSON.parse(readFileSync(resolve(dir,'首审源与依赖SHA.json'),'utf8'));
const stable=pins.map(p=>({...p,afterSha256:createHash('sha256').update(readFileSync(resolve(root,p.path))).digest('hex')}));
const output={scope:'P12.01本地作者有限段；不将本地记录当477完整R，不要求补造报告或批准。受控原包变异不声称普通UI或真实服务越权。',passed:rows.filter(x=>x.passed).length,failed:rows.filter(x=>!x.passed).length,checks:rows,sourceStable:stable.every(x=>x.sha256===x.afterSha256),sources:stable};
writeFileSync(resolve(dir,process.argv[2] || '独立局部语义复跑.json'),JSON.stringify(output,null,2)+'\n');console.log(JSON.stringify({passed:output.passed,failed:output.failed,sourceStable:output.sourceStable}));process.exitCode=output.failed?1:0;
