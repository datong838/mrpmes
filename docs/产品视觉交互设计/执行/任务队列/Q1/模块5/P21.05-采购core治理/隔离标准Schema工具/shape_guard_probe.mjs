// Read-only distinction between standard candidate shape and actual guard logic.
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath,pathToFileURL} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url));let root=here;while(!fs.existsSync(path.join(root,'HANDOFF.md')))root=path.dirname(root);
const file=path.join(root,'docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance/corePurchaseCheckGuards.js');
const before=createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const {guardPurchaseCheckEvidence}=await import(pathToFileURL(file));
const fixtures=JSON.parse(fs.readFileSync(path.join(here,'教学实例原包.json'),'utf8')).fixtures;
const get=role=>fixtures.find(x=>x.name.startsWith('checker '+role+' shape-only teaching positive')).value;
const result=guardPurchaseCheckEvidence(get('capture'),get('comparison'),get('result'));
if(result.evidenceConsistent!==false||result.reportAuthorized!==false)throw Error('shape/semantic separation failed');
if(createHash('sha256').update(fs.readFileSync(file)).digest('hex')!==before)throw Error('guard changed during probe');
const output={scope:'teaching-only fixtures; not a source/report instance',standardCandidateShapesAccepted:true,duplicateCheckCodes:true,semanticGuardAccepted:result.evidenceConsistent,guardIssueCount:result.issues.length,guardIssueCodes:[...new Set(result.issues.map(x=>x.code))],reportAuthorized:result.reportAuthorized,authorSourcesComplete:result.authorSourcesComplete,guardSourceSha256:before};
fs.writeFileSync(path.join(here,'shape与语义分层见证.json'),JSON.stringify(output,null,2)+'\n');console.log(JSON.stringify(output));
