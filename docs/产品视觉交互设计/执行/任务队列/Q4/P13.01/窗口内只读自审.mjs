// 只读导入在制域模型；全部操作仅限独立Node进程的合成状态，不接触浏览器或活源。
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import * as m from '../../../../交互原型/src/domains/subcontracting/subcontractDraftModel.js';
const results=[];
function test(name,fn){try{fn();results.push({name,pass:true});}catch(e){results.push({name,pass:false,error:e.message});}}
const init=()=>m.subcontractDraftInitial();
const edit=(s,values)=>({...s,form:{...s.form,...values}});
const raw=JSON.parse(readFileSync(new URL('./工序草稿三动作原节点.json',import.meta.url),'utf8'));
const create=raw.originalDefinitions['business.AV458-eb3096133eeba72d1c09'].properties.payload;
test('完整19字段与原475一致，不夹计划/实物/质量字段',()=>{
 const b=m.subcontractDraftPayload(init());assert.deepEqual(Object.keys(b).sort(),create.required.slice().sort());
 assert.equal(b.workOperation.expectedVersion,'9007199254740993');
 assert(new RegExp(create.properties.quantity.properties.value.pattern).test('80.000001'));
 assert(new RegExp(create.properties.unitPrice.oneOf[0].pattern).test('12.5000'));
 assert(new RegExp(create.properties.taxRate.oneOf[0].pattern).test('0.130000'));
});
test('三案共同承诺80/50/30，不把实物40或可用30当额度',()=>{
 assert.deepEqual(Object.keys(m.subcontractDraftCases).map(k=>m.subcontractDecimal(m.subcontractDraftBudget(m.subcontractDraftInitial(k)).remaining)),['80','50','30']);
 assert.equal(m.subcontractDraftSource(init()).physical,null);
});
test('kg↔t固定精确换算边界且不截小数',()=>{
 const s=init();assert.equal(m.subcontractDraftErrors(edit(s,{quantity:'0.080000',quantityUomId:m.subcontractDraftUnits.t})).length,0);
 assert(m.subcontractDraftErrors(edit(s,{quantity:'0.080001',quantityUomId:m.subcontractDraftUnits.t})).length>0);
 assert(m.subcontractDraftErrors(edit(s,{quantity:'80.0000001'})).length>0);
});
test('待价NULL不同零价，保留输入且禁止隐式价税',()=>{
 const s=edit(init(),{priceState:'pending',unitPrice:'12.5000',taxRate:'0.130000'}),b=m.subcontractDraftPayload(s);
 assert.equal(b.unitPrice,null);assert.equal(b.taxRate,null);assert.equal(s.form.unitPrice,'12.5000');
 assert.equal(m.subcontractDraftErrors(edit(init(),{unitPrice:'0'})).length,0);
 assert(m.subcontractDraftWarnings(edit(init(),{unitPrice:'0'})).some(x=>x.includes('免费政策')));
});
test('半开协议日期与真实日历，不把交期当发料',()=>{
 assert(m.subcontractDraftErrors(edit(init(),{businessDate:'2026-12-31'})).length>0);
 assert(m.subcontractDraftErrors(edit(init(),{dueOn:'2026-02-30'})).length>0);
});
test('相同输入对象重复评价只出一个本地头',()=>{
 const s=init(),options={nonce:'review-cache'},a=m.saveSubcontractDraft(s,options),b=m.saveSubcontractDraft(s,options);
 assert.deepEqual(a,b);assert.equal(a.history.length,1);
});
test('原v1旧state不能另造第二v1或覆盖私有头',()=>{
 const s=init(),a=m.saveSubcontractDraft(s,{nonce:'review-head'}),b=m.saveSubcontractDraft({...s},{nonce:'review-stale'});
 assert.equal(a.history.length,1);assert.equal(b.history.length,0);assert.match(b.notice,/当前头/);
});
test('无语义变化保存应保持v1而不创建修订',()=>{
 const a=m.saveSubcontractDraft(init(),{nonce:'review-unchanged-1'}),b=m.saveSubcontractDraft(a,{nonce:'review-unchanged-2'});
 assert.equal(b.history.length,1);assert.match(b.notice,/未变/);
});
test('已修订v2无变化不应反复生成v3',()=>{
 const a=m.saveSubcontractDraft(init(),{nonce:'review-v1'}),b=m.saveSubcontractDraft(edit(a,{reason:'本次变更交期说明'}),{nonce:'review-v2'}),c=m.saveSubcontractDraft(b,{nonce:'review-v3'});
 assert.equal(b.history.at(-1).version,'2');assert.equal(c.history.length,2);
});
test('unknown→撤读不能查询，恢复只读同原键且不重复写',()=>{
 let s=m.saveSubcontractDraft(init(),{nonce:'review-lost',lost:true});assert.equal(s.pending.key,'Q4-SUB-LOCAL-review-lost');
 s=m.setSubcontractDraftCondition(s,'denied');const denied=m.readSubcontractDraftOriginal(s);assert(denied.pending);assert.equal(denied.history.length,0);
 s=m.setSubcontractDraftCondition(denied,'ready');const a=m.readSubcontractDraftOriginal(s),b=m.readSubcontractDraftOriginal(s);
 assert.deepEqual(a,b);assert.equal(a.pending,null);assert.equal(a.history[0].key,'Q4-SUB-LOCAL-review-lost');
});
test('P1原包不能清除当前P2未知保存',()=>{
 const p1=m.saveSubcontractDraft(init(),{nonce:'review-p1',lost:true});let s=m.readSubcontractDraftOriginal(p1);
 s=m.saveSubcontractDraft(edit(s,{reason:'第二完整修订'}),{nonce:'review-p2',lost:true});
 const forged={...s,pending:p1.pending};assert.match(m.readSubcontractDraftOriginal(forged).notice,/当前头/);
 const real=m.readSubcontractDraftOriginal(s);assert.equal(real.history.length,2);assert.equal(real.history[1].key,'Q4-SUB-LOCAL-review-p2');
});
test('私有owner缺失不根据公开pending重新建依据',()=>{
 const s=m.saveSubcontractDraft(init(),{nonce:'review-owner',lost:true}),foreign={...s,localOwnerId:'not-the-owner'};
 assert.equal(m.subcontractDraftAccess(foreign).hasOwner,false);assert.deepEqual(m.readSubcontractDraftOriginal(foreign).pending,s.pending);
});
test('固定旧工程不自动换最新规格；签发保真实前置缺项',()=>{
 let s=m.subcontractDraftInitial('engineering');const x=m.subcontractDraftSource(s);assert.notEqual(x.fixedSpecRevisionId,x.latestPublishedSpecRevisionId);
 s=m.saveSubcontractDraft(s,{nonce:'review-fixed'});assert(m.subcontractReleaseGaps(s).some(x=>x.includes('工程')));
 assert(m.subcontractReleaseGaps(s).some(x=>x.includes('477 R')));assert.equal(s.history[0].effects.inventory,false);
});
test('改原因/日期dirty，完整输入摘要有独立SHA',()=>{
 const a=m.saveSubcontractDraft(init(),{nonce:'review-digest'});assert(m.subcontractReleaseGaps(edit(a,{reason:'只改原因'})).some(x=>x.includes('未保存')));
 const canon=x=>Array.isArray(x)?'['+x.map(canon).join(',')+']':x&&typeof x==='object'?'{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canon(x[k])).join(',')+'}':JSON.stringify(x);
 assert.equal(a.history[0].fullInputDigest,createHash('sha256').update(canon(a.history[0].material),'utf8').digest('hex'));
});
const model=new URL('../../../../交互原型/src/domains/subcontracting/subcontractDraftModel.js',import.meta.url);
const output={scope:'P13.01在制模型自审，不是验收；窗口内不改活源/候选/浏览器',modelSha256:createHash('sha256').update(readFileSync(model)).digest('hex'),pass:results.filter(x=>x.pass).length,fail:results.filter(x=>!x.pass).length,results};
writeFileSync(new URL('./窗口内只读自审结果.json',import.meta.url),JSON.stringify(output,null,2)+'\n');
console.log(JSON.stringify(output,null,2));
