const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function foreignKeyColumnDetail(model,link){
 if(!link||!Number.isSafeInteger(link.modelTableIndex)||!Number.isSafeInteger(link.modelForeignKeyIndex))return null;
 const owner=model.tables[link.modelTableIndex],fk=owner?.foreign_keys?.[link.modelForeignKeyIndex];
 if(!owner||owner.name!==link.owner||!fk||!Object.keys(fk).every(k=>equal(fk[k],link[k])))return null;
 const targetIndex=model.tables.findIndex(t=>t.name===fk.target),target=model.tables[targetIndex];
 const pairs=Array.from({length:Math.max(fk.columns.length,fk.target_columns.length)},(_,i)=>{
  const sourceName=fk.columns[i],targetName=fk.target_columns[i],sourceIndex=owner.columns.findIndex(c=>c.name===sourceName),targetColumnIndex=target?.columns.findIndex(c=>c.name===targetName)??-1;
  return {ordinal:i+1,sourceName,targetName,sourceColumn:owner.columns[sourceIndex]||null,targetColumn:target?.columns[targetColumnIndex]||null,
   sourceReference:sourceIndex>=0?{...model.source,pointer:'/tables/'+link.modelTableIndex+'/columns/'+sourceIndex}:null,
   targetReference:targetColumnIndex>=0?{...model.source,pointer:'/tables/'+targetIndex+'/columns/'+targetColumnIndex}:null};
 });
 return {owner,target,fk,pairs,arityMatches:fk.columns.length===fk.target_columns.length,missingColumns:pairs.some(p=>!p.sourceColumn||!p.targetColumn),
  source:{...model.source,pointer:'/tables/'+link.modelTableIndex+'/foreign_keys/'+link.modelForeignKeyIndex}};
}
export function foreignKeyPolicy(value){return ({RESTRICT:'限制删除或更新',CASCADE:'按该数据库外键声明级联','NO ACTION':'按数据库约束时点检查','SET NULL':'按该约束设置为空','SET DEFAULT':'按该约束采用默认值'})[value]||'原模型未单列此项，不代填策略';}
export function columnDefaultText(column){return column?.default_sql===undefined||column?.default_sql===null?'无默认声明':String(column.default_sql);}
