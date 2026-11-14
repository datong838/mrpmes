import fs from'node:fs';import{createHash}from'node:crypto';
const source=fs.readFileSync(new URL('./next-cycle-first-read-point.mjs',import.meta.url),'utf8');
const sourceSHA256=createHash('sha256').update(source).digest('hex');
// Only exact control-flow handoff spans from captured actual script, no source provider/owner/API claims.
const push=source.slice(source.indexOf('  prefix.initialQualifiedResultSourceHistory??=[];'),source.indexOf('  const before=Root.inspect'));
const publish=source.slice(source.indexOf('  const reader=Object.freeze({read,verify,boundary});'),source.indexOf('assert.throws(()=>verify(structuredClone(frame)))'));
const previous={frame:{material:{grant:{id:'old-grant'}}},reader:{synthetic:true}};const prefix={initialQualifiedResultSources:previous};
new Function('prefix','previous',push)(prefix,previous);
let error;try{new Function('prefix','read','verify','boundary','methodReader','initialMethodContext','selectedMissingIds',publish)(prefix,()=>{throw Error('synthetic current source revoked at first read')},()=>{},Object.freeze({}),Object.freeze({}),{grant:{}},[]);}catch(e){error=e.message}
const result={scope:'Exact extracted publication ordering from actual next-cycle file with throwing synthetic read callback only. Not complete runJointScenario/actual source/root.',sourceSHA256,extracted:{push,publish},error,oldCompleteCycleStillInHistory:prefix.initialQualifiedResultSourceHistory[0]===previous,currentCycleHasFrame:!!prefix.initialQualifiedResultSources.frame,normalNextCyclePreconditionWouldPass:!!prefix.initialQualifiedResultSources.frame,newIncompleteCycleReplacedCompleted:prefix.initialQualifiedResultSources!==previous,expected:'first read failure should not replace last completed current cycle or strand normal next-cycle retry',domainOwnerCreated:false};
fs.writeFileSync(new URL('./next-cycle-handoff-first.json',import.meta.url),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify({sourceSHA256,error,normalNextCyclePreconditionWouldPass:result.normalNextCyclePreconditionWouldPass,oldCompleteCycleStillInHistory:result.oldCompleteCycleStillInHistory}));
