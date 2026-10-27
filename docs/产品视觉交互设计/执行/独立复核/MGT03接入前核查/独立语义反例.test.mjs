import test from 'node:test';
import assert from 'node:assert/strict';
import {initial,prepare,start,query,perform,remaining} from '../../../交互原型/src/domains/priceRiskPlan/riskModel.js';
const ready=s=>({...prepare(s),read:true});
const attempt=(command='price.approveObservation',actor='reviewer')=>start(ready({...initial(),actor}),command,true);
const resolve=s=>query(query(s));

test('合法五任务与敞口三案例、盈利亏损保留',()=>{
 for(const [command,actor] of [['price.approveObservation','reviewer'],['hedge.recordTrade','recorder'],['hedge.approveTrade','reviewer'],['exposure.publishSnapshot','analyst'],['hedge.allocateCloseLegs','analyst']]){
  const r=start(ready({...initial(),actor}),command);assert.equal(r.sequence,1);assert.equal(r.history[0].command,command);
 }
 for(const [snapshotCase,quantity] of [['normal','100.000000'],['zero','0.000000'],['incompatible','120.000000']]){
  const r=perform({...initial(),actor:'analyst',snapshotCase},'exposure.publishSnapshot');assert.equal(r.result.quantityTonnes,quantity);
  if(snapshotCase==='incompatible')assert(r.result.riskGroups.every(g=>g.netRisk.kind==='netting_not_permitted'));
 }
 for(const [closeKey,net] of [['close','7440.0000'],['closeLoss','-9060.0000']]){
  const r=perform({...initial(),actor:'analyst',closeKey},'hedge.allocateCloseLegs');assert.equal(r.details.netProfit,net);assert.equal(remaining(r.state,r.state.trades[closeKey]),2);
 }
});
test('合法自然来源防重定位原成交，无第二笔交易',()=>{
 const a=start(ready(initial()),'hedge.recordTrade');const b=start(ready(a),'hedge.recordTrade');
 assert.equal(b.history[0].result.tradeId,a.history[0].result.tradeId);assert.equal(Object.keys(a.trades).length,Object.keys(b.trades).length);
});
test('缺源、改旧占量或批准、同人复核均拒绝',()=>{
 for(const change of [s=>s.sourceMode='incomplete',s=>s.allocations[0].lots=2,s=>s.approvals.match.reportOriginal.contentDigest='bad']){
  const s={...initial(),actor:'analyst'};change(s);assert(perform(s,'hedge.allocateCloseLegs').error);
 }
 const s={...initial(),actor:'reviewer'};s.actors.reviewer='EMPLOYEE-A';assert(perform(s,'hedge.approveTrade').error);
});
test('正常unknown两次查询及撤权、原输入变化保留',()=>{
 const a=attempt();assert(a.pending);assert.equal(resolve(a).observation.state,'approved');
 for(const change of [s=>s.access='denied',s=>s.reasons.reviewer='新的业务原因']){
  const s=attempt();change(s);const r=resolve(s);assert(r.pending);assert.equal(r.sequence,0);assert.equal(r.observation.state,'pending');
 }
});
test('R01 unknown原命令损坏不能把价格核准变成成交核准',()=>{
 const s=attempt();s.pending.command='hedge.approveTrade';const r=resolve(s);
 assert(r.pending,'必须保留unknown原尝试，不能重执行另一准确动作');assert.equal(r.trades.pending.state,'pending');assert.equal(r.sequence,0);
});
test('R01 unknown unit/AV/caller损坏不能被成功回显洗掉',()=>{
 for(const key of ['unit','av','caller']){
  const s=attempt();s.pending[key]='UNRELATED-IDENTITY';const r=resolve(s);
  assert(r.pending,`${key}损坏必须保留unknown`);assert.equal(r.sequence,0);
 }
});
test('R01 unknown原key损坏不能生成另一个成功key',()=>{
 const s=attempt();s.pending.key='UNRELATED-ORIGINAL-KEY';const r=resolve(s);
 assert(r.pending,'原键与冻结原尝试不符必须留unknown');assert.equal(r.sequence,0);
});
test('R01 unknown期间sequence变化不能重造执行键及新tradeId',()=>{
 const s=attempt('hedge.recordTrade','recorder');s.sequence=7;const r=resolve(s);
 assert(r.pending,'核原结果不能按当前sequence重造key与tradeId');assert.equal(Object.keys(r.trades).length,Object.keys(initial().trades).length);
});
test('R02 同来源已有成交缺原tradeId不能返回成功的空原结果',()=>{
 const a=start(ready(initial()),'hedge.recordTrade');delete a.trades['recorded-1'].id;
 const r=start(ready(a),'hedge.recordTrade');assert.equal(r.sequence,a.sequence,'缺真实tradeId必须中文拒绝，不能成功');assert.equal(r.message.kind,'blocked');
});
