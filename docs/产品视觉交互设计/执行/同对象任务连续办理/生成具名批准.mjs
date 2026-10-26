// Author-time synthetic independent record. Never called by the app, prepare, build or navigation.
import { writeFileSync } from 'node:fs';
import { initialRemainderState, remainderReducer } from '../../交互原型/src/domains/productionRemainder/remainderModel.js';
import { readRecoveryHandoff } from '../../交互原型/src/shared/recoveryTaskRead.js';
import { initialRecoveryPlanning, recoveryPlanningCommand, releaseBusiness, releaseDependencies, digest } from '../../交互原型/src/shared/recoveryPlanningModel.js';
let s = initialRemainderState();
for (const e of [{type:'select',id:'reopen'},{type:'read'},{type:'ack',value:true},{type:'submit'}]) s = remainderReducer(s,e);
const read = readRecoveryHandoff(s.cases.reopen);
if (!read.ok) throw Error('Actual producer source unavailable');
let p = initialRecoveryPlanning(read.value);
p = await recoveryPlanningCommand(p,'freeze'); p = await recoveryPlanningCommand(p,'simulate');
if (p.error) throw Error(p.error);
const intent = releaseBusiness(p), dependencies = releaseDependencies(p);
const document = { id:'DEMO-RECOVERY5-INDEPENDENT-RELEASE-APPROVAL', status:'approved', reviewer:'陆正 · 独立排程审查',
  recordedAt:'2026-10-26T03:15:00Z', source:'具名合成审核原件，独立于原reopen批准；仅本案固定输入及3+2集合',
  intent, dependencies, intentDigest:await digest(intent), dependencyDigest:await digest(dependencies) };
writeFileSync(new URL('../../交互原型/src/shared/recoveryPlanningApproval.json',import.meta.url),JSON.stringify(document,null,2)+'\n');
console.log('Fixed synthetic approval written at author time; app never invokes this script.');
