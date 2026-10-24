import React,{useState} from 'react';
const labels={purpose:'业务用途',action:'业务动作',businessReview:'业务边界',businessDuties:'业务职责',transactionAndEffect:'事务与实际效力',currentHistoryConditionalPredicate:'当前、历史与条件分支',roleOutput:'岗位交接与输出',actualEffect:'真实效力',currentObligations:'当前必要条件',sourceAndTransaction:'来源与事务责任',roleAndJobContribution:'岗位贡献',branchRule:'分支规则',choiceConditions:'采用条件',conditions:'适用条件',rules:'本表业务规则',grain:'记录粒度',title:'名称',name:'名称',source:'来源',path:'路径',sha256:'来源指纹',pointer:'准确结构位置',fields:'字段',columns:'全部字段定义',foreign_keys:'全部数据库外键',primary_key:'主键',unique:'唯一约束',description:'含义',type:'类型',nullable:'是否可空',default_sql:'默认值',domain:'领域',physical_scope:'物理范围',routing_unit:'路由单元',mutation_policy:'更新责任',deletion_policy:'删除与保留',domainSpecificReview:'本域当前重点',currentAndHistory:'当前与历史读取',sourceAdoption:'现行来源采用',actualActions:'准确动作与入口',actualB:'业务内容选择',actualR:'实际结果选择',fiveRoles:'五角色引用',fiveSchemaRoles:'五角色引用',selectedFiveRoles:'当前角色选择',rootSource:'准确输入结构来源',readingStatus:'实际阅读范围',prototypeStatus:'原型状态',originalDuty:'早期职责原件',originalIdentity:'原稳定身份',nativeInput:'原生输入选择',actualBusinessResult:'真实业务结果',actualResult:'实际结果',permissionAndTemplate:'输出权限与模板',review:'当前复核说明',relatedPages:'相关工作区',sourceTables:'实际来源表',mainColumns:'主逻辑列',grainVariants:'明细层次',required:'必填位置',status:'状态',sourcePhase:'来源阶段',business:'业务内容',payload:'业务明细'};
const extraLabels={definitionOnly:'仅为定义',schema:'原字段结构',actualSourceRead:'实际来源已读取',actualReferencesRead:'实际引用已读取',teachingOnly:'独立教学',fieldPath:'字段位置',valuePath:'字段位置',field:'字段定义',table:'实际数据表',prototypeOnly:'仅评审原型',readState:'本例读取状态',note:'说明',transaction:'事务与影响',reviewDisposition:'当前采用结论',appealRemedyVariant:'申诉处理分支',pins:'准确引用链',businessProjection:'岗位业务输入',sourceGroups:'有界来源组',rootCandidates:'锁内责任根',event:'提交后通知'};
const label=k=>labels[k]||extraLabels[k]||k;
const priority=['purpose','action','businessReview','businessDuties','currentObligations','actualEffect','transactionAndEffect','transaction','currentHistoryConditionalPredicate','branchRule','conditions','reviewDisposition','roleOutput','title','name','grain','rules','domainSpecificReview'];
const metadataKeys=new Set(['definitionOnly','actualSourceRead','actualReferencesRead','teachingOnly','unitKey','actionVariantKey','commandCode','callerMode','transactionGroup','pageId','originalPageId','variantKey','global502Index','ordinal','schemaVersion','designAdoptionRecommendation','designAdoption429Only']);
function Value({value,name}){if(value===null)return <span className="muted">NULL（原件明确为空）</span>;if(typeof value==='boolean')return <span>{value?'是 / true':'否 / false'}</span>;return <span className="evidence-value">{name==='readState'?({synthetic_value:'已读合成示例',display_hint_only:'仅显示提示',not_read:'尚未读取'})[value]||String(value):String(value)}</span>}
function Collection({value}){
 const [all,setAll]=useState(false);
 const metadata=Array.isArray(value)?[]:Object.entries(value).filter(([k])=>metadataKeys.has(k));
 const entries=Array.isArray(value)?value.map((v,i)=>[String(i+1),v]):Object.entries(value).filter(([k])=>!metadataKeys.has(k)).sort(([a],[b])=>{const ai=priority.indexOf(a),bi=priority.indexOf(b);return (ai<0?100:ai)-(bi<0?100:bi)});
 const visible=all?entries:entries.slice(0,20);
 return <div className="evidence-collection">{visible.map(([key,item])=><EvidenceNode key={key} name={key} value={item}/>)}{entries.length>20&&<button onClick={()=>setAll(!all)}>{all?'收起到前20项':'展开全部 '+entries.length+' 项'}</button>}{metadata.length>0&&<details className="evidence-node"><summary>身份与技术元数据<small>{metadata.length} 项</small></summary><div className="evidence-collection">{metadata.map(([k,v])=><EvidenceNode key={k} name={k} value={v}/>)}</div></details>}</div>;
}
function EvidenceNode({name,value}){
 const [open,setOpen]=useState(false);
 const complex=value!==null&&typeof value==='object';
 if(!complex)return <div className="evidence-row"><strong>{label(name)}</strong><Value value={value} name={name}/></div>;
 const size=Array.isArray(value)?value.length:Object.keys(value).length;
 const title=value.label||value.businessName||value.title||value.name;
 return <details className="evidence-node" onToggle={e=>{if(e.target===e.currentTarget)setOpen(e.currentTarget.open)}}><summary>{label(name)}{title?' · '+title:''}<small>{size} {Array.isArray(value)?'项':'个属性'}</small></summary>{open&&<Collection value={value}/>}</details>;
}
export function EvidenceView({data}){return data!==null&&typeof data==='object'?<Collection value={data}/>:<Value value={data}/>}
