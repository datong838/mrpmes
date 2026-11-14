import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const here=new URL('./',import.meta.url),read=name=>JSON.parse(fs.readFileSync(new URL(name,here),'utf8'));
const prefix=process.argv[2]||'工序解释浏览器';assert.ok(['工序解释浏览器','工序解释修复浏览器'].includes(prefix));
const before=read(prefix+'原记录-准备解释前后同第1版.json'),after=read(prefix+'原记录-解释与撤读恢复后同第1版.json');
assert.deepEqual(after,before,'explanation and revocation do not alter original B/R/head');
assert.equal(before.head.version,'1');
const canonical=x=>x===null||typeof x!=='object'?JSON.stringify(x):Array.isArray(x)?'['+x.map(canonical).join(',')+']':'{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canonical(x[k])).join(',')+'}';
const hash=x=>createHash('sha256').update(canonical(x)).digest('hex');
assert.equal(before.head.digest,hash(before.head.body));
assert.equal(before.locator.requestDigest,hash({logical:before.input.logicalBusiness509,idempotencyKey:before.locator.key}));
const files=['-初次受限上下文.json','-未保存修改受限上下文.json','-恢复读权仍失写上下文.json'].map(s=>prefix+s);
const contexts=files.map(read),privateValues=[before.head.id,before.head.revision,before.head.digest,before.nativeResponse.receipt.receiptId,before.locator.key,before.locator.requestDigest,before.nativeResponse.receipt.affectedObjects[0].objectKey.tenant_id,...Object.values(before.sourceSnapshot).map(x=>x.original.id)];
for(const context of contexts){
 assert.deepEqual(Object.keys(context).sort(),['purpose','dataOrigin','draft','definition','sourceState','publication','knowledgeRetrieval','aiService'].sort());
 assert.deepEqual(Object.keys(context.definition).sort(),['code','name','categoryCode','inventoryNormalization'].sort());
 assert.deepEqual(Object.keys(context.draft).sort(),['version','hasUnsavedChanges','state'].sort());
 assert.equal(context.purpose,'explain_draft');assert.equal(context.publication,'not_proven');assert.equal(context.aiService,'not_connected');assert.equal(context.knowledgeRetrieval,'not_connected');
 assert.equal(context.definition.inventoryNormalization.expectedVersion,'9007199254740993');
 for(const value of privateValues)assert.equal(JSON.stringify(context).includes(value),false,'no private/source/receipt identity');
}
assert.equal(contexts[0].draft.hasUnsavedChanges,false);assert.equal(contexts[1].draft.hasUnsavedChanges,true);assert.notEqual(contexts[0].definition.name,contexts[1].definition.name);assert.deepEqual(contexts[2],contexts[1]);
const dom=read(prefix+'DOM状态核对.json');
for(const event of ['input_changed','source_stale','source_restored_old_view_not_revived']){const x=dom.find(d=>d.event===event);assert.equal(x.contextVisible,false);assert.match(x.guidance,/旧解释已停用/);}
assert.equal(dom.find(d=>d.event==='reader_revoked').guidanceVisible,false);
assert.equal(dom.find(d=>d.event==='reader_restored_writer_denied_before_prepare').contextVisible,false);
const readOnly=dom.find(d=>d.event==='read_only_explanation');assert.equal(readOnly.saveDisabled,true);assert.equal(readOnly.historyVersionButtons.length,1);
for(const event of ['actual_target_output_applicability','cutting_output_applicability']){const x=dom.find(d=>d.event===event);assert.match(x.text,/本稿粒度不适用/);assert.match(x.text,/没有生成报表行/);}
if(prefix==='工序解释修复浏览器'){const aba=dom.find(x=>x.event==='input_restored_old_token_not_revived');assert.equal(aba.contextVisible,false);assert.match(aba.guidance,/旧解释已停用/);}
const result={scope:'actual DOM explanations and unchanged local draft record; no enterprise article/AI invocation/formal output/six-client acceptance',contextsChecked:3,privateValuesExcluded:privateValues.length,originalUnchanged:true,inputAndSourceInvalidation:true,inputRestoreNoRevivalChecked:prefix==='工序解释修复浏览器',currentReadRevocation:true,readerRestoreDoesNotRestoreWriter:true,outputGrainsSeparated:true,passed:true};
fs.writeFileSync(new URL(prefix+'实际有限核查.json',here),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result,null,2));
