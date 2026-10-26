import fs from 'node:fs';
import assert from 'node:assert/strict';
const root=new URL('../../../交互原型/src/domains/peopleQualifications/',import.meta.url);
const source=fs.readFileSync(new URL('peopleModel.js',root),'utf8');
const m=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
const ids=await import('data:text/javascript;base64,'+Buffer.from(fs.readFileSync(new URL('identities.js',root))).toString('base64'));
const seen=new Set();
function run(s,command,p={},variant){const identity=Object.values(ids.identities).find(i=>i.command===command&&(!variant||i.variant===variant));const r=m.execute(s,{...identity,reason:'受准有限核查',...p});if(!r.error)seen.add(identity.av);return r;}
for(const type of ['employee','department','team']){
 let s=m.initial();let r=run(s,`master.${type}.createDraft`,{fields:m.masterDefaults(type)});assert(!r.error);assert.equal(r.state.objects.employee.length,s.objects.employee.length);const d=r.state.drafts.at(-1);
 r=run(r.state,`master.${type}.reviseDraft`,{draft:d.id,version:d.version,fields:{...d.fields,name:'完整新修订'}});assert(!r.error);assert.equal(r.state.drafts.at(-1).approved,null);
 s=m.initial();const ready=s.drafts.find(d=>d.type===type&&!d.target);r=run(s,`master.${type}.publishDraft`,{draft:ready.id,version:ready.version,digest:ready.digest});assert(!r.error);if(type==='employee'){assert.equal(r.receipt.result.assignmentControlCreated,false);assert.equal(r.state.controls[r.receipt.result.employeeId],undefined);}
}
let s=m.initial();let r=run(s,'employee.assignEffective',{...s.assignment},'register_new_assignment');assert(!r.error);assert.equal(r.receipt.result.controlVersion,'1');assert.equal(s.controls['EMP-2'],undefined);s=r.state;assert(run(s,'employee.assignEffective',{...s.assignment},'register_new_assignment').error);
s=m.initial();const a={...s.assignment,employee:'EMP-1',employeeVersion:'5',controlVersion:'3',from:'2026-10-31T18:00:00.000000+08:00',to:'2026-11-01T08:00:00.000000+08:00'};
assert(!run(s,'employee.assignEffective',a,'register_new_assignment').error);
assert(run(s,'employee.assignEffective',{...a,from:'2026-10-26T08:00:00.000000+08:00'},'register_new_assignment').error);
assert(!run(s,'employee.assignEffective',{...a,legal:'LEGAL-B',from:'2026-10-26T08:00:00.000000+08:00'},'register_new_assignment').error);
for(const action of ['close','correct','cancel_before_start']){s=m.initial();const p={...s.assignment,employee:'EMP-1',employeeVersion:'5',controlVersion:'3',original:action==='cancel_before_start'?'ASSIGN-FUTURE':'ASSIGN-A1',legal:'LEGAL-A',action};r=run(s,'employee.assignEffective',p,'resolve_existing_assignment');assert(!r.error);assert.deepEqual(r.state.assignments,s.assignments);assert.equal(r.receipt.result.originalAssignmentMutated,false);}
s=m.initial();r=run(s,'employee.renewContract',s.contract);assert(!r.error);assert.deepEqual(r.state.contracts.slice(0,3),s.contracts);assert(run(s,'employee.renewContract',{...s.contract,document:'UPLOADED-ONLY'}).error);
for(const to of ['2026-10-26',null]){s=m.initial();r=run(s,'qualification.approve',{...s.qualification,to});assert(!r.error);assert(run(r.state,'qualification.approve',{...s.qualification,to}).error);}
assert(run(m.initial(),'qualification.approve',{...m.initial().qualification,from:'2026-10-26T00:00:00Z',to:null}).error);
assert(!m.dateOnly('2026-02-30'));assert.equal(m.instant('2026-10-26T08:00:00.000001+08:00')-m.instant('2026-10-26T00:00:00.000000Z'),1n);
s=m.initial();r=run(s,'resource.resolveTeamMembership',s.membership);assert.equal(r.receipt.result.sequenceNo,'1');assert.equal(r.state.memberEvents.at(-1).previous,null);s=r.state;
r=run(s,'resource.resolveTeamMembership',{...s.membership,resourceVersion:s.resource.version,action:'restore',at:'2026-10-15T00:00:00.000000+08:00'});assert.equal(r.receipt.result.sequenceNo,'2');s=r.state;const segments=m.memberSegments(s,'MEMBER-1');assert.equal(segments.length,2);assert.equal(segments[0].to,'2026-10-10T00:00:00.000000+08:00');assert.equal(segments[1].from,'2026-10-15T00:00:00.000000+08:00');assert.equal(segments[1].to,'2026-10-31T00:00:00.000000+08:00');
r=run(s,'resource.resolveTeamMembership',{member:'MEMBER-FUTURE',resourceVersion:s.resource.version,action:'cancel_before_start',at:'2026-10-26T00:00:00.000000+08:00'});assert.equal(r.receipt.result.sequenceNo,'1');assert.equal(r.state.memberEvents.at(-1).previous,null);assert.equal(r.state.booking,m.initial().booking);assert.equal(r.state.liveHold,m.initial().liveHold);
const denied={...m.initial(),actor:'self'};assert(run(denied,'qualification.approve',{...denied.qualification,to:null}).error);
assert.equal(seen.size,14);console.log('14 exact identities, half-open/microseconds, member chains, natural key and signed-contract finite checks passed. No browser or real HR mutation.');
