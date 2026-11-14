import fs from 'node:fs';import assert from 'node:assert/strict';
import {createPayrollReportSourceCase as create,payrollReportSourceView as view,transitionPayrollReportSourceCase as move} from '/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/payrollSettlement/payrollReportSourceCase.mjs';
let s=await create(),nested=null,triggered=false;const initial=structuredClone(s),employee=view(s).queryDefaults.employeeIds[0],value=[employee];
Object.defineProperty(value,'0',{enumerable:true,get(){if(!triggered){triggered=true;s=move(s,'revoke_source');nested=structuredClone(s);}return employee;}});
let outer=null,error=null;try{s=move(s,'employee_scope',value);outer=structuredClone(s);}catch(e){error=e.message;}
const result={initial,employee,triggered,nested,outer,error,red:nested?.permissions.sourceRead===false&&outer?.permissions.sourceRead===true};fs.writeFileSync(new URL('01-作者原源复现.actual.json',import.meta.url),JSON.stringify(result,null,2));assert.equal(result.red,true);console.log('作者原源复现：嵌套撤权被外层旧头覆盖，真实首红');
