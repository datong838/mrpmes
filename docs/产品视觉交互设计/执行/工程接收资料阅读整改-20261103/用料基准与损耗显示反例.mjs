import assert from 'node:assert/strict';import fs from 'node:fs';import z from 'node:zlib';
import {bomBasisLabel as basis,bomQuantityLabel as qty,bomScrapLabel as scrap} from '../../交互原型/src/domains/engineeringBundle/engineeringBomPresentation.js';
const r=JSON.parse(z.gunzipSync(fs.readFileSync('docs/产品视觉交互设计/执行/工程接收资料阅读整改-20261103/需检免检同路线发布原记录06.json.gz'))),b=r.projection.bomContent,original=JSON.stringify(b),line=b.lines[0].line;
assert.match(basis(b.bomRevision,{}),/^基准产量：1\.000000 单位名称待核$/);assert.equal(qty(line),'固定量 9.300000');assert.equal(scrap(line),'计划损耗比例 0.020000');assert.equal(JSON.stringify(b),original);
assert.equal(basis({basis_quantity:null,basis_uom_id:'u'},{u:'支'}),'基准产量待核');assert.equal(basis({basis_quantity:'1',basis_uom_id:'u'},{u:'支'}),'基准产量：1 支');
assert.equal(qty({fixed_qty:null,formula_revision_id:'f'}),'公式用量，须核本版固定公式与程序');assert.equal(qty({fixed_qty:'1',formula_revision_id:'f'}),'用量方式待核');assert.equal(qty({fixed_qty:null,formula_revision_id:null}),'用量方式待核');assert.equal(scrap({scrap_ratio:null}),'计划损耗比例待核');
console.log('固定原量、基准、损耗及公式/冲突待核通过；不计算总需求或恢复读权');
