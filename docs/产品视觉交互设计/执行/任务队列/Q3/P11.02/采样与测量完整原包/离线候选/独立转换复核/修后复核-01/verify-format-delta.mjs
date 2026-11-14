import fs from 'node:fs';import {createHash}from'node:crypto';import assert from'node:assert/strict';
const here=new URL('./',import.meta.url),root=new URL('../../',here),frozen=new URL('../',here);
const deps=['physicalTransitions.mjs','来源/physicalSources.mjs'],sha=p=>createHash('sha256').update(fs.readFileSync(new URL(p,root))).digest('hex'),before=Object.fromEntries(deps.map(p=>[p,sha(p)]));
const {applyPhysicalTransition}=await import(new URL('physicalTransitions.mjs',root));const {physicalSources:S,observePhysicalSource,physicalSourceIssues,defaultPhysicalContext}=await import(new URL('来源/physicalSources.mjs',root));const {clone,id}=await import(new URL('physicalCodec.mjs',root));const {physicalValidate}=await import(new URL('编码/physicalSchema.mjs',root));
const rows=[];
for(const [file,kind,code]of [['repro-26.json','reconcile','reconcileUnknown'],['repro-28.json','outcome','recordOutcome']]){
 const old=JSON.parse(fs.readFileSync(new URL(file,frozen))),a=clone(old.original),delta=[];
 if(!Object.prototype.hasOwnProperty.call(a.attempt.control,'status')){delta.push({path:'/attempt/control/status',before:{missing:true},after:a.attempt.status});a.attempt.control.status=a.attempt.status;}
 const source=observePhysicalSource(code,a,'normal',S.observedAt),context=defaultPhysicalContext(code),payload=file==='repro-26.json'?clone(source.body):clone(old.payload);
 const ctx={...old.context,key:'SYN-FORMAT-DELTA-'+file,receiptId:id('format-delta','receipt',file),source};
 const row={file,scope:'pure current-format fixture construction; NOT old issuer/reader/migration verification',delta,sourceRegeneratedWithCurrentFactory:true,originalOldSourceRetainedInFrozenFile:true,aggregate:a,payload,context:ctx,sourceGuardIssues:physicalSourceIssues(code,payload,a,source,context)};
 try{const out=applyPhysicalTransition(kind,payload,a,ctx);row.accepted=true;row.result=out.result;row.resultSchema=physicalValidate(kind,'result',out.result);row.countsBefore=a.pieces.map(p=>p.completedPhysicalAttempts);row.countsAfter=out.aggregate.pieces.map(p=>p.completedPhysicalAttempts);row.changedOutcomes=out.written.outcomes.length;row.affectedObjects=out.affectedObjects;if(file==='repro-26.json'){assert.deepEqual(row.sourceGuardIssues,[]);assert(row.resultSchema.valid);assert.deepEqual(row.countsAfter,row.countsBefore);assert.equal(row.changedOutcomes,1);}}catch(e){row.accepted=false;row.error=e.message;}
 rows.push(row);
}
const after=Object.fromEntries(deps.map(p=>[p,sha(p)])),report={before,after,drift:deps.filter(p=>before[p]!==after[p]),rows};const name='format-delta-'+new Date().toISOString().replace(/[:.]/g,'-')+'.json';fs.writeFileSync(new URL(name,here),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({name,drift:report.drift,rows:rows.map(r=>({file:r.file,delta:r.delta,guard:r.sourceGuardIssues,accepted:r.accepted,error:r.error,changedOutcomes:r.changedOutcomes,countsAfter:r.countsAfter}))},null,2));
