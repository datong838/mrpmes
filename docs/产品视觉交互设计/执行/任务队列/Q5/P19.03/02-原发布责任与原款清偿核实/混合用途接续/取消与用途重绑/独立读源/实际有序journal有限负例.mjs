import fs from 'node:fs';import assert from 'node:assert/strict';import crypto from 'node:crypto';
import {canonical} from '/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/payrollCalculation/payrollExact.mjs';
import {verifyMixedJournalContent as verify} from '/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/payrollSettlement/reconciliationMixedJournal.mjs';
import {verifyReconciliationEffectContent as verifyPayroll} from '/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/payrollSettlement/reconciliationMixedEffect.mjs';
const domain='/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/payrollSettlement/',names=['Case','Journal','Effect','Operations'].map(n=>'reconciliationMixed'+n+'.mjs');export const pins=()=>Object.fromEntries(names.map(n=>[n,crypto.createHash('sha256').update(fs.readFileSync(domain+n)).digest('hex')]));
const startPins=pins(),base=new URL('../实际私有提交-b61fd390-b2f9-4cea-b8ff-7afbdbd2ad89/',import.meta.url);
function read(prefix){const dir=decodeURIComponent(base.pathname),file=fs.readdirSync(dir).find(n=>n.startsWith(prefix+'-'));return {file:new URL(file,base),value:JSON.parse(fs.readFileSync(new URL(file,base)))};}
const first=read('03'),cancel=read('08'),next=read('10'),initial=read('02'),final=read('13'),cur=final.value,documents=new Map(cur.documents.map(d=>[d.reference.documentRevisionId,d]));
const resolver=ref=>{const d=documents.get(ref.documentRevisionId);assert(d&&canonical(d.reference)===canonical(ref),'exact actual document reference');return d.body;};
const journal={initialData:initial.value.currentData,initialControls:initial.value.controls,currentData:cur.currentData,currentControls:cur.controls,payrollSnapshotRefs:cur.completedSnapshotRefs,ordinaryEffects:cur.ordinaryHistory},positive=await verify(journal,resolver),checks=[];
for(const [label,mutate] of [
 ['reverse two actual payroll snapshots',x=>x.payrollSnapshotRefs.reverse()],
 ['duplicate actual payroll snapshot',x=>x.payrollSnapshotRefs.push(x.payrollSnapshotRefs[1])],
 ['move cancellation before first payroll',x=>x.ordinaryEffects[0].payrollSnapshotCount=0],
 ['drop cancellation while final scope/direct retained',x=>x.ordinaryEffects=[]],
 ['duplicate cancellation in actual ordered list',x=>x.ordinaryEffects.push(structuredClone(x.ordinaryEffects[0]))],
 ['invent earlier cancellation receipt predecessor',x=>x.ordinaryEffects[0].priorCancellationReceiptIds=[crypto.randomUUID()]],
 ['change cancellation before controls to final controls',x=>x.ordinaryEffects[0].beforeControls=structuredClone(x.currentControls)],
 ['change original financial document version in final source',x=>x.currentData.financialDocuments[0].row_version='2'],
 ['append unjournalled payroll row',x=>x.currentData.payrollAllocations.push({...x.currentData.payrollAllocations.at(-1),id:crypto.randomUUID()})],
 ['rewind A scope head after later payroll',x=>x.currentData.useScopes[0].current_event_id=x.initialData.useScopes[0].current_event_id]
 ]){const x=structuredClone(journal);mutate(x);let error;try{await verify(x,resolver);}catch(e){error=e.message;}checks.push({label,rejected:!!error,error});if(!error)fs.writeFileSync(new URL('首红-'+label+'.json',import.meta.url),JSON.stringify(x,null,2));assert(error,label);}
const lastPositive=await verifyPayroll(next.value.effect),report={scope:'Independent Case/Journal/Effect/Operations review only; MixedCancellation and MixedSource are reviewer-authored dependencies and are NOT independent-review claims.',startPins,endPins:pins(),positive:{payrollSnapshots:journal.payrollSnapshotRefs.length,ordinaryEffects:journal.ordinaryEffects.length,ordinaryReceiptIds:positive.ordinaryReceiptIds,firstPayrollAmount:first.value.effect.result.matches[0].paymentAmount,cancellationRecovery:cancel.value.effect.result.recovered.paymentAmount,lastPayrollAmount:next.value.effect.result.matches[0].paymentAmount,lastBudget:next.value.effect.budgetAfter.afterBudgetSnapshot.payment.remainingAmount,lastEffectVerified:lastPositive},checks,inputSHA256:Object.fromEntries([first,cancel,next,initial,final].map(o=>[decodeURIComponent(o.file.pathname),crypto.createHash('sha256').update(fs.readFileSync(o.file)).digest('hex')]))};fs.writeFileSync(new URL('实际有序journal有限负例.actual.json',import.meta.url),JSON.stringify(report,null,2));console.log(JSON.stringify({positive:report.positive,checks,pinsStable:canonical(report.startPins)===canonical(report.endPins)},null,2));
