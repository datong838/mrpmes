import definitions from './supply-settlement-result-definitions.json';
const stable=v=>JSON.stringify(v,(_,x)=>x&&typeof x==='object'&&!Array.isArray(x)?Object.fromEntries(Object.keys(x).sort().map(k=>[k,x[k]])):x);
const guardKeys=['unit','av','code','selection','status','rootSource','actionSource','fields','businessSection','branches'];
const labels=Object.fromEntries(`assessmentId|原真实运费核定
applications|完整实际采用或反向集合
amountEffect|本次金额效力边界
applicationOuterReceiptId|同一次外层应用回执
acceptanceCapacityVersion|原采纳容量实际版本
accountId|真实受控资金账户
accountVersion|账户实际版本
actualReturnId|原真实辅料返还
adjustmentDocumentId|实际债务调整单
agreementRevisionId|正式供应协议修订
agreementVersion|协议实际版本
allocationId|本次真实分配
allocationIds|实际来源分配集合
allocationMappings|原分配键到正式记录映射
allocationState|原分配真实状态
allocationVersion|原分配实际版本
allowanceDecisionId|真实商业折让决定
approvedAmount|真实获准折让金额
approvalInstanceId|原独立审批实例
approvalReceiptId|原批准回执
attributionIds|真实输入输出归属集合
attributionSetId|新完整归属集合
auxMaterialRecordId|原辅料责任记录
availability|本次维度可用量结果
availabilityChangeKind|真实新建或更新分支
availabilityRoots|实际父子可用量控制
beforeBudget|动作前真实共同预算
beforeProjectionDigest|动作前投影摘要
afterBudget|动作后真实共同预算
afterProjectionDigest|动作后投影摘要
proposedAfterProjectionDigest|拟变更后投影摘要
balanceProjectionCreated|是否形成实际余额投影
baseResult|原费用动作业务结果
batchId|真实材料转换批次
capacityResults|完整来源容量结果
changeKind|实际变更类别
commercialEvaluation|本次商业计量评价
committedObjects|本次真正提交的业务对象
completedAt|真实完成时刻
componentMappings|原组件键到正式行映射
consignmentId|真实承运责任单
consignmentVersion|承运责任实际版本
contentBody|原固定业务正文
contentDigest|原不可变内容摘要
conversionId|真实一次物化转换
conversionOrderId|实际独立材料转换单
correctionKind|本次真实资金更正类别
correctionPaymentId|真实新款身份或明确空值
costAmount|原成本币费用分量
created|本次是否真实新建
createdTrip|本次是否新建运输任务
creditCapacityVersion|原贷项容量实际版本
currencyCode|金额原币种
currentRevisionId|本草稿当前固定修订
custodyEvent|真实库外保管事件
customerEligibilityDocuments|本次客户用途资格归档
dayCount|真实逐日天数
debtAdjustmentCreated|是否真正调整债务
decisionEffectId|本次真实决定采用事实
decisionEventId|本次原决定事件
deliveryId|原真实发货身份
dependencySnapshotId|原完整依赖快照
diagnostic|原不完整诊断记录
draftConversionId|原草稿唯一物化
draftId|原草稿身份
draftRevisionId|原冻结草稿修订
draftSubjectId|原草稿真实主体
draftVersion|草稿实际版本
economicEffect|本次经济效力边界
economicEffectMustFollowNativeStage|效力是否须沿真实原生阶段
effectClass|本次实际业务效力类别
effectDecision|真实效力或诊断分支
effectId|本次实际采用或撤销事实
endsOn|原实际区间终日
equipmentMaterialUsed|是否已用于真实设备维修
eventId|原实际观察事件
eventKind|原不可变事件类别
eventLineMappings|原观察行到真实事件行
expenseId|原真实费用身份
expenseVersion|费用实际版本
expenseAmount|费用原币分量
expenseCurrencyCode|费用原币种
expenseBudgetAfterArchive|真实动作后费用预算归档
expenseCreated|是否本次新建费用
expenseLegalEntityId|费用真实法律主体
externalActuationRequested|是否申请外部设备动作
factCore|原固定耗用事实核心
factId|本次真实耗用事实
financialEffect|本次财务效力边界
financialPaymentRequested|是否请求真实付款
formalAgreementCreated|是否已生成正式协议
formalAttributionWritten|是否已写正式归属
formalBillCreated|是否已生成正式票据
formalEffect|本动作是否产生正式效力
formalSelectionEnabled|正式协议是否可供选择
formalSubjectId|实际正式领域主体
freightEffect|运费真实剩余责任
fromReportId|原耗用归属报工
inputIds|实际转换投入集合
inputSnapshotId|原冻结计算输入
interestRunId|本次真实日息计算
interpretation|本次原事件解释
interpretationSnapshot|本次采用后冻结解释
inventoryEffect|本次库存效力边界
inventoryEffectCreated|是否新建库存效力
inventoryEffectsCreatedThisRequest|本请求实际新增库存效力数
inventoryNativeDelta|原生库存数量实际变化
inventoryTxnId|本次相关真实库存事务
inventoryTxnIds|相关真实库存事务集合
invoiceId|原真实税票身份
kind|原结果准确业务分支
knowledgeCutoffAt|原已知事实截点
legMappings|原路线段到正式段映射
lifecycleControl|费用独立生命周期控制
lineMappings|原稳定行到正式行映射
lossIds|真实转换损耗集合
maintenance|原模具维修费用状态
materializationClaimId|原草稿真实物化声明
nativeEffectCommitted|是否已有真实原域提交
nativeEffectStage|真实原域效力阶段
nativeFactKind|实际辅料事实类别
nativeInvocationAttempted|是否尝试原域处理
nativeInvocationCountThisRequest|本次真实原域调用次数
nativeQuantity|原生计量实际数量
nativeReceiptId|同一次原域回执
nativeResponseDocument|原域准确结果归档
newCostCalculationCreated|是否新建成本计算
newInventoryTxnId|本次实际新建库存事务
newInventoryTxnIds|仅本次真正新增库存事务
normalQualityResult|原普通质量消费结果
objectId|本次正式主数据身份
objectVersion|主数据实际版本
ordinaryQualityOutcome|本次普通质量用途结果
originEventKey|原真实外部来源事件键
originalAllocationId|被反向的原分配
originalConsumptionId|被纠正的原耗用
originalPaymentId|原真实款项
originalReallocationId|被反向的原成本归属
outcome|本次真实处理结论
outputIds|实际转换产出集合
outputInitialQuality|新产出原始隔离状态
paymentEffectCreated|是否新建付款效力
paymentExecuted|是否执行真实支付
physicalEvidence|原真实物理见证
physicalLineMappings|原物理群组到发货行映射
physicalPieceDelta|真实实物片数变化
physicalUseEffect|真实物理耗用变化
planActionExecuted|是否实际执行本计划
planDigest|原固定计划摘要
planDocument|原不可变归属计划
planId|原受准纠正计划
planState|本次真实计划状态
planVersion|原计划实际版本
previousApprovalStillApplicable|旧草稿批准是否仍适用
previousSet|原被替代归属集合
publicationApprovalBindingId|真实独立发布批准绑定
publishedRevisionId|本次真实发布修订
purpose|本次准确计算用途
qualificationGranted|是否授予普通使用资格
qualityEffect|质量权益实际变化
qualityMovements|本次真实质量权益移动
qualityReturnStatus|原辅料返还质量来源状态
qualityRightsDelta|质量权益实际变化量
qualityScope|真实受限质量用途范围
qualityScopeMovementIds|真实质量范围移动集合
qualityUseCreatedThisRequest|本次真正新增质量消费
quantity|真实数量及原单位
quantityBasis|实际发货计量口径
rawTotal|舍入前原币合计
readAuthorizationEvidence|当前受权读取依据
reallocation|本次真实成本用途归属
reasonCodes|原拒绝或失效原因
receiptBindingMode|新实收或既有绑定分支
receiptBridge|同一次原域回执桥
recipientOutcome|收款人真实逐行结果
reconciliationArchive|完整双量纲对账归档
releaseId|实际来源容量释放
remainingInterpretation|整组提交后真实剩余解释
resolutionId|本次真实处置记录
restoredQuoteBasisAmount|按原口径恢复的报价金额
returnCore|原真实返还固定核心
rootStates|全部实际根状态与版本
rootVersion|转换根真实版本
roundedTotal|原政策舍入后合计
routeRevisionId|本次固定正式路线版
schemaVersion|准确结果规范版本
scopeApplications|真实被应用业务范围
scopeId|原固定计算范围
scopeKind|真实范围类别
secondDomainEffect|是否产生第二次领域效力
secondEffect|是否产生第二次原业务效力
setNo|同原对象真实归属序号
sourceAllocationIds|同一实物来源分配集合
sourceConversionId|原协议草稿物化转换
sourceDraftId|原来源草稿
sourceDraftRevisionId|原来源固定草稿修订
sourceFinancialLineId|原不可变财务来源行
sourceResolutionEvidence|原返还来源完整补核证据
sourceSupply|原辅料供料责任
sourceUsed|本次真正使用的原来源
startsOn|原实际区间首日
state|本动作真实状态
status|本任务真实状态
stockEffect|库存实际效力
stopMappings|原站点键到正式站点映射
subcontractOrder|原真实委外订单
subcontractOrderId|原真实委外单身份
subcontractReceiptIds|相关真实委外实收集合
subjectId|真实领域主体身份
supersedesRunId|真实被替代日息计算
supplyCore|原供料固定核心
toReportId|新获准成本归属报工
tripId|原真实运输任务
tripVersion|运输任务实际版本
unresolvedCases|仍未解决的真实责任
uomId|真实原生计量单位
voidEventId|真实税票作废事件
writesAvailability|是否实际写可用量控制
writesPhysicalStock|是否真正改实物库存`.split('\n').map(s=>s.split('|')));
export const supplySettlementResultLabel=f=>labels[typeof f==='string'?f:f?.name]||'原结果关联字段';
const groupKeys=[['本次真实对象、原稿与根版本','agreementRevisionId agreementVersion conversionOrderId subcontractOrderId rootVersion state status consignmentId consignmentVersion tripId tripVersion routeRevisionId deliveryId accountId accountVersion invoiceId voidEventId draftId draftVersion draftRevisionId currentRevisionId sourceDraftId sourceDraftRevisionId sourceConversionId draftConversionId conversionId materializationClaimId formalSubjectId subjectId draftSubjectId objectId objectVersion publishedRevisionId contentDigest created createdTrip'],['逐行映射、实物与原责任分量','inputIds outputIds attributionIds lossIds subcontractReceiptIds sourceAllocationIds lineMappings componentMappings allocationMappings physicalLineMappings stopMappings legMappings eventLineMappings sourceSupply subcontractOrder quantity physicalEvidence auxMaterialRecordId actualReturnId factId kind nativeFactKind originEventKey originalConsumptionId supplyCore returnCore factCore custodyEvent eventId effectId eventKind decisionEventId decisionEffectId appliedTaskIds'],['独立质量、库存与后续效力','outcome ordinaryQualityOutcome normalQualityResult qualityScope qualityScopeMovementIds qualityMovements qualityReturnStatus sourceResolutionEvidence inventoryTxnId inventoryTxnIds newInventoryTxnId newInventoryTxnIds inventoryEffectsCreatedThisRequest qualityUseCreatedThisRequest outputInitialQuality receiptBindingMode qualificationGranted financialPaymentRequested externalActuationRequested inventoryEffect financialEffect freightEffect paymentExecuted expenseCreated inventoryEffectCreated paymentEffectCreated formalAgreementCreated formalSelectionEnabled formalBillCreated formalEffect formalAttributionWritten previousApprovalStillApplicable equipmentMaterialUsed secondEffect secondDomainEffect'],['原价、费用、归属及共同预算','expenseId expenseVersion expenseLegalEntityId expenseAmount expenseCurrencyCode expenseBudgetAfterArchive lifecycleControl baseResult originalPaymentId correctionPaymentId correctionKind recipientOutcome effectClass allowanceDecisionId sourceFinancialLineId approvalReceiptId approvalInstanceId approvedAmount currencyCode adjustmentDocumentId debtAdjustmentCreated balanceProjectionCreated releaseId allocationId allocationIds allocationVersion allocationState acceptanceCapacityVersion creditCapacityVersion restoredQuoteBasisAmount capacityResults assessmentId applications remainingInterpretation commercialEvaluation customerEligibilityDocuments interestRunId rawTotal roundedTotal scopeId scopeKind purpose startsOn endsOn dayCount knowledgeCutoffAt inputSnapshotId supersedesRunId fromReportId toReportId nativeQuantity uomId beforeBudget afterBudget reallocation originalReallocationId physicalPieceDelta inventoryNativeDelta qualityRightsDelta stockEffect physicalUseEffect qualityEffect amountEffect economicEffect newCostCalculationCreated costAmount'],['实际用源、冻结解释与未结责任','sourceUsed committedObjects reconciliationArchive interpretationSnapshot interpretation resolutionId completedAt unresolvedCases planDocument planDigest dependencySnapshotId beforeProjectionDigest proposedAfterProjectionDigest afterProjectionDigest attributionSetId setNo previousSet contentBody quantityBasis'],['准确结果附加约束','schemaVersion']];
function groups(fields){const used=new Set(),out=groupKeys.map(([title,keys])=>({title,fields:keys.split(' ').map(k=>fields.find(f=>f.name===k)).filter(f=>f&&!used.has(f.name)&&(used.add(f.name),true))})).filter(g=>g.fields.length);const remaining=fields.filter(f=>!used.has(f.name));if(remaining.length)out.push({title:'本分支其余真实结果与当前依据',fields:remaining});return out;}
function context(v){const c=v.guard.code;
 if(c.startsWith('subcontract.'))return {family:'委外实交与实收',title:({dispatch:'委外发出：真实实交与质量用途分别核',registerDirectHandover:'直接交接登记：保存既有实物，不重复出库',receivePartial:'委外部分实收：保本次量及未结责任'})[c.split('.')[1]],text:'普通工序委外与独立材料转换分开。相关旧库存事务不冒本次新增；真实接收、普通质量用途与供应商处置各有依据。',handoff:'委外实收不等合格、商业价已确认或费用已付；不得因同页组合再调用一次原业务端点。'};
 if(c.startsWith('materialConversion.'))return {family:'独立材料转换',title:({'releaseOrder':'材料转换发布：建正式单，不冒实收耗用','recordBatch':'转换炉批登记：投入分配不等实际耗用','receiveOutput':'转换产出实收：新收货与既有绑定分开','recordLoss':'真实转换损耗：有原投入与实证才登记','adjustFacts':'转换事实纠正：追加反向，不制造原料复生','closeOrder':'转换关单：双量纲平衡与未结义务分开','reopenOrder':'转换重开：只重开责任，不重复实收'})[c.split('.')[1]],text:'件、米、公斤按原生单位分别核，质量平衡另用真实质量单位；责任未结量与真实未加工量是两个预算，不能互换。',handoff:'本次新增库存与相关既有库存事务分开；既有实收绑定不再入库，产出初始隔离不等普通放行，材料关单不等费用或付款完成。'};
 if(c.startsWith('auxMaterial.'))return {family:'辅料在外责任',title:({postSupply:'辅料实供：本厂真实出库与供应商保管承接',postReturn:'辅料实返：一次入库，质量来源可待补核',confirmConsumption:'辅料实际耗用：供应商保管终点不再扣本厂库存',resolveReturnQuality:'返还质量来源补核：不再入第二次库存'})[c.split('.')[1]],text:'真实供料、耗用、实返和来源补核是四种事实。待核及未知保整根阻断，不按比例猜质量来源。',handoff:'耗用或其误记反向不创建库存事务；真实返还只一次入库，补核只补原权益来源，不新建返还或入库，也不等质量合格。'};
 if(c.startsWith('supplier.agreement.')||c.startsWith('agreement.'))return {family:'供应协议',title:c.endsWith('materializeDraft')?'协议物化：草稿转正式修订，发布另批':c.endsWith('publish')?'供应协议发布：采用原固定修订，不改实物资金':c.endsWith('createDraft')?'供应协议草稿登记：真实条款待批准':'供应协议改稿：原修订、摘要与新意图可追溯',text:'外层意图、业务草稿、正式协议是三种身份；物化必须真实源修订及独立批准，正式发布另有准确批准绑定。',handoff:'协议草稿不生正式协议；物化不冒已获发布资格，发布不自动收发库存、支付或重新调用旧端点。'};
 if(c.startsWith('master.warehouse.')||c.startsWith('master.location.'))return {family:'仓储主数据',title:(c.includes('warehouse')?'仓库':'库位')+(c.endsWith('publishDraft')?'发布：真实主数据与库存事实分开':'草稿：原修订待正式发布'),text:'原草稿、固定修订、正式对象与物化转换分别追溯。主数据发布不是库存移动、盘点调整或质量放行。',handoff:'已经发生的库存与保管事实保原位置，不因主数据导航变化回写历史。'};
 if(c.startsWith('material.transferCustody')||c.startsWith('material.reverseCustodyTransfer'))return {family:'库外保管',title:c.includes('reverse')?'保管交接反向：只沿真实原事件有界纠正':'库外保管交接：责任移动不冒第二次实物出入库',text:'原库存领出、库外在手与当前质量范围分别核，不为库外保管伪造仓库余额或再出一次库。',handoff:'保管与普通质量资格、实际设备耗用各自成立；反向不自动解除质量限制或抹去真实耗用。'};
 if(c==='inventory.reconcileDimensionAvailability')return {family:'库存维度对账',title:'库存维度可用量对账：真实效力与诊断分支分开',text:'完整真实来源可形成父子可用量结果，资料不完整只保存有据诊断；顶层无平铺字段不代表结果为空。',handoff:'诊断不能写可用量或物理库存；完整对账也不自行新增实物、恢复质量许可或把父子量重复累计。'};
 if(c.includes('NativeAttributionPlan'))return {family:'原生量归属',title:c.includes('prepare')?'原生量归属计划：拟投影不冒正式归属':'原生量归属应用：新完整集合不改实物和金额',text:'原稳定组件键对应真实归属，动作前后投影与原计划固定；准备计划不写正式归属，应用保原集合及真实一次转换。',handoff:'归属调整不生成实物片数、库存或质量权益，不把同一原生量再扣一次，经济效力按准确原分支保留。'};
 if(c==='delivery.postPieceShipment')return {family:'计件真实发货',title:'计件发货：真实物理行、原生量与库存效果分开',text:'真实群组/片数选择与受准计量口径对应；客户用途归档和商业评价分别核，不能用估计单重替测量。',handoff:'在手发货不假返库再出库，混合路径只库存部分写库存事务；实际发货不等客户签收、结算或收款。'};
 if(c.startsWith('transport.')){const names={'consignment.register':'承运责任登记：真实原发货与责任行对应','event.record':'运输原事件记录：原话与原发生事实先保真','event.admit':'运输事件正式采用：分类责任与实物财务分开','event.revokeAdmission':'撤销原事件采用：保原观察与真实后继','route.createDraft':'运输路线草稿：拟路线不冒已发车','route.reviseDraft':'运输路线改稿：固定新稿与原依赖','route.publish':'运输路线发布：真实站段与跨车分配对应','freight.createDraft':'运费核定草稿：原构成与范围待批准','freight.reviseDraft':'运费核定改稿：新固定构成不覆盖旧核定','freight.approve':'运费核定批准：只固化核定，不创建费用','freight.applyExpense':'运费采用费用：整组正负分量同提交','freight.reverseExpense':'运费费用反向：沿原采用及真实剩余有界恢复','trip.cancelUnstarted':'取消未启动运输：已发生或未知不伪未出发','trip.close':'运输任务关闭：未结责任与运费另保留'};return {family:'运输与运费',title:names[c.slice(10)],text:'承运责任、路线、原始交接回单、可信正式采用、客户分类、运费和付款各有独立事实。完整组不能只采用有利子行。',handoff:'登记原事件不等客户签收；核费批准不创建费用，费用采用不付款。未知保原事件键，不能再发货、签收或核费一次。'};}
 if(c.startsWith('expense.'))return {family:'物流费用',title:c.endsWith('approvePost')?'物流费用正式成立：原费用结果与生命周期分开':c.endsWith('createDraft')?'物流费用草稿：真实法人和性质待独立成立':'物流费用改稿：原冻结修订与生命周期不混',text:'外部应付、员工报销、内部预提保各自真实当事方与债务效力；运费范围不替代费用性质。',handoff:'草稿不产生费用债务或控制；费用正式成立不证明付款。费用根版本与生命周期控制各有实际读数，不以今日状态重拼原回执。'};
 if(c.startsWith('settlement.'))return {family:'结算原价来源',title:c.includes('bind')?'原接受价来源绑定：补真实来源桥，不再造债':'释放原接受分量：真实贷项与下游先完成',text:'数量、报价金额口径、原价税快照及真实财务行分别核；未知价格不补0，已有债务补桥不重新定价。',handoff:'释放容量不自动退款、开放退役报价或恢复发货许可，真实贷项容量与原净未释放量共同约束。'};
 if(c==='commercial.approveAllowance')return {family:'商业折让',title:'商业折让批准：不可变决定与真实债务调整分支',text:'原财务来源行、批准金额币及实际调整单分别读；批准身份不自动代表已改债务或余额投影。',handoff:'按真实效力类别解释，不制造可变版本，不把折让当现金退款或原票据作废。'};
 if(c==='invoice.recordVoid')return {family:'税票作废',title:'税票真实作废：保存原票及新作废事件',text:'登记外部已经发生的真实作废，原税票与新事件分别追溯，不重复计债。',handoff:'税票作废不自动撤结算、解除核销或退银行款；各域真实处置另办理。'};
 if(c==='payment.recordCorrection')return {family:'实际款项更正',title:'款项更正：登记修正与真实新款两分支',text:'仅登记修正原成功行时，新款身份明确为空；真实退款等新资金事实成立才有新款身份，原金额和估值保历史。',handoff:'收款人已证成功、拒绝及未知分别保原行；退款是另一真实款，不释放旧付款再次分配额度。'};
 if(c.startsWith('bill.reception.'))return {family:'真实收票草稿',title:c.endsWith('createDraft')?'收票草稿：先固定真实票据来源':'收票草稿改稿：新修订使旧批准资格失效',text:'真实收票、期初保管核实与既有保管三模式按准确原件分别解释；草稿不预造正式票据或银行资金。',handoff:'正式发布、真实保管控制、银行到期观察和资金准入各自办理，号码、出票人及前导零保真。'};
 if(c.startsWith('bankAccount.'))return {family:'受控账户',title:({createDraft:'资金账户草稿：真实身份不等已核验激活',activateVerified:'账户核验激活：原核验及限定用途独立核',suspend:'账户暂停：阻未来新用途，保历史款项',resume:'账户恢复：当前核验和独立授权另核',close:'账户关闭：保原历史与未结责任'})[c.split('.')[1]],text:'账户身份、真实核验、当前可用性与实际资金事实分开；真实关户须本次外部关闭证据，旧持有权核验不代本次关户，恢复另核真实风险解除。结果不含明文敏感账户信息或网络访问凭据。',handoff:'账户可用不授付款指令权；暂停或关闭不消除已发生款项，恢复不自动重发未知资金操作。'};
 if(c==='interest.calculateDaily')return {family:'日息计算',title:'日息计算：原范围、逐日依据与舍入金额固定',text:'原区间、知识截点、范围及用途固定，原币未舍入与舍入合计分开；新的计算不将全部历史版本相加；本原入口固定客户范围，不伪注册销售员或组合入口，经济日不拿登记时刻代填。',handoff:'计算结果不等已登记新债务、已收取利息或已付款；缺源保持未知，不补利率、天数或金额。'};
 if(c.includes('UseCost'))return {family:'耗用成本用途',title:c.includes('reverse')?'耗用成本归属反向：恢复原预算，不复生实物':'耗用成本用途重分：同真实耗用量与共同预算核',text:'仅在原报工与目标报工间按真实原生量调整成本用途，原量预算与金额、库存、实物耗用、质量权益分别核。',handoff:'归属或反向不自动新算成本、不改库存、不生成新物理耗用，不因换用途多获得同一原量预算。'};
 if(c==='correction.executeApproved')return {family:'有界领域纠正',title:'批准纠正执行：外层结果只认真实原域阶段',text:'固定受准计划只委派原领域处理，实际工资调整若只草稿登记，外层不得称已发布、补发或付款。',handoff:'已应用只回放原效力，不再次调用；失效分支保原因且无原域提交，不把计划批准当所有期间、质量或金额守卫通过。'};
 if(c==='mold.recordMaintenanceExpense')return {family:'模具维修费用',title:'维修费用状态与实际费用归属三分支',text:'原维修成本未知、明确免费与估计分开；确认成本状态不冒正式财务归属，实际费用分配与反向另保原分量。',handoff:'不确定成本不补0，明确免费保依据；财务归属不等已付款、成本计算已发布或维修已独立验收。'};
 return null;
}
const branchText={
 'inventory.reconcileDimensionAvailability':[['完整对账结果','真实可用量与父子根按完整来源形成，不能据共享表词汇推所有对象都写入。'],['诊断记录','不完整源只留下有据诊断，不写可用量、不改实物库存。']],
 'correction.executeApproved':[['实际应用或原结果回放','真实原域阶段决定外层效力；原已应用不再执行一次。'],['原计划失效','保原原因，不尝试或提交新原域效力，不伪造原生成功回执。']],
 'mold.recordMaintenanceExpense':[['维修费用状态','只记录原维修成本状态，不冒费用分配。'],['实际费用分配','同真实费用、币种和预算归属，不等付款。'],['原费用归属反向','指真实原分配有界恢复，不重写原维修或自动退款。']]
};
export function supplySettlementResultPlan(guide){const v=definitions.variants.find(v=>v.guard.unit===guide?.unit);if(!v||guardKeys.some(k=>stable(guide[k])!==stable(v.guard[k])))return null;const c=context(v);if(!c)return null;return {...c,groups:groups(v.mainFields),details:v.details,branches:v.branchSections.map(b=>({...b,title:branchText[guide.code]?.[b.index]?.[0]||'准确结果分支',text:branchText[guide.code]?.[b.index]?.[1]||'按实际原结果分别读取，当前未选择本分支。',groups:groups(b.fields)})),conditions:v.rootConditions,prose:definitions.prose,humanByCurrentFrontendFilter:v.humanByCurrentFrontendFilter,pageId:v.pageId,actualResultRead:false,actualCurrentState:null,unknown:'结果未知保原对象、用途、完整输入与请求键，只查原回执；未查到不授权换键重做。原用源不拿今天资料重拼，历史成功也不冒今天当前许可。'};}
export const supplySettlementResultVariantIdentities=definitions.variants.map(v=>({unit:v.guard.unit,av:v.guard.av,code:v.guard.code,pageId:v.pageId}));
