import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import * as m from '../../../../../交互原型/src/domains/subcontracting/subcontractDraftModel.js';
const results=[],edit=(s,v)=>({...s,form:{...s.form,...v}}),initial=k=>m.subcontractDraftInitial(k);
const test=(name,fn)=>{try{fn();results.push({name,pass:true});}catch(e){results.push({name,pass:false,error:e.stack});}};
const nodes=JSON.parse(readFileSync(new URL('../工序草稿三动作原节点.json',import.meta.url),'utf8')).originalDefinitions;
const create=nodes['business.AV458-eb3096133eeba72d1c09'].properties.payload;
const revise=nodes['business.AV458-9f4b9a0af5ae1eac7749'].properties.payload;
test('全部24具名案例完整19字段、新稿修订包装、无变化不增版',()=>{
 assert.equal(Object.keys(m.subcontractDraftCases).length,24);
 for(const key of Object.keys(m.subcontractDraftCases)){
  const s=initial(key);assert.deepEqual(m.subcontractDraftErrors(s),[],key);
  const b=m.subcontractDraftPayload(s);assert.deepEqual(Object.keys(b).sort(),create.required.slice().sort(),key);
  assert(new RegExp(create.properties.quantity.properties.value.pattern).test(b.quantity.value),key);
  const a=m.saveSubcontractDraft(s,{nonce:key+'-v1'});assert.equal(a.history.length,1,key);assert.equal(a.history[0].effects.inventory,false);
  const unchanged=m.saveSubcontractDraft(a,{nonce:key+'-unchanged'});assert.equal(unchanged.history.length,1,key);
  const v2=m.saveSubcontractDraft(edit(a,{reason:'只改本次完整原因：'+key}),{nonce:key+'-v2'});assert.equal(v2.history.length,2,key);
  assert.deepEqual(Object.keys(v2.history[1].material.business.payload).sort(),revise.required.slice().sort(),key);
  assert.equal(m.saveSubcontractDraft(v2,{nonce:key+'-unchanged-v2'}).history.length,2,key);
  assert(m.subcontractReleaseGaps(v2).some(x=>x.includes('477 R')),key);
 }
});
test('四计价基型均有具名正确量纲，不把per_uom当重量别名',()=>{
 const expected={planned:'per_weight',piece:'per_piece',length:'per_length',perUom:'per_uom'};
 for(const[key,basis]of Object.entries(expected)){const s=initial(key);assert.equal(s.form.priceBasis,basis);assert.equal(m.subcontractDraftErrors(s).length,0);}
 const s=initial('perUom');assert.equal(s.form.quantityUomId,m.subcontractDraftUnits.piece);assert.equal(s.form.priceUomId,m.subcontractDraftUnits.piece);
 assert(m.subcontractDraftErrors(edit(initial('piece'),{priceBasis:'per_weight'})).length>0);
});
test('件不接受半件，长度按本例三位精度，跨维度不可通用换算',()=>{
 assert(m.subcontractDraftErrors(edit(initial('piece'),{quantity:'79.5'})).length>0);
 assert.equal(m.subcontractDraftErrors(edit(initial('piece'),{quantity:'79.000000'})).length,0);
 assert.equal(m.subcontractDraftErrors(edit(initial('length'),{quantity:'79.999'})).length,0);
 assert(m.subcontractDraftErrors(edit(initial('length'),{quantity:'79.9999'})).length>0);
 assert(m.subcontractDraftErrors(edit(initial('piece'),{quantityUomId:m.subcontractDraftUnits.kg})).length>0);
});
test('跨量纲缺测量保持缺项，80件固定160kg不得外推40件',()=>{
 const missing=initial('crossMissing');assert.equal(m.subcontractDraftPayload(missing).unitConversionEvidenceRevisionId,null);
 assert(m.subcontractDraftSourceGaps(missing).some(x=>x.includes('独立计量')));
 const s=initial('crossMeasured'),source=m.subcontractDraftSource(s),b=m.subcontractDraftPayload(s);
 assert.equal(b.unitConversionEvidenceRevisionId,source.measurementEvidence.id);assert.equal(source.measurementEvidence.weight,'160.000000');
 const other=edit(s,{quantity:'40'});assert(m.subcontractDraftSourceGaps(other).some(x=>x.includes('不外推')));
 assert.equal(m.subcontractDraftPayload(other).unitConversionEvidenceRevisionId,null);
 assert.equal(m.subcontractDraftSource(s).physical,null);
});
test('原币USD与候选CNY分别保，固定换币依据与欠证分开',()=>{
 const missing=initial('forexMissing');assert.equal(m.subcontractDraftSource(missing).agreement.sourceCurrency,'USD');assert.equal(m.subcontractDraftPayload(missing).currencyCode,'CNY');
 assert.equal(m.subcontractDraftPayload(missing).currencyConversionEvidenceRevisionId,null);assert(m.subcontractDraftSourceGaps(missing).some(x=>x.includes('币种变化')));
 const fixed=initial('forexFixed'),x=m.subcontractDraftSource(fixed);assert.equal(x.currencyEvidence.rate,'7.20000000');
 assert.equal(m.subcontractDraftPayload(fixed).currencyConversionEvidenceRevisionId,x.currencyEvidence.id);
 assert(!m.subcontractDraftSourceGaps(fixed).some(x=>x.includes('币种变化')));
 assert.equal(m.subcontractDraftPayload(edit(fixed,{currencyCode:'USD'})).currencyConversionEvidenceRevisionId,null);
 assert(m.subcontractDraftErrors(edit(fixed,{currencyCode:'EUR'})).length>0);
});
test('八位源价不可截短，四位候选允许不同但解释欠证明确',()=>{
 for(const name of ['precisionMissing','precisionFixed']){const s=initial(name);assert.equal(m.subcontractDraftSource(s).agreement.sourcePrice,'12.50005678');assert.equal(m.subcontractDraftPayload(s).unitPrice,'12.5001');}
 assert(m.subcontractDraftSourceGaps(initial('precisionMissing')).some(x=>x.includes('舍入')));
 assert(!m.subcontractDraftSourceGaps(initial('precisionFixed')).some(x=>x.includes('舍入')));
 assert(m.subcontractDraftErrors(edit(initial('precisionFixed'),{unitPrice:'12.50005678'})).length>0);
});
test('待价NULL、明确0价/0税与含税分别保真，不生成真实批准',()=>{
 const s=initial('explicitZero'),b=m.subcontractDraftPayload(s);assert.equal(b.unitPrice,'0');assert.equal(b.taxRate,'0');assert.equal(b.taxBasis,'inclusive');
 const pending=m.subcontractDraftPayload(edit(s,{priceState:'pending'}));assert.equal(pending.unitPrice,null);assert.equal(pending.taxRate,null);
 assert(m.subcontractReleaseGaps(s).some(x=>x.includes('真实当前报告')));
 assert(m.subcontractDraftSourceGaps(edit(initial('planned'),{unitPrice:'0'})).some(x=>x.includes('免费')));
});
test('能力单位周期/辅料不含价不改共同委托余额或生成实供',()=>{
 const s=initial('auxExcluded'),x=m.subcontractDraftSource(s);assert.equal(x.agreement.auxIncluded,false);assert.equal(x.agreement.capacityUomId,m.subcontractDraftUnits.piece);assert.equal(x.agreement.capacityPeriodDays,'30');assert.equal(x.agreement.leadDays,'0');
 assert.equal(m.subcontractDecimal(m.subcontractDraftBudget(s).remaining),'80');assert.equal(x.physical,null);
 const b=m.subcontractDraftPayload(s);assert(!Object.hasOwn(b,'capacity'));assert(!Object.hasOwn(b,'auxSupply'));
});
test('明示无期与未知止日不同，已知半开截止仍严格',()=>{
 assert.equal(m.subcontractDraftSource(initial('openEnded')).agreement.validUntil,null);
 assert(!m.subcontractDraftSourceGaps(initial('openEnded')).some(x=>x.includes('止日')));
 assert(m.subcontractDraftSourceGaps(initial('unknownEnd')).some(x=>x.includes('止日')));
 assert(m.subcontractDraftErrors(edit(initial('planned'),{businessDate:'2026-12-31'})).length>0);
});
test('工序/供方/协议资格反例只存本地筹备，不可借published签发',()=>{
 const expected={operationForbidden:'不允许',operationCancelled:'cancelled',operationCompleted:'completed',supplierInactive:'资格不足',supplierDisabled:'资格不足',agreementMismatch:'适用解释',wildcardUnknown:'空值不默认'};
 for(const[name,word]of Object.entries(expected)){let s=initial(name);assert(m.subcontractDraftSourceGaps(s).some(x=>x.includes(word)),name);s=m.saveSubcontractDraft(s,{nonce:name+'-local-only'});assert.equal(s.history[0].effects.formalOrder,false);assert(m.subcontractReleaseGaps(s).some(x=>x.includes(word)));}
});
test('重工attempt2与原轮90分别保，当前工序共同委托20',()=>{
 const s=initial('rework'),x=m.subcontractDraftSource(s);assert.equal(x.attemptNo,'2');assert.equal(x.priorAttemptObservations[0].quantity,'90.000000');
 assert.notEqual(x.priorAttemptObservations[0].workOperationId,x.workOperation.id);assert.equal(m.subcontractDecimal(m.subcontractDraftBudget(s).remaining),'80');
});
test('同语义判重含经营日/原因/完整payload/来源，不由CAS包装增版',()=>{
 for(const field of ['businessDate','reason','dueOn','taxBasis','quantity']){
  const values={businessDate:'2026-10-28',reason:'另一完整原因',dueOn:'2026-11-06',taxBasis:'inclusive',quantity:'79'};
  const a=m.saveSubcontractDraft(initial('planned'),{nonce:field+'-1'}),b=m.saveSubcontractDraft(edit(a,{[field]:values[field]}),{nonce:field+'-2'});
  assert.equal(b.history.length,2,field);assert.notEqual(a.history[0].fullInputDigest,b.history[1].fullInputDigest,field);
 }
});
test('待价隐藏输入变化不生虚假版本，恢复confirmed全B才修订',()=>{
 const a=m.saveSubcontractDraft(edit(initial('planned'),{priceState:'pending'}),{nonce:'pending-original'});
 const hidden=edit(a,{unitPrice:'99.9999',taxRate:'0.250000'}),b=m.saveSubcontractDraft(hidden,{nonce:'hidden-not-B'});assert.equal(b.history.length,1);
 const c=m.saveSubcontractDraft(edit(b,{priceState:'confirmed'}),{nonce:'confirmed-full-B'});assert.equal(c.history.length,2);assert.equal(c.history[1].material.business.payload.unitPrice,'99.9999');
});
test('扩展案例仍保unknown/撤读/原键恢复和当前头守卫',()=>{
 let a=m.saveSubcontractDraft(initial('piece'),{nonce:'piece-lost',lost:true});const old=a;
 a=m.setSubcontractDraftCondition(a,'denied');assert(m.readSubcontractDraftOriginal(a).pending);
 a=m.setSubcontractDraftCondition(a,'ready');a=m.readSubcontractDraftOriginal(a);assert.equal(a.history[0].key,'Q4-SUB-LOCAL-piece-lost');
 a=m.saveSubcontractDraft(edit(a,{reason:'第二件数完整稿'}),{nonce:'piece-p2',lost:true});
 assert.match(m.readSubcontractDraftOriginal({...a,pending:old.pending}).notice,/当前头/);assert.equal(m.readSubcontractDraftOriginal(a).history.length,2);
});
test('协议原kg价改本次件价必须提示独立转换缺项，两案例原红复跑',()=>{
 for(const name of ['crossMissing','crossMeasured']){const s=edit(initial(name),{priceUomId:m.subcontractDraftUnits.piece,priceBasis:'per_piece'});assert.equal(m.subcontractDraftPayload(s).unitConversionEvidenceRevisionId,null);assert(m.subcontractDraftSourceGaps(s).some(x=>x.includes('协议原价单位')));assert(m.subcontractReleaseGaps(s).some(x=>x.includes('协议原价单位')));}
});
test('正常kg↔t固定依据仍可引用，不把源价转换缺项扩大成全禁止',()=>{
 const s=edit(initial('planned'),{priceUomId:m.subcontractDraftUnits.t,priceBasis:'per_weight'});assert.equal(m.subcontractDraftErrors(s).length,0);assert(m.subcontractDraftPayload(s).unitConversionEvidenceRevisionId);assert(!m.subcontractDraftSourceGaps(s).some(x=>x.includes('协议原价单位')));
});
const paths=['../../../../../交互原型/src/domains/subcontracting/subcontractDraftModel.js','../../../../../交互原型/src/domains/subcontracting/subcontractDraftFixtures.js'];
const output={scope:'P13.01完整商业/资格活源有限自验局部验证，非Provider/浏览器或正式B/R',cases:Object.keys(m.subcontractDraftCases).length,pass:results.filter(x=>x.pass).length,fail:results.filter(x=>!x.pass).length,pins:paths.map(path=>({path,sha256:createHash('sha256').update(readFileSync(new URL(path,import.meta.url))).digest('hex')})),results};
writeFileSync(new URL('./活源完整商业16项.json',import.meta.url),JSON.stringify(output,null,2)+'\n');console.log(JSON.stringify(output,null,2));if(output.fail)process.exitCode=1;
