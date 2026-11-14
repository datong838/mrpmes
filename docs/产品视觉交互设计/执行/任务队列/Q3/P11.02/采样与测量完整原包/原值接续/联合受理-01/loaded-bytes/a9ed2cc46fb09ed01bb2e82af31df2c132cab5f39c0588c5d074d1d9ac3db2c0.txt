import fs from 'node:fs';
import * as P from './measurementPhysicalReader.v3.mjs';
export async function runJointScenario({prefix,Root,outputDirectory}){
  const retained=prefix.retainedFixedMethodReception;
  if(!retained)throw Error('原真实物理reader不可达，不能借其他prefix');
  const context=P.readMeasurementPhysicalContext(retained.physicalReader);
  P.verifyMeasurementPhysicalContext(retained.physicalReader,context);
  const current=Root.localPhysicalBirthView(prefix.state);
  if(!current.readable||!current.rawReadable||!current.aggregate)throw Error('原实际当前物理上下文不可读');
  const labels=current.aggregate.pieces.map(p=>({pieceId:p.id,label:p.clientPieceKey}));
  const file='result-continuation-live-physical-context.json';
  const value={scope:'readonly actual session23822 physical context for result-set design; serialized context carries no reader authority',context,labels,ownerRestored:false,newPhysicalPrefix:false,resultSetSubmitted:false,wholePackageComplete:false};
  fs.writeFileSync(new URL(file,outputDirectory),JSON.stringify(value,null,2)+'\n');
  return {file,worldRevision:context.worldRevision,members:context.facts.length,coverages:context.facts.reduce((n,f)=>n+f.coverage.length,0),eligibleMembers:context.facts.filter(f=>f.physicalSourceEligible).length,ownerRestored:false,resultSetSubmitted:false};
}
