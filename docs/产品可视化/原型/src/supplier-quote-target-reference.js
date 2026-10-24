import {quoteReferenceFields,quoteReferenceReview} from './supplier-quote-reference';
const specs={
 'supplier.appendQuotationRevision':{mode:'latest',paths:['expectedLatestRevisionId','expectedLatestRevisionNo'],title:'追加所依据的最新来价'},
 'supplier.reviewQuotation':{mode:'review',paths:['revisionId'],title:'本次明确审核的原修订'},
 'supplier.revokeQuotation':{mode:'active',paths:['activeRevisionId'],title:'本次拟撤回的当前有效修订'},
};
export const quoteTargetExamples=Object.freeze(['A','B','C'].flatMap((quoteKey,i)=>Array.from({length:quoteKey==='B'?1:2},(_,j)=>Object.freeze({key:quoteKey+'-R'+(j+1),quoteKey,id:`8bf32015-dd82-4ce1-b222-20000000000${i*2+j+1}`,no:String(j+1),latest:quoteKey==='B'||j===1,pending:quoteKey!=='C'&&(quoteKey==='B'||j===1),active:quoteKey==='A'&&j===0}))));
export function quoteTargetFields(form,modelSource,rows,field,prefix=''){
 const spec=specs[form?.code];if(!spec||prefix||!spec.paths.includes(field?.path)||!form.fields.includes(field))return null;
 const quote=quoteReferenceFields(form,modelSource,form.fields,form.fields.find(f=>f.path==='quote'));if(!quote)return null;
 const targets=spec.paths.map(path=>rows.find(f=>f.path===path));
 if(targets.some((f,i)=>!f||!form.fields.includes(f)||f.type!=='string'||f.source?.path!==quote.id.source.path||f.source.sha256!==quote.id.source.sha256||f.source.pointer!==`/$defs/business.${form.av}/properties/${spec.paths[i]}`||(i===0?f.constraints?.format!=='uuid':f.constraints?.pattern!==form.fields.find(r=>r.path==='quote.expectedVersion')?.constraints?.pattern)))return null;
 return {form,modelSource,spec,quote,targets,primary:field.path===spec.paths[0]};
}
function valid(binding){if(!binding)return false;const current=quoteTargetFields(binding.form,binding.modelSource,binding.form.fields,binding.targets?.[0]);return Boolean(current&&current.spec===binding.spec&&current.targets.every((f,i)=>f===binding.targets[i]));}
export function quoteTargetReview(binding,values){
 if(!valid(binding))return null;
 const quote=quoteReferenceReview(binding.quote,values).matched;
 const rows=quote?quoteTargetExamples.filter(r=>r.quoteKey===quote.key).map(r=>({...r,selectable:binding.spec.mode==='latest'?r.latest:binding.spec.mode==='active'?r.active:r.pending})):[];
 const current=binding.targets.map(f=>values[f.path]),hasStored=current.some(v=>v!==undefined);
 const matched=rows.find(r=>r.id===current[0]&&(binding.spec.mode!=='latest'||r.no===current[1]))||null;
 return {quote,rows,current,hasStored,matched,actualCurrentQualified:null};
}
export function quoteTargetChanges(binding,values,key){const review=quoteTargetReview(binding,values),row=review?.rows.find(r=>r.key===key&&r.selectable);return row?binding.targets.map((f,i)=>({key:f.path,value:i===0?row.id:row.no})):[];}
export function clearQuoteTarget(binding){return valid(binding)?binding.targets.map(f=>({key:f.path,value:undefined})):[];}
