import assert from 'node:assert/strict';
import {draftInitial,draftReducer as r} from './draftModel.js';
let s=r(draftInitial(),{type:'READ',value:true});s=r(s,{type:'SAVE'});
assert.equal(s.draft.draftVersion,'1');assert.equal(s.draft.state,'draft');assert.equal(s.draft.body.occurredAt,undefined);
const old=structuredClone(s.history[0]);s=r(s,{type:'FORM',key:'reason',value:'my edit'});s=r(s,{type:'READ',value:true});s=r(s,{type:'SAVE'});assert.equal(s.draft.draftVersion,'2');assert.deepEqual(s.history[0],old);
s=r(s,{type:'FORM',key:'reason',value:'unsaved local edit'});s=r(s,{type:'CONFLICT'});s=r(s,{type:'READ',value:true});s=r(s,{type:'SAVE'});assert.equal(s.expectedVersion,'2');assert.equal(s.draft.draftVersion,'3');assert.equal(s.history.length,3);assert.match(s.error,/预期版/);
s=r(s,{type:'READ_CURRENT'});assert.equal(s.localBackup.reason,'unsaved local edit');assert.match(s.form.reason,/其他人/);assert.equal(s.expectedVersion,'3');s=r(s,{type:'READ',value:true});s=r(s,{type:'SAVE',unknown:true});const frozen=structuredClone(s.pending);s=r(s,{type:'FORM',key:'reason',value:'illegal'});s=r(s,{type:'QUERY'});assert.deepEqual(s.pending,frozen);assert.equal(s.history.length,3);
for(const [key,value] of [['occurred','2027-02-30T10:00'],['businessDate','2027-02-30']]){let bad=r(draftInitial(),{type:'FORM',key,value});bad=r(bad,{type:'READ',value:true});bad=r(bad,{type:'SAVE'});assert.equal(bad.draft,null);}
console.log('draft: partial save, immutable revisions, CAS conflict/content comparison, frozen unknown, invalid calendar checks passed');
