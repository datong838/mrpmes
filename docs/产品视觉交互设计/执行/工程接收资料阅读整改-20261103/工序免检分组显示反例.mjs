import assert from 'node:assert/strict';
import {qualityGroupState} from '../../交互原型/src/domains/engineeringBundle/engineeringCriterionPresentation.js';
const exempt={member:{inspection_requirement:'exempt',plan_revision_id:null,sampling_policy_revision_id:null,exemption_policy_revision_id:'policy-v1',exemption_reason:'本路线步骤已有受控免检依据'},plan:null,items:[]};
const inspect={member:{inspection_requirement:'inspect',plan_revision_id:'p',sampling_policy_revision_id:'sampling',exemption_policy_revision_id:null,exemption_reason:null},plan:{id:'p'},items:[{}]};
assert.equal(qualityGroupState(exempt),'exempt');assert.equal(qualityGroupState(inspect),'inspect');
for(const bad of [{...exempt,items:[{}]},{...exempt,plan:{id:'p'}},{...exempt,member:{...exempt.member,exemption_reason:''}},{...exempt,member:{...exempt.member,exemption_policy_revision_id:null}},{...exempt,member:{...exempt.member,sampling_policy_revision_id:'x'}},{...inspect,items:[]},{...inspect,plan:{id:'wrong'}},{...inspect,member:{...inspect.member,inspection_requirement:'unknown'}},null])assert.equal(qualityGroupState(bad),'unknown');
console.log('免检/需检及缺政策、原因、错计划、混合组和未知状态通过；不授批次免检');
