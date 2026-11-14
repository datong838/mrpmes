import assert from 'node:assert/strict';
import {webcrypto} from 'node:crypto';
import * as spec from '../../交互原型/src/domains/productSpecification/specDraftSessionModel.js';
import * as route from '../../交互原型/src/domains/engineeringBundle/routeSessionModel.js';
import * as bom from '../../交互原型/src/domains/engineeringBundle/bomSessionModel.js';
globalThis.crypto ||= webcrypto;const ready=s=>({...s,read:true,ack:true});let s=await spec.initialSpecDraftSession();s=await spec.submitSpecDraft(spec.confirmSpecDraftInput(spec.markSpecDraftSourcesRead(s),true));const sr=spec.createSpecEngineeringReader(s),ra=route.createLocalRouteAuthorFromSpec(sr);let r=await route.submitRoute(ready(ra.session));assert.ok(r.draft,r.error);const rr=route.issueLocalRouteReader(ra.issuer,'engineering_basis');assert.ok(rr);
const pending=bom.createLocalBomAuthor(rr,r);s=spec.setSpecDraftSource(s,'stale');s=spec.setSpecDraftSource(s,'current');const result=await pending;assert.equal(result,null,'upstream source ABA must invalidate the pending issuance');console.log('PASS: upstream spec ABA rejects pending BOM author issuance');
