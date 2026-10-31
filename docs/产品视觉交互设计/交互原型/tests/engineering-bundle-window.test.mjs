import test from 'node:test';
import assert from 'node:assert/strict';
import {engineeringBundleWindowState as read} from '../src/domains/engineeringBundle/engineeringBundleWindowState.js';
const start='2026-10-31T18:31:20.838Z',end='2026-10-31T18:41:46.668Z',t=Date.parse(end);
const view=()=>({readAllowed:true,currentSource:true,pending:null,validation:{outcome:'passed',currentlyUsable:true,completedAt:'2026-10-31T18:26:46.668Z',expiresAt:end},approvalBinding:{state:'active',startsAt:start,expiresAt:end}});
test('approval starts inclusive and both windows expire at the exact exclusive end',()=>{
 assert.equal(read(view(),Date.parse(start)-1).approval,'not_started');
 assert.equal(read(view(),Date.parse(start)).approval,'within_window');
 assert.equal(read(view(),t-1).reportUsable,true);
 assert.deepEqual(read(view(),t),{report:'expired',approval:'expired',reportUsable:false});
});
test('a formerly usable snapshot cannot remain usable after expiry; reread is not renewal',()=>{
 for(const now of [t,t+1,t+86400000])assert.equal(read(view(),now).reportUsable,false);
 const v=view(),original=JSON.stringify(v);read(v,t+1);assert.equal(JSON.stringify(v),original);
});
test('time alone cannot restore denied reading, lost source, unreceived result or unusable report',()=>{
 for(const patch of [{readAllowed:false},{currentSource:false},{pending:{key:'original'}},{validation:{...view().validation,currentlyUsable:false}},{validation:{...view().validation,outcome:'failed'}}])assert.equal(read({...view(),...patch},t-1).reportUsable,false);
});
test('missing, invalid and reversed finite windows fail closed',()=>{
 for(const expiry of [undefined,null,'', 'not-a-date',start])assert.equal(read({...view(),approvalBinding:{state:'active',startsAt:start,expiresAt:expiry}},t-1).approval,'unconfirmed');
 assert.equal(read(view(),NaN).reportUsable,false);
 assert.equal(read(null,t).reportUsable,false);
});
test('a future engineering effective date does not extend an execution permit',()=>{
 assert.equal(read({...view(),bundle:{effectiveAt:'2026-12-01T12:00:00+08:00'}},t).approval,'expired');
});

test('a consumed or revoked binding never displays an active time permit',()=>{
 for(const state of ['consumed','revoked',null])assert.equal(read({...view(),approvalBinding:{...view().approvalBinding,state}},t-1).approval,'inactive');
});
