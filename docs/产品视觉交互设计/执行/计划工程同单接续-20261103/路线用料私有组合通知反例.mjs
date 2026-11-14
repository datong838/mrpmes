import assert from 'node:assert/strict';
import {webcrypto} from 'node:crypto';
import * as route from '../../交互原型/src/domains/engineeringBundle/routeSessionModel.js';
import * as bom from '../../交互原型/src/domains/engineeringBundle/bomSessionModel.js';
import {subscribeAllInvalidations} from './subscribeAllInvalidations.candidate.mjs';
globalThis.crypto ||= webcrypto;const ready=s=>({...s,read:true,ack:true});const ra=route.createLocalRouteAuthor();let r=await route.submitRoute(ready(ra.session));const rr=route.issueLocalRouteReader(ra.issuer,'engineering_basis');const ba=await bom.createLocalBomAuthor(rr,r);let b=await bom.submitBom(ready(ba.session),r);assert.ok(b.draft,b.error);const br=bom.issueLocalBomReader(ba.issuer,'engineering_basis'),old=bom.readLocalBomReader(br).current.head.revision;let states=[];
const stop=subscribeAllInvalidations([fn=>route.subscribeLocalRouteInvalidation(rr,fn),fn=>bom.subscribeLocalBomInvalidation(br,fn)],()=>states.push(bom.readLocalBomReader(br)?.state));assert.equal(typeof stop,'function');const saving=route.submitRoute(ready({...r,delivery:'unknown'}));assert.deepEqual(states,['source_changed']);assert.equal(bom.readLocalBomReader(br).current,null);assert.equal(bom.readLocalBomReader(br,{revisionId:old}).fixed.head.revision,old);r=await saving;assert.ok(r.unknown,r.error);assert.equal(states.length,1);r=route.readRouteOriginal(r);assert.equal(bom.readLocalBomReader(br).state,'source_changed');stop();
console.log('PASS: same actual synthetic route and BOM private readers combine invalidation and retain fixed BOM');
