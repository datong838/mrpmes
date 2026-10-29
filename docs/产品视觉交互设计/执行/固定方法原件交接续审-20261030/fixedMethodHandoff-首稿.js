import {readLocalEngineeringMethodTaskFixedProof} from '../engineeringBundle/localEngineeringMethodTask.js';
const readers=new WeakMap();
export function createFixedMethodHandoff(task){
 const proof=readLocalEngineeringMethodTaskFixedProof(task);
 if(!proof||proof.pending||!proof.current)return null;
 const reader=Object.freeze({kind:'fixed_method_read_handoff'});readers.set(reader,{task,methodId:proof.methodId});return reader;
}
export function readFixedMethodHandoff(reader){
 const p=readers.get(reader);if(!p)return {status:'none'};
 const proof=readLocalEngineeringMethodTaskFixedProof(p.task,p.methodId);
 if(!proof)return {status:'restricted'};
 if(proof.pending||!proof.current)return {status:'pending',methodId:p.methodId};
 return {status:'known',proof,nativeContractAdopted:false,writeCapabilityIncluded:false};
}
