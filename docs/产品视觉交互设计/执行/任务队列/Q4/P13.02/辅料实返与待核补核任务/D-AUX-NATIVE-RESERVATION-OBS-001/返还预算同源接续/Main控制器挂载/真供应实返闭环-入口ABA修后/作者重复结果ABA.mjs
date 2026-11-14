import fs from'node:fs';import path from'node:path';import assert from'node:assert/strict';import{pathToFileURL}from'node:url';import{createHash}from'node:crypto';const root=process.cwd(),file=decodeURIComponent(new URL('./固定依赖/src/domains/subcontracting/subcontractAuxSupplyModel.js',import.meta.url).pathname),bytes=fs.readFileSync(file),s=bytes.toString('utf8').replace(/from\s*(['"])(\.[^'"]+)\1/g,(_,q,p)=>'from'+q+new URL(p,pathToFileURL(file)).href+q),m=await import('data:text/javascript;base64,'+Buffer.from(s+'\nexport{owners};').toString('base64')),copy=structuredClone,checks=[];
const token=m.openAuxSupplyTask({scenario:'local_empty_complete_universe'}),o=m.owners.get(token);const steps=[];
function step(name,result){steps.push({name,result});console.log(name,JSON.stringify(result));return result}
step('policy',o.localReturnSource.readPolicy());
step('prepareSupply',m.prepareAuxSupply(token,m.makeAuxSupplyInput(token)));
step('saveSupply',m.saveAuxSupplyDraft(token,m.makeAuxSupplyInput(token)));
m.setAuxSupplyRole(token,'reviewer');const a=step('approveSupply',m.approveAuxSupply(token));
m.setAuxSupplyRole(token,'warehouse');step('postSupply',m.executeAuxSupply(token,a.token));


let hit=false;const before=o.readEpoch,result=m.executeAuxSupply(token,a.token,{get loseReply(){hit=true;m.setAuxSupplyRole(token,'reviewer');m.setAuxSupplyRole(token,'warehouse');return false}});console.log('REPEATED',JSON.stringify({hit,before,after:o.readEpoch,result}));

assert.equal(result.status,'unavailable');assert.equal(o.ledger.supplies.size,1);assert.equal(o.ledger.returns.size,0);fs.writeFileSync(new URL('./作者重复结果ABA结果.json',import.meta.url),JSON.stringify({hit,before,after:o.readEpoch,result,supplies:o.ledger.supplies.size,returns:o.ledger.returns.size},null,2));
