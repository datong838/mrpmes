import assert from 'node:assert/strict';
import {webcrypto} from 'node:crypto';
import * as route from '../../交互原型/src/domains/engineeringBundle/routeSessionModel.js';
globalThis.crypto ||= webcrypto;
let original=route.initialRouteSession();original=await route.submitRoute({...original,read:true,ack:true});assert.ok(original.draft,original.error);
const copy=structuredClone(original);assert.equal(route.readRouteMaterial(copy).state,'current_received');
original=route.setRouteAuthority(original,{reader:false});assert.equal(route.readRouteMaterial(copy).state,'denied');
const restored=route.setRouteAuthority(copy,{reader:true});assert.equal(route.readRouteMaterial(restored).state,'current_received');
console.log('OBSERVED: copied same-session route fields can address the live owner and change the design-tool ACL; not a branded recipient capability');
