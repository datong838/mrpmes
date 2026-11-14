import assert from 'node:assert/strict';
import {webcrypto} from 'node:crypto';
import * as spec from '../../交互原型/src/domains/productSpecification/specDraftSessionModel.js';
import * as route from '../../交互原型/src/domains/engineeringBundle/routeSessionModel.js';
import * as bom from '../../交互原型/src/domains/engineeringBundle/bomSessionModel.js';
globalThis.crypto ||= webcrypto;const ready=s=>({...s,read:true,ack:true});
let s=await spec.initialSpecDraftSession();s=await spec.submitSpecDraft(spec.confirmSpecDraftInput(spec.markSpecDraftSourcesRead(s),true));const sr=spec.createSpecEngineeringReader(s),a=route.createLocalRouteAuthorFromSpec(sr),b=route.createLocalRouteAuthorFromSpec(sr);let ra=await route.submitRoute(ready(a.session)),rb=await route.submitRoute(ready(b.session));assert.ok(ra.draft&&rb.draft);const ar=route.issueLocalRouteReader(a.issuer,'engineering_basis'),br=route.issueLocalRouteReader(b.issuer,'engineering_basis');assert.ok(ar&&br);assert.equal(route.readLocalRouteReader(ar).tenantId,route.readLocalRouteReader(br).tenantId);assert.equal(await bom.createLocalBomAuthor(ar,rb),null);assert.equal(await bom.createLocalBomAuthor(br,ra),null);assert.ok(await bom.createLocalBomAuthor(ar,ra));console.log('PASS: live private route reader cannot authorize a different route author');
