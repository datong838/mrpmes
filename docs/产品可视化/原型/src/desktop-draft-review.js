import pins from './desktop-draft-review-sources.json';
export const desktopDraftCases=[
 ['separate','同一对象，两份未提交草稿','两个窗口分享对象身份，各自保留未提交输入。窗口A的修改不会实时覆盖窗口B。'],
 ['concurrent','另一窗口已有新提交','本例窗口A已另行提交到新修订；窗口B仍保原草稿，先比较差异，不能自动重放。'],
 ['different_cut','查询截至不同','同一对象的两份查询有不同截至时刻；快照差异不直接等于谁写错，也不授保存权。'],
 ['dependency','规则依赖已变','对象版本可能未变，规则与批准依赖却已变化。原草稿、软警告确认和批准都要按实际依赖重评。'],
 ['unknown','原提交结果未明','保原对象、原输入和原尝试身份。查询原结果；其它窗口尚未看到新状态不能授权再提交。'],
 ['restricted','当前上下文已受限','当前读取与继续编辑受限，不展示原对象、草稿片段或旧比较结果。不能凭另一窗口旧缓存继续。'],
 ['per_row','逐行独立的批量结果','仅在准确动作声明逐行原子时，分别显示已完成、未通过与结果未明；不能把部分成功显示全批完成。'],
 ['whole_batch','整批原子动作的失败','仅在准确动作声明整批原子且同实际分片时，本例失败不产生部分提交。外部已发生效果仍须独立核对。']
];
export function desktopDraftMatches(product){return product?.businessRevision===pins.businessRevision&&product?.model?.path===pins.model.path&&product.model.sha256===pins.model.sha256&&product.source?.product?.sha256===pins.productSource.sha256;}
export function desktopDraftSnapshot({product,caseId='separate',scope='page',client='desktop'}={}){if(!desktopDraftMatches(product)||client!=='desktop')return null;const c=desktopDraftCases.find(x=>x[0]===caseId);if(!c||!['page','filter','fixed'].includes(scope))return null;const redacted=caseId==='restricted',bulk=['per_row','whole_batch'].includes(caseId);return {caseId,title:c[1],message:c[2],redacted,bulk,scope,scopeMessage:scope==='page'?'本页三个独立教学对象；不等筛选全集。':scope==='filter'?'筛选全集的真实对象和数量尚未读取，不能用当前三行冒充。':'固定的三个教学身份，仅供范围比较，不是业务批次。',objectLabel:redacted?null:'教学对象甲（两窗口引用同一身份）',windows:redacted?[]:[{id:'A',revision:caseId==='concurrent'?'教学修订乙':'教学修订甲',cut:'教学截至：上午',draft:'窗口A独立草稿说明'},{id:'B',revision:'教学修订甲',cut:caseId==='different_cut'?'教学截至：下午':'教学截至：上午',draft:'窗口B独立草稿说明'}],rows:redacted||!bulk?[]:(caseId==='per_row'?[['教学行甲','已完成','仅本行明确完成；其它行独立'],['教学行乙','未通过','保原输入与具体未满足条件'],['教学行丙','结果未明','查本行原结果，不重建提交']]:[['教学行甲','未提交','本例整批条件未通过'],['教学行乙','未提交','保本批全部草稿'],['教学行丙','未提交','不能退化成通用逐行提交']]),formalPayloadGenerated:false,businessCommands:0,requestKey:null};}
export function desktopDraftSource(source,index){const reference=pins.references[index];if(!reference||typeof source!=='function')return false;source({title:['页面交互与批量责任','桌面窗口、对象与草稿','本地归属与上下文隔离'][index],reference,content:{definitionOnly:true,scope:reference.scope,actualWindowsCreated:false,actualBusinessCalls:0}});return true;}
