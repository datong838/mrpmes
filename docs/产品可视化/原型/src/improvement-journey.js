import pins from './improvement-journey-sources.json';
const stable=value=>JSON.stringify(value,(_,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
export const improvementJourneyNodes=[
 {id:'register',code:'improvement.register',title:'登记真实异常',role:'经办登记岗',text:'真实已存在来源；不索未来计划或责任身份。',x:20,y:88},
 {id:'plan',code:'improvement.createPlanDraft',title:'编制完整计划',role:'计划编制岗',text:'目标、标准、必须措施、指标与时窗完整成版。',x:330,y:88},
 {id:'publish',code:'improvement.publishPlan',title:'发布批准计划',role:'获授发布岗',text:'首版可成为当前计划；执行中新版先暂存，旧责任继续。',x:640,y:88},
 {id:'offer',code:'improvement.offerResponsibility',title:'邀约主责',role:'责任邀约岗',text:'通知送达、已读或主管查看都不是本人接受。',x:950,y:88},
 {id:'accept',code:'improvement.acceptResponsibility',title:'本人真实接责',role:'被邀约员工本人',text:'本人接受后，计划与责任同事务切换；保旧释放。',x:950,y:316},
 {id:'measure',code:'improvement.submitMeasureResult',title:'申报实际措施结果',role:'真实措施完成人',text:'完整、部分、受阻、未知分别记，不代领域正式效力。',x:640,y:316},
 {id:'domain',code:'improvement.linkDomainResult',title:'领域结果型：引用原回执',role:'受准关联职责',text:'仅领域结果型措施；核真实子结果，不重做领域业务。',x:330,y:316},
 {id:'metric',code:'improvement.recordMetricComparison',title:'指标比较或有据不适用',role:'指标分析与复核岗',text:'同口径与真实样本；改善相关不冒因果或财务收益。',x:20,y:316},
 {id:'submit',code:'improvement.submitForVerification',title:'完整集合送验证',role:'任务提交岗',text:'全必须措施、最新结果、当前效力、指标和义务齐。',x:20,y:544},
 {id:'verify',code:'improvement.verify',title:'自然人独立验证',role:'独立验证员工',text:'通过、失败、无法确定三分支；不能转交后自验。',x:330,y:544},
 {id:'close',code:'improvement.close',title:'单独批准后关闭',role:'关闭执行与独立批准岗',text:'当前通过、全义务/来源仍有效且无待复核，另核关闭批准。',x:640,y:544},
];
export const improvementJourneyEdges=[
 {from:'register',to:'plan',kind:'handoff',label:'业务交接',path:'M260 168 H330',labelX:295,labelY:158},
 {from:'plan',to:'publish',kind:'approval',label:'冻结内容＋批准',path:'M570 168 H640',labelX:605,labelY:151},
 {from:'publish',to:'offer',kind:'handoff',label:'责任邀约',path:'M880 168 H950',labelX:915,labelY:158},
 {from:'offer',to:'accept',kind:'person',label:'本人确认',path:'M1070 248 V316',labelX:1120,labelY:284},
 {from:'accept',to:'measure',kind:'handoff',label:'真实履责',path:'M950 396 H880',labelX:915,labelY:385},
 {from:'measure',to:'domain',kind:'reference',label:'领域结果型',path:'M640 396 H570',labelX:605,labelY:385},
 {from:'domain',to:'metric',kind:'reference',label:'按措施标准',path:'M330 396 H260',labelX:295,labelY:385},
 {from:'metric',to:'submit',kind:'complete',label:'完整集合',path:'M140 476 V544',labelX:195,labelY:512},
 {from:'submit',to:'verify',kind:'handoff',label:'交独立人',path:'M260 624 H330',labelX:295,labelY:613},
 {from:'verify',to:'close',kind:'approval',label:'通过＋另批关闭',path:'M570 624 H640',labelX:605,labelY:607},
];
export const improvementJourneyScenes=[['first_plan','首版计划：当前但尚无主责'],['staged_plan','在执行新版：暂存待本人接责'],['normal','正常：验证通过，关闭另办'],['closed','已关闭的独立教学截点'],['partial','部分措施或缺领域结果'],['declined','拒接新邀约：保原计划与责任'],['not_independent','换账号仍是原主责：不能自验'],['inconclusive','验证无法确定：仍待验证'],['stale','原已关闭，来源失效待复核'],['cancelled','取消：未完义务有真实去向'],['reopened','重开新周期：三当前头明确空']];
export function improvementEvidenceAssessment(input){
 const items=Array.isArray(input?.mandatory)?input.mandatory:[],observed=input?.collectionComplete===true;
 const missing=[];if(input?.acceptedPlanReady!==true)missing.push('本次计划与本人已接责未共同成立');if(!observed)missing.push('必须措施全集未确认');
 for(const m of items){if(m.result!=='complete'&&m.result!=='evidenced_not_applicable')missing.push(m.label+'：结果不完整');if(m.needsDomain===true&&m.currentProof!=='effective')missing.push(m.label+'：当前领域效力未成立');}
 if(input?.metricsComplete!==true)missing.push('指标口径或有据不适用未齐');
 if(input?.obligationsResolved!==true)missing.push('未决义务未完成处置');
 const excluded=new Set(input?.excludedEmployees||[]),independent=typeof input?.verifierEmployee==='string'&&input.verifierEmployee.length>0&&!excluded.has(input.verifierEmployee);
 const complete=missing.length===0;return {teachingOnly:true,complete,missing,independent,verificationCanBeConsidered:complete&&independent,actualExecutionQualified:null};
}
export function improvementPlanHandoff({firstPlan=false,invitedEmployee,actorEmployee,accepted=false}){
 const trueAcceptance=accepted===true&&typeof invitedEmployee==='string'&&invitedEmployee.length>0&&actorEmployee===invitedEmployee;
 return {teachingOnly:true,currentPlan:firstPlan?'首版计划':trueAcceptance?'本例新计划':'本例原计划',stagedPlan:firstPlan||trueAcceptance?null:'本例新计划',acceptedOwner:trueAcceptance?'本例受邀员工':firstPlan?null:'本例原主责',changedTogether:trueAcceptance,actualExecutionQualified:null};
}
export function improvementReopenProposal({oldCycle,approved,carryoverComplete}){
 if(!Number.isSafeInteger(oldCycle)||oldCycle<1||oldCycle>=2147483647||approved!==true||carryoverComplete!==true)return {teachingOnly:true,proposalReady:false,nextCycle:null,heads:null,actualExecutionQualified:null};
 return {teachingOnly:true,proposalReady:true,nextCycle:oldCycle+1,heads:{plan:null,assignment:null,verification:null},oldHistoryKept:true,actualExecutionQualified:null};
}
export function improvementJourneyMatches(product){
 if(product?.model?.path!==pins.modelSource.path||product.model.sha256!==pins.modelSource.sha256)return false;
 return pins.bindings.every(binding=>{const a=product.actions?.find(a=>a.unit===binding.unit),e=product.entries?.find(e=>e.unitKey===binding.unit);return a?.av===binding.av&&a.code===binding.code&&stable(a.source)===stable(binding.actionSource)&&e?.actionVariantKey===binding.av&&e.commandCode===binding.code&&e.pageId===binding.pageId;});
}
export function improvementJourney(sceneId='normal'){
 const scene=improvementJourneyScenes.some(([id])=>id===sceneId)?sceneId:'normal';
 const completeInput={acceptedPlanReady:true,collectionComplete:true,mandatory:[{label:'实际措施甲',result:'complete',needsDomain:true,currentProof:'effective'},{label:'实际措施乙',result:'complete',needsDomain:false}],metricsComplete:true,obligationsResolved:true,excludedEmployees:['本例原主责','本例当前主责','本例计划提出者','本例实际完成人'],verifierEmployee:'本例独立验证人'};
 const d={scene,teachingOnly:true,independentSnapshot:true,actualExecutionQualified:null,domainCommandsExecuted:false,createdAttempts:[],outputs:[],notifications:{kind:'async_notice',acceptedByNotice:false},focus:['verify','close'],plan:improvementPlanHandoff({invitedEmployee:'本例当前主责',actorEmployee:'本例当前主责',accepted:true}),state:'本例已验证，关闭尚未办理',verification:'本例通过决定',reviewRequired:false,historicalFact:'本例原领域结果真实已存在',currentValidity:'本例完整当前证明有效',taskVerification:'本例独立验证通过；另核关闭批准',closeApproved:false,historyKept:true,notes:[],input:completeInput};
 if(scene==='first_plan')Object.assign(d,{focus:['publish','offer'],plan:improvementPlanHandoff({firstPlan:true}),state:'本例首计划已当前，尚未接责',verification:null,historicalFact:'本例异常来源已存在',currentValidity:'实际措施及当前效力尚未形成',taskVerification:'尚未送验',notes:['首版计划可成为当前计划，已接受主责仍明确为空。','这不是用管理员默认替代主责；须真实邀约和本人接受。']});
 if(scene==='staged_plan')Object.assign(d,{focus:['publish','accept'],plan:improvementPlanHandoff({invitedEmployee:'本例受邀员工',actorEmployee:'本例受邀员工',accepted:false}),state:'本例原计划在执行，新版暂存',verification:null,currentValidity:'原当前计划与责任仍保持',taskVerification:'新计划尚未成为本次验收标准',notes:['已批准发布的新计划先暂存，旧计划和旧已接责人不清空。','本人真实接受后才同事务切换当前计划与主责，通知已读不算接受。']});
 if(scene==='closed')Object.assign(d,{state:'本例任务已单独关闭',closeApproved:true,taskVerification:'本例通过＋关闭批准及当前全门均具备',notes:['只是教学中独立已关闭截点，不是从前一截点执行关闭。','任务关闭不替客诉、维修、费用、工资或付款结案。']});
 if(scene==='partial'){const input={...completeInput,mandatory:[{label:'实际措施甲',result:'partial',needsDomain:true,currentProof:'incomplete'},{label:'实际措施乙',result:'complete',needsDomain:false}],metricsComplete:false};Object.assign(d,{focus:['measure','domain','submit'],state:'本例执行中，完整送验受阻',verification:null,currentValidity:'本例措施甲缺当前完整领域证明',taskVerification:'不能以一条已完成申报冒全体完成',input,notes:['部分、受阻、未知分别保存，不填0或不适用凑齐。','领域关联失败只处理原关联请求，不重发原领域命令。']});}
 if(scene==='declined')Object.assign(d,{focus:['offer','accept'],plan:improvementPlanHandoff({invitedEmployee:'本例受邀员工',actorEmployee:'本例受邀员工',accepted:false}),state:'本例新邀约被本人拒绝，原责任继续',verification:null,currentValidity:'原计划与原主责仍有效',taskVerification:'拒接不关闭或完成任务',notes:['若本来没有主责则等待新派任；本截点明确存在原已接责人。','新邀约拒接不自动释放旧责任。']});
 if(scene==='not_independent')Object.assign(d,{focus:['accept','verify'],state:'本例独立性不合，不能验证',verification:null,taskVerification:'原主责换账号仍是同员工，独立性不成立',input:{...completeInput,verifierEmployee:'本例原主责'},notes:['排除本周期所有实际已接责主责、相关计划提出者和本次实际完成人。','不能转交给别人后，用原主责另一个账号自验。']});
 if(scene==='inconclusive')Object.assign(d,{focus:['verify'],state:'本例仍待验证',verification:'本例无法确定的独立记录',taskVerification:'无法确定不冒通过，不能关闭',notes:['通过→已验证；失败→清当前通过头并回执行中；无法确定→仍待验证。','不把三分支并成一个“已批准”，旧判断和输入历史继续保存。']});
 if(scene==='stale')Object.assign(d,{input:{...completeInput,mandatory:[{...completeInput.mandatory[0],currentProof:'restricted'},completeInput.mandatory[1]]},focus:['domain','verify','close'],state:'本例原已关闭，证据现待复核',reviewRequired:true,closeApproved:true,historicalFact:'原已发生的领域结果与原关闭均保留',currentValidity:'本例真实源失效事件已使当前证明受限',taskVerification:'原通过保历史，当前不能宣称全部仍有效',notes:['须有真实受准失效事件/规则才能标全局待复核；单个查看者无权不判全局失败。','当前动作仍重核源，不仅等异步失效投影；不自动反向原业务或开新作业。']});
 if(scene==='cancelled')Object.assign(d,{focus:['measure'],state:'本例任务已批准取消',verification:null,taskVerification:'取消不是成功验证',notes:['本截点未完义务已有真实移交记录，原责任及失败仍留统计分母。','取消只处理任务，不撤原库存、工资、付款事实。']});
 if(scene==='reopened'){const proposal=improvementReopenProposal({oldCycle:2,approved:true,carryoverComplete:true});Object.assign(d,{focus:['register','plan','offer'],state:'本例从周期2进入新周期3',plan:{currentPlan:null,stagedPlan:null,acceptedOwner:null},verification:null,currentValidity:'新周期需重新编制、接责和完整证明',taskVerification:'当前计划/主责/验证三头明确空',reopen:proposal,notes:['周期2→3只是独立合成数值，未读取真实任务周期或并发版本。','旧周期的计划、责任、期限和通过决定仍保留，不能复活旧通过决定。']});}
 if(['first_plan','staged_plan','declined','reopened','cancelled'].includes(scene))d.input={...d.input,acceptedPlanReady:false};
 d.evidence=improvementEvidenceAssessment(d.input);d.exampleClosureReady=d.evidence.verificationCanBeConsidered&&d.verification==='本例通过决定'&&d.reviewRequired===false&&d.closeApproved===true;
 return d;
}
