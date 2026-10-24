import {purchaseResultLabel} from './purchase-result-presentation';
export function resultGuideForAction(data,action){
 const guide=data?.actions?.find(g=>g.unit===action.unit&&g.av===action.av&&g.code===action.code);
 if(!guide)return null;
 return ['path','sha256','pointer'].every(k=>guide.actionSource?.[k]===action.source?.[k])?guide:null;
}
export function resultGuideSourceMatches(guide,original){return Boolean(original&&['path','sha256','pointer'].every(k=>guide.actionSource?.[k]===original[k]));}
const labels={status:'本条命令处理状态',receipt:'原命令回执',result:'内层业务结果',schemaVersion:'结果结构版本',receiptId:'原回执身份',completedAt:'原完成时刻',replayed:'是否原结果回放',state:'本业务结果状态',draftId:'草稿身份',draftVersion:'草稿读取版本',orderId:'原订单身份',orderVersion:'原订单读取版本',changeRequestId:'冻结变更申请身份',approvalRequestId:'独立审批工作项',requestContent:'原冻结申请内容',businessContentDigest:'业务意图内容摘要',changeRequestVersion:'原申请读取版本',changeApplicationId:'实际变更应用记录',changedLineIds:'本次实际应用行',customerEligibility:'该次客户资格结果',newCommitmentSeries:'新增交付系列映射',revisedCommitments:'修订原承诺映射',retiredSeries:'退休原系列映射',created:'本次创建内容',changed:'本次变更内容',stage:'本次处理阶段',permittedExplanation:'本次允许披露的说明',businessDomainCommandsExecuted:'是否执行领域业务命令',domainCommandsExecuted:'是否执行领域命令',domainFactsReversed:'是否反向领域事实',networkDeliveryClaimed:'是否声明网络交付',executionAuthorizationGranted:'是否授予执行授权',nativeResult:'原生业务结果',businessResult:'具体业务结果',employeeId:'员工身份',assignmentId:'任职记录身份',payrollId:'工资记录身份',ruleRevisionId:'规则固定修订',controlVersion:'控制记录读取版本',ruleVersion:'规则读取版本',ruleControlId:'规则控制记录',definitionId:'定义身份',contentDigest:'原内容摘要',scopeDigest:'用途范围摘要',parameterFamily:'企业参数族',ruleKind:'规则业务种类',simulationId:'本次仿真身份',inputSnapshotId:'原冻结输入快照',inputDigest:'原输入摘要',candidateRevisionId:'候选固定修订',terminationCode:'本次终止原因',candidateCount:'返回候选数',blockerCount:'阻断项数',version:'本对象读取版本',applicationId:'实际采用记录身份',documentRevisionId:'文档固定修订',amount:'结果金额',quantity:'结果数量',currencyCode:'币种代码',warnings:'原结果警告',hasMore:'是否还有原结果分量',nextCursor:'原结果续读位置'};
export function resultFieldTitle(field){
 const purchaseTitle=purchaseResultLabel(field);if(purchaseTitle)return purchaseTitle;
 const s=field.source;
 const declared=field.declaredSource||s;
 if(declared?.path==='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/envelope428/contracts/592-five-role-and-domain-result.bundle.schema.json'&&declared.sha256==='a664b8f1e33c190f4468d9443c848ecf19c7ba7022dc2003f95ecbc74a18ea81'){
  if(field.name==='measureId'&&declared.pointer==='/$defs/domain-response-AV460-e61f013a29cdaad577c2/properties/result/properties/measureId')return '本次新增或原项完成的措施身份';
  if(field.name==='tradeId'&&declared.pointer==='/$defs/domain-response-AV458-27e2063ef9830d8d3f25/properties/result/properties/tradeId')return '待核准成交记录身份';
 }
 if(declared?.path==='docs/system/新MES系统设计/全波次设计附件/U24逐栏输出/exposure373/contracts/exposure.publishSnapshot.response.schema.json'&&declared.sha256==='46e810880e5944aba202d0540b97a0a2d266d974bacb2c2a4d92217161805c47'&&declared.pointer==='/properties/result/properties/'+field.name){
  const name={kind:'本次分析快照结果种类',snapshotId:'已发布的分析快照',contextId:'本次分析上下文',snapshotVersion:'快照真实读取版本',coverageViewId:'本次独立覆盖视图',coverageViewVersion:'覆盖视图真实读取版本',asOf:'分析事实截至时点',knowledgeCutAt:'纳入已知信息的截点',scope:'本次受权分析范围',riskFactors:'本次固定风险因子',sourceSnapshot:'经济来源的固定快照',positionSnapshot:'持仓的固定快照',quantityTonnes:'按选定口径汇总的风险吨数',rootCount:'本次经济根数量',sourceCompleteness:'本次来源完整性要求',sourceContextUsed:'本次实际使用的来源上下文',quantitySummaryBasis:'总量或单组净额的摘要口径',riskGroups:'按兼容性分组的风险明细',riskGroupChunks:'风险组固定分片引用',riskGroupCount:'完整风险组数量'}[field.name];if(name)return name;
 }
 if(s?.path==='docs/system/新MES系统设计/全波次设计附件/U24逐栏输出/output350/output.createJob.response.schema.json'&&s.sha256==='9530974d76bc01c5152485b7522b255d50043892901802e9bd723117747a356f'&&s.pointer?.startsWith('/properties/')){
  const name={requestVersion:'本次请求结构版本',outputJobId:'已创建的输出任务',snapshotId:'任务使用的封存快照',jobState:'输出任务排队状态',outputClass:'正式或诊断输出类别',snapshotSubjectId:'封存快照的业务主体',outputJobSubjectId:'输出任务的业务主体',jobVersion:'输出任务的真实读取版本'}[field.name];if(name)return name;
 }
 if(s?.path==='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/warehouse479/contracts/39-business-and-actual-result.bundle.schema.json'&&s.sha256==='36ddab6948ccd7e606ceee2460a2b3452cd39f7e5c7bbe49a308013a24baa362'&&s.pointer?.startsWith('/$defs/result.AV458-a8e541af78d7fcfc1f8e/properties/')){
  const name={salesReturnId:'实收退货单标识',rootSubjectId:'结果所属根主体标识',returnHeaderVersion:'实退单读取版本',inventoryTxnId:'实际库存事务标识',returnFulfillmentIds:'实际退货履约记录',lines:'本次实收行结果'}[field.name];if(name)return name;
 }
 return labels[field.name]||(field.description&&field.description.length<=48?field.description:'原结果字段 · '+field.name);
}
export function resultDefinitionRows(guide){
 return [...(guide.fields||[]).map(f=>({...f,section:'选中结果位置'})),...(guide.businessSection?.fields||[]).map(f=>({...f,section:'result 内层'}))];
}
export function resultConstraintSummary(field){
 const c=field.constraints||{},s=field.declaredSource||field.source;
 if(field.name==='quantitySummaryBasis'&&s?.path==='docs/system/新MES系统设计/全波次设计附件/U24逐栏输出/exposure373/contracts/exposure.publishSnapshot.response.schema.json'&&s.sha256==='46e810880e5944aba202d0540b97a0a2d266d974bacb2c2a4d92217161805c47'&&s.pointer==='/properties/result/properties/quantitySummaryBasis')return '摘要须注明：风险总规模，或单一受准兼容组的带符号净额。不同兼容组不能直接抵成零风险。';
 if(Object.hasOwn(c,'minItems')||Object.hasOwn(c,'maxItems'))return (c.minItems===0?'定义允许空集合；是否完整仍需原结果证据。':c.minItems!==undefined?'定义至少 '+c.minItems+' 项。':'')+(c.maxItems!==undefined?' 本集合最多 '+c.maxItems+' 项。':'');
 return c.enum?'取值须来自原定义的 '+c.enum.length+' 个选项；具体业务条件仍核原文。':c.format?'格式按原定义 '+c.format+' 核对，不证明值或资格真实。':'原约束按下方技术原值核对。';
}
export function resultDefinitionLiteral(value){return value===false?'否（false）':value===true?'是（true）':value===null?'明确空值（NULL）':typeof value==='string'?value:JSON.stringify(value);}
