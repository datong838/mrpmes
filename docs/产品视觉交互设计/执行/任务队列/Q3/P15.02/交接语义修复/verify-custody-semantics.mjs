import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {initialCustodyState, custodyReducer as reduce, currentCase} from '../../../../../交互原型/src/domains/toolingCustody/custodyModel.js';
import {custodyInstantMicros} from '../../../../../交互原型/src/domains/toolingCustody/custodyTime.js';

// Exercises the existing synthetic reducer. This is not a private source,
// approval issuer, authenticated receiver or a real custody transaction.
const checks = [];
const check = (name, run) => { run(); checks.push({name, passed:true}); };
function task() {
  let state = initialCustodyState();
  return {
    act(type, fields={}) { state = reduce(state, {type, ...fields}); },
    current() { return currentCase(state); },
    ready(action) {
      this.act('role', {id:action==='prepare'?'planner':action==='dispatch'?'dispatcher':'receiver'});
      this.act('read');
      if (action==='receive') this.act('selfProof', {value:true});
      this.act('confirm', {action});
    },
    replaceControl(patch) { state={...state,cases:{...state.cases,normal:{...this.current(),control:{...this.current().control,...patch}}}}; },
    replaceTransfer(patch) { state={...state,cases:{...state.cases,normal:{...this.current(),transfer:{...this.current().transfer,...patch}}}}; },
  };
}
function unchanged(t, action) {
  const before=t.current(); t.act(action); const after=t.current();
  assert.equal(after.control,before.control); assert.equal(after.transfer,before.transfer);
  assert.equal(after.history,before.history); assert.ok(after.error); return after.error;
}
check('internal move to the same location creates no transfer or event',()=>{
  const t=task();t.act('edit',{patch:{target:t.current().control.position.location}});t.ready('prepare');unchanged(t,'prepare');
});
check('loan return cannot substitute a different holder',()=>{
  const t=task();t.act('edit',{patch:{direction:'loan',target:''}});t.ready('prepare');t.act('prepare');t.ready('dispatch');t.act('dispatch');t.ready('receive');t.act('receive');
  assert.equal(t.current().control.position.partner,'伙伴08');
  t.act('edit',{patch:{direction:'loan_return',partner:'另一伙伴',target:'模具库 A-01'}});t.ready('prepare');unchanged(t,'prepare');
});
check('fresh review cannot make a prepared source head current again',()=>{
  const t=task();t.ready('prepare');t.act('prepare');const source=t.current().transfer.sourceHead;
  t.replaceControl({head:'CONTROLLED_NEW_HEAD',version:'8'});t.ready('dispatch');
  assert.match(unchanged(t,'dispatch'),/STALE_PLAN/);assert.equal(t.current().transfer.sourceHead,source);
});
check('dispatch one microsecond before current event is refused',()=>{
  const t=task();t.replaceControl({occurredAt:'2027-01-01T10:00:00.000002+08:00'});
  t.act('edit',{patch:{dispatchAt:'2027-01-01T10:00:00.000001+08:00'}});t.ready('prepare');t.act('prepare');t.ready('dispatch');unchanged(t,'dispatch');
});
check('receive one microsecond before actual dispatch is refused',()=>{
  const t=task();t.act('edit',{patch:{dispatchAt:'2027-01-01T10:00:00.000002+08:00',receiveAt:'2027-01-01T10:00:00.000001+08:00'}});
  t.ready('prepare');t.act('prepare');t.ready('dispatch');t.act('dispatch');t.ready('receive');unchanged(t,'receive');
});
check('editable dispatch field cannot replace a missing original dispatch instant',()=>{
  const t=task();t.ready('prepare');t.act('prepare');t.ready('dispatch');t.act('dispatch');t.replaceTransfer({dispatchAt:null});t.ready('receive');unchanged(t,'receive');
});
check('equal instants with different offsets preserve both actual legs',()=>{
  const t=task();t.act('edit',{patch:{dispatchAt:'2027-01-01T10:00:00.000002+08:00',receiveAt:'2027-01-01T02:00:00.000002Z'}});
  t.ready('prepare');t.act('prepare');t.ready('dispatch');t.act('dispatch');t.ready('receive');t.act('receive');
  assert.equal(t.current().transfer.state,'received');assert.equal(t.current().history.filter(x=>x.eventKind).length,2);
  assert.equal(t.current().history.at(-1).occurredAt,'2027-01-01T02:00:00.000002Z');
});
check('calendar and precision are explicit, never rounded into valid input',()=>{
  for(const value of ['2027-02-30T10:00:00Z','2027-02-29T10:00:00Z','2027-01-01T10:00:00.0000001Z','2027-01-01T10:00:00']) assert.equal(custodyInstantMicros(value),null);
  assert.equal(custodyInstantMicros('2028-02-29T10:00:00.000001Z')-custodyInstantMicros('2028-02-29T10:00:00Z'),1n);
  assert.equal(custodyInstantMicros('2999-01-01T10:00:00.000002Z')-custodyInstantMicros('2999-01-01T10:00:00.000001Z'),1n);
});
const sources=['custodyModel.js','custodyTime.js'].map(name=>{const url=new URL('../../../../../交互原型/src/domains/toolingCustody/'+name,import.meta.url);return {path:url.pathname,sha256:createHash('sha256').update(fs.readFileSync(url)).digest('hex')};});
const result={scope:'P15.02 existing synthetic reducer only; no full typed five-role or issuer acceptance',passed:true,checks,sources,doesNotProveEnterpriseAuthorization:true,doesNotCloseP1502:true};
fs.writeFileSync(new URL('semantic-after-recheck.json',import.meta.url),JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify({passed:true,checks:checks.length}));
