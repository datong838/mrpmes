import pins from './engineering-release-journey-sources.json';
const stable=v=>JSON.stringify(v,(_,x)=>x&&typeof x==='object'&&!Array.isArray(x)?Object.fromEntries(Object.keys(x).sort().map(k=>[k,x[k]])):x);
export const engineeringMemberNodes=[
 {id:'spec',title:'规格与图纸',role:'工程编制岗',code:'engineering.spec.createDraft',text:'固定参数定义、真实单位与客户资料；必填沿受准政策，明确空与未知不同。保存草稿不是正式规格。'},
 {id:'route',title:'路线与工序',role:'工艺编制岗',code:'engineering.route.createDraft',text:'完整工序、前序依赖和参数来源；显示的局部图不冒完整路线。'},
 {id:'bom',title:'投入与多层BOM',role:'工艺与用量责任岗',code:'engineering.bom.createDraft',text:'每行固定量或固定程序，子版本、基准、损耗、单位及每条路径分别保留。'},
 {id:'quality',title:'各工序质量义务',role:'工程与质量责任岗',code:'engineering.composeDraftBundle',text:'完整工序覆盖；明确检验或有据免检。作为包成员，不提前走独立质量发布。'},
];
export const engineeringMainNodes=[
 {id:'compose',title:'组合固定四成员包',role:'工程组包岗',code:'engineering.composeDraftBundle',text:'规格、路线、BOM、质量各一真实修订；绑定真实生效声明。组包不发布。'},
 {id:'validate',title:'全包完整校验',role:'五类可信检查职责',code:'engineering.validateDraftBundle',text:'核完整来源、图与子图、单位、质量及客户要求；完成检查仍可能失败或不完整。'},
 {id:'submit',title:'冻结后送审',role:'工程提交岗',code:'engineering.submitDraftBundle',text:'固定包、目标发布版本、报告与四成员一致；只产生真实审查申请，不预填最终批准。'},
 {id:'review',title:'自然人独立审查',role:'独立工程 / 质量审核岗',code:'engineering.reviewDraftBundle',text:'按受控审核路线及完整必需步骤决定；退回或拒绝不生成可执行批准。'},
 {id:'publish',title:'重核后一次发布',role:'受权工程发布岗',code:'engineering.publishDraftBundle',text:'当前源、原报告、限定批准与四成员再核；四正式版本及完整映射同事务提交。'},
 {id:'trace',title:'查看原转换和映射',role:'工程复核 / 追溯岗',prose:2,text:'查看原发布身份和七类行映射。分页只影响阅读，不把一页或零行当完整发布。'},
];
export const engineeringMainEdges=[{from:'compose',to:'validate',kind:'handoff',label:'固定意图交检查'},{from:'validate',to:'submit',kind:'complete',label:'完整通过才可送审'},{from:'submit',to:'review',kind:'approval',label:'原提交交独立人'},{from:'review',to:'publish',kind:'approval',label:'限定批准，仍须重核'},{from:'publish',to:'trace',kind:'reference',label:'只读引用原发布'}];
export const engineeringCustomerNodes=[
 {id:'package',code:'customerConfirmation.freezePackage',title:'冻结客户可见包',text:'按实际政策固定投影、附件、范围与目标；文件生成或送达不是客户接受。'},
 {id:'response',code:'customerConfirmation.recordResponse',title:'记录原客户回复',text:'保原渠道、原件与声称；一条回复观察不是已核验决定。'},
 {id:'verify-response',code:'customerConfirmation.verifyResponse',title:'核验原授权与回复',text:'核响应当时授权及全部限制；失败、不完整和不利信号分别保留。'},
 {id:'accept-decision',code:'customerConfirmation.applyVerifiedDecision',title:'独立接受真实决定',text:'沿原核验和真实接受批准生成事实与全部条件；不由内部工程审核改客户答复。'},
];
export const engineeringChangeNodes=[{id:'impact',code:'engineering.previewChange',title:'完整影响预览',text:'核旧版、新版、切换点及真实目标；包括订单、在制、质量和未发等实际来源。'},{id:'apply-change',code:'engineering.applyApprovedChange',title:'按独立批准应用变更',text:'只作用获准目标与真实版本；缺权、范围不全或版本冲突先阻断，不自动重基批准。'}];
export const engineeringScenes=[['prepare','四成员准备：尚未正式发布'],['partial','图或来源只读到部分'],['failed','已知校验失败'],['returned','独立审核退回'],['approved','已批准，但尚未发布'],['future','教学发布完成，生效时间未到'],['customer','客户附条件，最终条件未齐'],['change_conflict','变更目标版本冲突'],['existing_wip','已有在制继续保原固定版'],['equivalence_unknown','替代范围缺可信来源'],['unknown','发布响应未知：保原尝试']];
export function engineeringCompleteness({members,sourceComplete,checks}){
 const missing=[];const roles=['spec','route','bom','quality'];for(const role of roles)if(members?.filter(m=>m.role===role&&m.fixed===true).length!==1)missing.push('成员不唯一或未固定：'+({spec:'规格',route:'路线',bom:'BOM',quality:'质量'})[role]);
 if(!Array.isArray(members)||members.length!==4)missing.push('四成员全集未齐');if(sourceComplete!==true)missing.push('完整来源未确认');
 const kinds=['identity','route_graph','bom_graph','spec_requirements','quality_standard'];for(const k of kinds)if(!['passed','failed'].includes(checks?.[k]))missing.push('检查尚不完整：'+({identity:'身份父引用',route_graph:'路线图',bom_graph:'BOM图',spec_requirements:'规格客户要求',quality_standard:'质量标准'})[k]);
 const knownFailure=kinds.some(k=>checks?.[k]==='failed');return {teachingOnly:true,outcome:knownFailure?'failed':missing.length?'incomplete':'passed',missing,stageOnly:true,actualPublishEligible:null};
}
export function engineeringReleaseJourneyMatches(product){
 if(product?.model?.path!==pins.modelSource.path||product.model.sha256!==pins.modelSource.sha256)return false;
 return pins.bindings.every(b=>{const a=product.actions?.find(a=>a.unit===b.unit),e=product.entries?.find(e=>e.unitKey===b.unit),pg=product.pages?.find(p=>p.pageId===b.pageId),surface=pg?.actualActions?.find(a=>a.unit===b.unit);return a?.av===b.av&&a.code===b.code&&a.caller===b.caller&&stable(a.source)===stable(b.actionSource)&&stable(a.detail?.actualBusinessResult)===stable(b.actualBusinessResult)&&e?.actionVariantKey===b.av&&e.commandCode===b.code&&e.pageId===b.pageId&&stable(surface)===stable(b.surface);});
}
export function engineeringReading(scene='prepare'){
 if(!engineeringScenes.some(([id])=>id===scene))return null;
 const d={scene,independentSnapshot:true,teachingOnly:true,actualEligibility:null,domainActionsExecuted:false,newAttempts:[],outputs:[],focus:[],title:'四成员准备中',message:'各成员分别编制，完整后再组包；不存在保存规格就顺带发布路线或质量的效果。',next:'固定同包四角色及其真实来源。',oldWipKept:true,approvalRead:false,publishRead:false};
 const values={partial:{focus:['bom','validate'],title:'局部图不能冒完整工程包',message:'子BOM、工序覆盖或来源集合没有读全，本截点是不完整；不把未见节点当不存在。',next:'由有权责任岗补齐准确来源与完整检查，不截深层后宣称无环。'},failed:{focus:['validate'],title:'检查命令完成，业务检查失败',message:'完整来源中发现明确违反；失败与材料不齐分别保存，不能用已完成回执冒通过。',next:'定位真实成员和行问题，编制新修订，再按准确包重校验。'},returned:{focus:['review','compose'],title:'退回修改，原报告和意见保留',message:'退回先按准确流程解除当前冻结/批准，再形成新成员修订与新包；不是原地改已发布版本。',next:'按审查意见修订，旧意见不删，新意图重新校验送审。'},approved:{focus:['review','publish'],title:'内部批准不是已正式发布',message:'限定批准仅覆盖原包、原报告及目标发布合同；实际发布仍重核当前源与成员状态。',next:'受权发布岗核当前资格；本图不生成正式版本或映射。',approvalRead:true},future:{focus:['publish','trace'],title:'教学发布已登记，声明生效尚未到',message:'实际登记时间与获准适用时间分别看；已发布不能推断现在对所有用途可用。',next:'各业务按受控时间、客户、工厂和用途选版，旧事实仍保原版本。',publishRead:true},customer:{focus:['verify-response','accept-decision','publish'],title:'客户附条件，最终消费尚不满足',message:'草稿阶段可继续不等最终可用；必须正式目标才能评价的条件仅在具名内部协议下处理，需外部等待则先停。',next:'补原客户条件或真实独立证据，不在事务里等人，也不先发半包。'},change_conflict:{focus:['impact','apply-change'],title:'影响或目标已变化，旧批准不自动重基',message:'预览时的完整影响已与当前目标版本不符；已识别影响不等全部下游已处置。',next:'重核真实目标和完整影响，形成需独立批准的新意图；旧在制不被偷偷换版。'},existing_wip:{focus:['impact'],title:'新工程版不自动改已有在制',message:'已释放、在制、已检验及已外发等保原固定工程来源。新版本发布不是全域批量切换指令。',next:'确需切换时按完整影响、切换点和明确目标走受控变更；后续实际处置各保回执。'},equivalence_unknown:{focus:['equivalence'],title:'替代范围缺可信来源，不能判符合',message:'工厂、部门、对象、角色和任职岗位不同；真实集合缺失保持未知，不猜全局。范围符合也不代制造授权。',next:'补准确来源与受准匹配；制造替代继续核质量和客户依据，统计用途不授制造权。'},unknown:{focus:['publish'],title:'发布响应未知，只核原尝试',message:'保原对象、原正文、原版本、原请求键核原回执；未查到不证明没有提交。',next:'不换键重发、不清旧尝试；不按今天当前头拼造原发布结果。'}};
 Object.assign(d,values[scene]||{});const checks=Object.fromEntries(['identity','route_graph','bom_graph','spec_requirements','quality_standard'].map(k=>[k,scene==='failed'&&k==='route_graph'?'failed':'passed']));d.completeness=engineeringCompleteness({members:['spec','route','bom','quality'].map(role=>({role,fixed:scene!=='prepare'})),sourceComplete:!['prepare','partial'].includes(scene),checks});return d;
}
