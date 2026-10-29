import {getPayrollReportDefinitionContract} from './payrollReportDefinitionContractBundle.mjs';
import {coreCanonical} from '../configurationGovernance/corePurchaseCodec.js';
import {inspectActualLocalDoc03DefinitionRoleRegistry,assertActualLocalDoc03DefinitionRoleFrameAt} from '../configurationGovernance/coreLocalDoc03DefinitionRoleRegistry.js';
const leases=new WeakMap();
const must=(ok,message)=>{if(!ok)throw Error(message);};
const limits=Object.freeze({localRegistryOnly:true,schemaValidationPerformed:false,draftWriterCommitted:false,businessApprovalProduced:false,nativeExecutionAuthorized:false});

// Bind the selected domain contract to actual registered originals, including
// non-role closure resources. An archived DTO cannot recreate the private lease.
export function capturePayrollReportDefinitionRegisteredContract(service,collector,tenantId,commandCode,role){
 const descriptor=inspectActualLocalDoc03DefinitionRoleRegistry(service);
 const selected=getPayrollReportDefinitionContract(commandCode,role),s=selected.selection;
 const selection=Object.freeze({tenantId,purposeCode:descriptor.purposeCode,unitKey:s.unitKey,actionVariantKey:s.actionVariantKey,commandCode});
 const captured=service.reader.captureCurrent(collector,selection),ref=captured.observation.command.roles[role];
 must(ref,'准确命令未登记此Schema角色');
 const expected=[{uri:selected.uri,node:selected.node},...selected.closure],byUri=new Map(),originals=[];
 for(const item of expected){
  if(byUri.has(item.uri))continue;
  const read=service.reader.readSchemaByUri(collector,captured.frame,selection,item.uri),row=read.registration;
  must(read.currentFrameDigest===captured.observationDigest&&row.schemaCode===item.uri&&row.canonicalSchemaBytes===coreCanonical(item.node),'实际登记Schema与所选合同原文不一致');
  byUri.set(item.uri,row);originals.push(row);
 }
 const root=byUri.get(selected.uri);
 must(root.id===ref.id&&root.schemaDigest===ref.schemaDigest,'实际角色登记与闭包根不一致');
 const lease=Object.freeze({}),contract=Object.freeze({commandCode,role,registration:captured.observation.command,root,resources:Object.freeze(originals),currentFrameDigest:captured.observationDigest,selection,...limits}),out=Object.freeze({lease,contract});
 service.reader.qualify(captured.frame,selection);
 leases.set(lease,{service,frame:captured.frame,selection,contract});
 return out;
}
export function assertPayrollReportDefinitionRegisteredContractAt(lease,actualTime){
 const saved=leases.get(lease);must(saved,'须本realm实际登记合同lease，归档不是当前来源');
 return assertActualLocalDoc03DefinitionRoleFrameAt(saved.service,saved.frame,actualTime,saved.selection);
}
