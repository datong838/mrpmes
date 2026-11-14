// Independent read-only reproduction; imports the local running model, writes no business data or files.
import * as e from '/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/peopleQualifications/employeeArchiveCase.mjs';
import * as flow from '/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/peopleQualifications/peopleFlowCase.mjs';
import * as mat from '/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/peopleQualifications/assignmentMaterialCase.mjs';
import {registerPeopleCase} from '/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/peopleQualifications/peopleCaseSources.mjs';
let s=e.createEmployeeArchiveCase();
s=await e.executeEmployeeArchive(s,await e.prepareEmployeeArchive(s,'createDraft',e.employeeCreateInput(s)));
s=await e.simulateEmployeeIndependentReview(s,{draft:{id:s.drafts[0].id,expectedVersion:s.drafts[0].version},validatorAccountId:s.accounts[1].id,approverAccountId:s.accounts[2].id,businessDate:'2026-10-28',reason:'核身份',effectiveAt:'2026-10-28T10:00:00+08:00'});
s=await e.executeEmployeeArchive(s,await e.prepareEmployeeArchive(s,'publishDraft',s.localReviews[0].business));
registerPeopleCase('employee','new',s);
let f=flow.createPeopleFlow();
f=await flow.issueEmployeeAssignmentHandoff(f,'employee:new',s.attempts[1].key);
f=flow.transitionPeopleFlow(f,'context','web');
f=await flow.acceptAssignmentPreparation(f,f.packets[0]);
f=flow.transitionPeopleFlow(f,'context','desktop');
const wrapped=structuredClone(f);let reads=0;
Object.defineProperty(wrapped,'context',{enumerable:true,get(){return ++reads%3===1?'web':'desktop';}});
try{
 let m=mat.createAssignmentMaterialCase(wrapped,f.intakes[0].localTaskId);
 const i=mat.initialAssignmentMaterialInput(m,wrapped);
 m=await mat.observeLocalAssignmentMaterials(m,wrapped,i);
 console.log(JSON.stringify({realFlowContext:f.context,result:mat.readAssignmentMaterials(m,wrapped).kind,contextReads:reads}));
}catch(error){console.log('REJECT '+error.message+' reads='+reads);}
