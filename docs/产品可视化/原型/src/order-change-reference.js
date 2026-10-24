import fixtures from './order-change-reference-fixtures.json';
import {isOrderChangeField} from './order-change-presentation';
export function orderChangeReferenceKind(field){
 if(!isOrderChangeField(field))return null;
 return field.path==='payload.changePolicyRevision'?'policy':field.path==='payload.commitmentChanges[].previousCommitment'?'commitment':null;
}
export function orderChangeReferenceCandidates(field){return fixtures[orderChangeReferenceKind(field)]||[];}
export const fixedReferenceFields=['id','contentSchemaRevisionId','contentDigest'];
export function orderChangeReferenceReview(field,values,prefix=''){
 const path=prefix+field.path,rows=orderChangeReferenceCandidates(field),selected=rows.find(r=>r.available&&fixedReferenceFields.every(k=>values[path+'.'+k]===r[k]));
 return {selected:values[path]?null:selected,hasLegacy:Boolean(values[path]),hasPartial:fixedReferenceFields.some(k=>values[path+'.'+k]!==undefined&&values[path+'.'+k]!==''),path};
}
export function orderChangeReferenceChanges(field,prefix,candidateKey){
 const row=orderChangeReferenceCandidates(field).find(r=>r.key===candidateKey&&r.available);if(!row)return [];
 const path=prefix+field.path;
 return [{key:path,value:undefined},...fixedReferenceFields.map(k=>({key:path+'.'+k,value:row[k]}))];
}
export function clearOrderChangeReference(field,prefix=''){
 if(!orderChangeReferenceKind(field))return [];
 return [prefix+field.path,...fixedReferenceFields.map(k=>prefix+field.path+'.'+k)].map(key=>({key,value:undefined}));
}
