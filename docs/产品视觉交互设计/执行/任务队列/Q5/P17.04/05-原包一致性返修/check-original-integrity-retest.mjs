import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve,dirname} from 'node:path';
import {pathToFileURL,fileURLToPath} from 'node:url';
const here=dirname(fileURLToPath(import.meta.url)),root=resolve(here,'../../../../../../..');
const source=resolve(root,'docs/产品视觉交互设计/交互原型/src/domains/finance/allocationCase.mjs');
const bytes=readFileSync(source),sha=createHash('sha256').update(bytes).digest('hex');
const snap=resolve(here,`source-${sha}.mjs`);writeFileSync(snap,bytes);
const m=await import(pathToFileURL(snap));
const checks=[];const input=s=>m.allocateBusiness(s,{amount:'2000.0000',date:'2026-10-27',reason:'root-independent-original-integrity',generation:s.generation});
{
 const s=await m.createCase(),b=input(s),p=m.executeLocal(s,b);
 b.payload.allocations[0].paymentAmount='3000.0000';
 const out=await p,a=out.attempts[0];
 checks.push({name:'freeze B before async digest',expected:'same B and same result amount or explicit rejection',passed:a.business.payload.allocations[0].paymentAmount===a.result.allocations[0].paymentAmount,originalB:a.business.payload.allocations[0].paymentAmount,resultR:a.result.allocations[0].paymentAmount});
}
{
 const s=await m.createCase(),b=input(s);const lost=await m.executeLocal(s,b,{unknown:true,commitWhenUnknown:true});const key=lost.attempts[0].key;
 const corrupt=m.clone(lost);corrupt.attempts[0].lookupResult.paymentId='00000000-0000-4000-8000-000000000099';
 try{const out=m.lookupOriginal(corrupt,key),a=out.attempts[0];checks.push({name:'unknown result immutable original digest',expected:'reject or preserve authentic original',passed:a.result.paymentId===lost.payment.id && a.resultDigest===await m.digest(a.result),actualStatus:a.status,resultDigestMatches:a.resultDigest===await m.digest(a.result)});}catch(e){checks.push({name:'unknown result immutable original digest',passed:true,rejected:e.message});}
 const wrong=m.clone(lost);wrong.attempts[0].business.reason='replacement body under original key';
 try{const out=m.lookupOriginal(wrong,key),a=out.attempts[0];checks.push({name:'unknown original B matches original digest',expected:'reject changed body',passed:a.requestDigest===await m.digest(a.business),actualStatus:a.status});}catch(e){checks.push({name:'unknown original B matches original digest',passed:true,rejected:e.message});}
 const correct=m.lookupOriginal(lost,key);checks.push({name:'normal original lookup preserves single allocation',passed:correct.allocations.length===1&&correct.attempts.length===1&&correct.attempts[0].result.paymentId===lost.payment.id});
 try{m.lookupOriginal({...lost,access:false},key);checks.push({name:'current revoked read',passed:false});}catch{checks.push({name:'current revoked read',passed:true});}
}
const report={scope:'controlled model consistency counterexamples, not ordinary UI tampering or production IAM vulnerability; source snapshots and red preserved',sourceSha256:sha,sourceStable:createHash('sha256').update(readFileSync(source)).digest('hex')===sha,checks,green:checks.filter(x=>x.passed).length,red:checks.filter(x=>!x.passed).length};
writeFileSync(resolve(here,'02-original-integrity-retest.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));
