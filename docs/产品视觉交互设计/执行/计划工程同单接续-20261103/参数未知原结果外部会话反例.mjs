import assert from 'node:assert/strict';
import {webcrypto} from 'node:crypto';
import * as profile from '../../交互原型/src/domains/parameterProfiles/profileModel.js';
import * as store from './profileExternalSession.stable-failure-candidate.mjs';
globalThis.crypto ||= webcrypto;
const owner=store.createLocalProfileExternalSession(), snapshot=()=>store.readLocalProfileSnapshot(owner), current=()=>profile.current(snapshot());
const act=a=>{assert.equal(store.dispatchLocalProfile(owner,a),true);assert.equal(current().error||'','');};
const prepare=()=>{act({type:'read'});act({type:'open'});act({type:'ack',value:true});};
prepare();act({type:'submit'});act({type:'read'});act({type:'submitReview'});
for(const role of ['processReviewer','engineeringReviewer']){act({type:'role',role});act({type:'read'});act({type:'reviewStep',decision:'approve',comment:'合成独立核对'});}
act({type:'role',role:'publisher'});prepare();act({type:'submitUnknown'});
const pending=structuredClone(current().unknown), historyBefore=current().history.length, reader=store.issueLocalProfileReader(owner);
assert.equal(pending.kind,'sealed_local_attempt');assert.equal(profile.readProfilePublication(reader).state,'publication_unconfirmed');assert.equal(current().formal,null);
act({type:'observeWrite',value:false});assert.deepEqual(current().unknown,pending);
act({type:'queryOriginal'});const fixed=profile.readProfilePublication(reader);assert.equal(fixed.state,'fixed_received');assert.equal(fixed.receipt.idempotencyKey,pending.key);assert.equal(current().unknown,null);assert.equal(current().history.length,historyBefore+1);assert.deepEqual(current().history.at(-1).input,pending.originalRequest);
const receipt=structuredClone(fixed.receipt),result=structuredClone(fixed.result);act({type:'queryOriginal'});assert.equal(current().history.length,historyBefore+1);assert.deepEqual(profile.readProfilePublication(reader).receipt,receipt);assert.deepEqual(profile.readProfilePublication(reader).result,result);
act({type:'observeRead',value:false});assert.equal(profile.readProfilePublication(reader).state,'read_revoked');assert.equal(store.issueLocalProfileReader(owner),null);
console.log('PASS: same sealed LOCAL publication request recovered once after writer withdrawal; exact receipt retained, repeated query does not execute, subsequent reader withdrawal hides publication');
