import assert from 'node:assert/strict';
import {webcrypto} from 'node:crypto';
import * as route from '../../交互原型/src/domains/engineeringBundle/routeSessionModel.js';
import * as bom from '../../交互原型/src/domains/engineeringBundle/bomSessionModel.js';
globalThis.crypto ||= webcrypto;
let r=route.initialRouteSession();r=await route.submitRoute({...r,read:true,ack:true});let b=await bom.initialBomSession(r);b=await bom.submitBom({...b,read:true,ack:true},r);assert.ok(b.draft,b.error);
const copy=structuredClone(b);assert.equal(bom.readBomMaterial(copy).state,'current_received');b=bom.setBomAuthority(b,{reader:false});assert.equal(bom.readBomMaterial(copy).state,'denied');const restored=bom.setBomAuthority(copy,{reader:true});assert.equal(bom.readBomMaterial(restored).state,'current_received');
console.log('OBSERVED: copied same-session BOM fields can address live owner and change design-tool ACL; not a branded recipient capability');
