import assert from 'node:assert/strict';
import {decimal,display,projectLedger,previewAllocations,COHORTS} from './conversionLedgerModel.js';
import {matrixObservation,matrixIntent,measurement} from './conversionLedgerFixtures.js';
const cases=[];
function test(name,run){try{run();cases.push({name,result:'pass'});}catch(e){cases.push({name,result:'fail',error:e.message});}}
const preview=(o=matrixObservation(),i=matrixIntent())=>previewAllocations(o,i.allocations,i.processingSelections,i.outputBalance,i.processingBalanceObservations);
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
test('独立反例：纯新加工平衡量不可超平衡P',()=>{const o=matrixObservation();o.inputs[0].balance.physical='199';assert.equal(preview(o).decision,'blocked');});
test('独立反例：同一kg的原生投入与平衡投入不能10变20',()=>{const i=matrixIntent();i.allocations[2].balanceInputQuantity='20';assert.equal(preview(matrixObservation(),i).decision,'blocked');});
test('独立反例：缺父坐标不因undefined相等而通过',()=>{const o=matrixObservation();delete o.orderId;delete o.subcontractId;for(const r of o.inputs){delete r.orderId;delete r.subcontractId;}assert.equal(preview(o).decision,'blocked');});
test('独立反例：NULL加工行返回blocked且不抛异常',()=>{const i=matrixIntent();i.processingSelections.push(null);assert.equal(preview(matrixObservation(),i).decision,'blocked');});
test('件/kg混合加工必须独立平衡实测，不按平均件重补值',()=>{
 const i=matrixIntent();i.processingSelections[0].newlyRecordedPhysicalProcessingNative='6';i.processingSelections[0].alreadyProcessedBindingNative='4';i.processingSelections[0].existingProcessingEvidence=i.processingSelections[2].existingProcessingEvidence;
 assert.equal(preview(matrixObservation(),i).decision,'blocked');
 i.processingBalanceObservations=[{sourceClientKey:'A-NEW',inputId:'DEMO-INPUT-PIECES',balanceUomId:'kg',newlyBalance:'18',alreadyBalance:'7',measurement:measurement()}];
 assert.equal(preview(matrixObservation(),i).decision,'preview_valid');
 const o=matrixObservation();o.inputs[0].balance.physical='189';assert(preview(o,i).errors.some(x=>x.includes('平衡P')));
});
test('平衡份额错父/重复/缺测量/和不等分配分别阻断',()=>{
 for(const change of [p=>p.inputId='OTHER',p=>p.newlyBalance='24',p=>p.measurement=null]){const i=matrixIntent();const p={sourceClientKey:'A-NEW',inputId:'DEMO-INPUT-PIECES',balanceUomId:'kg',newlyBalance:'25',alreadyBalance:'0',measurement:measurement()};change(p);i.processingBalanceObservations=[p];assert.equal(preview(matrixObservation(),i).decision,'blocked');}
});
test('第二独立反例：原生缺量不删已知产出，产出欠量则总和NULL',()=>{
 const i=matrixIntent();i.allocations[0].nativeInputQuantity='';assert.equal(preview(matrixObservation(),i).outputBalance,'50');
 i.allocations[0].balanceOutputQuantity=null;assert.equal(preview(matrixObservation(),i).outputBalance,null);
});
test('第二独立反例：NULL投入行待核且不抛，缺集合不同于已查空',()=>{
 const o=matrixObservation();o.inputs.push(null);assert.equal(projectLedger(o).state,'unknown');assert.equal(preview(o).decision,'blocked');
 delete o.inputs;assert.equal(projectLedger(o).state,'unknown');
 o.inputs=[];assert.equal(projectLedger(o).state,'observed');assert.equal(preview(o).decision,'blocked');
});
console.log(JSON.stringify({scope:'P13.04本地双量纲观察/分量预览，不是完整B/R、来源collector或正式执行验收',result:cases.every(c=>c.result==='pass')?'pass':'fail',cases},null,2));
if(cases.some(c=>c.result==='fail'))process.exitCode=1;
