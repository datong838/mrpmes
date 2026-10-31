import {readNativeEngineeringMaterialTask,readLocalEngineeringMethodTaskOriginal} from './localEngineeringMethodTask.js';
import {engineeringCanonical} from './localEngineeringCodec.js';

// Capture live functions, not module namespace bindings or serialized state.
// A coordinator update may retire its write API; these functions still consult
// the original private owners. Updating their source kernels can invalidate them.
const previous=import.meta.hot?.data.retainedEngineeringSourceState;
const nativeRead=previous?.nativeRead||readNativeEngineeringMaterialTask,originalRead=previous?.originalRead||readLocalEngineeringMethodTaskOriginal;
const readers=previous?.readers instanceof WeakMap?previous.readers:new WeakMap();
if(import.meta.hot)import.meta.hot.dispose(data=>{data.retainedEngineeringSourceState={nativeRead,originalRead,readers};});
function observe(task){
 const value=nativeRead(task);
 if(!value?.current||!value.rows?.length||value.rows.some(row=>row.original?.state!=='issued'||row.original.current!==true))return null;
 const origin=value.rows[0].original.origin;
 if(value.rows.some(row=>engineeringCanonical(row.original.origin)!==engineeringCanonical(origin)))return null;
 return {value,origin};
}
export function retainEngineeringSourceReader(task){
 const captured=observe(task);if(!captured)return {ok:false,state:'actual_current_issued_sources_required'};
 const token=Object.freeze({kind:'retained_engineering_source_reader'});
 readers.set(token,{task,origin:engineeringCanonical(captured.origin),revisions:captured.value.rows.map(row=>row.original.revisionId)});
 return {ok:true,reader:token,count:captured.value.rows.length};
}
export function readRetainedEngineeringSources(reader){
 const saved=readers.get(reader);if(!saved)return null;const captured=observe(saved.task);
 if(!captured||engineeringCanonical(captured.origin)!==saved.origin||captured.value.rows.length!==saved.revisions.length||captured.value.rows.some((row,index)=>row.original.revisionId!==saved.revisions[index]))return null;
 return {...captured.value,origin:captured.origin,readOnly:true,enterpriseIssued:false};
}
export function readRetainedEngineeringTaskOriginal(reader,index){
 const saved=readers.get(reader);if(!saved||!readRetainedEngineeringSources(reader)||!Number.isSafeInteger(index)||index<0)return null;
 return originalRead(saved.task,index);
}
export function inspectRetainedEngineeringSourceReader(reader){
 const saved=readers.get(reader);if(!saved)return {state:'reader_ended',current:false};
 const current=readRetainedEngineeringSources(reader);return {state:current?'current':'source_unavailable',current:!!current,count:current?.rows.length||0};
}
// Preserve only live closures across a coordinator-only edit. This does not
// accept JSON, recreate owners, renew grants, or survive an application reload.
if(import.meta.hot)import.meta.hot.accept('./localEngineeringMethodTask.js',()=>{});
