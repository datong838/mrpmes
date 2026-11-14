import fs from 'node:fs';
import z from 'node:zlib';
import assert from 'node:assert/strict';
import {qualitySamplingLabel,qualityRequiredLabel,qualityMandatoryLabel} from '../../交互原型/src/domains/engineeringBundle/engineeringCriterionPresentation.js';
const record=JSON.parse(z.gunzipSync(fs.readFileSync('docs/产品视觉交互设计/执行/工程接收资料阅读整改-20261103/双来源发布原记录06.json.gz')));
const item=record.projection.quality.content.members[0].items[0], before=JSON.stringify(item), requirements=item.resolution.sample_plan.requirements;
assert.deepEqual(item.sources.map(s=>s.sample_size).sort((a,b)=>a-b),[2,5]);
assert.equal(requirements.length,2);assert.equal(new Set(requirements.map(r=>r.samplingGroupKey)).size,1);
for(const source of item.sources){assert.equal(qualityRequiredLabel(source),'原标准标记必采');assert.equal(qualityMandatoryLabel(item,source),'适用政策未标强制');assert.equal(requirements.filter(r=>r.sourceId===source.id&&r.sampleSize===source.sample_size&&r.sharingMode==='compatible_shared').length,1);assert.equal(qualitySamplingLabel(item,source),'本来源计划允许相容共享；执行前核采样、批次、非破坏性方法、单位与窗口');}
assert.equal(JSON.stringify(item),before);
console.log('实际发布原记录双来源5/2、原组键和显示映射通过；未执行采样，未恢复读权');
