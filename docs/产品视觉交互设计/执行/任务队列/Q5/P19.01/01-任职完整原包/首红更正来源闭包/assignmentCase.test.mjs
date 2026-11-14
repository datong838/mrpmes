import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from './assignmentCase.mjs';
const setup=(profile='existing')=>{const s=m.createAssignmentCase(profile);return {s,i:m.initialAssignmentInput(s)};};
async function register(s,i=m.initialAssignmentInput(s),opts={}){return m.executeAssignment(s,await m.prepareAssignment(s,'register',i),opts);}
async function resolve(s,i,opts={}){return m.executeAssignment(s,await m.prepareAssignment(s,'resolve',i),opts);}

test('existing complete originals, source hashes and full current frame',async()=>{
 const {s,i}=setup(),p=await m.prepareAssignment(s,'register',i);assert.equal(p.business.payload.employee.expectedVersion,'9007199254741093');assert.equal(p.business.payload.employeeControl.expectedVersion,'2');assert.equal(p.business.payload.bootstrapAuthority,null);assert.equal(p.documents.source.allAssignments.length,2);assert.equal(p.documents.source.allEvents.length,2);assert.equal(p.documents.source.allFrames.length,2);assert.equal(p.business.payload.completePriorAssignmentSet.contentDigest,await m.digest(p.documents.source));
 const n=await m.executeAssignment(s,p),a=n.attempts[0];assert.equal(a.requestDigest,await m.digest(a.business));assert.equal(a.resultDigest,await m.digest(a.result));assert.equal(a.result.effectiveSegmentIds.length,3);assert.equal(n.control.version,'3');assert.equal(n.control.constraintsEpoch,'4');assert.equal(n.events.at(-1).previousEventId,s.control.currentEventId);assert.equal(n.events.at(-1).sequenceNo,'3');assert.deepEqual(n.assignments.slice(0,2),s.assignments);assert.deepEqual(n.frames.slice(0,2),s.frames);assert.deepEqual(n.historicalLabor,s.historicalLabor);assert.deepEqual(n.historicalPayroll,s.historicalPayroll);assert.ok(n.segments.every(x=>x.controlVersion==='3'&&x.currentEventId===n.control.currentEventId));
});
test('absent control has no future ID; unknown recovers only sealed first result',async()=>{
 const {s,i}=setup('bootstrap'),p=await m.prepareAssignment(s,'register',i);assert.equal(s.control,null);assert.equal(i.controlExpectedVersion,null);assert.equal(p.business.payload.employeeControl,null);assert.ok(p.business.payload.bootstrapAuthority);assert.equal(p.documents.bootstrap.newControlIdSupplied,false);assert.equal(p.documents.bootstrap.syntheticZeroVersionUsed,false);
 let n=await m.executeAssignment(s,p,{loseResponse:true});assert.equal(n.control,null);assert.equal(n.attempts[0].result,null);assert.equal(m.assignmentCurrent(n).segments,null);const b=m.canonical(n.attempts[0].business);n=m.lookupAssignment(n,n.attempts[0].key);assert.equal(n.control.version,'1');assert.equal(n.control.constraintsEpoch,'1');assert.equal(n.events[0].sequenceNo,'1');assert.equal(n.events[0].previousEventId,null);assert.equal(m.canonical(n.attempts[0].business),b);assert.equal(n.assignments.length,1);assert.equal(n.frames.length,1);
});
test('half-open adjacency retains microseconds, rejects one microsecond overlap and bad calendar',async()=>{
 const {s,i}=setup();await m.prepareAssignment(s,'register',i);await assert.rejects(m.prepareAssignment(s,'register',{...i,validFrom:'2026-10-20T07:59:59.999999+08:00'}),/重叠/);for(const value of ['2026-02-30T08:00:00+08:00','2026-10-20T08:00:00.0000001+08:00','2026-10-20T08:00:00'])await assert.rejects(m.prepareAssignment(s,'register',{...i,validFrom:value}),/真实带时区/);assert.equal(m.assignmentCurrent(s).eventCount,2);
});
test('cross real employer and explicit concurrent kinds do not use tenant-wide exclusion',async()=>{
 const {s,i}=setup(),other=s.scopeCatalog[1].legalEntityId;const p=await m.prepareAssignment(s,'register',{...i,legalEntityId:other,validFrom:s.assignments[0].from});assert.equal(p.preview.row.legalEntityId,other);const n=await register(s,{...i,assignmentKind:'concurrent',validFrom:s.assignments[0].from});assert.equal(n.segments.length,3);
});
test('close appends event, replaces whole current projection and preserves original/history',async()=>{
 const {s}=setup(),n=await register(s),a=n.assignments.at(-1),input=m.initialResolutionInput(n,a.id),r=await resolve(n,input);assert.equal(r.attempts.at(-1).business.payload.correctionBody,null);assert.equal(r.attempts.at(-1).result.originalAssignmentMutated,false);assert.deepEqual(r.assignments,n.assignments);assert.deepEqual(r.frames.slice(0,-1),n.frames);assert.equal(r.segments.find(x=>x.id===a.id).to,input.effectiveAt);assert.equal(a.to,'2026-10-31T18:00:00.000000+08:00');assert.ok(r.segments.every(x=>x.controlVersion===r.control.version));await assert.rejects(m.prepareAssignment(r,'resolve',{...input,controlExpectedVersion:r.control.version}),/已关闭终点/);
});
test('cancel future removes current segment; past cancellation is refused',async()=>{
 const {s}=setup(),future=s.assignments[1],i=m.initialResolutionInput(s,future.id),n=await resolve(s,i);assert.equal(i.action,'cancel_before_start');assert.equal(n.segments.length,1);assert.deepEqual(n.assignments,s.assignments);assert.equal(n.attempts[0].result.effectiveSegmentIds.length,1);await assert.rejects(m.prepareAssignment(n,'resolve',{...i,assignmentId:s.assignments[0].id,controlExpectedVersion:n.control.version}),/开始前/);
});
test('correct uses complete local comparison, no original mutation or old-body reopening',async()=>{
 const {s}=setup(),i={...m.initialResolutionInput(s,s.assignments[0].id),action:'correct',effectiveAt:s.clock},p=await m.prepareAssignment(s,'resolve',i);assert.ok(p.business.payload.correctionBody);assert.equal(p.business.payload.correctionBody.contentDigest,await m.digest(p.documents.correction));const n=await m.executeAssignment(s,p);assert.deepEqual(n.assignments,s.assignments);assert.notEqual(n.segments[0].positionId,s.segments[0].positionId);assert.equal(n.segments[0].to,s.segments[0].to);await assert.rejects(m.prepareAssignment(n,'resolve',{...i,controlExpectedVersion:n.control.version}),/旧正文/);
});
test('restore read grants no write; readonly lookup can retrieve original committed result',async()=>{
 const {s}=setup(),p=await m.prepareAssignment(s,'register',m.initialAssignmentInput(s));let n=await m.executeAssignment(s,p,{loseResponse:true});n=m.transitionAssignment(n,'revoke_read');assert.equal(m.canReadAssignment(n),false);assert.throws(()=>m.lookupAssignment(n,n.attempts[0].key),/读取权/);n=m.transitionAssignment(n,'restore_read');assert.equal(n.permissions.write,false);n=m.lookupAssignment(n,n.attempts[0].key);assert.equal(n.attempts[0].status,'recorded');await assert.rejects(m.prepareAssignment(n,'register',m.initialAssignmentInput(n)),/仅可读取/);
});
test('P1 reread neither clears pending P2 nor rewinds current head after P2 recovery',async()=>{
 const {s}=setup(),n=await register(s),first=n.attempts[0];let x=await resolve(n,m.initialResolutionInput(n,n.assignments.at(-1).id),{loseResponse:true});x=m.lookupAssignment(x,first.key);assert.equal(x.attempts[1].status,'unknown');assert.equal(x.attempts[1].result,null);x=m.lookupAssignment(x,x.attempts[1].key);const current=m.canonical(m.assignmentCurrent(x)),second=m.canonical(x.attempts[1]);x=m.lookupAssignment(x,first.key);assert.equal(m.canonical(m.assignmentCurrent(x)),current);assert.equal(m.canonical(x.attempts[1]),second);assert.deepEqual(x.attempts[0],first);
});
test('not found keeps exact identity/key/input and no invented result or next request',async()=>{
 const {s}=setup('bootstrap');let n=await register(s,m.initialAssignmentInput(s),{commit:false,loseResponse:true});const a=m.canonical(n.attempts[0]);n=m.lookupAssignment(n,n.attempts[0].key);assert.equal(m.canonical(n.attempts[0]),a);assert.equal(n.control,null);assert.equal(n.events.length,0);await assert.rejects(m.prepareAssignment(n,'register',m.initialAssignmentInput(n)),/结果未知/);
});
test('private whole head rejects edits/old permission heads; source getter is captured once',async()=>{
 const {s,i}=setup();const fake=structuredClone(s);fake.control.version='900';assert.equal(m.ownsAssignment(fake),false);const revoked=m.transitionAssignment(s,'revoke_write');assert.equal(m.ownsAssignment(s),false);await assert.rejects(m.prepareAssignment(revoked,'register',i),/仅可读取/);let reads=0;const {s:t,i:j}=setup(),changed={...t};Object.defineProperty(changed,'segments',{enumerable:true,get(){reads++;return reads===1?t.segments:[];}});await assert.rejects(m.prepareAssignment(changed,'register',{...j,validFrom:t.assignments[0].from}),/重叠/);assert.equal(reads,1);
});
test('prepared frame and execute options captured before first await; concurrent duplicate cannot commit',async()=>{
 const {s,i}=setup(),pending=m.prepareAssignment(s,'register',i);i.reason='changed after call';const p=await pending;assert.notEqual(p.business.reason,i.reason);let reads=0;const opts={get commit(){reads++;return reads===1?true:false;}};const run=m.executeAssignment(s,p,opts);await assert.rejects(m.executeAssignment(s,p),/正在封存/);const n=await run;assert.equal(reads,1);assert.equal(n.assignments.length,3);assert.equal(n.attempts.length,1);
});
test('missing/policy/period/stale control gates preserve known collection rather than fabricate zero',async()=>{
 for(const kind of ['missing','conflict','close_period']){const {s}=setup(),n=m.transitionAssignment(s,kind);if(kind==='missing'){assert.equal(m.assignmentCurrent(n).kind,'incomplete');assert.equal(m.assignmentCurrent(n).segments,null);}await assert.rejects(m.prepareAssignment(n,'register',m.initialAssignmentInput(n)));assert.equal(n.attempts.length,0);}
 const {s,i}=setup('bootstrap');await assert.rejects(m.prepareAssignment(s,'register',{...i,controlExpectedVersion:'0'}),/控制记录原版本/);
});
