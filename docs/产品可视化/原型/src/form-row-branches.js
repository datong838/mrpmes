// Review keys only. A nested branch must bind every array ancestor explicitly.
export function rowBranchBinding(prefix,at){
 const depth=(String(at).match(/\[\]/g)||[]).length;
 if(!depth||!/^((?:row(?:0|[1-9][0-9]*):)+)$/.test(prefix))return null;
 const indices=[...prefix.matchAll(/row([0-9]+):/g)].map(x=>Number(x[1]));
 if(indices.length!==depth||indices.some(n=>!Number.isSafeInteger(n)||n>=Number.MAX_SAFE_INTEGER))return null;
 return {prefix,row:indices[indices.length-1]+1,ancestorRows:indices.map(n=>n+1)};
}
export function inlineRowBranches(field,catalog,prefix){
 if(field.type!=='union'||field.path.endsWith('[]'))return null;
 const binding=rowBranchBinding(prefix,field.path);
 if(!binding)return null;
 const branches=catalog.filter(b=>b.at===field.path&&b.kind==='oneOf');
 return branches.length?{...binding,branches}:null;
}
export function rowBranchLabel(binding){return binding.ancestorRows.map((n,i)=>i?'子行'+n:'第'+n+'行').join(' / ');}
