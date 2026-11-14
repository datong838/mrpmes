import assert from 'node:assert/strict';import {cohortSourceIssueLabels as labels} from '../../交互原型/src/domains/engineeringBundle/cohortSourceIssueLabels.js';
const r=issues=>({state:'source_capture_incomplete',issues});
assert.deepEqual(labels(r([{role:'bom',path:'/lines/0',state:'complete_formula_program_sources_required'}])),['用料第1项：缺少本版公式程序及适用依据的完整实际来源，请由公式和工程责任岗接续。']);
assert.match(labels(r([{role:'bom',path:'/lines/1',state:'complete_nested_child_sources_required'}]))[0],/^用料第2项/);
assert.deepEqual(labels(r([{role:'route',path:'/lines/0',state:'complete_formula_program_sources_required'}])),['其他原稿或关联依据尚未核齐，请重新查看逐稿依据清单。']);
assert.equal(labels(r([{role:'bom',path:'/lines/-1',state:'complete_formula_program_sources_required'}])).length,1);assert.deepEqual(labels({state:'denied',issues:[{role:'bom',path:'/lines/0',state:'complete_formula_program_sources_required'}]}),[]);assert.deepEqual(labels(r([])),[]);
console.log('准确行、公式/子清单、错角色/路径、未知和无权边界通过；不生成来源或采用');
