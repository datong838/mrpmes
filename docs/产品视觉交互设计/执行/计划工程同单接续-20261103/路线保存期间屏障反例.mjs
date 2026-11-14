import assert from 'node:assert/strict';
import {webcrypto} from 'node:crypto';
import * as route from '../../交互原型/src/domains/engineeringBundle/routeSessionModel.js';
globalThis.crypto ||= webcrypto;
const ready=s=>({...s,read:true,ack:true});let s=route.initialRouteSession();s=await route.submitRoute(ready(s));assert.ok(s.draft,s.error);const first=route.readRouteMaterial(s),fence=route.captureLocalRouteMaterialFence(s);assert.equal(first.state,'current_received');assert.equal(fence(),true);
const saving=route.submitRoute(ready({...s,delivery:'unknown'}));const during=route.readRouteMaterial(s,{revisionId:first.current.head.revision});assert.equal(during.state,'inflight');assert.equal(during.current,null);assert.equal(during.fixed.head.version,'1');assert.equal(route.captureLocalRouteMaterialFence(s),null);assert.equal(fence(),false);assert.match(route.routeForBom(s).error,/保存正在办理/);
s=await saving;assert.ok(s.unknown,s.error);assert.equal(route.readRouteMaterial(s).state,'pending_original');assert.equal(fence(),false);s=route.readRouteOriginal(s);assert.equal(route.readRouteMaterial(s).current.head.version,'2');assert.equal(fence(),false);
console.log('PASS: actual synthetic route save barrier preserves fixed original and invalidates prior fence');
