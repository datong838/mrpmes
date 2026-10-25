import assert from 'node:assert/strict';
import { createScenario, qualityReducer as act, quantityMicros, formatQuantity } from '../../../交互原型/src/domains/quality/qualityModel.js';
function prepared(id = 'normal', disposition = 'concession', quantity = '300') {
  let s = createScenario(id);
  s = act(s,{type:'read'});
  s = act(s,{type:'edit',patch:{disposition}});
  s = act(s,{type:'edit',patch:{quantity}});
  return act(s,{type:'propose'});
}
function approved(s) { return act(act(s,{type:'persona',id:'reviewer'}),{type:'approve'}); }
let s = prepared();
assert.equal(act(s,{type:'approve'}).approval,null,'编制角色不批准');
s = approved(s);assert.ok(s.approval);assert.equal(s.release,null,'处置决定不等库存放行');
assert.equal(act(s,{type:'release'}).release,null,'处置审阅角色不放行');
s=act(act(s,{type:'persona',id:'releaser'}),{type:'release'});
assert.equal(s.release.quantity,'300');assert.equal(s.release.remaining,'300');
const original=s.release;assert.equal(act(s,{type:'release'}).release,original,'重复动作保留原放行');
assert.equal(act(s,{type:'edit',patch:{quantity:'600'}}).approval.quantity,'300','不可覆盖已批准范围');
for(const id of ['missing','scope','changed']) {
 const blocked=approved(prepared(id));assert.equal(blocked.approval,null,id+'不得批准');
 assert.equal(act(act(blocked,{type:'persona',id:'releaser'}),{type:'release'}).release,null,id+'不得放行');
}
for(const disposition of ['rework','scrap','return_supplier']) {
 const other=approved(prepared('normal',disposition));assert.ok(other.approval,disposition+'仅处置决定');
 assert.equal(act(act(other,{type:'persona',id:'releaser'}),{type:'release'}).release,null,disposition+'不执行库存或实物');
 assert.ok(!other.approval.conditions.includes('仅限华辰'),'更改处置方式不沿用旧客户条件');
}
let unknown=createScenario('unknown');const originalApproval=unknown.approval;
unknown=act(unknown,{type:'query'});unknown=act(unknown,{type:'release'});
assert.equal(unknown.unknown,true);assert.equal(unknown.queried,true);assert.equal(unknown.release,null);assert.equal(unknown.approval,originalApproval,'未知仍保原决定');
let decimal=approved(prepared('normal','concession','299.123456'));
decimal=act(act(decimal,{type:'persona',id:'releaser'}),{type:'release'});
assert.equal(decimal.release.remaining,'300.876544','按十进制定点保余量');
for(const q of ['NaN','-1','1e2','0.0000001','99999999999999999']) assert.equal(quantityMicros(q),null);
assert.equal(formatQuantity(quantityMicros('0.000001')),'0.000001');
assert.equal(approved(prepared('normal','concession','300.000001')).approval,null,'不超演示依据');
let revised=prepared();revised=act(revised,{type:'edit',patch:{quantity:'200'}});assert.equal(revised.proposal,null,'改意见须重新交审阅');
console.log('QLT-03 有限业务语义核查通过：责任分离、批准不放行、部分量守恒、阻断、未知保留与处置交接。');
