import * as e from '/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/peopleQualifications/employeeArchiveCase.mjs';
import * as f from '/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/peopleQualifications/peopleFlowCase.mjs';
import * as m from '/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/peopleQualifications/assignmentMaterialCase.mjs';
import * as a from '/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/peopleQualifications/assignmentCase.mjs';
import * as r from '/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/peopleQualifications/assignmentResolutionCase.mjs';
import {registerPeopleCase} from '/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/peopleQualifications/peopleCaseSources.mjs';
let E=e.createEmployeeArchiveCase();
E=await e.executeEmployeeArchive(E,await e.prepareEmployeeArchive(E,'createDraft',e.employeeCreateInput(E)));
E=await e.simulateEmployeeIndependentReview(E,{draft:{id:E.drafts[0].id,expectedVersion:E.drafts[0].version},validatorAccountId:E.accounts[1].id,approverAccountId:E.accounts[2].id,businessDate:'2026-10-28',reason:'核身份',effectiveAt:'2026-10-28T10:00:00+08:00'});
E=await e.executeEmployeeArchive(E,await e.prepareEmployeeArchive(E,'publishDraft',E.localReviews[0].business));
registerPeopleCase('employee','new',E);
let F=f.createPeopleFlow();
F=await f.issueEmployeeAssignmentHandoff(F,'employee:new',E.attempts[1].key);
F=f.transitionPeopleFlow(F,'context','web');
F=await f.acceptAssignmentPreparation(F,F.packets[0]);
let M=m.createAssignmentMaterialCase(F,F.intakes[0].localTaskId);
M=await m.observeLocalAssignmentMaterials(M,F,m.initialAssignmentMaterialInput(M,F));
M=await m.simulateAssignmentMaterialReview(M,F);
let A=a.createAssignmentFromMaterialSeed(m.captureAssignmentMaterialSeed(M,F));
A=await a.executeAssignment(A,await a.prepareAssignment(A,'register',a.initialAssignmentInput(A)));
let env={registration:A,material:M,flow:F},S=r.createAssignmentResolution(env);
A=a.transitionAssignment(A,'revoke_read');
A=a.transitionAssignment(A,'restore_read');
env={...env,registration:A};
let result;
try{S=r.rereadAssignmentResolution(S,env);result='reread succeeded';}
catch(err){result=err.message;}
console.log(JSON.stringify({sourceCurrent:a.assignmentCurrent(A).kind,sourceControlVersion:A.control.version,viewSourceState:r.assignmentResolutionView(S,env).sourceState,reread:result,claimed:r.hasAssignmentResolution(A.caseId)}));
