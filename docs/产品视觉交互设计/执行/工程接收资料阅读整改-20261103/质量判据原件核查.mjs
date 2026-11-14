import fs from 'node:fs';import z from 'node:zlib';import assert from 'node:assert/strict';
import {decodeEngineeringSourceArchive as decode} from '../../交互原型/src/domains/engineeringBundle/localEngineeringSourceArchive.js';
import {projectEngineeringPublishedBasis as project} from '../../交互原型/src/domains/engineeringBundle/engineeringPublishedBasisProjection.js';
import {qualityOriginLabel,qualityCriterionLabel,qualityParticipationLabel,qualityResolutionLabel} from '../../交互原型/src/domains/engineeringBundle/engineeringCriterionPresentation.js';
const base='docs/产品视觉交互设计/执行/工程接收资料阅读整改-20261103/',read=i=>JSON.parse(z.gunzipSync(fs.readFileSync(base+`本次原记录0${i}.json.gz`))),bundle=read(1),publication=read(6),source=decode(bundle.sourceArchive).value.source;
const packet=project(publication,bundle,source,'quality_standard'),before=JSON.stringify(packet),item=packet.content.quality.content.members[0].items[0],standard=item.sources[0];
assert.equal(qualityOriginLabel(standard.standard_origin),'内部标准');assert.equal(qualityCriterionLabel(standard),'范围：9.000000～11.000000');assert.equal(qualityParticipationLabel(item,standard),'参与判定');assert.match(qualityResolutionLabel(item),/共同满足/);assert.equal(JSON.stringify(packet),before);assert.equal(packet.nativeReadGrant,false);console.log('原发布来源、原范围、适用、共同判定与不改原件通过；归档不恢复读权');
