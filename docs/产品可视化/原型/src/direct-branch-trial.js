import pins from './direct-branch-trial-sources.json';
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const sameSource=(a,b)=>!!a&&!!b&&['path','sha256','pointer'].every(k=>a[k]===b[k]);
export const directBranchTrialSourceCounts=Object.freeze({...pins.counts});
export function directBranchTrialPlan({form,modelSource,branch,variant,values={},prefix=''}){
 if(prefix!==''||form?.selectedDeltas?.length||form?.overlayFields?.length||form?.semanticDelta||branch?.kind!=='oneOf'||branch.at?.includes('[]')||!Number.isSafeInteger(variant?.index)||modelSource?.path!==pins.modelSource.path||modelSource?.sha256!==pins.modelSource.sha256)return null;
 const entry=pins.branches.find(p=>p.unit===form?.unit&&p.av===form.av&&p.code===form.code&&p.selection===form.selection&&sameSource(p.rootSource,form.rootSource)&&p.at===branch.at&&sameSource(p.source,branch.source));
 const selected=entry?.variants.find(v=>v.index===variant.index);if(!selected||!branch.schema?.[variant.index]||!equal(entry.branchSchema,branch.schema))return null;
 const fields=[];
 for(const p of selected.fields){const f=variant.fields?.find(f=>f.path===p.path);if(!f||f.path.includes('[]')||!sameSource(p.source,f.source)||!['const','enum'].every(k=>Object.hasOwn(p.constraints,k)===Object.hasOwn(f.constraints||{},k)&&equal(p.constraints[k],f.constraints?.[k])))return null;
  let node=branch.schema[variant.index];const relative=p.path.slice(branch.at.length).replace(/^\./,'');for(const key of relative?relative.split('.'):[])node=node?.properties?.[key];if(!node||!['const','enum'].every(k=>Object.hasOwn(p.constraints,k)===Object.hasOwn(node,k)&&equal(p.constraints[k],node[k])))return null;fields.push({...p});}
 const changes=[];for(const f of fields){const c=f.constraints,before=values[f.path];if(Object.hasOwn(c,'const')){const after=JSON.stringify(c.const);if(before!==after)changes.push({key:f.path,before,after,kind:'fixed',field:f});}else if(c.enum&&before!==undefined&&before!==''&&!c.enum.some(v=>equal(v,before)||JSON.stringify(v)===before)){changes.push({key:f.path,before,after:undefined,kind:'clear_incompatible',field:f});}}
 return {unit:form.unit,av:form.av,at:branch.at,variantIndex:variant.index,source:branch.source,fields,changes,scope:'only_explicit_source_constants_or_incompatible_enum',otherValuesPreserved:true,nullAutoFilled:false,businessValidated:false};
}
export function directBranchTrialUndoAllowed(trial,values){return Array.isArray(trial?.changes)&&trial.changes.length>0&&trial.changes.every(c=>Object.is(values[c.key],c.after));}
