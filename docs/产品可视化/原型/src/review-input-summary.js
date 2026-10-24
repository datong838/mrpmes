import {qualityMeasureTrialPresentation} from './quality-measure-delta';
import {orderChangeReferenceKind,orderChangeReferenceReview,fixedReferenceFields} from './order-change-reference';
import {rowBranchBinding} from './form-row-branches';
export function summarySourceMatches(form,source){
 if(!form?.rootSource||!source)return false;
 if(!['path','sha256'].every(k=>form.rootSource[k]&&source[k]===form.rootSource[k]))return false;
 if(typeof form.rootSource.pointer!=='string'||source.pointer!==form.rootSource.pointer)return false;
 return JSON.stringify(source.projection)===JSON.stringify(form.selection)&&JSON.stringify(source.adoptedDifferences||[])===JSON.stringify((form.selectedDeltas||[]).map(d=>d.source))&&JSON.stringify(source.semanticDelta)===JSON.stringify(form.semanticDelta?.source);
}
function catalog(form){const rows=[...(form.fields||[]),...(form.overlayFields||[])];function walk(bs){for(const b of bs||[])for(const v of b.variants||[]){rows.push(...v.fields);walk(v.branches)}}walk(form.branches);return rows;}
function keyParts(key){const prefix=key.match(/^(?:row(?:0|[1-9][0-9]*):)*/)?.[0]||'',rest=key.slice(prefix.length);return {prefix,path:rest.replace(/\[[0-9]+\]/g,'[]')};}
export function trialRowLabel(key){
 const {prefix}=keyParts(key),indices=[...prefix.matchAll(/row([0-9]+):/g)].map(m=>Number(m[1])),scalar=key.match(/\[([0-9]+)\]$/);
 if(indices.some(n=>!Number.isSafeInteger(n)||n>=Number.MAX_SAFE_INTEGER))return '原行键待核';
 const parts=indices.map((n,i)=>(i?'子行':'第')+(n+1)+(i?'':'行'));
 if(scalar){const n=Number(scalar[1]);parts.push(Number.isSafeInteger(n)&&n<Number.MAX_SAFE_INTEGER?'成员'+(n+1):'成员键待核');}
 return parts.join(' / ');
}
export function reviewInputSummaryRows(form,values,source){
 const sourceMatched=summarySourceMatches(form,source),fields=sourceMatched?catalog(form):[],entries=Object.entries(values).filter(([key])=>key!=='object'),used=new Set(),rows=[];
 for(const [key,value] of entries){
  if(used.has(key))continue;
  const {prefix,path}=keyParts(key),candidates=fields.filter(f=>f.path===path),field=candidates.find(f=>Object.hasOwn(f.constraints||{},'const')&&JSON.stringify(f.constraints.const)===value)||candidates[0];
  const fixedRoot=fields.find(f=>orderChangeReferenceKind(f)&&(path===f.path||fixedReferenceFields.some(k=>path===f.path+'.'+k))&&(!f.path.includes('[]')?!prefix:Boolean(rowBranchBinding(prefix,f.path))));
  if(fixedRoot){
   const base=prefix+fixedRoot.path,keys=[base,...fixedReferenceFields.map(k=>base+'.'+k)].filter(k=>Object.hasOwn(values,k));
   keys.forEach(k=>used.add(k));rows.push({kind:'fixed_reference',key:base,field:fixedRoot,rowLabel:trialRowLabel(base),entries:keys.map(k=>({key:k,value:values[k]})),review:orderChangeReferenceReview(fixedRoot,values,prefix)});
  }else{used.add(key);rows.push({kind:'field',key,field,rowLabel:trialRowLabel(key),entries:[{key,value}],value,presentation:sourceMatched?qualityMeasureTrialPresentation(form,key,value):null});}
 }
 return {sourceMatched,rows};
}
export function trialValueText(field,value,optionLabel){
 if(value===null)return '明确空值（NULL）';if(value==='null')return '原字符串/旧编码“null”（原值保留）';if(value===undefined)return '未设置（undefined）';if(value==='')return '空白试填';
 if(typeof value==='boolean')return value?'是（true）':'否（false）';if(typeof value==='number')return String(value);
 if(field&&(Array.isArray(field.constraints?.enum)||Object.hasOwn(field.constraints||{},'const'))){try{const label=optionLabel?.(field,JSON.parse(value));if(label)return label}catch{}}
 return typeof value==='string'?value:JSON.stringify(value);
}
