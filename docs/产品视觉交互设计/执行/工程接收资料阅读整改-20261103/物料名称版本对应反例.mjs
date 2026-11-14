import assert from 'node:assert/strict';import {publishedMaterialNames as names} from '../../交互原型/src/domains/engineeringBundle/engineeringBomPresentation.js';
const lines=[{materialItem:{id:'m',expectedVersion:'5'}}],doc=(version,label='铝棒',id='m')=>({kind:'native_material_observation',body:{nativeItem:{id,expectedVersion:version},label}});
assert.deepEqual(names(lines,[doc('5')]),{m:'铝棒'});for(const docs of [[doc('4')],[doc('5','本地用料定义 L1')],[doc('5'),doc('5')],[doc('5','')],[doc('5','铝棒','other')]])assert.deepEqual(names(lines,docs),{});
assert.deepEqual(names([...lines,{materialItem:{id:'m',expectedVersion:'6'}}],[doc('5')]),{});assert.deepEqual(names([{materialItem:{id:'m'}}],[doc('5')]),{});
console.log('物料名称精确版本、占位、错源、重复、缺版本与多版本待核通过');
