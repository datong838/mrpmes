import test from 'node:test';import assert from 'node:assert/strict';
import {initial,prepare,start,query,canonical,remaining,suggestion,perform} from '../../../交互原型/src/domains/priceRiskPlan/riskModel.js';
import {brokerSources} from '../../../交互原型/src/domains/priceRiskPlan/riskFixtures.js';
const ready=s=>({...prepare(s),read:true}),resolve=s=>query(query(s));
const commands=[['price.approveObservation','reviewer'],['hedge.recordTrade','recorder'],['hedge.approveTrade','reviewer'],['exposure.publishSnapshot','analyst'],['hedge.allocateCloseLegs','analyst']];
const factKeys=['observation','trades','allocations','snapshots','consumed','watermark','sequence'];
for(const [command,actor]of commands){
 test(command+'合法unknown完整保留原结果且仅一次',()=>{
  const s={...initial(),actor},known=start(ready(s),command),u=start(ready(s),command,true),first=query(u);assert(first.pending);assert.equal(first.history.length,0);
  const r=query(first);assert.equal(r.pending,null);assert.deepEqual(r.history,known.history);
  for(const k of factKeys)assert.deepEqual(r[k],known[k],k);assert.deepEqual(query(r),r);
 });
 test(command+'今天表单/来源/批准变化仍读当次原结果，不走今天写守卫',()=>{
  const s={...initial(),actor},known=start(ready(s),command),u=start(ready(s),command,true);u.businessDate='2030-01-01';u.reasons[actor]='今天不同意图';u.sourceMode='incomplete';u.approvals={};
  const r=resolve(u);assert.equal(r.pending,null);assert.deepEqual(r.history,known.history);assert.equal(r.businessDate,'2030-01-01');assert.deepEqual(r.approvals,{});assert.equal(r.sourceMode,'incomplete');for(const k of factKeys)assert.deepEqual(r[k],known[k],k);
 });
 test(command+'今天真实后来头保留，仅还原原history',()=>{
  const u=start(ready({...initial(),actor}),command,true),key=u.pending.key;u.sequence=7;u.observation.version='LATER-9';u.trades.pending.version='LATER-10';u.watermark='LATER-WATERMARK';u.allocations.push({id:'LATER-FACT',openId:'OPEN-A',closeId:'LATER-CLOSE',lots:1});
  const before=structuredClone(u),r=resolve(u);assert.equal(r.pending,null);for(const k of factKeys)assert.deepEqual(r[k],before[k],k);assert.equal(r.history.length,1);assert.equal(r.history[0].key,key);assert.equal(r.history[0].command,command);assert(!JSON.stringify(r.history).includes('MGT03-ORIGINAL-8'));assert(!Object.values(r.trades).some(t=>t.id==='TRADE-RECORDED-8'));
 });
}
for(const field of ['command','unit','av','caller','key','actor','scope','frame','seal'])test('原尝试'+field+'损坏不自证成功',()=>{
 const u=start(ready({...initial(),actor:'reviewer'}),'price.approveObservation',true);u.pending[field]='BROKEN';const before=structuredClone(u),r=resolve(u);assert(r.pending);assert.deepEqual(r.pending,before.pending);assert.equal(r.history.length,0);assert.equal(r.observation.state,'pending');assert.equal(r.trades.pending.state,'pending');
});
for(const field of ['request','before','after','record'])test('独立原包'+field+'损坏不能重算公开摘要自签',()=>{
 const u=start(ready(initial()),'hedge.recordTrade',true);u.pending.packet[field]={forged:true};u.pending.seal='MGT03-SYNTHETIC-ATTEMPT-FAKE-'+canonical(u.pending.packet);const r=resolve(u);assert(r.pending);assert.equal(r.history.length,0);assert.equal(Object.keys(r.trades).length,Object.keys(initial().trades).length);
});
test('有公开包但缺模块独立封存记录保unknown',()=>{const u=start(ready(initial()),'hedge.recordTrade',true);u.pending.seal='UNREGISTERED-SEAL';const r=resolve(u);assert(r.pending);assert.equal(r.sequence,0);});
for(const mutate of [s=>s.access='denied',s=>s.sourceMode='unavailable',s=>s.scope='self',s=>s.actor='manager',s=>s.actors.recorder='OTHER'])test('当前原结果读权或实际员工不符保unknown '+String(mutate),()=>{const u=start(ready(initial()),'hedge.recordTrade',true);mutate(u);const r=resolve(u);assert(r.pending);assert.equal(r.history.length,0);});
for(const [name,mutate]of [
 ['缺id',s=>delete s.trades['recorded-1'].id],['空id',s=>s.trades['recorded-1'].id=''],['改id',s=>s.trades['recorded-1'].id='OTHER'],['缺原登记历史',s=>s.history=[]],['篡改原回执tradeId',s=>s.history[0].result.tradeId='OTHER'],['篡改原回执key',s=>s.history[0].key='OTHER'],['原录入人错配',s=>s.trades['recorded-1'].recordedByEmployeeId='OTHER'],['多个自然源映射',s=>s.trades.duplicate={...s.trades['recorded-1'],id:'SECOND-ID'}],['缺映射却有原回执',s=>delete s.trades['recorded-1']]
])test('自然源命中'+name+'拒绝不补造不空成功',()=>{const a=start(ready(initial()),'hedge.recordTrade');mutate(a);const r=start(ready(a),'hedge.recordTrade');assert.equal(r.message.kind,'blocked');assert.equal(r.sequence,a.sequence);assert.deepEqual(r.trades,a.trades);assert.deepEqual(r.history,a.history);});
for(const source of ['enterprise','enterpriseClose','personal'])test('自然源'+source+'正常重复及核准后仍定位原登记',()=>{
 const s=initial();s.recordSource=source;s.recordForm=structuredClone(brokerSources[source]);s.scope=source==='personal'?'self':'entity';const a=start(ready(s),'hedge.recordTrade'),b=start(ready(a),'hedge.recordTrade');assert.equal(b.history[0].result.tradeId,a.history[0].result.tradeId);assert.equal(Object.keys(b.trades).length,Object.keys(a.trades).length);
 // Simulate a retained later valid approval observation; no new approval command is invented.
 const approved=structuredClone(a);approved.trades['recorded-1'].state='approved';approved.trades['recorded-1'].version='3';const c=start(ready(approved),'hedge.recordTrade');assert.equal(c.message.kind,'success');assert.equal(c.history[0].result.tradeId,a.history[0].result.tradeId);assert.equal(c.trades['recorded-1'].state,'approved');
});
test('自然源unknown后正常登记关联保持并可复读',()=>{const u=start(ready(initial()),'hedge.recordTrade',true),a=resolve(u),b=start(ready(a),'hedge.recordTrade');assert.equal(b.message.kind,'success');assert.equal(b.history[0].result.tradeId,a.history[0].result.tradeId);});
test('保完整零、不兼容组、盈利亏损、双边原预算及资金只读边界',()=>{
 for(const [snapshotCase,qty]of [['normal','100.000000'],['zero','0.000000'],['incompatible','120.000000']]){const r=start(ready({...initial(),actor:'analyst',snapshotCase}),'exposure.publishSnapshot');assert.equal(r.history[0].result.quantityTonnes,qty);if(snapshotCase==='incompatible')assert(r.history[0].result.riskGroups.every(g=>g.netRisk.kind==='netting_not_permitted'));}
 for(const [closeKey,profit]of [['close','7440.0000'],['closeLoss','-9060.0000']]){const r=start(ready({...initial(),actor:'analyst',closeKey}),'hedge.allocateCloseLegs');assert.equal(r.history[0].details.netProfit,profit);assert.equal(remaining(r,r.trades[closeKey]),2);assert(perform(r,'hedge.allocateCloseLegs').error);}
 assert.equal(suggestion(initial()).need,'4040.000000');assert.equal(suggestion({...initial(),suggestLots:'3'}).need,'6060.000000');assert.equal(suggestion({...initial(),suggestLots:'3'}).ok,false);
});
