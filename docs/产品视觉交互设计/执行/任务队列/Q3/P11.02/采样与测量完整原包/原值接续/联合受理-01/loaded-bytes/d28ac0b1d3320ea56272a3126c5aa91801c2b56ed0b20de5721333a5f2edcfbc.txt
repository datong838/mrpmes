import fs from 'node:fs';
import * as D from './resultDeclarationSource.mjs';
import * as R from './receivedMeasurementOriginals.v2.mjs';
export async function runJointScenario({prefix,Root,outputDirectory}){
  const controller=prefix.resultDraftPreview?.controller,source=prefix.resultDeclarationSource;
  if(!controller||!source?.ready)throw Error('原实际草稿控制器/声明来源不可达');
  const before=Root.inspectLocalPhysicalBirthUnit(prefix.controller),rawBefore=R.inspectReceivedMeasurementRuntime(prefix.retainedFixedMethodReception.receiver.authority);
  const view=controller.read();
  if(!view.readable||view.role!=='responsible'||!view.lastDeclaration?.contentMatches||!view.submittedDeclarationDraft)throw Error('须先由实际UI责任岗登记并核回一份真实声明，不预造反例原件');
  const originalJSON=view.submittedDeclarationDraft.json,key=view.lastDeclaration.key,inputId=view.lastDeclaration.inputId;
  const original=D.readMissingResultOriginal(source.readers.read_result_declarations,inputId);D.verifyMissingResultOriginal(source.readers.read_result_declarations,original);
  const directoryBefore=D.readResultDeclarationDirectory(source.readers.read_result_declarations);
  const different=JSON.parse(originalJSON);different.reason='LOCAL同键不同内容反例：不得把先存B确认成本次A。';
  const rejected=controller.dispatch({type:'declareMissing',expectedRevision:view.revision,expectedSourceRevision:view.sourceRevision,key,json:JSON.stringify(different)});
  if(rejected.ok!==false||rejected.view?.declarationLookup?.state!=='content_conflict'||rejected.view.declarationLookup.contentMatches!==false||rejected.view.lastDeclaration!==null)throw Error('同键B/A冲突未被明确拒绝确认');
  const originalAfter=D.readMissingResultOriginal(source.readers.read_result_declarations,inputId);D.verifyMissingResultOriginal(source.readers.read_result_declarations,originalAfter);
  if(JSON.stringify(original)!==JSON.stringify(originalAfter))throw Error('原B被不同内容尝试改写');
  const restored=controller.dispatch({type:'declareMissing',expectedRevision:rejected.view.revision,expectedSourceRevision:rejected.view.sourceRevision,key,json:originalJSON});
  if(!restored.ok||restored.view?.declarationLookup?.state!=='completed'||restored.view.declarationLookup.contentMatches!==true||restored.view.lastDeclaration?.inputId!==inputId||restored.view.lastDeclaration?.receiptId!==original.original.receipt.id)throw Error('原同键同内容未核回同一真实回执');
  const directoryAfter=D.readResultDeclarationDirectory(source.readers.read_result_declarations),after=Root.inspectLocalPhysicalBirthUnit(prefix.controller),rawAfter=R.inspectReceivedMeasurementRuntime(prefix.retainedFixedMethodReception.receiver.authority);
  if(directoryBefore.missingOriginals.length!==directoryAfter.missingOriginals.length||JSON.stringify(before)!==JSON.stringify(after)||JSON.stringify(rawBefore)!==JSON.stringify(rawAfter))throw Error('拒绝或同键重查增加了业务事实');
  fs.writeFileSync(new URL('missing-confirmation-actual-key-content-counter.json',outputDirectory),JSON.stringify({scope:'actual same-controller/same-D-source API counter after one genuine UI declaration; not an HTTP injection or extra physical attempt',key,inputId,receiptId:original.original.receipt.id,rejected,restored,originalBefore:original,originalAfter,missingCountBefore:directoryBefore.missingOriginals.length,missingCountAfter:directoryAfter.missingOriginals.length,physicalBefore:before,physicalAfter:after,rawBefore,rawAfter,newPhysicalPrefix:false,wholePackageComplete:false},null,2)+'\n');
  return{sameKeyDifferentContentRejected:true,oldOriginalUnchanged:true,sameKeySameContentSameReceipt:true,missingCountPreserved:directoryAfter.missingOriginals.length,physicalWorldRevision:after.worldRevision,apiOnlyCounter:true,resultSetSubmitted:false,wholePackageComplete:false};
}
