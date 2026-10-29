import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import {coreCopy} from '../configurationGovernance/corePurchaseCodec.js';
import {capturePayrollReportDefinitionRegisteredContract,assertPayrollReportDefinitionRegisteredContractAt} from './payrollReportDefinitionRegisteredContract.mjs';
const validators=new WeakMap();
const freeze=x=>{if(x&&typeof x==='object'&&!Object.isFrozen(x)){Object.values(x).forEach(freeze);Object.freeze(x);}return x;};

export function preparePayrollReportDefinitionRegisteredValidation(service,collector,tenantId,commandCode,role){
 const captured=capturePayrollReportDefinitionRegisteredContract(service,collector,tenantId,commandCode,role);
 const ajv=new Ajv2020({strict:false,allErrors:true,validateFormats:true,coerceTypes:false,useDefaults:false,removeAdditional:false,ownProperties:true,inlineRefs:false});
 addFormats(ajv);
 for(const row of captured.contract.resources)ajv.addSchema(row.schema,row.schemaCode);
 const validate=ajv.getSchema(captured.contract.root.schemaCode);
 if(!validate||validate.$async)throw Error('须可同步执行的完整登记Schema');
 const ticket=Object.freeze({});validators.set(ticket,{captured,validate});return ticket;
}
export function validatePayrollReportDefinitionRegisteredInput(ticket,input,readActualTime){
 const state=validators.get(ticket);if(!state||typeof readActualTime!=='function')throw Error('须实际登记校验票据及可信时钟');
 const data=freeze(coreCopy(input)),valid=state.validate(data);
 const result=freeze({valid,errors:coreCopy(state.validate.errors??[]),commandCode:state.captured.contract.commandCode,role:state.captured.contract.role,schemaRevisionId:state.captured.contract.root.id,schemaDigest:state.captured.contract.root.schemaDigest,input:data,schemaValidationPerformed:true,registryQualified:true,businessApprovalProduced:false,draftWriterCommitted:false,nativeExecutionAuthorized:false});
 // The actual registry lease must still hold after all validation and copying.
 const at=readActualTime();assertPayrollReportDefinitionRegisteredContractAt(state.captured.lease,at);
 return result;
}

export function assertPayrollReportDefinitionRegisteredValidationAt(ticket,actualTime){
 const state=validators.get(ticket);if(!state)throw Error('须实际登记校验票据');
 return assertPayrollReportDefinitionRegisteredContractAt(state.captured.lease,actualTime);
}
