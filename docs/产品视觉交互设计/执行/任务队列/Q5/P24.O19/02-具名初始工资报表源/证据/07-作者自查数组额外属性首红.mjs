import fs from 'node:fs';
import {createDeclaredPayrollReportUniverse as create,verifyDeclaredPayrollReportUniverseContent as verify} from '/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/payrollSettlement/payrollReportInitialSource.mjs';
const input=structuredClone(await create());input.documents.formalApprovalIssued=true;
// JSON text cannot retain an Array named property: preserve ordinary input and
// the exact mutation separately, with a runnable replayer. No authorization bypass claim.
fs.writeFileSync(new URL('08-数组属性首红基础输入.json',import.meta.url),JSON.stringify(input,null,2));
let result,error;try{result=await verify(input);}catch(e){error=e.message;}
const actual={sourceStage:'dde90f5cfaa759b740202aceb9a038bf99f8ddf8ba319efe5f4c4e0732ad3dbc',mutation:'input.documents.formalApprovalIssued=true',arrayOwnKeys:Reflect.ownKeys(input.documents),accepted:!!result,result,error,meaning:'exact JS input shape gap only; document envelopes and authority outputs remain false; not approval/permission execution'};
fs.writeFileSync(new URL('09-数组额外属性作者首红.actual.json',import.meta.url),JSON.stringify(actual,null,2));console.log(JSON.stringify(actual,null,2));
