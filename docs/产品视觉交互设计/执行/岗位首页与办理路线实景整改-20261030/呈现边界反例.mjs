import assert from 'node:assert/strict';
import {recoveryJourneyPresentation as view} from '/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/shared/recoveryJourneyPresentation.js';
const h={line:{quantity:5}},assignments=[{id:'a',quantity:3},{id:'b',quantity:2}];
const p={current:{access:true},freeze:{},simulation:{},release:{assignments},assignmentsRead:true,onsite:{access:true,executions:{a:{id:'exec-a',assignmentId:'a'}}}};
let checks=[];function test(name,run){run();checks.push({name,pass:true});}
test('初始下游分别解释前提，不能要求尚未创造的新安排',()=>{const v=view(null,null);assert.equal(v.currentStep,0);assert.equal(v.steps.filter(s=>s.href).length,1);assert.equal(new Set(v.steps.slice(1).map(s=>s.wait)).size,4);});
test('恢复后允许本次冻结，不越过仿真和采纳',()=>{const v=view(h,{current:{access:true}});assert.equal(v.currentStep,1);assert.ok(v.steps[1].href);assert.equal(v.steps[2].href,null);});
test('回执未知压过内部已写影子与已读标记',()=>{const v=view(h,{...p,unknown:{key:'original'}});assert.equal(v.currentStep,2);assert.match(v.scope,/待核/);assert.doesNotMatch(v.scope,/已采纳/);assert.equal(v.steps[3].href,null);assert.equal(v.steps[4].href,null);assert.match(v.homeAction,/查询原采纳/);});
test('任务撤读不投影数量、进度或明细',()=>{const v=view(h,{...p,current:{access:false}});assert.equal(v.readable,false);assert.equal(v.steps.length,0);assert.doesNotMatch(JSON.stringify(v),/已采纳|3＋2|5支/);});
test('现场撤读不从已有执行暴露开始事实',()=>{const v=view(h,{...p,onsite:{...p.onsite,access:false}});assert.match(v.homeState,/读取受限/);assert.doesNotMatch(v.steps[4].state,/已登记/);});
test('现场回执未知优先按原开始查询',()=>{const v=view(h,{...p,onsite:{...p.onsite,unknown:{key:'start-original'}}});assert.match(v.homeAction,/查询原实际开始/);assert.equal(v.steps[4].done,false);});
test('仅匹配安排的真实执行算开始，另一项仍未开始',()=>{const v=view(h,p);assert.match(v.homeState,/已登记1项/);assert.match(v.homeState,/其余安排未开始/);});
test('错安排或空执行记录不冒实际开始',()=>{const v=view(h,{...p,onsite:{executions:{a:{id:'x',assignmentId:'other'},b:{}}}});assert.equal(v.homeState,'已读取本次新安排');assert.equal(v.steps[4].done,false);});
test('已采纳未读取指向派工接力岗',()=>{const v=view(h,{...p,assignmentsRead:false,onsite:null});assert.equal(v.currentStep,3);assert.ok(v.steps[3].href);assert.equal(v.steps[4].href,null);});
test('呈现函数不改变任何原业务输入',()=>{const before=JSON.stringify(p);view(h,p);assert.equal(JSON.stringify(p),before);});
console.log(JSON.stringify({checks,count:checks.length,scope:'呈现边界反例，不代UI和业务writer验收'},null,2));
