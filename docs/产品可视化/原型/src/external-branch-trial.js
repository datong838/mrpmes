import finance from './finance-external-branch-trial-sources.json';
import people from './people-external-branch-trial-sources.json';
import quality from './quality-external-branch-trial-sources.json';
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const sameSource=(a,b)=>!!a&&!!b&&['path','sha256','pointer'].every(k=>a[k]===b[k]);
const allowed=new Map([
 ['UNIT515-6f584df752339bbbd5870148',new Set(['payload.sourceUse'])],
 ['UNIT515-a4a6eeeac7df9c1ebc0abd85',new Set(['payload.origin'])],
 ['UNIT515-3adc81ed5c7f3cc402ef89ba',new Set(['payload.origin','appealContext.origin'])],
 ['UNIT515-e8c6aa2254da435cd990d1df',new Set(['payload.scope'])]
]);
const catalogs=[finance,people,quality];
export function externalBranchTrialPlan({form,modelSource,branch,variant,values={},prefix=''}){
 if(prefix!==''||form?.selectedDeltas?.length||form?.overlayFields?.length||form?.semanticDelta||branch?.kind!=='oneOf'||branch.at?.includes('[]')||!Number.isSafeInteger(variant?.index)||!allowed.get(form?.unit)?.has(branch.at))return null;
 const entries=catalogs.filter(c=>modelSource?.path===c.modelSource?.path&&modelSource?.sha256===c.modelSource?.sha256).flatMap(c=>c.branches||[]);
 const entry=entries.find(p=>p.unit===form.unit&&p.av===form.av&&p.code===form.code&&p.selection===form.selection&&sameSource(p.rootSource,form.rootSource)&&p.at===branch.at&&sameSource(p.source,branch.source));
 if(!entry?.bridgeChain?.length||!entry.selectionSource||!equal(entry.branchSchema,branch.schema))return null;
 const selected=entry.variants.find(v=>v.index===variant.index);if(!selected||!branch.schema?.[variant.index])return null;
 const fields=[];for(const p of selected.fields){const f=variant.fields?.find(f=>f.path===p.path);if(!f||f.path.includes('[]')||!sameSource(p.source,f.source)||!['const','enum'].every(k=>Object.hasOwn(p.constraints,k)===Object.hasOwn(f.constraints||{},k)&&equal(p.constraints[k],f.constraints?.[k])))return null;
  let node=branch.schema[variant.index];for(const key of p.path.slice(branch.at.length).replace(/^\./,'').split('.').filter(Boolean))node=node?.properties?.[key];if(!node||Object.hasOwn(node,'$ref')||!['const','enum'].every(k=>Object.hasOwn(p.constraints,k)===Object.hasOwn(node,k)&&equal(p.constraints[k],node[k]))||Object.hasOwn(p.constraints,'const')&&p.constraints.const===null)return null;fields.push({...p});}
 const changes=[];for(const f of fields){const c=f.constraints,before=values[f.path];if(Object.hasOwn(c,'const')){const after=JSON.stringify(c.const);if(before!==after)changes.push({key:f.path,before,after,kind:'fixed',field:f});}else if(c.enum&&before!==undefined&&before!==''&&!c.enum.some(v=>equal(v,before)||JSON.stringify(v)===before))changes.push({key:f.path,before,after:undefined,kind:'clear_incompatible',field:f});}
 return {unit:form.unit,av:form.av,at:branch.at,variantIndex:variant.index,source:branch.source,rootSource:form.rootSource,bridgeChain:entry.bridgeChain,selectionSource:entry.selectionSource,fields,changes,scope:'explicit_whitelisted_external_branch_constants_only',otherValuesPreserved:true,nullAutoFilled:false,businessValidated:false};
}
