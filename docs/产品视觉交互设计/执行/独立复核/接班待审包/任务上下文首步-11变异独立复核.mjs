import assert from 'node:assert/strict';
import {readRecoveryHandoff} from '../../../交互原型/src/shared/recoveryTaskRead.js';
import {initialRemainderState,remainderReducer} from '../../../交互原型/src/domains/productionRemainder/remainderModel.js';
function actual(){let s=initialRemainderState();for(const e of [{type:'select',id:'reopen'},{type:'read'},{type:'ack',value:true},{type:'submit'}])s=remainderReducer(s,e);return s.cases.reopen;}
const mutations=[['missing assignment',c=>delete c.assignment],['missing projected capacity',c=>delete c.history[0].postReadProjection.closure.capacity],['missing prior intent',c=>delete c.oldIntent],['different prior id',c=>c.oldIntent.id='OTHER-INTENT'],['changed reopen id',c=>c.history[0].result.reopenId='ANOTHER-REOPEN'],['missing key',c=>delete c.history[0].idempotencyKey],['current qty9',c=>c.newIntents[0].quantity='9'],['input qty9',c=>c.history[0].input.payload.items[0].quantity.value='9'],['input other closure',c=>c.history[0].input.payload.items[0].closureItemId='OTHER-CLOSURE'],['approval qty9',c=>c.history[0].approval.intent.payload.items[0].quantity.value='9'],['prior qty9',c=>c.oldIntent.quantity='9']];
assert.equal(readRecoveryHandoff(actual()).ok,true);
for(const[name,mutate]of mutations){const c=actual();mutate(c);assert.equal(readRecoveryHandoff(c).ok,false,name);console.log(name,'rejected');}
console.log('Independent regression: original valid + all11 malformed/binding mutations rejected without throw');
