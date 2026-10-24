const root='docs/system/新MES系统设计/';
export const documentAccessSources={authority:{path:root+'416-BP405权限生命周期完整契约当前图与模型整合设计.md',sha256:'ac599ac90e803849bcd5784080f72dc20c6d3886b0dc7c72a3b87d7373557f3f'},content:{path:root+'420-BP405文档知识完整合同当前源与模型整合设计.md',sha256:'5289850e4d7692e32ca7553ae33e3007aa58112985009c8aca7c3aac5f198a51'},review:{path:root+'495-权限规则评估撤权传播与紧急使用复核设计.md',sha256:'ec91fd324cffb295533d34202090227033c0506d1fa653ee8333cf43ea4bbeb2'},report:{path:root+'462-U24二十二输出154列现代粒度公式与来源统一设计.md',sha256:'ea4cba1b6b837f1988bf8b8a1c4e4fcb04a77f6926ee03224bd87f6b95875cb3'}};
export const documentAccessCases=[['single','单条完整路径'],['alternatives','两条合法路径'],['one_revoked','路径A撤回、路径B仍在'],['deny','存在适用拒绝规则'],['missing','当前权源图缺项'],['withdrawn','具体发布已撤回'],['unbounded','完整证明无有限时间上限'],['approval_only','审批通过，尚未发布']];
export const documentAccessHours=[11,12,14];
export const accessClock=h=>h===null?'无有限时间上限':String(h).padStart(2,'0')+':00';
// A bounded, same-day hourly design illustration, not an authorization evaluator.
export function documentAccessExample(caseId,hour=11){
 if(!documentAccessCases.some(c=>c[0]===caseId)||!documentAccessHours.includes(hour))return {valid:false,paths:[],formalEffect:false};
 const unlimited=caseId==='unbounded',two=['alternatives','one_revoked','deny','missing','withdrawn'].includes(caseId);
 const make=(id,roleEnd,memberEnd)=>{const terms=[{name:'本人派任与条款',end:unlimited?null:roleEnd},{name:'具体发布与来源',end:unlimited?null:18},{name:'库/岗位视图/成员',end:unlimited?null:memberEnd}],finite=terms.map(t=>t.end).filter(t=>t!==null),end=finite.length?Math.min(...finite):null,revoked=caseId==='one_revoked'&&id==='A';return {id,label:'路径'+id,terms,end,revoked,timeActive:!revoked&&(end===null||hour<end)};};
 const paths=[make('A',12,13),...(two?[make('B',15,14)]:[])];
 const active=paths.filter(p=>p.timeActive);let state,reason,readable=false,expiry=null,expiryState='not_evaluated';
 if(caseId==='deny'){state='拒绝';reason='适用拒绝规则优先；两条路径的时窗不能绕过它。';}
 else if(caseId==='withdrawn'){state='当前不可读';reason='具体发布已撤回；另一个库或旧的批准不能恢复该来源。';}
 else if(caseId==='missing'){state='未知 / 需补证';reason='当前完整图/拒绝规则等集合未齐，不能只凭命中允许路径推成可读。';}
 else if(caseId==='approval_only'){state='待核 / 尚未发布';reason='审批只证明准确批准对象的该次结论，不代具体发布、扫描和当前读取权。';}
 else if(!active.length){state='当前不可读';reason='本例全部允许路径均已到期或撤回；等于截止时刻即失效。';expiryState='expired';}
 else{readable=true;state='本例读取条件已明确';reason='本例所有必要条件已给齐且无适用拒绝；只是设计阅读，不签发真实权限。';if(active.some(p=>p.end===null))expiryState='proven_unbounded';else{expiry=Math.max(...active.map(p=>p.end));expiryState='known';}}
 return {valid:true,caseId,hour,paths,state,reason,readable,expiry,expiryState,publication:caseId==='approval_only'?'待具体发布':caseId==='withdrawn'?'已撤回':'本例具体修订已发布',evidence:caseId==='missing'?'不完整':'本例来源条件已明确',formalEffect:false,prototypeOnly:true};
}
