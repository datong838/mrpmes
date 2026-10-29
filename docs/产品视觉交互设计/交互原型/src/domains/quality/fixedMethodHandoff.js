import {readLocalEngineeringMethodTaskFixedProof} from '../engineeringBundle/localEngineeringMethodTask.js';
const readers=new WeakMap();
export function createFixedMethodHandoff(task,returnHash='#engineering-bundle'){
 const proof=readLocalEngineeringMethodTaskFixedProof(task);
 if(!proof||proof.pending||!proof.current)return null;
 const reader=Object.freeze({kind:'fixed_method_read_handoff'});readers.set(reader,{task,methodId:proof.methodId,returnHash:['#product-specification','#engineering-bundle'].includes(returnHash)?returnHash:'#engineering-bundle'});return reader;
}
export function readFixedMethodHandoff(reader){
 const p=readers.get(reader);if(!p)return {status:'none'};
 const proof=readLocalEngineeringMethodTaskFixedProof(p.task,p.methodId);
 if(!proof)return {status:'restricted',returnHash:p.returnHash};
 if(proof.pending||!proof.current)return {status:'pending',methodId:p.methodId,returnHash:p.returnHash};
 return {status:'known',proof,returnHash:p.returnHash,nativeContractAdopted:false,writeCapabilityIncluded:false};
}
