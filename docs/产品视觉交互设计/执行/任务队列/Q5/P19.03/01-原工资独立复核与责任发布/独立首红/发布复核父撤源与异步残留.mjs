import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const root=process.cwd();
const payroll=await import(pathToFileURL(resolve(root,'docs/产品视觉交互设计/交互原型/src/domains/payrollCalculation/payrollCase.mjs')));
const pub=await import(pathToFileURL(resolve(root,'docs/产品视觉交互设计/交互原型/src/domains/payrollSettlement/publicationCase.mjs')));
let parent=payroll.createPayrollCase();
parent=await payroll.executePayrollCase(parent,await payroll.preparePayrollCase(parent,payroll.initialPayrollCaseInput(parent)));
let s=await pub.createPublicationCase(()=>parent);
const before=pub.publicationReviewOriginal(s),results=[];
parent=payroll.transitionPayrollCase(parent,'revoke_source');
try{const after=pub.publicationReviewOriginal(s);results.push({case:'parent_source_revoked',returned:true,documents:after.documents.length,originalSourceDocs:after.snapshot.original.run.documents.length,same:JSON.stringify(before)===JSON.stringify(after)});}catch(e){results.push({case:'parent_source_revoked',rejected:e.message});}
parent=payroll.transitionPayrollCase(parent,'restore_source');
s=await pub.reobservePublicationSource(s);
const pre=pub.publicationReviewOriginal(s);
const pending=pub.submitPublicationReview(s,{businessDate:'2026-10-28',reason:'独立异步撤源检查'});
parent=payroll.transitionPayrollCase(parent,'revoke_source');
try{await pending;results.push({case:'async_submit',unexpectedSuccess:true});}catch(e){results.push({case:'async_submit',rejected:e.message});}
try{const post=pub.publicationReviewOriginal(s);results.push({case:'async_submit_residue',stage:pub.publicationView(s).stage,beforeDocs:pre.documents.length,afterDocs:post.documents.length,newRoles:post.documents.slice(pre.documents.length).map(d=>d.localSchemaRole),proposal:post.proposal});}catch(e){results.push({case:'async_submit_residue',readRejected:e.message});}
console.log(JSON.stringify(results,null,2));
