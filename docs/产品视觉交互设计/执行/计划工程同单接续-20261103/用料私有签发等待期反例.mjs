import assert from 'node:assert/strict';
import {webcrypto} from 'node:crypto';
import * as route from '../../交互原型/src/domains/engineeringBundle/routeSessionModel.js';
import * as bom from '../../交互原型/src/domains/engineeringBundle/bomSessionModel.js';
globalThis.crypto ||= webcrypto;const ready=s=>({...s,read:true,ack:true});
const a=route.createLocalRouteAuthor();let r=await route.submitRoute(ready(a.session));const rr=route.issueLocalRouteReader(a.issuer,'engineering_basis');const pending=bom.createLocalBomAuthor(rr,r);r=route.setRouteAuthority(r,{reader:false});assert.equal(await pending,null);assert.equal(route.readLocalRouteReader(rr),null);
r=route.setRouteAuthority(r,{reader:true});assert.equal(await bom.createLocalBomAuthor(rr,r),null);const fresh=route.issueLocalRouteReader(a.issuer,'engineering_basis');assert.ok(fresh);const aba=bom.createLocalBomAuthor(fresh,r);r=route.setRouteAuthority(r,{reader:false});r=route.setRouteAuthority(r,{reader:true});assert.equal(await aba,null);const newest=route.issueLocalRouteReader(a.issuer,'engineering_basis');assert.ok(newest);assert.ok(await bom.createLocalBomAuthor(newest,r));
console.log('PASS: actual route authority changes during async BOM author creation prevent issuance and old reader ABA');
