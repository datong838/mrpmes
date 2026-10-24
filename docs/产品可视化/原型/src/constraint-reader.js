export const constraintKinds=[
 ['primary_key','主键','定位一条记录，按原声明保留全部组成列。'],
 ['unique','普通唯一约束','这些列共同组成一组唯一声明；可空及业务适用范围仍核原定义。'],
 ['nulls_not_distinct_uniques','NULL按同值比较的唯一约束','原声明要求NULL按相同值比较，不把空维度当成另一组身份。'],
 ['check_constraints','检查条件','约束本行声明的表达式；状态取值限制不等于业务状态已获准推进。'],
 ['partial_unique_indexes','有条件的唯一索引','只有原谓词适用的记录进入本项唯一范围，不扩大成全表唯一。'],
 ['indexes','检索索引声明','原模型的检索声明；本项不额外证明唯一、权限或实测性能。'],
 ['exclusion_constraints','排斥约束声明','按原方法、范围运算与谓词阅读；部署和并发效力仍需实施核验。'],
 ['proposed_exclusion','待核验的排斥设计','原件明确标为提议，不能当成已经执行的约束。'],
];
export function constraintRows(model,table){
 const ti=model?.tables?.indexOf(table);if(ti<0||ti===undefined||!model.source?.path||!model.source?.sha256)return null;
 const ref=pointer=>({...model.source,pointer:`/tables/${ti}${pointer}`});
 return constraintKinds.flatMap(([kind,label,scope])=>{
  const value=table[kind];if(value===undefined||value===null)return [];
  const entries=kind==='primary_key'||kind==='proposed_exclusion'?[value]:value;
  if(!Array.isArray(entries))return [];
  return entries.filter(x=>kind!=='primary_key'||x.length).map((raw,i)=>{
   const groups=Array.isArray(raw)?[[raw,kind==='primary_key'?'主键组成列':kind==='indexes'?'索引组成列':'唯一组成列']]:[[raw.columns||[],kind==='check_constraints'?'表达式涉及列':kind==='indexes'?'索引组成列':'唯一组成列'],[raw.equality_columns||[],'相等比较列'],[raw.range_columns||[],'范围表达式涉及列'],[raw.predicate_columns||[],'适用谓词涉及列']];
   const names=[...new Set(groups.flatMap(([names])=>names))];
   return {id:kind+':'+i,kind,label,scope,raw,meaning:raw.meaning||null,predicate:raw.predicate??raw.where??null,source:ref('/'+kind+(kind==='primary_key'||kind==='proposed_exclusion'?'':'/'+i)),columns:names.map(name=>{const ci=table.columns.findIndex(c=>c.name===name);return {name,roles:groups.filter(([names])=>names.includes(name)).map(([,role])=>role),column:ci<0?null:table.columns[ci],source:ci<0?null:ref('/columns/'+ci)}})};
  });
 });
}
export function constraintWindow(rows,{query='',kind='all',page=0}={}){
 const terms=query.toLowerCase().trim().split(/\s+/).filter(Boolean),filtered=rows.filter(r=>(kind==='all'||r.kind===kind)&&terms.every(q=>[r.label,r.meaning,r.predicate,JSON.stringify(r.raw),...r.columns.map(c=>c.column?.description)].join(' ').toLowerCase().includes(q))),pages=Math.max(1,Math.ceil(filtered.length/6)),current=Math.min(Math.max(0,page),pages-1);
 return {filtered,pages,page:current,rows:filtered.slice(current*6,current*6+6)};
}
