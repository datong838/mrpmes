import fs from'node:fs';import{createHash}from'node:crypto';
const here=new URL('./',import.meta.url),root=new URL('../',here);const deps=['physicalSession.mjs','physicalTransitions.mjs','physicalClock.mjs','来源/physicalSources.mjs','来源/physicalWireArtifacts.mjs'];const pin=()=>Object.fromEntries(deps.map(f=>[f,createHash('sha256').update(fs.readFileSync(new URL(f,root))).digest('hex')]));const before=pin();
const{initialPhysicalSession:init,physicalReducer:reduce,executePhysical:execute,physicalIssues:issues,physicalView:view}=await import(new URL('physicalSession.mjs',root));
const event=s=>({id:crypto.randomUUID(),at:s.at});const outputs=[];
for(const mode of ['sync_throw','async_reject']){
 let s=reduce(init(),{type:'ack',value:true});const first=event(s),beforeInput={kind:s.kind,at:s.at,generation:s.generation,payload:s.payload,confirmation:s.confirmation};
 const hook=mode==='sync_throw'?()=>{throw Error('SYNC_REVIEW_FAILURE');}:async()=>{throw Error('ASYNC_REVIEW_FAILURE');};
 s=await execute(s,first,{beforeCommit:hook});const afterFirst={error:s.error,issues:issues(s),history:s.history,pending:s.pending,generation:s.generation,confirmation:s.confirmation};
 s=reduce(s,{type:'ack',value:true});const second=event(s);s=await execute(s,second);const final=view(s);
 outputs.push({mode,beforeInput,first,afterFirst,second,afterRetry:{error:final.error,issues:issues(s),history:final.history,pending:final.pending,attempt:final.aggregate?.attempt??null}});
}
const after=pin(),report={before,after,fixtureDrift:deps.filter(f=>before[f]!==after[f]),outputs,scope:'local hook failure before candidate effect only, no generic unknown/native retry permission'};const name='sync-hook-replay-'+new Date().toISOString().replace(/[:.]/g,'-')+'.json';fs.writeFileSync(new URL(name,here),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({name,fixtureDrift:report.fixtureDrift,outputs:outputs.map(r=>({mode:r.mode,afterFirst:r.afterFirst,afterRetry:r.afterRetry}))},null,2));
