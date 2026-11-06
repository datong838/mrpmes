import test from 'node:test';
import assert from 'node:assert/strict';
import {presentationCAS,preserveLatePresentation} from './reconciliationPresentationCommit.mjs';
import * as wage from '../payrollCalculation/payrollCase.mjs';

test('committed unknown remains exact original task when a new owner replaces the presentation before completion delivery',async()=>{
 const expected=wage.createPayrollCase();
 const prepared=await wage.preparePayrollCase(expected,wage.initialPayrollCaseInput(expected));
 const finished=await wage.executePayrollCase(expected,prepared,{loseResponse:true});
 const replacement=wage.createPayrollCase();
 const current=presentationCAS(expected,finished)(replacement);
 assert.equal(current,replacement);
 const late=preserveLatePresentation([],expected,finished);
 assert.equal(late[0].dto,finished);assert.equal(late[0].doesNotGrantWrite,true);
 const key=finished.attempts[0].key;
 const recovered=wage.lookupPayrollCase(late[0].dto,key);
 const original=wage.payrollCaseOriginal(recovered,key);
 assert.ok(original.run.result);assert.equal(recovered.attempts.length,1);assert.equal(recovered.runs.length,1);
 assert.equal(current,replacement);
 assert.deepEqual(wage.payrollCaseOriginal(wage.lookupPayrollCase(recovered,key),key),original);
});

test('same DTO accepts an unmounted presentation completion; new head and nonnull initializer reject an old closure',()=>{
 const expected=wage.createPayrollCase();
 const next=wage.transitionPayrollCase(expected,'revoke_source');
 assert.equal(presentationCAS(expected,next)(expected),next);
 const newer=wage.transitionPayrollCase(next,'revoke_read');
 assert.equal(presentationCAS(expected,next)(newer),newer);
 assert.equal(wage.payrollCaseView(newer).kind,'unavailable');
 assert.equal(presentationCAS(null,expected)(next),next);
 assert.equal(presentationCAS(null,expected)(null),expected);
 // Busy/notice live outside the native DTO and therefore cannot change identity.
 const busy={value:true},notice={value:'waiting'};busy.value=false;notice.value='delivered';
 assert.equal(presentationCAS(expected,next)(expected),next);
});

test('late queue never rolls an original task back and never bypasses actual result/purpose permissions',async()=>{
 let expected=wage.createPayrollCase();
 let done=await wage.executePayrollCase(expected,await wage.preparePayrollCase(expected,wage.initialPayrollCaseInput(expected)),{loseResponse:true});
 const recovered=wage.lookupPayrollCase(done,done.attempts[0].key);
 let late=preserveLatePresentation([],expected,done);
 late=preserveLatePresentation(late,done,recovered);
 assert.equal(preserveLatePresentation(late,expected,done),late);
 const denied=wage.transitionPayrollCase(recovered,'revoke_read');
 late=preserveLatePresentation(late,recovered,denied);
 assert.throws(()=>wage.payrollCaseOriginal(late[0].dto,done.attempts[0].key));
 assert.equal(wage.payrollCaseView(denied).kind,'unavailable');
});
