import fs from 'node:fs';
import {randomUUID} from 'node:crypto';
import * as D from './resultDeclarationSource.mjs';
import * as P from './measurementPhysicalReader.v3.mjs';

export async function runJointScenario({prefix,Root,outputDirectory}){
  const physicalReader=prefix.retainedFixedMethodReception?.physicalReader;
  if(!physicalReader)throw Error('原保活物理reader不可达，禁止另造prefix');
  const before=Root.inspectLocalPhysicalBirthUnit(prefix.controller),physical=P.readMeasurementPhysicalContext(physicalReader);
  P.verifyMeasurementPhysicalContext(physicalReader,physical);
  if(prefix.resultDeclarationSource)throw Error('本缺测声明来源已经强留，不能重复建实例');
  const clock={observedAt:'2026-10-28T04:00:01.020033Z',validFrom:'2026-10-28T00:00:00.000000Z',validUntil:'2026-10-29T00:00:00.000000Z'};
  const {authority}=D.createResultDeclarationAuthority({physicalReader,observedAt:clock.observedAt});
  const retained={authority,physicalReader,clock,people:{},grants:{},readers:{},ready:false,stage:'created'};
  prefix.resultDeclarationSource=retained;
  const checks=[],check=(label,ok)=>{if(!ok)throw Error(label);checks.push({label,passed:true});};
  const reject=(label,fn)=>{let denied=false;try{fn();}catch{denied=true;}check(label,denied);};
  const scope={tenantId:physical.tenantId,siteId:physical.siteId};
  const names={author:'LOCAL结果责任政策编制人',reviewer:'LOCAL独立责任政策复核人',inspector:'LOCAL检验结果草稿核对人',responsible:'LOCAL缺测声明责任人',reader:'LOCAL结果资料阅读人'};
  for(const [name,displayName]of Object.entries(names)){
    retained.people[name]=D.registerResultDeclarationIdentity(authority,{key:'identity/'+name,body:{...scope,accountId:randomUUID(),employeeId:randomUUID(),personId:randomUUID(),displayName,validFrom:clock.validFrom,validUntil:clock.validUntil,evidenceStatement:'Explicit synthetic LOCAL identity observation for '+name+'. Each registered natural-person assertion is distinct; author and reviewer are independent within this new LOCAL policy. This is not enterprise IAM or qualification evidence.'}});
  }
  retained.stage='identities';
  retained.role=D.registerResultResponsibilityRole(authority,{key:'role/missing-declarer',body:{...scope,code:'LOCAL-RESULT-MISSING-RESPONSIBLE',name:'缺测原事实声明责任岗（LOCAL）',statement:'This newly registered LOCAL role may explicitly declare missing reasons, actual attempted time and responsibility for the bound inspection/attempt. It cannot turn unknown into a numeric value, grant NA, submit results or release quality.'}});
  for(const [action,expectedVersion,person]of [['declare','0','author'],['check','1','reviewer'],['activate','2','reviewer']]){
    D.transitionResultDeclarationSchemas(authority,{key:'schemas/'+action,actorIdentityId:retained.people[person].id,action,expectedVersion});
  }
  retained.stage='schemas_active';
  const policyRequest={key:'policy/result-preparation',body:{...scope,inspectionId:physical.inspectionId,attemptId:physical.attemptId,authorIdentityId:retained.people.author.id,reviewerIdentityId:retained.people.reviewer.id,inspectorIdentityIds:[retained.people.inspector.id],readerIdentityIds:[retained.people.reader.id,retained.people.inspector.id],missingAssignments:[{identityId:retained.people.responsible.id,roleId:retained.role.id,qualificationStatement:'Explicit new LOCAL assignment to record original missing facts for this one inspection/attempt. Reasons, attemptedAt and affected sample must be declared individually; no conclusion is inferred from unknown.'}],validFrom:clock.validFrom,validUntil:clock.validUntil,statement:'New LOCAL policy for explicit missing declarations, historical original reading and inspection result draft review only. Existing method/physical receipt duties are not reused. This policy does not issue inspection.submitResult, formal IAM/161 qualification, applicability approval, result selection approval or quality release.'}};
  retained.policy=D.declareResultPreparationPolicy(authority,policyRequest);
  check('same explicit policy key returns original declared document',D.declareResultPreparationPolicy(authority,policyRequest).id===retained.policy.id);
  retained.review=D.reviewResultPreparationPolicy(authority,{key:'policy/independent-review',policyId:retained.policy.id,reviewerIdentityId:retained.people.reviewer.id,reason:'Actual synthetic independent LOCAL review of exact bound responsibility policy, role and observed identities; no real enterprise approval or submit duty claim.'});
  const issue=(name,purpose,roleId=null)=>{
    const issued=D.issueResultDeclarationPurpose(authority,{identityId:retained.people[name].id,purpose,roleId,validUntil:clock.validUntil});
    retained.readers[purpose]=issued.reader;retained.grants[purpose]=issued.grant;return issued.reader;
  };
  retained.issue=issue;
  issue('reader','read_result_declarations');issue('responsible','declare_missing',retained.role.id);issue('inspector','inspect_result_draft');
  const reading=D.readResultDeclarationContext(retained.readers.read_result_declarations);
  D.verifyResultDeclarationContext(retained.readers.read_result_declarations,reading);
  check('new reading purpose points to exact new policy',reading.policy.id===retained.policy.id);
  check('author/reviewer explicit observed natural-person assertions differ',retained.people.author.body.personId!==retained.people.reviewer.body.personId);
  const responsibility=D.readResultDeclarationContext(retained.readers.declare_missing,'declare_missing');
  check('responsibility employee and separately registered role preserved',responsibility.identity.body.employeeId===retained.people.responsible.body.employeeId&&responsibility.role.id===retained.role.id);
  reject('method original-reading token cannot become declaration source token',()=>D.readResultDeclarationContext(prefix.retainedFixedMethodReception.method.readReader));
  reject('copied declaration token cannot read context',()=>D.readResultDeclarationContext(structuredClone(retained.readers.read_result_declarations)));
  reject('historical read cannot become missing declaration purpose',()=>D.readResultDeclarationContext(retained.readers.read_result_declarations,'declare_missing'));
  reject('missing purpose cannot issue result submission permission',()=>D.issueResultDeclarationPurpose(authority,{identityId:retained.people.responsible.id,purpose:'inspection.submitResult',roleId:retained.role.id,validUntil:clock.validUntil}));
  const oldRead=retained.readers.read_result_declarations;
  D.setResultDeclarationAccess(authority,{readAllowed:false,issueAllowed:true});
  reject('withdrawing source blocks current and old frame',()=>D.verifyResultDeclarationContext(oldRead,reading));
  D.setResultDeclarationAccess(authority,{readAllowed:true,issueAllowed:true});
  reject('restoring source condition does not revive old token',()=>D.readResultDeclarationContext(oldRead));
  issue('reader','read_result_declarations');issue('responsible','declare_missing',retained.role.id);issue('inspector','inspect_result_draft');
  const directory=D.readResultDeclarationDirectory(retained.readers.read_result_declarations);
  check('six actual LOCAL Schema originals and ordered lifecycle exist',Object.keys(directory.schemas).length===6&&directory.schemaHistory.map(x=>x.action).join(',')==='declare,check,activate'&&directory.schemaState==='active_local');
  check('no missing reason or future observation generated by bootstrap',directory.missingOriginals.length===0);
  check('result-set and quality effects remain unauthorized',directory.boundary.inspectionSubmitAllowed===false&&directory.boundary.resultSetSubmitted===false&&directory.boundary.qualityReleaseAllowed===false);
  const after=Root.inspectLocalPhysicalBirthUnit(prefix.controller);
  check('same physical world/row counts preserved',JSON.stringify(before)===JSON.stringify(after));
  retained.ready=true;retained.stage='ready';
  fs.writeFileSync(new URL('result-declaration-source-actual-bootstrap.json',outputDirectory),JSON.stringify({scope:'actual new LOCAL responsibility/source registration on the same retained physical Root; no missing item or result set created',checks,directory,people:retained.people,role:retained.role,policy:retained.policy,review:retained.review,grants:retained.grants,physicalBefore:before,physicalAfter:after,strongRetainedOwner:true,ownerRestored:false,wholePackageComplete:false},null,2)+'\n');
  return {checks:checks.length,passed:true,sourceReady:retained.ready,actualMissingDeclarations:0,newPhysicalPrefix:false,physicalWorldRevision:after.worldRevision,resultSetSubmitted:false,wholePackageComplete:false};
}
