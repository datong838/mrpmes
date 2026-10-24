import pins from './fixed-import-journey-sources.json';
const record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const canon=x=>Array.isArray(x)?x.map(canon):record(x)?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canon(x[k])])):x;
const eq=(a,b)=>JSON.stringify(canon(a))===JSON.stringify(canon(b));
export function fixedImportJourneyMatches(product){if(!record(product)||!eq(product.model,pins.modelSource)||!eq(product.source?.actions,pins.selectionSource)||!['actions','entries','pages'].every(k=>Array.isArray(product[k])&&product[k].every(record)))return false;return pins.bindings.every(b=>{const actions=product.actions.filter(a=>a.unit===b.action.unit),entries=product.entries.filter(e=>e.unitKey===b.action.unit),pages=product.pages.filter(p=>p.pageId==='ADM-02');if(actions.length!==1||entries.length!==1||pages.length!==1||!Array.isArray(pages[0].actualActions)||!pages[0].actualActions.every(record))return false;const surfaces=pages[0].actualActions.filter(s=>s.unit===b.action.unit);return surfaces.length===1&&eq(actions[0],b.action)&&eq(entries[0],b.entry)&&eq(surfaces[0],b.surface);})&&pins.routes.every(r=>{const a=product.actions.filter(a=>a.unit===r.unit);return a.length===1&&a[0].av===r.av&&a[0].code===r.code&&eq(a[0].source,r.actionSource);});}
const node=(id,title,text,role,ref,x,y,code)=>({id,title,text,role,ref,x,y,width:300,height:240,code});
const edge=(from,to,label,kind,path,lx,ly)=>({from,to,label,kind,path,lx,ly});
export const fixedImportGraphs=[
 {id:'freeze',title:'预览与固定全集',intro:'物理行先组成完整业务单元；预览固定原件和规范输入，不产生目标领域事实。',height:770,nodes:[
 node('origin','原文件、模板与准确目标','原文件字节、内容版、模板、范围和准确许可条目共同固定；旧允许字符串不授新目标资格。','导入准备岗','target_delta',20,60),
 node('assemble','完整业务单元组装','多物理行按真实父子键、明细与顺序合成一单元；头冲突、缺父、重复子键或超预算使该单元受阻。','受准规范化职责','assembly',420,60),
 node('freeze','预览并固定输入全集','归档完整规范输入、字段血缘和原行修订；未就绪不补未来身份，预览成功不证明入账。','准确导入预览','preview',820,60,'import.preview'),
 node('unit-error','保原件与具体问题','定位真实源单元或单元格；不跳坏行拼成功，不将金额、零、空白、未知、NULL互换。','准备责任人','assembly',420,470),
 node('reprepare','输入变化，保旧后重准备','先对既有成功或未知按原键核对；改变业务量、范围或CAS须重校验与批准，不能换输入集重做原未知。','导入及领域责任岗','directory',820,470)
 ],edges:[edge('origin','assemble','原件与许可','reference','M320 180 H420',370,128),edge('assemble','freeze','完整规范单元','handoff','M720 180 H820',770,128),edge('assemble','unit-error','组装失败才分出','rejection','M570 300 V470',570,378),edge('freeze','reprepare','固定后输入变化','reprepare','M970 300 V470',970,378)]},
 {id:'commit',title:'独立准入与提交模式',intro:'两种模式由准确模板与目标许可决定，互为分支；不是先整批、失败后自动降成逐行。',height:780,nodes:[
 node('current','同一固定输入，当前再核','读取原批次、输入集、原行修订、全部摘要及批准范围；目标当前权限、期间、来源和预算分别再核。','导入与领域准备职责','commit',20,300),
 node('whole','整批：同实际分片','全部完整单元在同一实际片、同外层事务且无网络外效；整体合并共享可变根与预算，不以逐单元通过代整批通过。','原目标支持此模式时','modes',420,50),
 node('unit','逐完整业务单元','一个单元可含多物理行；每单元保持完整事务、原键与结果。后续单元失败不重做已成功单元。','原目标支持此模式时','modes',420,480),
 node('native','准确目标writer产生效力','仅复用获准领域内核与真实写集，不拼SQL或第二HTTP；批次批准不能替目标业务批准，草稿仍只是草稿。','准确导入提交','directory',820,300,'import.commitValidated')
 ],edges:[edge('current','whole','选择整批模式','mode','M320 420 H370 V170 H420',370,230),edge('current','unit','选择逐单元模式','mode','M320 420 H370 V600 H420',370,530),edge('whole','native','整批所有门齐','admission','M720 170 H770 V420 H820',770,230),edge('unit','native','本单元门齐','admission','M720 600 H770 V420 H820',770,530)]},
 {id:'recovery',title:'逐行结果与原键恢复',intro:'下面是不同真实证据的去向，不是依次发生的成功流程。原外层处理完成不代每个目标已生效。',height:930,nodes:[
 node('read','按原批次和原单元读结果','保原输入集、原行修订与规范目标键；同单元多物理成员共一次目标与原结果，分页不是拆事务。','获权结果核对岗','commit_result',20,340),
 node('success','已有真实提交证据','核原目标签收和准确领域阶段；成功草稿不冒正式发布，已成功单元不得再执行。','原领域结果阅读','directory',420,20),
 node('rejected','确定拒绝，保具体原因','只有真实明确证据才称未应用或拒绝；本页无错误行文件，实际下载还须当前字段权。','导入及领域责任岗','directory',420,340),
 node('unknown','结果未知，继续保原尝试','没有观察到原结果不等失败；不创建对账任务身份，不换批次、输入集或目标键重提。','原键核对职责','unknown_delta',420,660),
 node('lookup','只读核对原回执与原快照','用归档的原规范目标键与原修订查证；查无、无权或证据不足继续待核，不调用第二提交。','受保护原结果读取','unknown_delta',820,660),
 node('denied','当前读取权不满足','不披露受限对象是否存在、正文或合计；无权不推定原操作未发生。','当前字段与目的授权','directory',20,20)
 ],edges:[edge('read','success','真实提交证据','evidence','M320 460 H370 V140 H420',370,200),edge('read','rejected','明确拒绝证据','rejection','M320 460 H420',370,408),edge('read','unknown','尚无明确结果','unknown','M320 460 H370 V780 H420',370,600),edge('unknown','lookup','保原键，只读','recovery','M720 780 H820',770,728),edge('read','denied','当前无权则受限','denial','M170 340 V260',170,300)]}
];
export const fixedImportScenes=[
 {id:'preview',graph:'freeze',title:'原件齐，准备固定预览',focus:['origin','assemble','freeze'],text:'独立教学截点：来源齐备仍只描述固定输入职责，不能称目标已经执行。'},
 {id:'assembly-error',graph:'freeze',title:'多行组装有头冲突或缺父',focus:['assemble','unit-error'],text:'整个业务单元被阻断；不是取第一行、跳坏行或按物理行部分过账。'},
 {id:'missing',graph:'freeze',title:'原件、范围或血缘缺项',focus:['origin','unit-error'],text:'缺源与无权不当空集合；不能自动填默认0、NULL或已通过。'},
 {id:'changed',graph:'freeze',title:'固定后输入或当前源变化',focus:['freeze','reprepare'],text:'保原成功与未知先对账，旧固定输入与批准不沿新内容静默复用。技术私有准备刷新与业务意图变化按本目标准确定义区分，不泛用旧006删字段算法。'},
 {id:'whole',graph:'commit',title:'原模板明确允许整批',focus:['current','whole','native'],text:'整批仅同实际分片、无网络外效且完整整体计划；共享可变预算须整体归约，不是一有共享根就全拒。'},
 {id:'per-unit',graph:'commit',title:'原模板明确允许逐单元',focus:['current','unit','native'],text:'原代码per_row在此表示完整业务unit。两物理行组成一单元时，只能有一次目标效力，不各执行一次。'},
 {id:'cross-shard',graph:'commit',title:'整批跨实际分片，准备受阻',focus:['current','whole'],text:'不能承诺跨片整批原子，也不在执行后改口逐单元成功；由用户重新选择另一受准方案。'},
 {id:'budget',graph:'commit',title:'共享预算整体不满足',focus:['whole','native'],text:'逐单元单独看都够，不证明合在一起仍够；当前源、共享根、缺行竞争及实际预算整体再核。'},
 {id:'target',graph:'commit',title:'未列准确目标或目标守卫失败',focus:['current'],text:'旧command字符串存在不授当前导入权；同名不同入口保准确身份，目标当前批准与领域守卫仍须成立。'},
 {id:'energy',graph:'commit',title:'旧确认读数改走现代能源职责',focus:['current'],text:'当前61直接导入路由不含旧energy.confirmReading。能源观察与确认是不同任务；不在本图连发二阶段、不宣称整批已确认。'},
 {id:'mixed',graph:'recovery',title:'逐单元有成功、拒绝和未知',focus:['read','success','rejected','unknown'],text:'各去向并列。只有逐完整单元模式才可解释分量部分完成；不得拿该样例说明整批原子模式可以部分成功。'},
 {id:'unknown',graph:'recovery',title:'原目标结果未知',focus:['read','unknown','lookup'],text:'只解释原键核对责任，本图没有创建、读取或更换任何原真实或教学请求键。'},
 {id:'not-observed',graph:'recovery',title:'未查到或原证据仍不足',focus:['unknown','lookup'],text:'仍待核，不补成功回执、不造对账任务ID、不重新提交。历史原结果沿其原Schema读取。'},
 {id:'denied',graph:'recovery',title:'当前无权读取原结果',focus:['read','denied'],text:'受限状态不证明不存在或没有执行；敏感工资、账户原文不进入普通模板、日志或AI。'},
 {id:'page',graph:'recovery',title:'只读到一页结果',focus:['read'],text:'hasMore或未取得完整集合时，只描述本页；不能用一页成功推整批完成，分页读取不改变原事务边界。'}
];
export function fixedImportModeReading({mode,templateAllows,actualShardCount,eachUnitOneShard,completeUnits,networkExternalEffect,sharedRootsPlanned}={}){const issues=[];if(!['whole_batch','per_row'].includes(mode))issues.push('mode_unknown');if(templateAllows!==true)issues.push('template_permission_unread');if(completeUnits!==true)issues.push('unit_incomplete');if(eachUnitOneShard!==true)issues.push('unit_routing_unread');if(mode==='whole_batch'){if(actualShardCount!==1)issues.push('whole_batch_not_one_actual_shard');if(networkExternalEffect!==false)issues.push('external_effect_unresolved');if(sharedRootsPlanned!==true)issues.push('whole_plan_unread');}return {teachingOnly:true,issues,describesModeConditions:issues.length===0,actualAdmission:null,actualCalls:0};}
export function fixedImportReading(id){const s=fixedImportScenes.find(s=>s.id===id);if(!s)return null;return {...s,independentSnapshot:true,actualSourceRead:false,actualCalls:0,outputs:[],newRequestKeys:[],modeExample:s.graph==='commit'?fixedImportModeReading({mode:s.id==='per-unit'?'per_row':'whole_batch',templateAllows:s.id!=='target'&&s.id!=='energy',actualShardCount:s.id==='cross-shard'?2:1,eachUnitOneShard:true,completeUnits:true,networkExternalEffect:false,sharedRootsPlanned:s.id!=='budget'}):null};}
export function fixedImportSource(key){const reference=typeof key==='string'&&Object.hasOwn(pins.references,key)?pins.references[key]:null;return reference?{title:'固定导入职责准确来源',reference,content:{definitionOnly:true,scope:key,actualSourceRead:false,...(key==='unknown_delta'?{currentCandidateDelta:pins.currentDeltas[0],notNewResponseSchema:true}:{}),...(key==='target_delta'?{currentRoutes:61,oldEnergyCommandNotAllowed:true}:{}),...(key==='modes'||key==='assembly'?{reading:pins.prose.find(p=>p.reference.path===reference.path)?.actualReading}: {})}}:null;}
export function fixedImportTaskSource(product,code,role='action'){if(!fixedImportJourneyMatches(product))return null;const b=pins.bindings.find(b=>b.action.code===code);if(!b||!['action','input','originalResponse','selection'].includes(role))return null;const reference=role==='action'?b.action.source:role==='input'?b.form.rootSource:role==='originalResponse'?b.guide.rootSource:b.surface.selectedPosition;return {title:code==='import.preview'?'固定输入的准确预览职责':'原固定输入的准确提交职责',reference,content:{definitionOnly:true,unit:b.action.unit,av:b.action.av,code,businessSelection:b.form.selection,surface:b.surface,notActualResult:true,...(role==='originalResponse'?{currentDeltas:pins.currentDeltas,originalSchemaOnly:true}: {})}};}
export function fixedImportNavigate(product,code,onNavigate){const b=pins.bindings.find(b=>b.action.code===code);if(!b||!fixedImportJourneyMatches(product)||typeof onNavigate!=='function'||!b.surface.exposedAsButton||b.action.caller!=='interactive_main')return false;onNavigate('workspace','ADM-02',{panel:'handoff'});return true;}
export {pins as fixedImportJourneyPins};
