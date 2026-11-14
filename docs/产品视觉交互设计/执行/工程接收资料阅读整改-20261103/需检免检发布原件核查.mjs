import fs from 'node:fs';import z from 'node:zlib';import assert from 'node:assert/strict';
import {qualityGroupState,qualityRouteStepLabel} from '../../交互原型/src/domains/engineeringBundle/engineeringCriterionPresentation.js';
const p='docs/产品视觉交互设计/执行/工程接收资料阅读整改-20261103/需检免检同路线发布原记录06.json.gz',r=JSON.parse(z.gunzipSync(fs.readFileSync(p))),projection=r.projection,groups=projection.quality.content.members,before=JSON.stringify(projection);
assert.deepEqual(groups.map(qualityGroupState),['inspect','exempt']);assert.deepEqual(groups.map(g=>qualityRouteStepLabel(g.member,projection.steps)),['路线第1道','路线第2道']);assert.equal(groups[0].items.length,1);assert.equal(groups[1].items.length,0);assert.ok(groups[1].member.exemption_policy_revision_id);assert.ok(groups[1].member.exemption_reason);assert.equal(JSON.stringify(projection),before);
console.log('本次实际发布原记录的同路线需检/免检、原政策与原因及步骤精确对应通过；不恢复读权或授批次免检');
