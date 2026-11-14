import assert from 'node:assert/strict';
import {createEngineeringProfileBundleCase} from '../../交互原型/src/designChecks/createEngineeringProfileBundleCase.js';
import * as method from '../../交互原型/src/domains/engineeringBundle/qualityMethodMaterials.js';
globalThis.requestAnimationFrame=callback=>setTimeout(()=>callback(performance.now()),0);
const setup=await createEngineeringProfileBundleCase(x=>console.log(x),{actualMethodSources:true,sharedMaster:true,adoptionFormOnly:true});assert.equal(setup.ok,true,setup.error);const c=setup.context,rt=c.api.rt,bm=c.api.bm,reader=c.methodSources.qualityReader;
console.log('BEFORE_READ');assert.ok(method.readQualityMethodMaterials(reader));c.route=rt.setRouteAuthority(c.route,{reader:false});c.route=rt.setRouteAuthority(c.route,{reader:true});const rr=rt.issueLocalRouteReader(c.routeAuthor.issuer,'engineering_basis');assert.ok(rr);assert.equal(bm.rebindLocalBomIssuerRoute(c.bomAuthor.issuer,rr),true);assert.ok(bm.issueLocalBomReader(c.bomAuthor.issuer,'engineering_basis'));
console.log('AFTER_REBIND_READ');const result=method.readQualityMethodMaterials(reader);console.log('AFTER_READ_RESULT',result===null?'null':result.current?'current':'historical');assert.equal(result,null);console.log('PASS: diagnostic copy preserved the actual post-rebind failure');
