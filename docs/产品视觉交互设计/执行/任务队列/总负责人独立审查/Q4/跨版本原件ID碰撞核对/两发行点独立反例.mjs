import assert from'node:assert/strict';import{writeFileSync}from'node:fs';
const results=[];
for(const label of ['旧绑定13','旧新实收33','当前修复快照']){
 const m=await import(new URL(`./${label}/docs/产品视觉交互设计/交互原型/src/domains/subcontracting/subcontractCustodyModel.js`,import.meta.url));
 for(const[point,targetIssue]of[['source',1],['result',3]]){
  const o=m.openSubcontractCustodySources(),role=r=>m.setSubcontractCustodyRole(o,r),read=(r,k)=>m.readSubcontractCustodyDocument(o,r,k),all=()=>[m.subcontractCustodyView(o),m.subcontractDirectBindingView(o),m.subcontractDispatchView(o),m.subcontractDirectActualView?.(o)??null];
  assert.equal(m.prepareCustodyDirectBinding(o).status,'prepared');assert.equal(m.saveCustodyDirectBindingDraft(o,m.makeCustodyDirectBindingInput(o)).status,'saved');role('reviewer');const ba=m.approveCustodyDirectBinding(o);role('warehouse');const br=m.executeCustodyDirectBinding(o,ba.token);assert.equal(br.status,'committed');const original=read(br.reference,'direct_result');assert(original);role('coordinator');assert.equal(m.saveCustodyDispatchDraft(o,m.makeCustodyDispatchInput(o)).status,'saved');role('reviewer');const a=m.approveCustodyDispatch(o);role('warehouse');const before=all(),fn=crypto.randomUUID;let issueCount=0,injected=false,callStacks=[];let outcome;
  crypto.randomUUID=()=>{const s=new Error().stack;if(/\n\s*at issue \(/.test(s)){issueCount++;callStacks.push(s.split('\n').slice(1,7));if(issueCount===targetIssue){injected=true;return br.reference.id;}}return fn.call(crypto);};
  try{outcome=m.executeCustodyDispatch(o,a.token);}finally{crypto.randomUUID=fn;}
  assert(injected,'true issue allocation injection missing');const after=all(),oldRead=read(br.reference,'direct_result'),oldSame=oldRead?.bytes===original.bytes,rolled=JSON.stringify(before)===JSON.stringify(after);let replacement=null;if(outcome.status==='committed')replacement=read(outcome.reference,'dispatch_result');
  const result={version:label,injection:point,targetDocumentIssueNumber:targetIssue,originalResultReference:br.reference,originalResultBytes:original.bytes,outcome,oldOriginalReadable:!!oldRead,oldBytesUnchanged:oldSame,wholeViewRollback:rolled,issuedDocumentsReached:issueCount,callStacks,replacementReference:replacement?.reference??null};
  if(label==='当前修复快照'){assert.equal(outcome.status,'failed');assert.equal(outcome.key,a.key);assert.equal(rolled,true);assert.equal(oldSame,true);const retry=m.executeCustodyDispatch(o,a.token);assert.equal(retry.status,'committed');assert.equal(retry.key,a.key);assert.equal(read(br.reference,'direct_result').bytes,original.bytes);result.sameKeyRetry={status:retry.status,key:retry.key,oldBytesUnchanged:true};}
  else{assert.equal(outcome.status,'committed');assert.equal(oldSame,false);assert.equal(oldRead,null);assert.equal(rolled,false);assert.equal(issueCount,3);result.confirmedProductRed='immutable document ID collision overwrote prior successful result; no rollback';}
  results.push(result);console.log(label,point,outcome.status,'oldReadable',!!oldRead,'rollback',rolled);
 }
}
writeFileSync(new URL('./独立碰撞首证.json',import.meta.url),JSON.stringify({results,scope:'two actual document allocation points only; six fresh real owners; no JSON bootstrap or private Map mutation'},null,2));
