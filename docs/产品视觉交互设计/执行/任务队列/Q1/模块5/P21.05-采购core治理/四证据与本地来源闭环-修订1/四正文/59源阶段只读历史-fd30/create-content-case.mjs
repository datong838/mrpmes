import fixed from './具名本地正文测试输入.json' with {type:'json'};
import {purchaseEvidenceSetQueryDigest,derivePurchaseEvidenceScopeDigest,inspectPurchaseEvidenceBody} from '../../../../../../../交互原型/src/domains/configurationGovernance/corePurchaseEvidenceBodies.js';
import {coreCanonical} from '../../../../../../../交互原型/src/domains/configurationGovernance/corePurchaseCodec.js';

const privateSeed=structuredClone(fixed);
// A local content-case host owns its 59 collections. It never accepts source
// rows, read totals, policy bodies or grants from the public frame/caller.
// Registration/issuer/opaque frame lifecycle belongs to the actual store.
export function createPurchaseEvidenceContentCase(){
 const snapshot=structuredClone(privateSeed);
 const expected=structuredClone(snapshot.currentSource.frame);
 function captureEvidenceBodies(publicFrame){
  const frame=structuredClone(publicFrame);
  for(const key of ['tenantId','actorId','legalEntityId','site','purposeCode','action','logicalRequestDigest']){
   if(JSON.stringify(frame[key])!==JSON.stringify(expected[key]))throw Error('case private context differs: '+key);
  }
  const source=structuredClone(snapshot.currentSource);source.frame=frame;
  for(const set of source.sourceSets){set.read.queryDigest=purchaseEvidenceSetQueryDigest(frame,set.table);set.read.observedAt=frame.observedAt;set.read.rowCount=set.rows.length;set.read.totalCount=set.rows.length;set.read.pageCount=1;set.read.terminalCursor=null;}
  const reference_resolution={...structuredClone(snapshot.referenceResolution),frame,source};
  const authorization={...structuredClone(snapshot.authorization),frame,source};
  const write_plan={...structuredClone(snapshot.atomicWritePlan),frame,source,references:reference_resolution};
  const result=JSON.parse(write_plan.businessResultBytes);result.scopeDigest=derivePurchaseEvidenceScopeDigest(source);
  write_plan.businessResultBytes=coreCanonical(result);
  const bodies={current_source:source,authorization,reference_resolution,write_plan};
  for(const [role,body]of Object.entries(bodies)){
   const inspection=inspectPurchaseEvidenceBody(body.schemaCode,body);
   if(!inspection.shapeValid||!inspection.semanticConsistent||inspection.gaps.length)throw Error('private local case content incomplete: '+role+' '+JSON.stringify(inspection));
  }
  return structuredClone(bodies);
 }
 return Object.freeze({context:structuredClone(expected),captureEvidenceBodies});
}
