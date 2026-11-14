import assert from 'node:assert/strict';
import {webcrypto} from 'node:crypto';
import * as profile from '../../交互原型/src/domains/parameterProfiles/profileModel.js';
globalThis.crypto ||= webcrypto;let state=profile.initialProfileState();
const act=a=>{state=profile.profileReducer(state,a);assert.equal(profile.current(state).error||'','');};
const execute=()=>{act({type:'read'});act({type:'open'});act({type:'ack',value:true});act({type:'submit'});};
execute();act({type:'read'});act({type:'submitReview'});for(const role of ['processReviewer','engineeringReviewer']){act({type:'role',role});act({type:'read'});act({type:'reviewStep',decision:'approve',comment:'合成独立核对'});}act({type:'role',role:'publisher'});execute();
const reader=profile.captureProfilePublicationReader(state);assert.ok(reader);assert.equal(profile.readProfilePublication(reader).state,'fixed_received');assert.ok(profile.captureProfilePublicationReader(structuredClone(state)),'existing LOCAL session fields can mint a reader; do not infer private issuer');const fence=profile.captureProfilePublicationFence(reader);assert.equal(fence(),true);const seen=[];assert.equal(profile.subscribeProfilePublicationInvalidation({...reader},()=>{}),null);const stop=profile.subscribeProfilePublicationInvalidation(reader,()=>seen.push(profile.readProfilePublication(reader).state));assert.equal(typeof stop,'function');
act({type:'observeRead',value:false});assert.deepEqual(seen,['read_revoked']);assert.equal(fence(),false);assert.equal(profile.subscribeProfilePublicationInvalidation(reader,()=>{}),null);stop();stop();console.log('PASS: actual synthetic published profile read revocation invalidates subscriber and prior fence');
