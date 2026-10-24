import refs from './content-output-journey-sources.json';
const stable=v=>JSON.stringify(v,(_,x)=>x&&typeof x==='object'&&!Array.isArray(x)?Object.fromEntries(Object.keys(x).sort().map(k=>[k,x[k]])):x);
export const contentOutputLanes=[{id:'file',title:'文件收件与正式发布',role:'文控／独立审阅／安全服务'},{id:'knowledge',title:'同源知识与检索',role:'知识编写／审核／索引服务'},{id:'authority',title:'当前访问与撤权',role:'内容授权／受保护读取／原业务岗'},{id:'output',title:'受控输出与外部尝试',role:'数据模板维护／输出服务／终端'},{id:'formula',title:'固定程序与未来退役',role:'公式编写／独立审核／到期服务'}];
const n=(id,lane,col,title,text,page,codes,authority,kind='business')=>({id,lane,col,title,text,page,codes,authority,kind});
export const contentOutputNodes=[
 n('upload','file',0,'受控收件与全部字节','暂存、分块确认及原摘要；字节齐不等安全合格。','DOC-01',['file.beginUpload','file.completeUpload'],'content'),
 n('scan','file',1,'真实扫描与安全状态','同原字节的受准扫描；待核、失败、隔离不能默认合格。','DOC-01',[],'content','protected_stage'),
 n('revision','file',2,'封存不可变文件修订','真实安全合格与对象封存共同成立，不等正式发布。','DOC-01',['file.commitCleanRevision'],'content'),
 n('publish','file',3,'独立审阅与具体发布','固定修订、受众、用途、窗口及来源同原批准。','DOC-01',['document.publication.createDraft','document.publishRevision'],'authority'),
 n('read','file',4,'当前有权阅读与续段','票据不是永久凭据，每次续段重新核当前权源。','DOC-01',['file.requestReadGrant'],'content'),
 n('extract','knowledge',0,'采集与人工复核草稿','受准解析或模型提取；逐差异、隐私及原定位待人工核。','DOC-02',['wiki.ingestSource','wiki.acceptExtractedDraft'],'stages'),
 n('article','knowledge',1,'知识送审与独立发布','候选、历史参考与正式制度分清，不自动变当前指导。','DOC-02',['wiki.submitRevision','wiki.publishApproved'],'content'),
 n('membership','knowledge',2,'岗位固定版挂载','同一文章修订多路径共用，源权限仍是每条路径上限。','DOC-02',['wiki.attachApprovedMembership'],'authority'),
 n('index','knowledge',3,'构建、封存与采用代次','分批受保护写入，完整封存后另核当前围栏再采用。','DOC-02',['wiki.index.requestBuild','wiki.index.activateGeneration'],'content'),
 n('query','knowledge',4,'受权查询与有据解释','标题、片段、计数、引用及给模型前都核当前权限。','DOC-02',[],'authority','protected_stage'),
 n('access','authority',0,'限定受众与访问发布','扩大或恢复需独立批准，管理者不默认获私密正文。','DOC-01',['content.access.createDraft','content.access.publish'],'authority'),
 n('restrict','authority',1,'撤回源或收窄访问','真实权威围栏先阻下一准入，不等索引清理完成。','DOC-01',['content.access.restrict','document.withdrawRevision'],'authority'),
 n('gate','authority',2,'当前读取围栏','身份、用途、发布窗、安全、路径及全部源权限共同核。','DOC-01',[],'content','protected_stage'),
 n('invalidate','authority',3,'实际失效与清理跟踪','每消费者按原代次及键清理；确认不证明所有副本已清。','DOC-02',['wiki.invalidate'],'authority'),
 n('facts','authority',4,'实时事实回原业务岗位','知识解释规则与来源；库存、工资、资金用原领域受权查询。','DOC-02',[],'authority','reference_only'),
 n('govern','output',0,'数据集与模板治理','固定列、参数、用途与格式；发布定义不生成文件。','DOC-03',['dataset.publish','template.publish'],'output'),
 n('freeze','output',1,'真实来源冻结与封存','按固定数据集核完整源、参数与字段权；缺源不是零。','DOC-03',[],'seal','protected_stage'),
 n('job','output',2,'创建真实输出任务','引用原快照与模板版，受理不产生假文件或页数。','DOC-03',['output.createJob'],'output'),
 n('artifact','output',3,'生成产物与当前下载','产物属于原任务；可生成不等今天可下载或已打印。','DOC-03',[],'seal','protected_stage'),
 n('print','output',4,'独立打印与补打尝试','原产物、份数及终端许可另核；设备结果不代业务完成。','DOC-03',['label.reprintApproved'],'delivery'),
 n('formulaDraft','formula',0,'受控公式编制','不执行资料内脚本，原内容与流程控制各有版本。','DOC-03',['formula.createDraft','formula.reviseDraft'],'formula'),
 n('formulaCheck','formula',1,'编译与固定案例模拟','报告可失败或不完整；模拟不产生真实业务事实。','DOC-03',['formula.compileDraft','formula.simulateDraft'],'formula'),
 n('formulaReview','formula',2,'冻结送审与独立批准','一步通过仍可待审，全部必需步骤齐才有限定批准。','DOC-03',['formula.submitDraft','formula.approveDraft'],'formula'),
 n('formulaRelease','formula',3,'正式固定程序发布','消费原准确批准，旧BOM／订单与历史不自动换程序。','DOC-03',['formula.publishApproved'],'formula'),
 n('retire','formula',4,'未来预约与到期禁入','未到期不冒已退役；到期准入限制不等后台写状态。','DOC-03',['formula.retireFuture','formula.applyScheduledRetirement'],'formula')
];
const e=(from,to,type,label)=>({from,to,type,label});
export const contentOutputEdges=[
 e('upload','scan','handoff','全部字节后另核安全'),e('scan','revision','evidence','安全实证＋封存'),e('revision','publish','handoff','固定原件待独立审阅'),e('publish','read','current_gate','正式发布仍核当前权'),
 e('extract','article','handoff','采纳草稿再送审'),e('article','membership','reference','挂载真实固定版'),e('membership','index','async','允许范围的异步投影'),e('index','query','reference','仅作候选检索'),
 e('access','gate','current_gate','完整受众与源交集'),e('restrict','gate','current_gate','权威先拒下一准入'),e('restrict','invalidate','async','随后逐消费者清理'),e('gate','facts','reference','只回原领域有权事实'),
 e('govern','freeze','evidence','固定结构及实际参数'),e('freeze','job','handoff','真实快照再建任务'),e('job','artifact','async','独立生成与原任务对账'),e('artifact','print','external_effect','另有终端执行许可'),
 e('formulaDraft','formulaCheck','handoff','原内容交完整检查'),e('formulaCheck','formulaReview','evidence','同程序完整报告'),e('formulaReview','formulaRelease','handoff','准确限定批准再发布'),e('formulaRelease','retire','handoff','预约与当前用途分开'),
 e('publish','extract','reference','允许作源才引用'),e('gate','read','current_gate','每次续段重新授权'),e('gate','query','current_gate','给模型与展示前再核'),e('query','facts','reference','解释不充实时事实')
];
export const contentOutputSceneList=[['normal','正常责任路线'],['scan_pending','扫描资料待核'],['scan_failed','扫描失败或隔离'],['withdrawn','源撤回但旧索引仍在'],['index_stale','源合法但索引旧'],['extract_draft','抽取结果待人工'],['generation_unknown','生成结果未知'],['print_unknown','打印结果未知'],['retirement_future','未来退役尚未到期'],['retirement_due','已到期但后台迟到']];
const observations={
 normal:{focus:'upload',summary:'正常路线是职责定义：真实证据逐层成立后，由各责任方独立办理；本页没有任何真实文件、模型或任务结果。',marks:{}},
 scan_pending:{focus:'scan',summary:'合成截点：完整字节已有说明，但真实安全扫描尚待核。不得把上传齐当安全合格，更不能推进正式发布、下载或解析。',marks:{scan:['pending','本例扫描待核'],revision:['blocked','安全证据未齐'],publish:['blocked','不能据此发布']}},
 scan_failed:{focus:'scan',summary:'合成截点：同字节扫描失败或隔离，后续新准入拒绝。真实历史证据不删除，可用独立取证目的与隔离方式处理。',marks:{scan:['blocked','本例安全未通过'],revision:['blocked','不许以旧证据冒合格'],read:['blocked','当前普通读取拒绝']}},
 withdrawn:{focus:'gate',summary:'合成截点：源已经撤回，即使旧索引候选仍在也须先拒新上下文与阅读。异步清理确认不是撤权生效前提，已送出的字节不能追回。',marks:{restrict:['warning','本例源已撤回'],gate:['blocked','当前新准入拒绝'],index:['warning','旧候选仍可能存在'],query:['blocked','不进模型或正文展示'],invalidate:['pending','清理仍待真实确认']}},
 index_stale:{focus:'index',summary:'合成截点：源本身合法，索引代次旧或不可用。重建保旧完整代次，未封存不切换；受权直接阅读仍要本次准入，不能靠降级绕权限。',marks:{index:['pending','本例索引待重建'],read:['conditional','当前权源齐才可直接读'],query:['pending','候选不足不放宽权限']}},
 extract_draft:{focus:'extract',summary:'合成截点：有一份待复核抽取草稿，不是企业正式规范。原件内命令只是资料；隐私、冲突及逐差异须人工审核，不触发业务执行或真实模型调用。',marks:{extract:['pending','本例草稿待人工'],article:['blocked','尚无独立出版依据'],facts:['warning','不得充当实时事实']}},
 generation_unknown:{focus:'job',summary:'合成截点：任务生成结果未有确定证据，原任务身份与键固定。未查到不授权另建任务；不填产物、页数、完成时刻或失败数量。',marks:{job:['unknown','本例生成结果未知'],artifact:['unknown','未读到真实产物'],print:['blocked','不能据此安排补打']},queryKind:'generation'},
 print_unknown:{focus:'print',summary:'合成截点：设备尝试结果未知，必须沿原任务／产物／许可／终端与原键对账。不能把云取消当已撤回打印字节，也不能自动补打或据此发货过账。',marks:{print:['unknown','本例打印结果未知']},queryKind:'print'},
 retirement_future:{focus:'retire',summary:'合成截点：未来退役预约还未到期，预约事实与程序当前用途分别核。不能提前显示已退役，也不能因旧报告期限结束改写原固定程序。',marks:{retire:['pending','本例预约尚未到期'],formulaRelease:['conditional','当前用途仍须独立准入']}},
 retirement_due:{focus:'retire',summary:'合成截点：预约已经到期，但后台状态写入迟到。规定的新用途从到期即禁入，不能等待后台把状态改好；历史复算按独立权限保原语义。',marks:{retire:['blocked','到期新用途已限制'],formulaRelease:['warning','不改历史固定内容']}}
};
const keys=Object.freeze({generation:'DEMO-CONTENT-GENERATION-ORIGINAL-A',print:'DEMO-CONTENT-PRINT-ORIGINAL-B'});
export function contentOutputJourney(scene='normal'){const cut=observations[scene];if(!cut)return null;return {scene,summary:cut.summary,focus:cut.focus,nodes:contentOutputNodes.map(n=>({...n,tone:cut.marks[n.id]?.[0]||'definition',observation:cut.marks[n.id]?.[1]||'职责定义 · 真实结果未读'})),edges:contentOutputEdges.map(e=>({...e})),queryKind:cut.queryKind||null,originalKey:cut.queryKind?keys[cut.queryKind]:null,actualResultRead:false,actualCurrentAuthorization:null,actualArtifactIds:null,actualPrintedCopies:null,actualKnowledgeInstances:null,modelCalls:0,externalExecutions:0,localOnly:true};}
export function contentOutputJourneyMatches(product){const g=refs.productGuard;if(!product||product.revision!==g.revision||product.businessRevision!==g.businessRevision||stable(product.source?.product)!==stable(g.sourceProduct)||stable(product.source?.actions)!==stable(g.sourceActions)||stable(product.libraries?.map(x=>({libraryId:x.libraryId,pin:x.pin})))!==stable(g.libraries)||stable(product.reports?.map(x=>({reportId:x.reportId,pin:x.pin})))!==stable(g.reports))return false;
 return refs.anchors.every(pin=>{const a=product.actions?.find(a=>a.unit===pin.unit),pa=product.pages?.find(p=>p.pageId===pin.pageId)?.actualActions?.find(a=>a.unit===pin.unit);return a&&a.av===pin.av&&a.code===pin.code&&a.caller===pin.caller&&stable(a.source)===stable(pin.source)&&stable(a.detail?.actualR)===stable(pin.actualR)&&stable(pa)===stable(pin.pageAction);});}
export function contentOutputNodeAnchors(node){return refs.anchors.filter(a=>a.pageId===node?.page&&node.codes?.includes(a.code));}
export function contentOutputLocalLookup(scene,key,count){const d=contentOutputJourney(scene);if(!d?.queryKind||key!==d.originalKey||!Number.isSafeInteger(count)||count<0)return null;return {scene,originalKey:key,readingCount:count+1,actualResultRead:false,actualState:null,newAttemptCreated:false,networkRequestSent:false};}
