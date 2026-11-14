import {types} from 'node:util';
import {materializeInitialResultCandidate as projectV1,validateInitialResultCandidate as checkRowsV1,evaluateFixedNumericCriterion} from './materializeInitialResultCandidate.mjs';
import {encodeBirthJSON,deepFreeze} from '../../../离线候选/本地出生内容/physicalBirthCodec.mjs';
export {evaluateFixedNumericCriterion};
const VERSION='LOCAL.QLT02.initial-result-pure-candidate.2';
export const initialResultCandidateBoundary=Object.freeze({version:VERSION,pureDataCandidate:true,projectionBasisIsNotSourceBrand:true,completeProjectionConsistencyChecked:true,authorizationVerified:false,writerImplemented:false,qualityCASAuthorityVerified:false,inspectionActuallyCommitted:false,normalizedInputCreated:false,resultSetSubmitted:false,sourceGuardAndBodyAdoptionComplete:false,criterionSnapshotOriginalTypedSchemaAdopted:false,criterionSnapshotLOCALSchemaRegistered:false,formal161FKVerified:false,SQL:false,global139:false,qualityReleaseAllowed:false,NAOrCorrectionOrRetestSupported:false});
const clone=x=>structuredClone(x),encoded=encodeBirthJSON,same=(a,b)=>encoded(a).canonicalText===encoded(b).canonicalText;
function need(ok,code,path,message){if(!ok){const e=Error(message);e.issue={code,path,message};throw e;}}
function data(x,path='',depth=0){need(depth<80,'DATA_DEPTH',path,'finite pure data required');if(x===null||['string','boolean'].includes(typeof x))return;if(typeof x==='number'){need(Number.isSafeInteger(x),'DATA_NUMBER',path,'safe integers only; numeric values remain exact text');return;}need(x&&typeof x==='object'&&!types.isProxy(x),'PURE_DATA',path,'plain data only; no callback, proxy or owner assertion');if(Array.isArray(x)){need(Reflect.ownKeys(x).length===x.length+1,'DATA_ARRAY',path,'dense data array required');for(let i=0;i<x.length;i++){const d=Object.getOwnPropertyDescriptor(x,String(i));need(d&&Object.hasOwn(d,'value')&&d.enumerable,'DATA_ACCESSOR',path+'/'+i,'own data fields only');data(d.value,path+'/'+i,depth+1);}return;}need(Object.getPrototypeOf(x)===Object.prototype,'DATA_PROTOTYPE',path,'plain object required');for(const k of Reflect.ownKeys(x)){const d=Object.getOwnPropertyDescriptor(x,k);need(typeof k==='string'&&d.enumerable&&Object.hasOwn(d,'value'),'DATA_ACCESSOR',path,'own data fields only');data(d.value,path+'/'+k,depth+1);}}
const uuid=x=>typeof x==='string'&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(x);
function allUUIDs(x,result=new Set()){if(uuid(x))result.add(x);else if(x&&typeof x==='object')for(const value of Object.values(x))allUUIDs(value,result);return result;}
function receiptBinding(request){const receipt=request.audit?.receiptId;need(uuid(receipt),'RECEIPT_ID','/audit/receiptId','explicit writer receipt UUID required');need(!allUUIDs(request.materialFrame).has(receipt),'RECEIPT_EXISTING_ID_COLLISION','/audit/receiptId','new receipt cannot reuse any existing original/parent UUID');need(!allUUIDs(request.allocation).has(receipt),'RECEIPT_NEW_ID_COLLISION','/audit/receiptId','new receipt cannot reuse any allocated input/set/observation/link/origin/choice UUID');}
function issue(e){return e.issue??{code:'INVALID_PURE_DATA',path:'',message:e.message};}
function expected(request){data(request);receiptBinding(request);const result=projectV1(request);need(result.ok,'PROJECTION_BASIS_INVALID','/projectionBasis',JSON.stringify(result.issues));const basis=clone(request);return {...result.candidate,projectionVersion:VERSION,projectionBasis:basis,projectionBasisDigest:encoded(basis).digest,boundary:initialResultCandidateBoundary};}
// Only declared unordered output collections are compared as complete elements.
// NativeRequest, normalized body, canonical bytes, full original source arrays,
// before/after CAS and projectionBasis are never reordered or rewritten.
function comparisonView(candidate){const out=clone(candidate),sort=xs=>xs.sort((a,b)=>encoded(a).canonicalText.localeCompare(encoded(b).canonicalText));for(const rows of Object.values(out.rows)){
 for(const row of rows)if(row.criterion_snapshot?.selectedSources)sort(row.criterion_snapshot.selectedSources);
 sort(rows);
}sort(out.resultData.resultIds);for(const o of out.resultData.observationMappings)sort(o.origins);sort(out.resultData.observationMappings);sort(out.resultData.choiceMappings);for(const x of out.evaluations)sort(x.sourceResults);sort(out.evaluations);sort(out.sourceCoverage);return out;}
function firstDifference(a,b,path=''){
 if(a===b)return null;if(a===null||b===null||typeof a!=='object'||typeof b!=='object')return path;
 if(Array.isArray(a)!==Array.isArray(b))return path;if(Array.isArray(a)){if(a.length!==b.length)return path;for(let i=0;i<a.length;i++){const p=firstDifference(a[i],b[i],path+'/'+i);if(p!==null)return p;}return null;}
 const keys=Object.keys(a).sort(),other=Object.keys(b).sort();if(!same(keys,other))return path;for(const k of keys){const p=firstDifference(a[k],b[k],path+'/'+k.replace(/~/g,'~0').replace(/\//g,'~1'));if(p!==null)return p;}return null;
}
/** Pure consistency only. Optional expectedRequest must come from caller's
 * separately retained input; it is data, never a permission callback or owner. */
export function validateInitialResultCandidate(candidate,expectedRequest){
 try{data(candidate);need(candidate.projectionVersion===VERSION&&candidate.projectionBasis,'V2_BASIS_REQUIRED','/projectionBasis','v2 candidate must retain its exact pure projection basis');need(candidate.projectionBasisDigest===encoded(candidate.projectionBasis).digest,'BASIS_DIGEST','/projectionBasisDigest','exact complete pure input digest required');if(expectedRequest!==undefined){data(expectedRequest);need(same(candidate.projectionBasis,expectedRequest),'CALLER_BASIS_MISMATCH','/projectionBasis','candidate must match separately retained original writer input');}
  const structural=checkRowsV1(candidate);need(structural.valid,'ROW_STRUCTURE','/rows',JSON.stringify(structural.issues));const e=expected(candidate.projectionBasis),actual=comparisonView(candidate),wanted=comparisonView(e),difference=firstDifference(actual,wanted);need(difference===null,'PROJECTION_MISMATCH',difference??'','raw/typed/snapshot/CAS/result data must equal deterministic projection of complete original normalized/source basis');return {valid:true,issues:[],pureConsistencyOnly:true};
 }catch(e){return {valid:false,issues:[issue(e)],candidate:null,pureConsistencyOnly:true};}
}
export function materializeInitialResultCandidate(request){
 try{const candidate=expected(request); // No authority or identity is minted.
  // Rows/schema/critical CHECKs are also evaluated independently of comparison.
  const structural=checkRowsV1(candidate);need(structural.valid,'ROW_STRUCTURE','/rows',JSON.stringify(structural.issues));return deepFreeze({ok:true,issues:[],candidate});
 }catch(e){return deepFreeze({ok:false,issues:[issue(e)],candidate:null});}
}
