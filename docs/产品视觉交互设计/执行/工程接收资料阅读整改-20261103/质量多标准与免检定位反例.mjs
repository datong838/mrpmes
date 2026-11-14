import assert from 'node:assert/strict';
import {planLocalEngineeringReferences} from '../../交互原型/src/domains/engineeringBundle/localEngineeringReferencePlan.js';

// This is only a reference-planner fixture; it grants no source authority.
const standard=()=>({characteristic:{id:'c',expectedVersion:'1'},characteristicRevisionId:'cr',uom:{id:'u',expectedVersion:'1'},evidenceRevisionIds:['e'],samplingMethods:{methods:[{methodRevisionId:'m'}]}});
const body={specBinding:{specDraft:{id:'s',expectedVersion:'1'}},routeBinding:{routeDraft:{id:'r',expectedVersion:'1'}},coveragePolicyRevisionId:'coverage',draftPolicyRevisionId:'draft',groups:[{operationType:{id:'operation',expectedVersion:'1'},inspectionRequirement:'inspect',samplingPolicyRevision:{id:'p',expectedVersion:'1'},criterionResolverPolicyRevision:{id:'q',expectedVersion:'1'},standards:[standard(),standard()]},{operationType:{id:'operation',expectedVersion:'1'},inspectionRequirement:'exempt',exemptionPolicyRevisionId:'exempt'}]};
const result=planLocalEngineeringReferences('quality',body,[]);
const has=(path,kind)=>result.issues.some(x=>x.path===path&&x.kind===kind&&x.state==='source_missing');
assert.ok(has('/groups/0/standards/0/characteristic','characteristic'));
assert.ok(has('/groups/0/standards/1/characteristic','characteristic'));
assert.ok(has('/groups/1/exemptionPolicyRevisionId','exemption_policy'));
assert.equal(result.issues.some(x=>x.path.startsWith('/groups/1/standards/')),false);
assert.equal(result.references.filter(x=>x.targetRole).length,2);
console.log('PASS: two standard positions and the separate exempt group remain distinct missing references');
