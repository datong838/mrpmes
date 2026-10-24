import refs from './employment-renewal-reference-input-sources.json';
const stable=value=>JSON.stringify(value,(_,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
const field=path=>refs.guard.form.fields.find(f=>f.path===path).source;
export const employmentRenewalInputScenarios=[['related','教学关系一致，原件待核'],['wrong_employee','原合同不属同一员工'],['wrong_employer','本方雇佣主体不一致'],['unsigned','文件尚未核实签署'],['version_changed','原读取版本已经变化'],['terms_incomplete','续签期间与影响未齐'],['result_unknown','原续签办理结果未知']];
const cuts={
 related:{focus:'policy',message:'只表示这组教学候选的关联方向一致。真实员工、雇主、原合同、签署文件、完整影响及独立批准未读，仍不能判定可续签。',marks:{}},
 wrong_employee:{focus:'previous',message:'教学候选中的原合同属于另一员工。姓名或部门相同不能代替真实员工身份；保留原试填，重新核同一员工的原合同。',marks:{previous:'与所选员工不属同一身份',effect:'不能建立本次续签谱系'}},
 wrong_employer:{focus:'identity',message:'教学候选中的原合同与本次真实雇佣主体不同。同一集团、租户或部门不等同一个雇主；原新合同必须同员工、同本方法人。',marks:{identity:'本方雇佣主体不一致',previous:'同雇主关联不成立'}},
 unsigned:{focus:'signed',message:'教学候选只证明上传或留有文件根，尚无可核的真实签署修订。不得用上传成功、文件名或普通文件链接冒签署；撤权或失效后不显示私密候选正文。',marks:{signed:'签署、精确修订与当前读取权未证实',policy:'缺签署依据，不能自报完整'}},
 version_changed:{focus:'previous',message:'教学候选中的员工或原合同已出现后续版本。不能把旧读取版本改成默认值继续，须重新取得实际原版本、完整来源并核原批准适用范围。',marks:{previous:'读取版本已变化',policy:'来源与批准需重新核对'}},
 terms_incomplete:{focus:'terms',message:'教学候选尚缺合法期限、完整原合同集合、续签政策或影响。重叠是否合法由受准政策和完整原来源核；不能自动裁窗、提前终止旧合同或补一个无期结束日。',marks:{terms:'期限与重叠依据尚未齐',policy:'完整影响及政策待核'}},
 result_unknown:{focus:'effect',message:'教学截点为原办理结果未知。保留原业务意图、载荷与原键，只查原结果及当前读取权；未找到结果也不授权另造新合同、换键重办或把结果补成成功。',marks:{effect:'原结果未知，不能宣称已续签'}}
};
export const employmentRenewalInputNodes=[
 {id:'identity',title:'员工与真实雇主',text:'稳定员工身份与本方雇佣主体分别核对，行政部门不能代替雇主；当前操作权限另核。',references:[{title:'员工及读取版本',source:field('payload.employee')},{title:'本方雇佣主体',source:field('payload.legalEntityId')}],fields:['payload.employee.id','payload.employee.expectedVersion','payload.legalEntityId']},
 {id:'previous',title:'同员工、同雇主的原合同',text:'选择真实原合同及实际读取版本，原合同保持原记录；不凭相似姓名、合同号或今天所属部门猜关联。',references:[{title:'原合同及读取版本',source:field('payload.previousContract')},{title:'同员工同雇主强父与原合同保留',source:refs.modelTables.employment_contract_renewal}],fields:['payload.previousContract.id','payload.previousContract.expectedVersion']},
 {id:'signed',title:'真正签署的固定文件修订',text:'签署文件修订、准确结构修订和内容摘要共同核。文件根、上传完成、能打开文件，都不能单独证明已经签署。',references:[{title:'签署文件修订',source:field('payload.documentRevisionId')},{title:'签署文件结构修订',source:field('payload.signedDocumentSchemaRevisionId')},{title:'签署文件内容摘要',source:field('payload.signedDocumentDigest')}],fields:['payload.documentRevisionId','payload.signedDocumentSchemaRevisionId','payload.signedDocumentDigest']},
 {id:'terms',title:'续签期限与受控合同号',text:'本准确输入要求起日、止日和合同号；合法期限及重叠依政策核，不把存储可空推成此动作支持无期，不静默截短合同号。',references:[{title:'续签起日',source:field('payload.startsOn')},{title:'续签止日',source:field('payload.endsOn')},{title:'受控合同号',source:field('payload.contractNumber')},{title:'合同原表的日期与编号范围',source:refs.modelTables.employment_contract}],fields:['payload.startsOn','payload.endsOn','payload.contractNumber']},
 {id:'policy',title:'续签政策、完整影响与必要批准',text:'原合同集合、真实续签政策与影响齐后再核必要批准及其准确绑定。不能拿一个勾选、来源摘要或文件存在自证完整。',references:[{title:'续签政策修订',source:field('payload.renewalPolicyRevisionId')},{title:'完整影响快照引用',source:field('payload.impactSnapshotId')},{title:'真实人员批准根与绑定责任',source:refs.prose.authority}],fields:['payload.renewalPolicyRevisionId','payload.impactSnapshotId']},
 {id:'effect',title:'实际续签谱系与原结果',text:'只有真实办理成功才有新合同及续签关系的实际身份和版本。原合同不覆盖，不自动授岗位、账号或资格，也不改历史劳动或工资。',references:[{title:'本准确动作真实结果定义',source:refs.actualResponse},{title:'当前续签输入与效力边界',source:refs.guard.actionSource}],fields:[]}
];
export const employmentRenewalInputEdges=[{from:'identity',to:'previous',label:'同一员工与本方雇主'},{from:'previous',to:'signed',label:'本次续签的真实签署依据'},{from:'previous',to:'terms',label:'完整原合同集合核期限'},{from:'signed',to:'policy',label:'固定修订、当前权与签署核验'},{from:'terms',to:'policy',label:'受准期限、编号与影响'},{from:'policy',to:'effect',label:'最终重核后才有真实办理结果'}];
export function employmentRenewalInputMatches(form,modelSource){return stable(form)===stable(refs.guard.form)&&stable(modelSource)===stable(refs.guard.modelSource);}
export function employmentRenewalInputReview({form,modelSource,values={},scenario='related'}){
 if(!employmentRenewalInputMatches(form,modelSource)||!Object.hasOwn(cuts,scenario))return null;
 const c=cuts[scenario],present=key=>typeof values?.[key]==='string'&&values[key].length>0;
 return {kind:'employment_renewal_reference_input_reading',unit:form.unit,av:form.av,code:form.code,pageId:'HR-01',scenario,focus:c.focus,message:c.message,nodes:employmentRenewalInputNodes.map(n=>({...n,references:n.references.map(r=>({...r,source:{...r.source}})),fields:[...n.fields],observation:c.marks[n.id]||'仅教学候选关系；真实原件未读取',attention:!!c.marks[n.id],filledCount:n.fields.filter(present).length,fieldCount:n.fields.length})),edges:employmentRenewalInputEdges.map(e=>({...e})),inputPresence:Object.fromEntries(employmentRenewalInputNodes.flatMap(n=>n.fields).map(p=>[p,present(p)])),actualEmployee:null,actualEmployer:null,actualPreviousContract:null,actualSignedDocument:null,actualPolicy:null,actualImpactCompleteness:null,actualApproval:null,actualResult:null,canSubmit:false,formalValuesChanged:false,trustedDocumentProduced:false,generatedRequestKey:null,networkRequests:0,prototypeOnly:true};
}
export function employmentRenewalInputSummary(review){
 if(!review||review.kind!=='employment_renewal_reference_input_reading'||review.unit!==refs.guard.form.unit||review.av!==refs.guard.form.av||review.code!==refs.guard.form.code||!Object.hasOwn(cuts,review.scenario))return null;
 return {kind:'page_local_reference_reading_summary',unit:review.unit,av:review.av,scenario:review.scenario,originalInputUnchanged:true,formalValues:{},trustedDocRef:null,actualReferencesRead:false,actualSourceCompleteness:null,actualBusinessEligibility:null,actualApproval:null,actualResult:null,generatedRequestKey:null,submitAllowed:false,message:'仅保留本页续签引用关系的教学阅读；原表单、私密原件与全部原尝试未变，不生成合同或可信来源。'};
}
