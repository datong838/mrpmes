import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {types} from 'node:util';
import {verifyMoldDirectoryOrigin} from '../../本地保管来源/moldDirectoryOrigin.mjs';
import {checkMoldDirectoryReference} from '../moldDirectoryReference.mjs';

const proofs=new WeakMap();
const sourceURL=new URL('../../本地保管来源/moldDirectoryOrigin.mjs',import.meta.url);
const resolverURL=new URL('../moldDirectoryReference.mjs',import.meta.url);
const SOURCE_SHA='408e2db4a28dfd7e5a7aa32efffe8f2bed1c4191af99c0db00c78593f3d271ac';
const RESOLVER_SHA='87f3d518af5922dd76f8ff3cca9951e7ea735ef90a0eb442564c790d87fde676';
const must=(ok,code)=>{if(!ok)throw Error(code);};
function pins(){for(const[p,sha]of [[sourceURL,SOURCE_SHA],[resolverURL,RESOLVER_SHA]])must(createHash('sha256').update(fs.readFileSync(p)).digest('hex')===sha,'PROTECTED_DIRECTORY_DEPENDENCY_DRIFT');}
function contextData(context){
 must(context&&!types.isProxy(context)&&Object.getPrototypeOf(context)===Object.prototype,'PLAIN_DIRECTORY_CONTEXT_REQUIRED');
 const keys=Reflect.ownKeys(context);must(keys.length===2&&keys.includes('tenantId')&&keys.includes('moldId'),'EXACT_DIRECTORY_CONTEXT_REQUIRED');
 for(const key of keys)must(Object.hasOwn(Object.getOwnPropertyDescriptor(context,key),'value'),'DIRECTORY_CONTEXT_ACCESSOR_REJECTED');
 return {tenantId:context.tenantId,moldId:context.moldId};
}
function checkCurrent(reader,frame,context){
 pins();
 // Hard-imported provider checks its actual private brand and every current gate.
 // No caller-supplied verifier, expectedPurpose override or JSON proof accepted.
 must(verifyMoldDirectoryOrigin(reader,frame,'custody_preparation')===frame,'ACTUAL_DIRECTORY_FRAME_REQUIRED');
 const c=contextData(context),observation={selector:{code:'LOCAL.P15.02.mold-by-tenant-object.1',repo:'mold',tenantId:c.tenantId,objectId:c.moldId},retrievalState:'complete',fieldAccess:'complete',hasMore:false,terminal:true,rows:[frame.mold]};
 const relation=checkMoldDirectoryReference(frame.businessSubject,c,observation);
 must(relation.status==='relational_structure_checked'&&relation.suppliedObservationJoinChecked===true&&relation.currentQualificationGranted===false,'PURE_DIRECTORY_RELATION_NOT_ESTABLISHED');
 must(verifyMoldDirectoryOrigin(reader,frame,'custody_preparation')===frame,'DIRECTORY_FRAME_CHANGED_DURING_JOIN');
 pins();return c;
}
export function protectedDirectoryJoin(reader,frame,context){
 const c=checkCurrent(reader,frame,context);
 const result=Object.freeze({version:'LOCAL.P15.02.protected-directory-join.1',protectedDirectoryJoinVerified:true,tenantId:c.tenantId,moldId:c.moldId,subjectId:frame.businessSubject.id,directoryRowVersion:frame.businessSubject.row_version,moldBusinessVersion:frame.mold.row_version,sourceRegistrationId:frame.sourceDocument.id,sourceRegistrationDigest:frame.sourceDocument.sha256,sourceGeneration:frame.generation,actorIdentityVerified:false,parentFKVerified:false,full493Compatibility:false,currentQualificationGranted:false,custodyReadiness:'not_evaluated',directoryVersionIsBusinessCAS:false,global139:false,SQL:false});
 proofs.set(result,{reader,frame,context:Object.freeze(c)});return result;
}
export function verifyProtectedDirectoryJoin(reader,result,context){
 const proof=proofs.get(result);must(proof&&proof.reader===reader,'UNKNOWN_CLONED_OR_FOREIGN_DIRECTORY_JOIN');
 const c=checkCurrent(reader,proof.frame,context);must(c.tenantId===proof.context.tenantId&&c.moldId===proof.context.moldId,'DIRECTORY_JOIN_CONTEXT_CHANGED');return result;
}
export const protectedDirectoryJoinBoundary=Object.freeze({version:'LOCAL.P15.02.protected-directory-join.1',providerSHA256:SOURCE_SHA,resolverSHA256:RESOLVER_SHA,provider:'named LOCAL captured mold/directory registry only',requiredPurpose:'custody_preparation',custodyBusinessOwnerCreated:false,actorIdentityVerified:false,parentFKVerified:false,full493Compatibility:false,currentQualificationGranted:false,global139:false,SQL:false});
