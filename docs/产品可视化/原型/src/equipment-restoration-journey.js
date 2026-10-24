import pins from './equipment-restoration-journey-sources.json';
const node=(id,title,role,text,codes,section='branch',page)=>({id,title,role,text,codes,section,page});
export const equipmentRestorationNodes=[
 node('report','真实报障，限制新增准入','报修人 / 现场安全责任人','实际运行、停止、隔离或未知如实登记；报障不证明现场已断电。',['maintenance.report'],'main'),
 node('offer','邀约真实维修责任','设备主管 / 协调责任人','冻结真实人员、范围和计划窗；新本人未接受前保留旧责任。',['maintenance.assign'],'main'),
 node('accept','本人实际承责','受邀责任人本人','核本人账号与员工及原邀约；主管、导入和 AI 都不能代签。',['maintenance.acceptAssignment'],'main'),
 node('work','登记实际维修作业','现场真实维修人','真实开始与安全隔离、资格和资源分别核；计划时刻不充实际时刻。',['maintenance.startWork'],'main'),
 node('completion','提交真实完工','当前维修责任人','修复、失败、未完整均保真；材料/试机仍须齐，完工仍不放机。',['maintenance.submitCompletion'],'main'),
 node('acceptance','独立安全与功能复验','真实独立验收自然人','同设备、同完成或投用依据，两类分别有真实结果；换账号不满足独立。',['maintenance.recordAcceptance'],'main'),
 node('restore','受控范围技术恢复','有权批准与恢复责任岗','核当前全部故障、占用、质量、能力、批准及范围时窗；不发开机指令。',['equipment.restoreAccepted'],'main'),
 node('definition','设备定义固定版','设备定义编制 / 独立发布岗','当前台账与真实发布定义分层；草稿、定义发布都不自动投用或可用。',['master.equipment.createDraft','master.equipment.reviseDraft','master.equipment.publishDraft'],'foundation'),
 node('commissioning','初次投用的独立依据','设备投用核验岗','初次投用没有维修单，不补工单或完工 ID；后续仍核两类验收。',['equipment.recordCommissioning'],'foundation'),
 node('resource','真实资源、能力与日历','资源主管 / 计划责任岗','设备不是资源 ID；登记资源不自动产生容量、工作窗或现场空闲。',['productionResource.register','resourcePool.register','resource.publishCapacity','resource.publishCalendar'],'foundation'),
 node('draft','报障的草稿准备支线','报修草稿编制岗','保存或修订只草稿；物化固定版产生同一层首报，不再调用直接报障造第二单。',['maintenance.createDraft','maintenance.reviseDraft','maintenance.registerDraft']),
 node('decline','本人拒接原邀约','受邀责任人本人','拒接不抹旧已接受责任，不恢复设备；已经接受不能反签成未接受。',['maintenance.declineAssignment']),
 node('parts','备件实物与有据纠正','维修实物记录 / 独立纠正责任岗','安装、损耗、真拆出和误记分开；拆出到新保管人不是返库，不第二次出库。',['maintenance.recordPartUse','maintenance.correctRecord']),
 node('reject','退回原完工，保历史','有权复验 / 完工审核岗','退回只推进流程，不重新启动物理工作；后续真实作业与新完工另记。',['maintenance.rejectCompletion']),
 node('cancel','确证从未开工才取消','取消审核与现场证实责任岗','完整事件、材料和现场无开工证据才可；开始时间空值或未知不能自证。',['maintenance.cancelUnstarted']),
 node('stop','真实停止，保剩余责任','实际维修与剩余风险责任岗','停止不强造成功完工，不自动返库或放机；人、材料及剩余风险继续承接。',['maintenance.stopWork']),
 node('close','验收及完整义务后关单','工单关闭批准责任岗','真实当前验收和材料风险均处理才关闭原单；关单不解除别的故障或占用。',['maintenance.closeOrder']),
 node('restrict','当前失效后独立限制','设备资格 / 安全责任岗','新失败按实际依据、范围与当前依赖限制，原恢复事实保留；无关旧复验不撤全机。',['equipment.restrictQualification']),
 node('meter','换表或重置交能源原纪元','真实表计事件 / 能源责任岗','维修恢复不改倍率和旧读数；旧末、新初及真实事件交能源，不能新旧表直接相减。',['energy.counter.registerEpoch'],'boundary'),
];
export const equipmentRestorationEdges=[
 ['report','offer','responsibility','报障后的真实派工，不等已接责'],['offer','accept','self','本人真实接受才切换责任'],['accept','work','physical','安全、人员、资源齐后记录实际开始'],['work','completion','evidence','真实作业和材料/试机证据'],['completion','acceptance','independent','同一真实依据，独立两类复验'],['acceptance','restore','permission','两类真实通过只是必要条件，另核全部当前门'],
 ['definition','commissioning','reference','定义发布不代真实投用'],['commissioning','acceptance','reference','投用依据替代维修依据，不虚造维修单'],['resource','restore','permission','当前日历、能力和全部占用共同核'],['draft','report','alternative','两种首报准备路径，物化后不再直接登记同一故障'],['offer','decline','self','本人拒接，旧责任继续'],['work','parts','physical','按实际发生登记备件效果'],['parts','completion','evidence','全部材料及下游义务，不以空首屏当零'],['completion','reject','independent','退回保原完成及失败证据'],['reject','work','evidence','后续真实新工作另记，非自动重启'],['report','cancel','permission','仅完整证明从未实际开工'],['work','stop','physical','已发生作业按真实停止承接'],['acceptance','close','permission','验收与完整义务核齐的另一支线，不代恢复'],['acceptance','restrict','history','影响当前恢复依据的新失败须同步限制'],['restore','restrict','history','当前依赖失效可阻新准入，保原恢复历史'],['work','meter','boundary','仅真实换表/重置事件交能源，不随所有维修发生'],
].map(([from,to,type,label],i)=>({id:'equipment-restoration-edge-'+(i+1),number:i+1,from,to,type,label}));
export const equipmentRestorationTypes={responsibility:'责任邀约',self:'本人承责',physical:'真实现场交接',evidence:'事实及完整证据',independent:'独立复验',permission:'当前条件与批准',reference:'固定依据引用',alternative:'替代准备路径',history:'当前限制 / 历史保真',boundary:'跨域真实事件边界'};
export const equipmentRestorationScenes=[['in_progress','本人已接责，真实维修进行'],['declined','本人拒接，旧责任仍在'],['failed','真实完工失败'],['incomplete','材料或试机尚未齐'],['acceptance_fail','独立复验失败'],['acceptance_inconclusive','必检未知，复验无法定论'],['identity_unknown','独立自然人尚未证实'],['source_expired','来源或批准失效'],['limited','本例限定范围技术恢复'],['other_hold','另一故障或占用仍阻断'],['future','恢复窗尚未到或已过期'],['cancelled','确证未开始后的取消'],['stopped','实际停止与剩余责任'],['return','原完工退回，物理工作未重启'],['unknown','原提交结果未知'],['new_failure','新失败影响原恢复依据']];
export function equipmentRestorationGate(x){return ['sameBasis','safetyPassed','functionPassed','independentPerson','materialsAndTrialComplete','sourceCurrent','allObligationsClear','resourceAndProductClear','approvalCurrent','windowCurrent'].every(k=>x[k]===true);}
export function equipmentRestorationScene(key='in_progress'){
 const scene=equipmentRestorationScenes.some(([k])=>k===key)?key:'in_progress';
 const d={scene,prototypeOnly:true,independentSnapshot:true,actualResultRead:false,actualQualification:null,actualMachineState:null,commandsExecuted:[],syntheticOriginalKey:'DEMO-EQUIPMENT-RESTORATION-TRACE-K1',focus:[],phase:'本例尚不声明已完成',technical:'本例仍受限；实际当前资格未读取',verification:'本例尚未给独立复验结果',canPrepareRestore:false,canRepeatOriginal:false,stockPosted:false,machineCommandSent:false,notes:[]};
 const set=x=>Object.assign(d,x);
 if(scene==='in_progress')set({phase:'本例本人已承责且现场实际维修进行',focus:['report','offer','accept','work'],notes:['邀约、接责、实际开始是三个独立事实；本人已接受也不证明现场已开工。','现场已发生而手续未齐沿受控观察和核验，不倒造过去批准、不再修一次补回执。']});
 if(scene==='declined')set({phase:'本例本人拒绝当前待接受邀约',focus:['offer','decline'],notes:['新邀约被拒并不卸掉旧已接受责任。主管或 AI 不可代签本人接受。','设备资格仍按全部当前事实核，不因拒绝而恢复。']});
 if(scene==='failed')set({phase:'本例真实维修完工失败',focus:['work','completion'],notes:['真实 failed 可被准确记录，posted 仅说明完成该记录阶段。','失败不冒修复成功；材料、风险和后续责任仍承接。']});
 if(scene==='incomplete')set({phase:'本例修理可能已做，但材料或必要试机未齐',focus:['parts','completion','acceptance'],notes:['incomplete 与失败保各自原事实；材料无权限或空首屏不等真实无材料。','不能用没有产品批次伪造试产检验；是否必须试机按原受准政策核。']});
 if(scene==='acceptance_fail')set({phase:'本例独立安全或功能复验失败',verification:'本例 fail，不是通过',focus:['acceptance','reject','restrict'],notes:['两条功能通过不代安全和功能两类；不同完成依据也不能拼。','若关联当前恢复依赖，同事务产生适用限制，原不可变恢复保留。']});
 if(scene==='acceptance_inconclusive')set({phase:'本例必检未知或资料不足，不能通过',verification:'本例 inconclusive / 无法定论',focus:['acceptance','restore'],notes:['验收实际响应是 pass、fail 或 inconclusive；不伪造 incomplete 为验收响应枚举。','数值、文本、布尔、未知逐项恰一；false 不是 NULL，必检未知不能当 pass。完整测试映射不按首屏截断。']});
 if(scene==='identity_unknown')set({phase:'本例验收人是否独立尚未证实',focus:['accept','work','completion','acceptance'],notes:['全部实际维修参与人、完工提交人和验收自然人分别核；不同账号/UUID不自证不同人。','外修供应商名不是维修自然人，未知身份不补成独立通过。']});
 if(scene==='source_expired')set({phase:'本例原预览后来源或批准已失效',focus:['acceptance','restore','restrict'],notes:['重新读取当前来源与准入；原预检不是永久写许可。','历史原 posted/验收/恢复照原字节保留，不用今天源悄悄改旧响应。']});
 if(scene==='limited')set({phase:'本例全部必须条件成立，只比较限定范围',technical:'本例 limited_ready，只在真实范围与当前窗内；实际资格仍未读',verification:'本例同依据安全与功能各有真实通过',canPrepareRestore:equipmentRestorationGate(Object.fromEntries(['sameBasis','safetyPassed','functionPassed','independentPerson','materialsAndTrialComplete','sourceCurrent','allObligationsClear','resourceAndProductClear','approvalCurrent','windowCurrent'].map(k=>[k,true]))),focus:['acceptance','restore','resource'],notes:['“部分恢复”是有限工序、产品、负载或时窗，不是部分安全检查通过。','其它范围不授可用；不清无关 hold、不自动重排、不放行产品或下达开机。','until_revoked 是准确原模式；有效期未知不能填无限期。']});
 if(scene==='other_hold')set({phase:'本例本单验收齐，但另一故障或占用未解除',verification:'本例本单两类复验不代全部当前义务',focus:['acceptance','close','restrict','resource'],notes:['关一工单不放另一故障；设备台账 active、技术资格、资源和现场状态四层分开。','不凭旧恢复或 cached ready 继续准入；equipment.id 不冒 resource.id。']});
 if(scene==='future')set({phase:'本例恢复窗尚未到，或已不在有效窗',focus:['restore','resource'],notes:['原恢复记录仍存在；未来生效或过期不显示当前可开工。','停机结束需逐真实区间现场依据，不把验收时刻复制给全部停机。']});
 if(scene==='cancelled')set({phase:'本例完整证据确证从未实际开工',focus:['report','cancel'],notes:['只有真实无开工证据才取消；started_at 为 NULL 不是证明。','不造成功 completion，不假称故障已解除或设备已恢复。']});
 if(scene==='stopped')set({phase:'本例实际工作已停止，保原作业',focus:['work','stop','parts'],notes:['停止保真实时间、风险、材料和剩余责任；不伪成功完工。','现场或材料未知不能取消成从未发生，也不自动返仓或放机。']});
 if(scene==='return')set({phase:'本例原完工退回，物理作业未重启',focus:['completion','reject','work'],notes:['physicalWorkRestarted=false；流程回到处理中不是已经实际再开工。','旧完成、失败和实际时间保留，后续新真实工作与新 completion 分别记录。']});
 if(scene==='unknown')set({phase:'本例原准确提交响应未知',focus:['completion','acceptance','restore'],notes:['保原对象、输入、入口、Schema 和原 key；只读原回执/快照，不换 key 重做维修或验收。','unknown、processing、not_found 均不授权再执行；下载或通知失败只读原结果或补同事件。']});
 if(scene==='new_failure')set({phase:'本例新失败影响当前恢复依赖',focus:['acceptance','restrict','restore'],notes:['按真实 basis、范围和当前依赖限制，原 restoration 不可变历史继续保留。','无关历史复验不机械撤全机；限制数据库状态不证明硬件已停机。']});
 return d;
}
const same=(a,b)=>a?.path===b?.path&&a?.sha256===b?.sha256&&(a?.pointer||'')===(b?.pointer||'');
export function equipmentRestorationBaseline(product){return product?.model?.version===pins.modelSource.version&&same(product.model,pins.modelSource)&&same(product?.source?.product,pins.productSource);}
export function equipmentRestorationReference(product,unit){const r=pins.references.find(r=>r.unit===unit);if(!r||!equipmentRestorationBaseline(product))return null;const a=product.actions?.find(a=>a.unit===r.unit&&a.av===r.av&&a.code===r.code&&a.caller===r.caller&&same(a.source,r.source)&&same(a.detail?.canonicalResponseSchema,r.responseSource)&&(a.detail?.actualBusinessResultProjectionSchemaUri??null)===r.declaredBusinessResultUri&&a.detail?.nativeResultProjectionSchemaUri===r.declaredNativeResultUri),pg=product.pages?.find(p=>p.pageId===r.pageId),binding=pg?.actualActions?.find(a=>a.unit===r.unit&&a.av===r.av&&a.command===r.code&&a.caller===r.caller&&same(a.selectedPosition,r.selectedPosition)&&Boolean(a.exposedAsButton)===r.exposedAsButton);return a&&binding?r:null;}
export function equipmentRestorationNodeReferences(product,id){const n=equipmentRestorationNodes.find(n=>n.id===id);return n?pins.references.filter(r=>n.codes.includes(r.code)&&(!n.page||n.page===r.pageId)).map(r=>equipmentRestorationReference(product,r.unit)).filter(Boolean):[];}
export function equipmentRestorationNavigate(product,unit,onNavigate){const r=equipmentRestorationReference(product,unit);if(!r||!r.exposedAsButton||!r.caller.startsWith('interactive_'))return false;onNavigate?.('workspace',r.pageId);return true;}
export function equipmentRestorationOpenSource(product,unit,kind,source){const r=equipmentRestorationReference(product,unit);if(!r)return false;const reference=kind==='result'?r.rootSource:kind==='response'?r.responseSource:r.source;source?.({title:r.title+(kind==='result'?' · 准确业务结果定义':kind==='response'?' · 一次命令回执定义':' · 准确职责采用'),reference,content:{definitionOnly:true,unit:r.unit,av:r.av,code:r.code,actualResultRead:false}});return true;}
export function equipmentRestorationTableNavigate(product,name,onNavigate){if(!equipmentRestorationBaseline(product)||!pins.tables.some(t=>t.name===name))return false;onNavigate?.('database',name);return true;}
// Connector cells are ordinary document-flow siblings, never absolute lines across cards.
export function equipmentRestorationTrackGeometry(count,{width=260,height=300,gap=104,vertical=false}={}){return {nodes:Array.from({length:count},(_,i)=>vertical?{left:0,right:width,top:i*(height+gap),bottom:i*(height+gap)+height}:{left:i*(width+gap),right:i*(width+gap)+width,top:0,bottom:height}),connectors:Array.from({length:Math.max(0,count-1)},(_,i)=>vertical?{left:width/2,right:width/2,top:i*(height+gap)+height+12,bottom:(i+1)*(height+gap)-12}:{left:i*(width+gap)+width+12,right:(i+1)*(width+gap)-12,top:height/2,bottom:height/2})};}
