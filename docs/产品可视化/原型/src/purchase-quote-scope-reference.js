import {quoteReferenceFields,quoteReferenceReview} from './supplier-quote-reference';
import {quoteTargetExamples} from './supplier-quote-target-reference';
const paths=['quoteScopeId','activeApprovalDecisionId'];
const activeRevision=quoteTargetExamples.find(r=>r.key==='A-R1').id;
export const quoteScopeApproval='9c043126-ee93-4df2-a333-300000000001';
export const quoteScopeExamples=Object.freeze([
 Object.freeze({key:'A-R1-S1',id:'ad154237-ffa4-4ea3-b444-400000000001',revisionId:activeRevision,revision:'A-R1',approvalId:quoteScopeApproval,min:'0',max:'100',price:'26.0000',eligibleExample:true}),
 Object.freeze({key:'A-R1-S2',id:'ad154237-ffa4-4ea3-b444-400000000002',revisionId:activeRevision,revision:'A-R1',approvalId:quoteScopeApproval,min:'100',max:'200',price:'24.0000',eligibleExample:true}),
 Object.freeze({key:'A-R2-S1',id:'ad154237-ffa4-4ea3-b444-400000000003',revisionId:quoteTargetExamples.find(r=>r.key==='A-R2').id,revision:'A-R2',approvalId:null,min:'100',max:'200',price:'22.0000',eligibleExample:false}),
]);
export function quoteScopeFields(form,modelSource,rows,field,prefix=''){
 if(prefix||form?.code!=='purchase.adoptSupplierQuotation'||!paths.includes(field?.path)||!form.fields.includes(field))return null;
 const quote=quoteReferenceFields(form,modelSource,form.fields,form.fields.find(f=>f.path==='quote'));if(!quote)return null;
 const targets=paths.map(p=>rows.find(f=>f.path===p)),quantity=form.fields.find(f=>f.path==='pricingQuantity');
 if(!quantity||quantity.type!=='string'||quantity.source?.path!==quote.id.source.path||quantity.source.sha256!==quote.id.source.sha256||quantity.source.pointer!==`/$defs/business.${form.av}/properties/pricingQuantity`)return null;
 if(targets.some((f,i)=>!f||!form.fields.includes(f)||f.type!=='string'||f.constraints?.format!=='uuid'||f.source?.path!==quote.id.source.path||f.source.sha256!==quote.id.source.sha256||f.source.pointer!==`/$defs/business.${form.av}/properties/${paths[i]}`))return null;
 return {form,modelSource,quote,targets,quantity,primary:field.path===paths[0]};
}
function valid(fields){const current=fields&&quoteScopeFields(fields.form,fields.modelSource,fields.form.fields,fields.targets?.[0]);return Boolean(current&&current.quantity===fields.quantity&&current.targets.every((f,i)=>f===fields.targets[i]));}
// Exact fixed-point comparison only for the illustrated half-open numeric bands.
// This does not validate the command or infer real unit conversion/permission.
export function demoTierQuantity(row,value){
 if(!row||!quoteScopeExamples.includes(row))return 'unread';
 if(value===undefined||value==='')return 'unread';
 if(typeof value!=='string'||!/^(?:0|[1-9][0-9]{0,13})(?:\.[0-9]{1,6})?$/.test(value))return 'invalid';
 const fixed=s=>{const [whole,fraction='']=s.split('.');return BigInt(whole)*1000000n+BigInt(fraction.padEnd(6,'0'))};
 const n=fixed(value);if(n===0n)return 'invalid';
 return n>=fixed(row.min)&&n<fixed(row.max)?'inside':'outside';
}
export function quoteScopeReview(fields,values){
 if(!valid(fields))return null;
 const quote=quoteReferenceReview(fields.quote,values).matched,rows=quote?.key==='A'?quoteScopeExamples:[];
 const scope=values.quoteScopeId,approval=values.activeApprovalDecisionId;
 return {quote,rows,scope,approval,hasStored:scope!==undefined||approval!==undefined,matched:rows.find(r=>r.eligibleExample&&r.id===scope&&r.approvalId===approval)||null,actualAdoptionEligible:null};
}
export function quoteScopeChanges(fields,values,key){const review=quoteScopeReview(fields,values),row=review?.rows.find(r=>r.key===key&&r.eligibleExample);return row?[{key:paths[0],value:row.id},{key:paths[1],value:row.approvalId}]:[];}
export function clearQuoteScope(fields){return valid(fields)?fields.targets.map(f=>({key:f.path,value:undefined})):[];}
