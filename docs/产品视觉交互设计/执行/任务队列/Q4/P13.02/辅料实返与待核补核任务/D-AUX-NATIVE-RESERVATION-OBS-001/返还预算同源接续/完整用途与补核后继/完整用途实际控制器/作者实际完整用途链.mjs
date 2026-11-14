import fs from'node:fs';import path from'node:path';import assert from'node:assert/strict';import{pathToFileURL}from'node:url';import{createHash}from'node:crypto';const root=process.cwd(),file=decodeURIComponent(new URL('./固定依赖/src/domains/subcontracting/subcontractAuxSupplyModel.js',import.meta.url).pathname),bytes=fs.readFileSync(file),s=bytes.toString('utf8').replace(/from\s*(['"])(\.[^'"]+)\1/g,(_,q,p)=>'from'+q+new URL(p,pathToFileURL(file)).href+q),m=await import('data:text/javascript;base64,'+Buffer.from(s+'\nexport{owners};').toString('base64')),copy=structuredClone,checks=[];
const token=m.openAuxSupplyTask({scenario:'local_empty_complete_universe'}),o=m.owners.get(token);const steps=[];
function step(name,result){steps.push({name,result});console.log(name,JSON.stringify(result));return result}
step('policy',o.localReturnSource.readPolicy());
step('prepareSupply',m.prepareAuxSupply(token,m.makeAuxSupplyInput(token)));
step('saveSupply',m.saveAuxSupplyDraft(token,m.makeAuxSupplyInput(token)));
m.setAuxSupplyRole(token,'reviewer');const a=step('approveSupply',m.approveAuxSupply(token));
m.setAuxSupplyRole(token,'warehouse');step('postSupply',m.executeAuxSupply(token,a.token));

const supplyId=[...o.ledger.supplies.keys()][0],locationId=o.ledger.parents.get(o.sourceParentId).location_id;
step('observeReturn',m.observeAuxReturn(token,{sourceSupplyId:supplyId,quantity:'5.000000',occurredAt:new Date().toISOString(),readViewId:crypto.randomUUID(),originEventKey:'LOCAL-AUX-RETURN-'+crypto.randomUUID(),destinationLocationId:locationId}));
m.setAuxSupplyRole(token,'coordinator');const ri=m.makeAuxReturnInput(token);step('returnInput',ri);step('prepareReturn',m.prepareCompleteAuxReturn(token,ri));
m.setAuxSupplyRole(token,'reviewer');step('approveReturn',m.approveAuxReturn(token));
m.setAuxSupplyRole(token,'warehouse');step('postReturnLostACK',m.executeAuxReturn(token,{loseReply:true}));step('recoverReturn',m.queryAuxReturn(token));
step('finalLedger',{supplies:o.ledger.supplies.size,returns:o.ledger.returns.size,postedReturns:o.postedReturns.size,parents:[...o.ledger.parents.values()].map(x=>({quantity:x.quantity,status:x.stock_status})),pending:o.pendingReturnOperation,history:m.auxReturnTaskView(token).history});
assert.equal(steps.find(x=>x.name==='prepareSupply').result.status,'prepared');assert.equal(steps.find(x=>x.name==='postSupply').result.status,'committed');assert.equal(steps.find(x=>x.name==='observeReturn').result.state,'complete');assert.equal(steps.find(x=>x.name==='prepareReturn').result.status,'saved');assert.equal(steps.find(x=>x.name==='approveReturn').result.status,'approved');const lost=steps.find(x=>x.name==='postReturnLostACK').result,recovered=steps.find(x=>x.name==='recoverReturn').result;assert.equal(lost.status,'unknown');assert.equal(recovered.status,'recovered');assert.equal(lost.operationId,recovered.response.operationId);assert.deepEqual(lost.namespace,recovered.response.namespace);assert.equal(o.ledger.returns.size,1);assert.equal(o.postedReturns.size,1);assert.deepEqual([...o.ledger.parents.values()].map(x=>x.quantity),['70.000000','5.000000']);assert.equal(o.pendingReturnOperation,null);fs.writeFileSync(new URL('./作者实际完整用途链结果.json',import.meta.url),JSON.stringify(steps,null,2));

assert.equal([...o.ledger.returns.values()][0].quality_return_status,'complete');assert.equal(o.returnsTask.view().current.business.payload.qualityResolution.kind,'complete');
