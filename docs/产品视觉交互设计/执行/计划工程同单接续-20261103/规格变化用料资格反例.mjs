import assert from 'node:assert/strict';
import {webcrypto} from 'node:crypto';
import * as spec from '../../交互原型/src/domains/productSpecification/specDraftSessionModel.js';
import * as route from '../../交互原型/src/domains/engineeringBundle/routeSessionModel.js';
import * as bom from '../../交互原型/src/domains/engineeringBundle/bomSessionModel.js';
globalThis.crypto ||= webcrypto;const ready=s=>({...s,read:true,ack:true});
let s=await spec.initialSpecDraftSession();s=await spec.submitSpecDraft(spec.confirmSpecDraftInput(spec.markSpecDraftSourcesRead(s),true));assert.ok(s.draft,s.error);const reader=spec.createSpecEngineeringReader(s);let r=route.initialRouteSessionFromSpec(reader);r=await route.submitRoute(ready(r));assert.ok(r.draft,r.error);let b=await bom.initialBomSession(r);b=await bom.submitBom(ready(b),r);assert.ok(b.draft,b.error);
const initial=bom.readBomMaterial(b),revision=initial.current.head.revision;assert.equal(initial.state,'current_received');s=spec.setSpecDraftSource(s,'stale');let stale=bom.readBomMaterial(b,{revisionId:revision});assert.equal(stale.state,'source_changed');assert.equal(stale.current,null);assert.equal(stale.fixed.head.revision,revision);
s=spec.setSpecDraftSource(s,'current');assert.equal(bom.readBomMaterial(b).state,'current_received');console.log('PASS: same synthetic spec source change hides BOM current and preserves fixed original');
