import pins from './production-facts-journey-sources.json';
const stable=v=>JSON.stringify(v,(_,x)=>x&&typeof x==='object'&&!Array.isArray(x)?Object.fromEntries(Object.keys(x).sort().map(k=>[k,x[k]])):x);
const n=(id,title,role,text,page,codes=[],prose=0)=>({id,title,role,text,page,codes,prose});
export const productionFactsNodes=[
 n('task','读取真实已发派工','现场任务读取','扫码只定位。原候选、人员材料及正式任务真实存在，读取不授开工权。','SHOP-01'),
 n('start','登记真实开工','本人／授权代录','核当前全部阶段资源、真实人员及条件，按物理资源归并占用；不发机器指令。','SHOP-01',['production.startExecution']),
 n('end','登记实际执行结束','现场责任岗','保存真实结束时点与原因。结束不产生报工、库存或工资，也不证明资源已空闲。','SHOP-01',['production.finishExecution']),
 n('observation','现场认知与原占用','有据观察岗','未知不是空闲，迟到观察只留历史；未归属占用不补假任务或设备。','SHOP-03',['resource.recordActualObservation']),
 n('phase','有实际阶段变化再登记','现场阶段责任岗','所有当前占用恰在保持或清除一侧；共享先剔本次旧量再加新量。','SHOP-01',['production.changeExecutionPhase']),
 n('clear','有据解除明确占用','获授清空责任岗','只清已证实原占用；最后已知占用清完仍为未知，须新的完整空闲观察。','SHOP-03',['resource.clearActualHold']),
 n('draft','编制真实报工草稿','操作工／班组复核','固定产出、耗用、执行、去向和劳动来源；保存不形成正式数量或应付。','SHOP-02',['production.report.createDraft','production.report.reviseDraft'],1),
 n('manual','人工提交完整报工','获授报工岗','原现场、完整来源和独立批准同一次事务核；实物、完成和劳动各轴分别返回。','SHOP-02',['production.submitReport'],1),
 n('facts','同一事务中的真实事实','同域服务内部责任','产出、库存、完成分配、订单去向、劳动、质量与出生档各守原义。事件引用同一结果，不再报一次工。','SHOP-02',[],1),
 n('output','引用已发布输出定义','工艺／输出计划责任岗','主、副、废料角色与单位来自真实固定版；引用既有版，不为每次报工重新发布。','SHOP-02',['production.publishOutputPlan'],1),
 n('event','原事件收件与来源准入','后台采集职责','收到、待核或来源准入都不产生正式报工。真实设备来源跨人工与自动只消费一次。','SHOP-02',['source.captureEvent'],1),
 n('automated','自动来源的同域报工','受准自动来源调度','真实设备事件与政策单独核；不为无人生产虚构员工、工时或保管人。','SHOP-02',['production.submitAutomatedReport'],1),
 n('direct','直接领料再真实耗用','同域实物与质量责任','真实出库与实际正耗用是两段职责，不造既有保管人；不把出库量与耗用量加成两次消耗。','SHOP-02',[],1),
 n('staged','从已有真实保管耗用','同域实际耗用责任','引用原领用及真实保管分量；不再次出库，当前用途与质量另核。','SHOP-02',[],1),
 n('residual','原直接锚的现场余料','有据余料耗用责任','引用原直接领用、初始正耗用与现场实证；不造假退库、员工保管或新出库。','SHOP-02',[],1),
 n('original','定位原报告与控制版','纠正准备岗','原固定内容、出生、控制预期版和真实剩余影响齐备；不能按今天关系拼旧出生。','SHOP-02',[],3),
 n('correction','完整意图选一种纠正模式','独立批准／获授纠正岗','全反向替代、局部调整、仅劳动分别核。六追溯身份共正文与永久防重，不是六次可执行效果。','SHOP-02',['production.correctReport'],1),
 n('corrected','物理事件或劳动调整','同域纠正内部责任','物理更正保存独立事件和新正报告，不造负报告；仅劳动不新写物理事件、产出或库存。','SHOP-02',[],1),
 n('successors','原领域分别处理后继责任','薪资／成本／质量／计划','更正回执不表示工资已调整、成本已发布、款已退或旧派工已恢复。真实处置另有证据。','SHOP-02',[],1)
];
export const productionFactsViews=[
 {id:'execution',title:'现场与实际占用',desc:'正式任务、真实开工、阶段、结束与空闲认知',main:['task','start','end'],labels:['核真实任务及当前全部准入条件','真实结束；占用是否已清另核'],side:['observation','phase','clear']},
 {id:'report',title:'报工与三类耗料',desc:'人工、自动及真实物量／完成／劳动多轴',main:['draft','manual','facts'],labels:['完整同版业务和批准','一次领域事务，各事实分别保存'],side:['output','event','automated','direct','staged','residual']},
 {id:'correction',title:'纠正与后继责任',desc:'原报告、真实反向、新正报告与独立调整',main:['original','correction','corrected','successors'],labels:['完整原范围和当前下游影响','同一次真实效力，模式不混','引用真实结果，后继另行办理'],side:[]}
];
export const productionFactsEdges=[
 {from:'observation',to:'start',kind:'当前事实依据',text:'当前全部占用及观察完整；预约取消或预计结束不当空闲。'},
 {from:'start',to:'phase',kind:'发生时的独立分支',text:'确有实际阶段转换才处理；不按计划时钟自动切换。'},
 {from:'phase',to:'end',kind:'实际阶段承接',text:'原阶段和全部占用映射保留，结束仍独立登记。'},
 {from:'end',to:'clear',kind:'有证据时另办',text:'执行结束不默认清机、退料或清全部占用。'},
 {from:'output',to:'manual',kind:'固定版引用',text:'读取本次真实输出定义，不把副产主量直接再加作订单完成。'},
 {from:'event',to:'automated',kind:'来源前提',text:'收到或准入不等正式消费；正式执行仍核原事件及完整当前条件。'},
 {from:'automated',to:'facts',kind:'同域事实',text:'自动不调用第二个人工端点，也不补假劳动。'},
 {from:'direct',to:'facts',kind:'实际新增耗用',text:'真实新出库、初始正耗用和别名同事务；别名不再累计一次。'},
 {from:'staged',to:'facts',kind:'实际新增耗用',text:'引用既有原保管，真实耗用只计一次。'},
 {from:'residual',to:'facts',kind:'实际新增耗用',text:'原余料锚与现场实证，不创建第二出库。'}
];
export const productionFactsScenes=[['normal','独立正常责任示例'],['scan_only','扫码只定位'],['unknown_actual','现场占用未知'],['phase_resize','共享旧2改5，其它4'],['ended_holds','结束后仍有占用'],['last_clear','清最后已知占用'],['historical_observation','迟到历史观察'],['report_draft','报工尚为草稿'],['source_admitted','原事件已准入未报工'],['no_consumption','有据无新增耗用'],['retain_use','产量录错，原实际耗用保留'],['physical_correction','原10撤2，新正报告3'],['labor_only','仅劳动纠正'],['unknown','正式提交结果未知']];
const cuts={
 normal:['独立职责路线，真实资格尚未读取','本图没有实际任务、报告或响应。图中每一步须有自己的真实来源和当前许可。','execution'],
 scan_only:['定位不等开工','扫描只找任务，重复解析不创建第二次执行。错厂、过期任务或资格未知仍待核。','execution'],
 unknown_actual:['未知不填空闲或共享零需求','没有完整观察、未归属或超期占用不具备当前空闲证明；不以预测结束清现实占用。','execution'],
 phase_resize:['本例共享占用应为9，不是11','独立原文算例：其它4，本次原2改5。先剔本次旧2，再加新5；不同单位不能直接相加。','execution'],
 ended_holds:['执行结束，原占用仍可继续','结束只记录真实阶段和时点，不产报工量、库存或工资；未证清空的资源仍受限制。','execution'],
 last_clear:['清掉最后已知占用，仍不证明全场空闲','原占用解除后认知为未知，需新的完整空闲观察；不取消预约、不退料或撤工资。','execution'],
 historical_observation:['晚到观察保当时事实，不顶替较新当前头','原明细可查，旧占用观察不伪造今天的活跃占用，也不覆盖当前较新认知。','execution'],
 report_draft:['保存草稿，没有正式实物或劳动效力','产出、去向、耗用和工时只是本次草稿，真实提交另核完整来源和批准。','report'],
 source_admitted:['设备源已准入，正式报工仍未发生','后台来源收件、准入、一次消费与领域结果分层。原事件身份不能靠换人工／自动入口重用。','report'],
 no_consumption:['真实无新增耗用，不虚构一条零耗料','须有真实原因和批准，新增耗用及相关质量选择为空；不让产出自动继承输入许可。','report'],
 retain_use:['产量录错不抹真实已耗材料','原实际用4kg保持；替代报告只登记另外实际发生的新用量，不按产量比例退料或重复耗用。','correction'],
 physical_correction:['原出生仍10，撤销2，新正报告3分别保留','独立原文算例：原有效分量8、新真实正报告3；不新写产出负2，不默认恢复旧派工、材料或质量许可。','correction'],
 labor_only:['仅劳动更正，不重复库存或产出','保真实工时及明确劳动处置，工资／成本由相应责任另核；不新建物理纠正事件或负报告。','correction'],
 unknown:['原提交仍未知，只取证原键','未查到或超时不证明未执行。没有新请求键或第二次扣料；本页不会读取或重建既有未知尝试。','report']
};
export function productionFactsReading(scene){const c=cuts[scene];return c?{scene,title:c[0],text:c[1],view:c[2],actualExecutionQualified:null,actualResultRead:false,businessCalls:0,createdKeys:[]}:null;}
export function productionFactsAnchors(id){const n=productionFactsNodes.find(x=>x.id===id);return n?pins.bindings.filter(p=>p.pageId===n.page&&n.codes.includes(p.code)):[];}
export function productionFactsMatches(product){return stable(product?.model)===stable(pins.modelSource)&&stable(product?.source)===stable(pins.productSource)&&pins.bindings.every(p=>{const a=product.actions?.find(x=>x.unit===p.unit),pa=product.pages?.find(x=>x.pageId===p.pageId)?.actualActions?.find(x=>x.unit===p.unit);return a?.av===p.av&&a?.code===p.code&&a?.caller===p.caller&&stable(a.source)===stable(p.source)&&stable(a.detail)===stable(p.detail)&&stable(pa)===stable(p.pageAction)});}
