import assert from 'node:assert/strict';
import {qualityRouteStepLabel as label} from '../../交互原型/src/domains/engineeringBundle/engineeringCriterionPresentation.js';
const member={route_step_id:'b',operation_type_id:'op'},a={id:'a',step_no:1,operation_type_id:'op'},b={id:'b',step_no:2,operation_type_id:'op'};
assert.equal(label(member,[b,a]),'路线第2道');
for(const steps of [[a],[b,b],[a,{...b,operation_type_id:'wrong'}],[a,{...b,step_no:1}],[a,{...b,step_no:null}]])assert.equal(label(member,steps),'路线步骤待核');
assert.equal(label({...member,route_step_id:null},[a,b]),'路线步骤待核');
console.log('按固定步骤ID、工序类型及唯一序号对应，不按分组顺序推断；错源/重复/缺序号待核');
