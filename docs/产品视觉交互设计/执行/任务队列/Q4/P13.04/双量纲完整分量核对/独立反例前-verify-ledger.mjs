import assert from 'node:assert/strict';
import {decimal,display,projectLedger,previewAllocations,COHORTS} from './conversionLedgerModel.js';
import {matrixObservation,matrixIntent,measurement} from './conversionLedgerFixtures.js';
const cases=[];
function test(name,run){try{run();cases.push({name,result:'pass'});}catch(e){cases.push({name,result:'fail',error:e.message});}}
const preview=(o=matrixObservation(),i=matrixIntent())=>previewAllocations(o,i.allocations,i.processingSelections,i.outputBalance);
test('件/kg分别计算R35/88、P20/50、已加工15/38',()=>{
 const p=projectLedger(matrixObservation());assert.equal(p.state,'observed');assert.deepEqual(p.rows[0].native,{responsibility:'35',unprocessed:'20',processedUnattributed:'15'});assert.deepEqual(p.rows[0].balance,{responsibility:'88',unprocessed:'50',processedUnattributed:'38'});assert.equal(p.totalsByNativeUom,null);
});
test('投入52.5kg与产出50kg独立观察，不强设1:1，不自动造损耗',()=>{
 const p=preview();assert.equal(p.decision,'preview_valid');assert.equal(p.outputBalance,'50');assert.equal(p.groups[0].balance,'37.5');assert.equal(p.groups[0].output,'36');assert.equal(p.issuedBusiness,false);
});
test('只反向归属后的责任恢复不能当未加工物料',()=>{
 const o=matrixObservation(),r=o.inputs[0];Object.assign(r.native,{physical:'80',attributed:'70',loss:'0'});Object.assign(r.balance,{physical:'200',attributed:'175',loss:'0'});
 const p=projectLedger(o).rows[0];assert.equal(p.native.responsibility,'10');assert.equal(p.native.unprocessed,'0');assert.equal(p.native.processedUnattributed,'10');assert.equal(preview(o).decision,'blocked');
});
test('同投入两行新加工逐行合法但合计越P，拒绝拆行绕过',()=>{
 const i=matrixIntent();i.allocations[0].nativeInputQuantity='15';i.processingSelections[0].newlyRecordedPhysicalProcessingNative='15';i.allocations[1].nativeInputQuantity='10';i.processingSelections[1].newlyRecordedPhysicalProcessingNative='10';i.processingSelections[1].alreadyProcessedBindingNative='0';i.processingSelections[1].newProcessingEvidence=i.processingSelections[0].newProcessingEvidence;
 assert(preview(matrixObservation(),i).errors.some(e=>e.includes('多行新加工合计')));
});
test('同投入两行已有加工合计越原可归属，拒绝重复绑定',()=>{
 const i=matrixIntent();for(let k=0;k<2;k++){i.allocations[k].nativeInputQuantity='10';i.processingSelections[k].newlyRecordedPhysicalProcessingNative='0';i.processingSelections[k].alreadyProcessedBindingNative='10';i.processingSelections[k].existingProcessingEvidence=i.processingSelections[2].existingProcessingEvidence;}
 assert(preview(matrixObservation(),i).errors.some(e=>e.includes('多行已有加工合计')));
});
test('每种欠源/无权/缺页状态均不得显示可用零',()=>{
 for(const cohort of COHORTS)for(const state of ['missing','denied','partial','unknown']){const o=matrixObservation();o.coverage[cohort]=state;const p=projectLedger(o);assert.equal(p.state,'unknown');for(const row of p.rows)for(const amounts of [row.native,row.balance])for(const amount of Object.values(amounts))assert.equal(amount,null);assert.equal(preview(o).decision,'blocked');}
});
test('完整零加工是已知零，与欠源NULL区别保真',()=>{const o=matrixObservation();o.inputs[0].native={allocated:'80',released:'0',physical:'0',attributed:'0',loss:'0'};o.inputs[0].balance={allocated:'200',released:'0',physical:'0',attributed:'0',loss:'0'};assert.equal(projectLedger(o).rows[0].native.processedUnattributed,'0');});
test('负预算保持负值诊断，不裁0冒可退',()=>{const o=matrixObservation();o.inputs[0].native.physical='81';const p=projectLedger(o);assert.equal(p.state,'blocked');assert.equal(p.rows[0].native.unprocessed,'-1');assert.equal(preview(o).decision,'blocked');});
test('sourceClientKey错配/孤立/重复与错input均阻断',()=>{
 for(const change of [i=>i.processingSelections[0].sourceClientKey='OTHER',i=>i.processingSelections.push(structuredClone(i.processingSelections[0])),i=>i.processingSelections[0].inputId='DEMO-INPUT-KG']){const i=matrixIntent();change(i);assert.equal(preview(matrixObservation(),i).decision,'blocked');}
});
test('量测三元不能冒加工document.ref；空对象及布尔原证阻断',()=>{
 for(const evidence of [measurement(),{},true,null]){const i=matrixIntent();i.processingSelections[0].newProcessingEvidence=evidence;assert.equal(preview(matrixObservation(),i).decision,'blocked');}
});
test('错误单位、跨炉、重复原input及外方伪派出阻断',()=>{
 const i=matrixIntent();i.allocations[0].nativeInputUomId='kg';assert.equal(preview(matrixObservation(),i).decision,'blocked');
 for(const change of [o=>o.inputs[0].batchId='OTHER-BATCH',o=>o.inputs.push(structuredClone(o.inputs[0])),o=>o.inputs[2].dispatchLineId='FAKE-COMPANY-LINE']){const o=matrixObservation();change(o);assert.equal(preview(o).decision,'blocked');}
});
test('余额不从原生量/平均件重推算；独立平衡超额仍阻断',()=>{const i=matrixIntent();i.allocations[0].balanceInputQuantity='88';assert(preview(matrixObservation(),i).errors.some(e=>e.includes('责任余量R')));});
test('精确6位小数/14整数位不丢失，超精度/指数/空/NaN拒绝',()=>{
 assert.equal(display(decimal('99999999999999.999999')),'99999999999999.999999');for(const x of ['1.0000001','1e2','',null,NaN,'01','-1'])assert.equal(decimal(x),null);
});
test('产出缺量或分配和不等实测不自动补差',()=>{for(const v of ['49.999999','',null]){const i=matrixIntent();i.outputBalance=v;assert.equal(preview(matrixObservation(),i).decision,'blocked');}});
test('准确八/六字段不夹外层日期原因或CAS猜字段，>500拒绝',()=>{const i=matrixIntent();i.allocations[0].reason='extra';assert.equal(preview(matrixObservation(),i).decision,'blocked');const j=matrixIntent();j.allocations=Array(501).fill(j.allocations[0]);assert.equal(preview(matrixObservation(),j).decision,'blocked');});
test('观察/意图预览纯计算，原来源与输入逐字不变',()=>{const o=matrixObservation(),i=matrixIntent(),before=JSON.stringify({o,i});preview(o,i);projectLedger(o);assert.equal(JSON.stringify({o,i}),before);});
console.log(JSON.stringify({scope:'P13.04本地双量纲观察/分量预览，不是完整B/R、来源collector或正式执行验收',result:cases.every(c=>c.result==='pass')?'pass':'fail',cases},null,2));
if(cases.some(c=>c.result==='fail'))process.exitCode=1;
