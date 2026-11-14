import assert from 'node:assert/strict';
import {createEngineeringProfileBundleCase} from '../../交互原型/src/designChecks/createEngineeringProfileBundleCase.js';
import * as task from '../../交互原型/src/domains/engineeringBundle/localEngineeringMethodTask.js';
import * as quality from '../../交互原型/src/domains/engineeringBundle/localEngineeringQuality.js';
import * as method from '../../交互原型/src/domains/engineeringBundle/qualityMethodMaterials.js';
globalThis.requestAnimationFrame=callback=>setTimeout(()=>callback(performance.now()),0);
const ok=r=>{assert.equal(r?.ok,true,JSON.stringify({state:r?.state,error:r?.error,issues:r?.issues}));return r;};
const setup=await createEngineeringProfileBundleCase(x=>console.log(x),{actualMethodSources:true,sharedMaster:true,adoptionFormOnly:true});ok(setup);const c=setup.context,rt=c.api.rt,bm=c.api.bm,t=c.methodSources.task,reader=c.methodSources.qualityReader,q=c.methodSources.qualityOwner;
const original=quality.inspectLocalEngineeringQuality(q);assert.equal(original.state,'current_received');const originalHead=structuredClone(original.head);
c.route=rt.setRouteAuthority(c.route,{reader:false});c.route=rt.setRouteAuthority(c.route,{reader:true});const rr=rt.issueLocalRouteReader(c.routeAuthor.issuer,'engineering_basis');assert.ok(rr);assert.equal(bm.rebindLocalBomIssuerRoute(c.bomAuthor.issuer,rr),true);assert.ok(bm.issueLocalBomReader(c.bomAuthor.issuer,'engineering_basis'));
console.log('BEGIN_DEFINITION_REVALIDATION');assert.equal(quality.inspectLocalEngineeringQuality(q).state,'denied');
for(const item of ['measure','count','characteristic','sop']){ok(task.selectLocalEngineeringMethodTaskRole(t,'author'));const a=ok(task.prepareTaskMaterialRevalidation(t,item,'核本定义原固定来源与当前权限')).attempt;ok(task.selectLocalEngineeringMethodTaskRole(t,'reviewer'));ok(task.reviewTaskMaterialRevalidation(t,a,'独立核同一规格路线用料及原定义'));ok(task.selectLocalEngineeringMethodTaskRole(t,'issuer'));ok(task.acceptTaskMaterialRevalidation(t,a,'确认本定义当前来源'));console.log('REVALIDATED',item);}
const materials=method.readQualityMethodMaterials(reader),after=quality.inspectLocalEngineeringQuality(q);console.log('AFTER',JSON.stringify({materials:materials?{current:materials.current}:null,quality:{state:after.state,current:after.current,headPreserved:!!after.head&&JSON.stringify(after.head)===JSON.stringify(originalHead)}}));
assert.ok(materials?.current,'quality method materials remain unavailable');assert.equal(after.state,'current_received');assert.deepEqual(after.head,originalHead);console.log('PASS: same actual LOCAL method source definitions independently revalidated, original quality head retained');
