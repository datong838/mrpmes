import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
const [mode='new']=process.argv.slice(2),root=process.cwd();
const base=mode==='old'?'docs/产品视觉交互设计/执行/任务队列/Q5/P24.O19/07-改列准备守卫返修/固定runtime候选19源码/src/domains/payrollSettlement':'docs/产品视觉交互设计/交互原型/src/domains/payrollSettlement';
const S=await import(pathToFileURL(path.join(root,base,'payrollReportSourceCase.mjs'))),L=await import(pathToFileURL(path.join(root,base,'payrollReportComponentLineage.mjs')));
const results=[];
for(const change of ['none','revoke_source','source_ABA','revoke_read','offline','purpose']){
 let s=await S.createPayrollReportSourceCase();s=await S.preparePayrollReportCapture(s,S.payrollReportSourceView(s).queryDefaults);s=await S.executePayrollReportCapture(s);const key=s.attempts[0].key,first=S.payrollReportCaptureOriginal(s,key,true),id=first.effect.document.reference.documentRevisionId;
 const original=structuredClone;let hooked=false,returned,error,reads=0;
 if(change!=='none')globalThis.structuredClone=function(x,...args){
  if(!hooked&&x?.documentRevisionId===id&&x.schemaRevisionId===first.effect.document.reference.schemaRevisionId&&new Error().stack.split('\n')[3]?.includes('readCapturedPayrollReportComponentLineage')){
   hooked=true;globalThis.structuredClone=original;
   if(change==='source_ABA'){s=S.transitionPayrollReportSourceCase(s,'revoke_source');s=S.transitionPayrollReportSourceCase(s,'restore_source');}
   else s=S.transitionPayrollReportSourceCase(s,change==='purpose'?'purpose':change,change==='purpose'?'export':null);
  }
  return original(x,...args);
 };
 try{returned=await L.readCapturedPayrollReportComponentLineage(()=>{reads++;return s;},key);}catch(e){error=e.message;}finally{globalThis.structuredClone=original;}
 const row={change,hooked,reads,error:error??null,returnedContent:!!returned?.content,sourceRead:s.permissions.sourceRead,read:s.permissions.read,purpose:s.purpose,generation:s.generation};
 console.log(JSON.stringify(row));
 if(change==='none'){assert(returned.content.completeWithinSuppliedScope);assert.equal(returned.content.summaryContext[0].paidNet.value,'30.0000');assert(Object.isFrozen(returned));}
 else {assert(hooked);if(mode==='new')assert(!returned,'current owner changed during return assembly');else assert(returned?.content,'old source expected to reproduce root first red');}
 results.push(row);
}
const output={mode,base,results,scope:'作者实际fresh LOCAL owner、正常受控transition；只验证归属读取末组装，不等Browser/native/Dataset/SQL。'};
await fs.writeFile(new URL(mode==='old'?'作者旧9d实际复现.json':'作者修后末组装实际复验.json',import.meta.url),JSON.stringify(output,null,2));console.log(JSON.stringify(output,null,2));
