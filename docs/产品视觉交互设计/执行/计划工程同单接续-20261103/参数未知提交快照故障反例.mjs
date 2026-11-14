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
act({type:'role',role:'publisher'});prepare();
const reader=store.issueLocalProfileReader(owner),nativeClone=globalThis.structuredClone;
globalThis.structuredClone=()=>{throw Error('snapshot unavailable after unknown submission');};
try{assert.equal(store.dispatchLocalProfile(owner,{type:'submitUnknown'}),false);}finally{globalThis.structuredClone=nativeClone;}
assert.equal(snapshot().sessionUnavailable,true);assert.equal(profile.readProfilePublication(reader).state,'read_revoked');assert.equal(store.issueLocalProfileReader(owner),null);assert.equal(store.dispatchLocalProfile(owner,{type:'queryOriginal'}),false);
const fresh=store.createLocalProfileExternalSession();assert.notEqual(profile.current(store.readLocalProfileSnapshot(fresh)).caseInstance,undefined);assert.equal(profile.current(store.readLocalProfileSnapshot(fresh)).unknown,null);assert.equal(profile.current(store.readLocalProfileSnapshot(fresh)).formal,null);
console.log('PASS: unknown submission plus snapshot failure is fail-closed; a fresh LOCAL session does not recover or claim the original result');
