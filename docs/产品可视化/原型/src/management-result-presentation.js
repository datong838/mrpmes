import definitions from './management-result-definitions.json';
const stable=value=>JSON.stringify(value,(_,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
const labels={schemaVersion:'原结果格式版本',receiptId:'本次原真实回执',completedAt:'真实处理完成时刻',task:'改进任务当前摘要',created:'本次实际新增对象映射',domainCommandsExecuted:'是否执行来源领域命令',domainFactsReversed:'是否反向来源领域事实',domainManifestUsed:'当时实际采用的完整证明',status:'本次真实处理状态',receipt:'原回执与重放身份',result:'本次真实业务结果',taskId:'真实改进任务',cycle:'真实任务周期',state:'当前任务阶段',version:'该对象真实版本',planRevisionId:'当前有效计划或明确空值',acceptedAssignmentId:'当前已接受责任或明确空值',verificationId:'当前验证决定或明确空值',reviewRequired:'当前是否证据待复核',clientKey:'提交时原稳定关联键',kind:'本层准确结果分支',id:'真实新增对象身份',documentRevisionId:'真实原件修订',schemaRevisionId:'原件准确格式修订',sha256:'原字节摘要',digest:'本次冻结内容摘要',observationId:'真实价格观察',tradeId:'真实外部成交记录',allocationIds:'本次实际平仓匹配记录',unmatchedLots:'实际尚未匹配整数手',snapshotId:'真实敞口快照',contextId:'本次冻结分析上下文',snapshotVersion:'真实快照版本',coverageViewId:'真实覆盖分析视图',coverageViewVersion:'覆盖视图真实版本',asOf:'业务分析截至时刻',knowledgeCutAt:'本次已知事实截点',scope:'真实授权业务范围',riskFactors:'实际冻结转换与风险因子',sourceSnapshot:'经济来源完整快照',positionSnapshot:'真实持仓完整快照',quantityTonnes:'按原口径的分析数量',rootCount:'完整经济根数量',sourceCompleteness:'来源真实完整性',sourceContextUsed:'当时实际采用的来源',quantitySummaryBasis:'数量汇总的真实口径',riskGroups:'不可混并的风险组',riskGroupChunks:'完整风险组分块',riskGroupCount:'应有风险组总数',groupKey:'准确兼容风险组',longRiskTonnes:'本组多向风险量',shortRiskTonnes:'本组空向风险量',grossRiskTonnes:'本组风险规模',netRisk:'同一兼容组受准净量或空值',summary:'本组真实摘要',missingReasons:'缺项与不可观察原因',completeness:'本次观察完整性',capturedAt:'实际来源采集时刻',capture:'准确完整采集身份',modelSha256:'当时实际模型指纹',sourceSetDigest:'完整来源集合摘要',revisionId:'真实冻结修订',resultKind:'准确结果用途',affectedObjects:'本次真实影响对象',commandCode:'原准确命令',idempotencyKey:'原请求键',requestDigest:'原输入摘要',requestSchemaRevisionId:'原请求格式修订',requestSchemaUri:'原请求格式身份',requestSchemaVersion:'原请求格式版本',replayed:'是否原结果重放',transactionEvidence:'真实事务证据'};
export const managementResultLabel=field=>labels[typeof field==='string'?field:field?.name]||'';
const meanings={
 'improvement.register':['注册异常：形成任务，计划与责任尚空','异常登记责任岗','以已经存在且获权的来源登记目的和范围。首次任务、事件与业务主体同事务；不索取未来计划或责任身份。','先保真实异常和来源；登记完成不表示问题解决。'],
 'improvement.createPlanDraft':['起草改进计划：措施尚未生效','计划编制岗','完整目标、验收标准、指标、时窗和必须措施一并编制。领域结果、人工证据和分析措施分别表达，草稿行键不是正式措施身份。','保存草稿不切换当前计划，不转移已接受责任。'],
 'improvement.revisePlanDraft':['修订完整计划：原义务继续保留','计划编制岗','提交完整新正文，逐项保留、替代或移交原必须措施。实质修改使旧验证和批准资格失效，历史报告保留。','新草稿不抹掉已发生结果，也不自动成为当前计划。'],
 'improvement.publishPlan':['发布计划：首计划与交接候选分别看','计划发布与独立复核岗','发布后将原稳定行键映射为真实计划和措施。首计划可成为当前计划但尚无接责人；执行中改版先暂存，待本人接受责任后原子切换。','发布成功不表示新责任已经接受；旧有效计划及已接受责任继续保留。'],
 'improvement.offerResponsibility':['邀约主责：送达与已读均不代接受','责任邀约岗与被邀约本人','核同一任务周期、真实计划、人员绑定、责任范围和接受期限。新邀约保存后，原已接受责任仍在。','必须由被邀约本人另行接受；通知、管理员查看或AI解释不产生接责效力。'],
 'improvement.acceptResponsibility':['本人接责：计划与责任共同切换','被邀约本人','实际登录用户所绑定员工必须是邀约本人，计划内容、范围和期限未变。新接受、旧释放、当前计划与责任切换同事务。','同一员工多账号仍是同一自然人；受信接受时刻不能用页面点击时刻代替。'],
 'improvement.declineResponsibility':['本人拒接：旧责任仍继续','被邀约本人','拒绝的是准确新邀约，并保留理由。已有旧已接受责任时继续保持；没有旧主责时等待新的有效派任。','拒接不自动取消、关闭或完成任务。'],
 'improvement.submitMeasureResult':['提交措施结果：申报与实际效力分开','真实措施完成人','保同任务、周期、当前计划、措施和责任，追加实际执行人、原证据及前一结果。申报完整、部分、受阻和未知分别保留。','申报完成不代原领域有效，也不代独立验证。'],
 'improvement.linkDomainResult':['关联原领域结果：只关联，失败不重做业务','获准关联服务与任务责任岗','按原准确命令、版本、结果快照、格式、摘要、稳定结果键和真实目标解码。原回执存在本身不能证明效力；工资分块须完整且按目的裁剪。','失败只重试原关联请求，不重发工资、不重扣库存、不重付银行款。'],
 'improvement.recordMetricComparison':['登记前后比较：变化不冒因果收益','指标分析与受权复核岗','保冻结指标口径、样本窗口、分子分母和前后原件。同币同单位或受准转换，差值、百分点、相对变化、强度与总量分别解释。','定性可明确为空；未知或不可比不补零。比较不自动确认财务收益或节能因果。'],
 'improvement.submitForVerification':['送独立验证：必须措施与当前效力齐全','改进任务提交岗','当前计划、所有必须措施最新结果、领域关联、指标和有据不适用项组成完整冻结输入。未观察、超预算和无权不当作不适用。','任一必须项未知或不完整，不能靠单条完成申报送完整验证。'],
 'improvement.verify':['独立验证：通过、失败、无法确定分别处理','真实独立验证员工','排除本周期所有已接责主责、相关计划提出者和本次完成人；独立性按员工而非账号。冻结输入须与当前完整事实一致。','通过形成已验证；失败清当前验证并回执行中；无法确定仍待验证，三者不合并。'],
 'improvement.close':['关闭改进任务：不替原业务结案','任务关闭与独立批准岗','真实当前通过决定必须同周期、计划和完整输入；所有必须项、当前领域效力、未决义务和批准齐全，证据无待复核。','只关闭改进任务；客诉、维修、费用或付款仍由各领域自己的真实状态负责。'],
 'improvement.cancel':['取消任务：未完义务有真实去向','取消经办与独立批准岗','完整保留原措施、已发生效力、未完责任、理由和实际移交。取消不能删掉失败、未完和原统计分母。','不撤销原库存、工资、付款或其它领域事实，也不记为成功。'],
 'improvement.reopen':['重开新周期：旧通过不自动复活','重开经办与独立批准岗','真实复发、来源失效或效果证伪须有依据，完整承接未完义务。新周期递增，当前计划、责任和验证头明确清空。','旧计划、截止、责任及通过决定留在原周期；新周期重新编制、接责和验证。'],
 'price.approveObservation':['核准价格观察：供分析，不发交易','价格观察独立核准岗','核真实系列、日期、币种、单位、时区日历及来源。区间、均价算法与原更正链准确追溯，不填造缺日。','核准观察不覆盖历史成交价，不发交易指令，也不保证未来价格。'],
 'exposure.publishSnapshot':['发布敞口快照：先保完整性，再按组分析','受权敞口分析与发布岗','以业务截至时刻和已知截点冻结实际来源、持仓、转换及风险组。同经济谱系不重复计算，兼容组内才准净额；完整空集与缺项未知分开。','发布分析快照不改订单、库存、成交或资金。原简化旧响应只保历史，不借旧模型指纹冒当前完整来源。'],
 'hedge.recordTrade':['登记真实外部成交：记录不代下单','真实成交登记岗','以已经发生的经纪成交原件、外部命名空间及成交号防重，核真实所有者、法人、合约、方向、整数手、原币和费用。','结果是待核准的真实记录；不向市场发单，也不产生银行付款或收款。'],
 'hedge.approveTrade':['独立核准成交记录：保证金证据另核','真实成交独立核准岗','原成交版本、经纪确认、冻结合约、所有者、风险政策及真实批准独立性一致。保证金证据存在不表示本入口新支付。','仅核准记录，不生成资金用途或会计分录；涉及已匹配数量的更正须重核全部依赖。'],
 'hedge.allocateCloseLegs':['匹配实际平仓多腿：亏损和未匹配量保真','受权成交匹配与复核岗','开平各腿须同真实所有者、合约、单位和币种，核原分配、反向、撤审与真实剩余全集。利润费用沿实际政策和原件，亏损保有符号。','仅记录真实多腿匹配，不发平仓单，不认银行已到账。用户或员工身份不冒法人所有者。'],
};
export function managementResultPlan(guide){
 const v=definitions.variants.find(v=>v.unit===guide?.unit&&v.av===guide.av&&v.code===guide.code);
 if(!v||guide.selection!==v.selection||['actionSource','rootSource','fields'].some(k=>stable(guide[k])!==stable(v[k]))||stable(guide.branches||[])!==stable(v.branches||[])||stable(guide.businessSection||null)!==stable(v.businessSection||null))return null;
 const meaning=meanings[v.code];if(!meaning)return null;
 const meta=['schemaVersion','receiptId','completedAt','status','receipt'];
 const groups=[{title:'本次业务对象与结果',fields:guide.fields.filter(f=>!meta.includes(f.name)),text:meaning[2]},{title:'原回执与历史身份',fields:guide.fields.filter(f=>meta.includes(f.name)),text:'这些是准确定义中的回执字段，实际结果尚未读取。历史结果保持原版本与原字节，不用今天摘要重拼。'}].filter(g=>g.fields.length);
 return {title:meaning[0],role:meaning[1],boundary:meaning[3],page:v.pageId,groups,nodes:v.nodes,conditions:v.conditions,sharedVocabularies:v.sharedVocabularies,actualResultRead:false,exposedAsButton:v.exposedAsButton};
}
export const managementResultEvidence=field=>({title:'经营改进与风险结果定义：'+(managementResultLabel(field)||field.name),reference:field.source,content:{definitionOnly:true,field}});
export const managementResultVariantIdentities=definitions.variants.map(({unit,av,code,rootSource,actionSource})=>({unit,av,code,rootSource,actionSource}));
