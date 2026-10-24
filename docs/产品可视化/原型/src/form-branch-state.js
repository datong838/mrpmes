import {rowBranchBinding} from './form-row-branches.js';
// Review-only changes for one explicitly chosen row. Not a Schema validator.
export function branchTrialChanges(variant,values,prefix){
 const changes=[];
 for(const field of variant.fields){
  const key=prefix+field.path,c=field.constraints||{},before=values[key];
  if(Object.hasOwn(c,'const')){
   const after=JSON.stringify(c.const);
   if(before!==after)changes.push({key,before,after,kind:'fixed'});
  }else if(c.enum&&before!==undefined&&before!==''&&!c.enum.some(v=>JSON.stringify(v)===before||v===before)){
   changes.push({key,before,after:undefined,kind:'clear_incompatible'});
  }
 }
 return changes;
}
const simpleObjectKeywords=new Set(['type','properties','required','additionalProperties','title','description','$comment','$id','$schema','$defs','definitions','default','examples','readOnly','writeOnly']);
export function closedBranchTrialReview(branch,variant,values,prefix){
 const unsupported={supported:false,changes:[]};
 if(branch?.kind!=='oneOf'||!Array.isArray(branch.schema)||!rowBranchBinding(prefix,branch.at)||!Number.isSafeInteger(variant?.index))return unsupported;
 const schema=branch.schema?.[variant.index],root=variant.fields?.find(f=>f.path===branch.at);
 if(!schema||schema.type!=='object'||schema.additionalProperties!==false||!schema.properties||Array.isArray(schema.properties)||Object.keys(schema).some(k=>!simpleObjectKeywords.has(k))||root?.type!=='object'||root.constraints?.additionalProperties!==false)return unsupported;
 const allowed=new Set(Object.keys(schema.properties));
 const property=path=>path.startsWith(branch.at+'.')?path.slice(branch.at.length+1).match(/^([A-Za-z_][A-Za-z0-9_]*)(?=\.|\[|$)/)?.[1]:null;
 // If the flattened projection disagrees with the explicit object, do not infer deletion.
 if(variant.fields.some(f=>f.path!==branch.at&&(!property(f.path)||!allowed.has(property(f.path)))))return unsupported;
 const known=new Set(branch.schema.flatMap(s=>s?.type==='object'&&s.properties?Object.keys(s.properties):[]));
 const changes=[];
 for(const [key,before] of Object.entries(values)){
  const match=key.match(/^((?:row(?:0|[1-9][0-9]*):)+)(.*)$/);
  if(before===undefined||!match||!match[1].startsWith(prefix)||!rowBranchBinding(match[1],match[2]))continue;
  const name=property(match[2]);
  if(name&&known.has(name)&&!allowed.has(name))changes.push({key,before,after:undefined,kind:'remove_branch_only',property:name});
 }
 return {supported:true,changes};
}
export function canUndoTrialChanges(changes,values){return Array.isArray(changes)&&changes.length>0&&changes.every(c=>Object.is(values[c.key],c.after));}
