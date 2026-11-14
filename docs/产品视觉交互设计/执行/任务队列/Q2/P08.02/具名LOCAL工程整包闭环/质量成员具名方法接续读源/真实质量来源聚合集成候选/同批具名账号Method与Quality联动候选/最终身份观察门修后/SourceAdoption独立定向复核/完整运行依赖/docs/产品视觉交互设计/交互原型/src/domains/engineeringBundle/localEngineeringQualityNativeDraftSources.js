import definitions from './localEngineeringQualityBodySchema.json' with {type:'json'};
import {localEngineeringSchemaErrors} from './localEngineeringSchema.js';
import {engineeringCanonical as canonical,engineeringDigest as digest} from './localEngineeringCodec.js';
import {captureLocalEngineeringQualityNativeSourceFence,readLocalEngineeringQualityNativeSources} from './localEngineeringQualityNativeSources.js';
import {captureLocalEngineeringQualityPolicyFence,readLocalEngineeringQualityPolicyProof} from './localEngineeringQualityPolicies.js';

const copy=x=>structuredClone(x);
const freeze=x=>{if(x&&typeof x==='object'){Object.values(x).forEach(freeze);Object.freeze(x);}return x;};
// Keep the selected complete body/raw schemas private. The imported JSON object
// is not a mutable source of new admission rules at call time.
const schemas=freeze(copy(definitions));
function denseTree(x,stack=new Set()){
 if(!x||typeof x!=='object')return true;
 if(stack.has(x))return false;
 stack.add(x);
 if(Array.isArray(x))for(let i=0;i<x.length;i++)if(!Object.hasOwn(x,i)){stack.delete(x);return false;}
 const ok=Object.values(x).every(v=>denseTree(v,stack));stack.delete(x);return ok;
}
function raw(x,removed){return Object.fromEntries(Object.entries(x).filter(([k])=>!removed.includes(k)));}
function unique(xs){return new Set(xs).size===xs.length;}
function fixed6(text){const negative=text.startsWith('-'),[whole,fraction='']=text.replace(/^-/,'').split('.');const value=BigInt(whole)*1000000n+BigInt(fraction.padEnd(6,'0'));return negative?-value:value;}

// Prepare native source consumption and exact raw projections for the NEXT
// Quality writer. This function performs no draft/reference/subject mutation.
// Only actual producer readers are accepted; archived proof DTOs are not inputs.
export function readLocalEngineeringQualityNativeDraftSources(nativeReader,policyReader,body){
 const nativeFence=captureLocalEngineeringQualityNativeSourceFence(nativeReader);
 const policyFence=captureLocalEngineeringQualityPolicyFence(policyReader);
 if(!nativeFence||!policyFence)return null;
 let input;try{input=copy(body);}catch{return null;}
 const finish=value=>{const out=freeze(copy(value));return nativeFence()&&policyFence()?out:null;};
 if(!denseTree(input))return finish({state:'invalid_draft_body',issues:[{path:'/',code:'dense_acyclic_json_required'}],draftSaved:false});
 const schemaIssues=localEngineeringSchemaErrors(schemas.schema,input);
 if(schemaIssues.length)return finish({state:'invalid_draft_body',issues:schemaIssues.map(code=>({path:'/',code})),draftSaved:false});
 const groups=input.groups,issues=[],add=(code,path)=>issues.push({code,path});
 if(!unique(groups.map(g=>g.clientGroupKey)))add('unique_group_keys_required','/groups');
 if(!unique(groups.map(g=>g.routeStepKey)))add('unique_route_step_groups_required','/groups');
 const projections=[],sourceProofs=[],sourceByInput=new Map(),standards=[];
 for(let i=0;i<groups.length;i++){
  const g=groups[i],path='/groups/'+i,groupRaw=raw(g,['clientGroupKey','standards']);
  if(localEngineeringSchemaErrors(schemas.groupRawSchema,groupRaw).length)add('exact_group_raw_projection_required',path);
  projections.push({kind:'quality_group',path,clientLineKey:g.clientGroupKey,parentPath:null,payload:groupRaw,payloadDigest:digest(groupRaw)});
  if(g.inspectionRequirement==='exempt')continue;
  if(!unique(g.standards.map(s=>s.clientLineKey)))add('unique_standard_keys_within_parent_required',path+'/standards');
  // The applicability dependency is read from the actual released resolver,
  // never filled with a new UUID or an unobserved caller-supplied version.
  const resolver=readLocalEngineeringQualityPolicyProof(policyReader,g.criterionResolverPolicyRevision.id);
  let applicability=null;
  if(resolver?.family==='quality_resolver'&&resolver.revision.row_version===g.criterionResolverPolicyRevision.expectedVersion){
   applicability=readLocalEngineeringQualityPolicyProof(policyReader,resolver.revision.parameter_payload.applicabilityPolicyRevisionId);
  }
  if(!resolver||resolver.family!=='quality_resolver'||resolver.revision.row_version!==g.criterionResolverPolicyRevision.expectedVersion)add('actual_resolver154_at_requested_version_required',path+'/criterionResolverPolicyRevision');
  if(!applicability||applicability.family!=='quality_applicability')add('actual_resolver_applicability154_dependency_required',path+'/criterionResolverPolicyRevision');
  for(let j=0;j<g.standards.length;j++){
   const s=g.standards[j],sp=path+'/standards/'+j,payload=raw(s,['clientLineKey']);
   if(localEngineeringSchemaErrors(schemas.standardRawSchema,payload).length)add('exact_standard_raw_projection_required',sp);
   projections.push({kind:'quality_standard',path:sp,clientLineKey:s.clientLineKey,parentPath:path,payload,payloadDigest:digest(payload)});
   const entry={path:sp,groupPath:path,clientGroupKey:g.clientGroupKey,clientLineKey:s.clientLineKey,sourceIndex:null,selectionDigest:null};
   standards.push(entry);
   if(s.valueKind==='numeric'){
    const lower=s.lowerLimit===undefined?null:fixed6(s.lowerLimit),upper=s.upperLimit===undefined?null:fixed6(s.upperLimit);
    if(s.numberDomain==='nonnegative'&&(lower!==null&&lower<0n||upper!==null&&upper<0n)||lower!==null&&upper!==null&&lower>upper)add('numeric_criterion_domain_or_order_invalid',sp);
   }
   if(!unique(s.samplingMethods.methods.map(x=>x.methodRevisionId))||!unique(s.samplingMethods.methods.map(x=>x.sortNo))||s.samplingMethods.methods.filter(x=>x.isDefault===true).length!==1){add('unique_methods_sorts_and_one_default_required',sp+'/samplingMethods');continue;}
   if(!resolver||!applicability)continue;
   const selection={profile:'engineering.quality-native-selection.local.1',characteristic:s.characteristic,characteristicRevisionId:s.characteristicRevisionId,valueKind:s.valueKind,numberDomain:s.numberDomain??null,uom:s.uom??null,samplingMethods:s.samplingMethods,policyRevisions:{quality_applicability:{id:applicability.revision.id,expectedVersion:applicability.revision.row_version},quality_resolver:g.criterionResolverPolicyRevision,sampling_sharing:g.samplingPolicyRevision}};
   const key=canonical(selection);let index=sourceByInput.get(key);
   if(index===undefined){
    const proof=readLocalEngineeringQualityNativeSources(nativeReader,selection);
    // NULL includes foreign scope and observation races. Never expose the
    // foreign resolver's dependency ID or bytes through a partial result.
    if(!proof)return null;
    if(canonical(proof.sources.policies.quality_resolver?.registry.manifest)!==canonical(resolver.registry.manifest)||canonical(proof.sources.policies.quality_applicability?.registry.manifest)!==canonical(applicability.registry.manifest))return null;
    index=sourceProofs.length;sourceByInput.set(key,index);sourceProofs.push(proof);
   }
   entry.sourceIndex=index;entry.selectionDigest=sourceProofs[index].consumption.inputDigest;
   for(const problem of sourceProofs[index].issues)add(problem.code,sp+problem.path);
  }
 }
 const nativeCurrent=issues.length===0&&standards.every(x=>x.sourceIndex!==null&&sourceProofs[x.sourceIndex].nativeDefinitionSourcesCurrent);
 const consumption={profile:'engineering.quality-native-draft-source-consumption.local.1',bodyDigest:digest(input),standards:standards.map(x=>({path:x.path,selectionDigest:x.selectionDigest,sourceDigest:x.sourceIndex===null?null:sourceProofs[x.sourceIndex].consumption.digest})),projections:projections.map(x=>({path:x.path,parentPath:x.parentPath,kind:x.kind,clientLineKey:x.clientLineKey,payloadDigest:x.payloadDigest}))};
 consumption.digest=digest(consumption);
 return finish({profile:'engineering.quality-native-draft-sources.local.1',state:nativeCurrent?'selected_native_draft_sources_verified':'incomplete_native_draft_sources',body:input,projections,standards,sourceProofs,consumption,issues,counts:{groups:groups.length,inspectGroups:groups.filter(g=>g.inspectionRequirement==='inspect').length,exemptGroups:groups.filter(g=>g.inspectionRequirement==='exempt').length,standards:standards.length,distinctSelections:sourceProofs.length},selectedNativeDefinitionSourcesCurrent:nativeCurrent,pendingQualifications:['same actual specification and route draft revisions and complete route coverage','operation-type source and coverage/draft/exemption policy sources','every evidence document and evidence-policy source','actual engineering actor accounts and LOCAL person source','actual subject/reference-mode/purpose registrations and writer admission','native Quality draft CAS and original-key receipt transaction'],draftSaved:false,draftAdmissionQualified:false,referenceSubjectsAndModesComplete:false,policyApplicationQualified:false,executionEligible:false,public139Qualified:false,m5Qualified:false,writeCapabilityIncluded:false,ownerRestored:false});
}
