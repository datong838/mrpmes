import fs from 'node:fs';
import * as D from './resultDeclarationSource.mjs';
import {encodeProposedNormalizedInput,checkProposedNormalizedInput} from './结果集接续读核/u22规范输入具名LOCAL提案/proposedNormalizedInputCodec.mjs';
import proposal from './结果集接续读核/u22规范输入具名LOCAL提案/proposal-and-source-deltas.json' with {type:'json'};
export async function runJointScenario({prefix,Root,outputDirectory}){
  const source=prefix.resultDeclarationSource,controller=prefix.resultDraftPreview?.controller;
  if(!controller||!source?.ready)throw Error('原真实草稿与责任来源不可达');
  const before=Root.inspectLocalPhysicalBirthUnit(prefix.controller),view=controller.read();
  if(!view.readable||view.role!=='inspector'||!view.compiled?.draftComplete||view.compiled.sourceCurrent!==true||view.compiled.currentlyUsable!==false)throw Error('须先在实际UI核齐当前完整草稿；不得用归档替代活源');
  const actor=D.readResultDeclarationContext(source.readers.inspect_result_draft,'inspect_result_draft');
  if(view.compiled.payload.actualInspectorId!==actor.identity.body.employeeId)throw Error('实际检查准备身份与当前草稿不符');
  const nativeRequest={schemaVersion:proposal.exactProtocolAnchors.nativeSchemaVersion,idempotencyKey:'LOCAL-NORMALIZED-PROPOSAL-01',businessDate:view.compiled.business.businessDate,reason:view.compiled.business.reason,payload:view.compiled.payload};
  const input={nativeRequest,profileCode:proposal.exactProtocolAnchors.profileCode,wireVersion:proposal.exactProtocolAnchors.wireVersion,commandCode:proposal.exactProtocolAnchors.commandCode};
  const encoded=encodeProposedNormalizedInput(input);
  if(!encoded.valid&&!encoded.ok)throw Error('当前活源规范输入提案编码失败：'+JSON.stringify(encoded.issues??encoded.errors));
  const checked=checkProposedNormalizedInput({...input,body:encoded.body});
  if(!checked.valid&&!checked.ok)throw Error('当前活源规范输入提案自核失败：'+JSON.stringify(checked.issues??checked.errors));
  D.verifyResultDeclarationContext(source.readers.inspect_result_draft,actor);
  const after=Root.inspectLocalPhysicalBirthUnit(prefix.controller);
  if(JSON.stringify(before)!==JSON.stringify(after))throw Error('纯编码不应改变原物理世界');
  const file='normalized-input-proposal-from-live-draft.json';
  fs.writeFileSync(new URL(file,outputDirectory),JSON.stringify({scope:'current actual UI draft into named LOCAL u22 normalized-input data proposal; no Schema registration or command submission',nativeRequest,encoded,checked,actualInspectorContext:actor,sourceRevision:view.sourceRevision,physicalBefore:before,physicalAfter:after,operationKeyIsUnissuedProposal:true,normalizedInputCreated:false,schemaRegistered:false,resultSetSubmitted:false,wholePackageComplete:false},null,2)+'\n');
  return{file,pureProposalChecked:true,normalizedInputCreated:false,schemaRegistered:false,callerCommandPosted:false,physicalWorldRevision:after.worldRevision,resultSetSubmitted:false,wholePackageComplete:false};
}
