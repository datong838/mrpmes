import fs from 'node:fs';import path from 'node:path';import {fileURLToPath,pathToFileURL} from 'node:url';import {createHash,randomUUID} from 'node:crypto';import assert from 'node:assert/strict';
const here=path.dirname(fileURLToPath(import.meta.url));let root=here;while(!fs.existsSync(path.join(root,'HANDOFF.md')))root=path.dirname(root);
const previousPath=path.join(here,'identity-independent-1161a4a2-1b80-44b0-9843-c09080e6dfc3.json'),original=JSON.parse(fs.readFileSync(previousPath));
const src=path.join(root,'docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance/coreLocalAuthorityIdentity.js'),hash=x=>createHash('sha256').update(x).digest('hex'),sourceSHA=hash(fs.readFileSync(src));
const snap=path.join(here,`lifecycle-source-${sourceSHA}.txt`);if(!fs.existsSync(snap))fs.writeFileSync(snap,fs.readFileSync(src),{flag:'wx'});
const {openLocalAuthorityIdentityControlPlane:open}=await import(pathToFileURL(src));
const from=original.signedConfiguration.configuration.validFrom,until=original.signedConfiguration.configuration.validUntil;
const statements=original.results[0].verified.ownerStatements.map(x=>({statement:JSON.parse(x.statementBytes),signatureBase64:x.signatureBase64}));
// Public original teaching signatures are replayed exactly to test lifecycle
// logic. expectedImplementationSHA is the original signed teaching host pin;
// this does not assert adoption of that old configuration for the new code.
const options={signedConfiguration:original.signedConfiguration,trustedRootPublicKeySpkiBase64:original.publicRootSpkiBase64,expectedImplementationSHA256:original.sourceSHA256};
const results=[];
for(const mode of ['expiry_at_final_event_clock','anchor_revoked_at_final_event_clock']){
 let phase=false,calls=0,cp;
 cp=await open({...options,now:()=>{if(!phase)return from;calls++;if(calls===3){if(mode==='expiry_at_final_event_clock')return until;cp.host.revokeAnchor();}return mode==='expiry_at_final_event_clock'&&calls>3?until:from;}});
 assert.equal(cp.host.installIdentity(cp.host.installationCapability).status,'installed');phase=true;
 const result=await cp.host.verifyIdentityOwnerStatements(cp.host.installationCapability,statements);
 results.push({name:mode,expected:'no verified result when expiry/revocation occurs before completion event',matched:result.status!=='verified',result,clockCalls:calls,audit:cp.host.inspectAudit()});
}
assert.equal(hash(fs.readFileSync(src)),sourceSHA);
const output={scope:'Independent exact prior public teaching signatures with controlled final clock transition, not enterprise trust or author samples',sourceSHA256:sourceSHA,inputSHA256:hash(fs.readFileSync(previousPath)),scriptSHA256:hash(fs.readFileSync(fileURLToPath(import.meta.url))),expectedHostPinIsOriginalTeachingConfiguration:true,results,red:results.filter(x=>!x.matched).length};
const out=path.join(here,`identity-clock-lifecycle-${randomUUID()}.json`);fs.writeFileSync(out,JSON.stringify(output,null,2)+'\n',{flag:'wx'});console.log(JSON.stringify({sourceSHA256:sourceSHA,cases:2,red:output.red,output:out}));
