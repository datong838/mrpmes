import {initial,prepare,start,query} from '../../../交互原型/src/domains/priceRiskPlan/riskModel.js';
const ready=s=>({...prepare(s),read:true}),resolve=s=>query(query(s));
const traces=[];
for(const [name,command,actor,change] of [
 ['pending.command改成另一个同岗合法动作','price.approveObservation','reviewer',s=>s.pending.command='hedge.approveTrade'],
 ['pending.unit损坏','price.approveObservation','reviewer',s=>s.pending.unit='UNRELATED-UNIT'],
 ['pending.av损坏','price.approveObservation','reviewer',s=>s.pending.av='UNRELATED-AV'],
 ['pending.caller损坏','price.approveObservation','reviewer',s=>s.pending.caller='UNRELATED-CALLER'],
 ['pending.key换成无关键','price.approveObservation','reviewer',s=>s.pending.key='UNRELATED-ORIGINAL-KEY'],
 ['未知登记后sequence从0变7','hedge.recordTrade','recorder',s=>s.sequence=7],
]){
 const s=start(ready({...initial(),actor}),command,true),originalAttempt=structuredClone(s.pending);change(s);const changedAttempt=structuredClone(s.pending),r=resolve(s);
 traces.push({name,originalAttempt,changedAttempt,after:{sequence:r.sequence,pending:r.pending,observationState:r.observation.state,tradePendingState:r.trades.pending.state,registeredIds:Object.entries(r.trades).filter(([k])=>k.startsWith('recorded-')).map(([,t])=>t.id),history:r.history,message:r.message}});
}
const a=start(ready(initial()),'hedge.recordTrade'),originalId=a.trades['recorded-1'].id;delete a.trades['recorded-1'].id;const b=start(ready(a),'hedge.recordTrade');
traces.push({name:'同来源映射对象缺真实id',originalId,beforeSequence:a.sequence,after:{sequence:b.sequence,message:b.message,result:b.history[0].result,hasOwnTradeId:Object.hasOwn(b.history[0].result,'tradeId'),tradeIdIsUndefined:b.history[0].result.tradeId===undefined,serializedResult:JSON.stringify(b.history[0].result),recordCount:Object.keys(b.trades).length}});
console.log(JSON.stringify({scope:'合成模块原行为，只改内存副本；非浏览器/数据库',traces},null,2));
