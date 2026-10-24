// Paths here belong to the review form, never to a submitted MES payload.
export function arrayItemPresentation(rows,path,branches=[]){
 const at=path+'[]',field=rows.find(f=>f.path===at);
 if(branches.some(b=>b.at===at&&b.variants?.length))return {kind:'branch'};
 if(rows.some(f=>f.path.startsWith(at+'.')))return {kind:'object'};
 if(field?.type==='object')return {kind:'empty_object'};
 if(field&&(['string','number','integer','boolean','null'].includes(field.type)||Array.isArray(field.constraints?.enum)||Object.hasOwn(field.constraints||{},'const')))return {kind:'scalar',field};
 return {kind:'unresolved'};
}
export function arrayMemberKeys(values,path,prefix,index){
 const rowPrefix=prefix+'row'+index+':',scalarPrefix=prefix+path+'['+index+']';
 return Object.keys(values).filter(key=>(key.startsWith(rowPrefix)&&key.includes(path+'[]'))||key===scalarPrefix);
}
export function arrayRecordedCount(values,path,prefix=''){
 let count=0;
 for(const key of Object.keys(values)){
  if(!key.startsWith(prefix))continue;
  const rest=key.slice(prefix.length),row=rest.match(/^row(\d+):/);
  if(row&&rest.includes(path+'[]'))count=Math.max(count,Number(row[1])+1);
  const scalarPrefix=path+'[';
  if(rest.startsWith(scalarPrefix)){
   const index=rest.slice(scalarPrefix.length).match(/^(\d+)\]$/);
   if(index)count=Math.max(count,Number(index[1])+1);
  }
 }
 return count;
}
