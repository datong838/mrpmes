import definitions from './warehouse-result-definitions.json';
import authorities from './warehouse-result-authorities.json';
// These describe selected result definitions. They never consume a trial input as a committed result.
const labels={
 receiptLineIds:'实际收货行',inventoryTxnId:'实际库存流水',goodsReceiptId:'真实收货单（非命令回执）',confirmations:'本次逐行采购份额确认',bindingIds:'原收货与采购来源的真实绑定',valuationDifferenceIds:'实际估值差异来源',commercialRevisions:'逐行实际商业价版',
 createdObjects:'本次新建对象',availabilityRoots:'本次可用性根与实际版本',inventoryTxn:'全时间库存流水身份',lines:'逐行真实效力与来源',qualityScope:'质量权利实际归属',sourceUsed:'本次采用的来源原件',committedObjects:'本次真实写入对象清单',secondDomainEffect:'是否产生第二次领域效力',normalQualityResult:'普通质量采用结果',equipmentMaterialUsed:'材料效力依据原件',parentReservationId:'真实主预约',createdParentReservationVersion:'新主预约的出生版本定义',parentReservationVersion:'原主预约实际读取版本',createdReservations:'实际维度预约与剩余额',availabilityStates:'实际可用性成员与完整性',reservation:'本次释放后的预约向量',availability:'本次可用性成员',inventoryTxnCreatedAt:'原库存流水时间键',schemaVersion:'本结果定义版本',actualCanonicalUseIds:'实际原生耗用记录',actualCustodyIds:'实际保管受领节点',actualReturnSourceIds:'实际退料来源',lineageDocuments:'真实谱系原件',newProductionReportPosted:'是否另发生产报工',originalReportBirthRewritten:'是否改写原报工出生事实',newLaborPosted:'是否另记人工',lineEffects:'逐领用行的材料效力',returnLineEffects:'逐退料行的材料效力',
 draftId:'实际盘点草稿',draftVersion:'草稿读取版本',state:'本阶段实际状态',stockCountId:'实际盘点单',countRevisionId:'本次固定盘点修订',cutoffSnapshotId:'原截点快照',movementWatermark:'原移动水位',sourceDigest:'本阶段来源摘要',cutoffDimensionIds:'原截点维度集合',dimensionCutoffDigest:'原维度基线摘要',cutoffCapture:'不可替换的截点捕获',cutoffMovementVector:'原截点移动向量',comparisonAudit:'真实比较审计记录',measurementBasisPending:'测量基准是否仍待核',observationIds:'本次实际观察',dimensionObservationIds:'本次维度观察',reviewId:'实际独立复核决定',approvedObservationIds:'本次明确选择的观察',dimensionObservationDigest:'实际观察集合摘要',reviewCapture:'固定复核捕获',captureMovementVector:'对应捕获的移动向量',postPrecheckCapture:'过账前重新核验捕获',
 baseResult:'本次真实业务结果',noticeVersion:'通知头实际读取版本',draftLineMappings:'原草稿行到实际通知行映射',secondEquipmentMaterialEffect:'是否再生材料效力',cohortSourceUsed:'群组实物采用依据',noticeIds:'本次正式通知集合',changeId:'本次变更或重新授权事实',createdClosureIds:'本次实际关闭分量',carryoverIds:'关闭分量到后续通知的承接',sourceNoticeVersions:'原通知实际版本集合',newDraftId:'本次实际草稿',draftRevisionId:'本次冻结草稿修订',newNoticeLineIds:'本次实际新通知行',customerEligibilityArchive:'本次客户资格归档',disposition:'本次操作处置定义',orderCommitmentChanged:'是否改变订单合同承诺',inventoryEffect:'本次库存效力定义',externalMessagesSent:'是否已向外发送消息',returnApprovalId:'实际有限退货许可',salesReturnId:'真实客户退货单',rootSubjectId:'退货真实业务主体',returnHeaderVersion:'退货头实际读取版本',returnFulfillmentIds:'本次实际授权履行',dispositionExecutionId:'实际质量处置执行',
 commitmentAllocations:'同一发货的订单承诺归属',createdGroupMappings:'本次真实群组映射',physicalLineMappings:'逐真实物理源与发货行映射',clientLineKey:'原稳定行键',receiptLineId:'原真实收货行',confirmationId:'本次真实确认记录',confirmedQuantity:'本次确认量（非再次入库量）',pricingScopeId:'真实计价份额',inheritedCommercialRevisionId:'有据继承的商业价版或明确空',commercialRevisionId:'本次真实商业修订',clientReturnLineKey:'原客户实退行键',returnLineId:'实际客户退货行',returnLineVersion:'退货行实际版本',quantity:'实际隔离实收量',sourceAllocationIds:'已知签收分类的实际分配',scopeMovementIds:'已核质量权利的实际移动',quantitySourceStatus:'实退数量分类完整性',qualityScopeReturnStatus:'质量权利来源完整性',sourceDraftLineId:'原冻结草稿行',noticeLineId:'实际不可变通知行',deliveryNoticeId:'实际发货通知',approvedNoticeLineIds:'实际批准的通知行',customerEligibility:'客户资格采用结果',deliveryId:'实际发货单',deliveryLineIds:'实际发货行',dimensionAllocations:'实际维度分配',customerEligibilityDocuments:'客户资格原件',commercialEvaluation:'商业条件实际解释',
};
const group=(title,keys,text)=>({title,keys:keys.split(' ').filter(Boolean),text});
const configs={};
const set=(code,title,chain,groups,foot)=>{configs[code]={title,chain,groups,foot};};
set('receipt.registerTemporary','计划暂收：实物入隔离，采购确认与价格分别看','采购来源 → 真实暂收 → 分批确认 / 独立质量 / 商业计价',[
 group('先认这次真实收货','goodsReceiptId receiptLineIds','按实际收货单和全部真实行定位，不把外层命令回执receiptId当收货单。'),
 group('实物只记一次','inventoryTxnId','暂收形成真实隔离实物；后续补来源或分批采购确认，不再为同一批货增加库存。')
],'真实未测重量保持未知，不能用0替代；已到货不等质量可用或价格已定。');
set('receipt.registerUnplanned','无计划到货：保留例外历史，不伪采购来源','真实例外 → 无计划隔离实收 → 后续有据补认',[
 group('核真实无计划收货','goodsReceiptId receiptLineIds','实际物料、批次、货权和例外来源另核；后补采购来源不会抹掉无计划履历。'),
 group('核真实隔离库存','inventoryTxnId','本次实物发生沿原流水；不伪造采购行、免费来料或已检验结论。')
],'缺价格不是零价，采购绑定、数量确认、质量与商业后续分别办理。');
set('receipt.bindApprovedPurchaseSource','补认来源：连到原实收，不再入库','原实收 → 实际采购来源绑定 → 独立数量确认',[
 group('原收货仍是同一批','goodsReceiptId','核真实原收货历史、关闭、更正与退回，不能从今天余额反造原来源。'),
 group('逐个绑定看承接范围','bindingIds','多来源沿全部真实binding，不取第一条，也不把整行实收量重复归给每个来源。')
],'来源绑定不等数量已确认，也不把待检物变为普通可用。');
set('receipt.confirmActual','实收确认：确认采购份额，不是再收一次货','原实收与来源绑定 → 本次确认 → 计价子范围',[
 group('继续引用原实收','goodsReceiptId','真实确认依附原收货、采购数量版和sourceBinding，不能用旧数量版绕过当前关闭。'),
 group('逐行认量与价范围','confirmations','每个原行键对应本次确认量、真实confirmation与计价scope；父原100、子确认40，父残60与子40只计100。')
],'pending_price不复制父价；显式继承须真实父价、政策、影响与独立批准，继承价与同scope前版链职责不同。');
set('receipt.confirmCommercialPrice','商业补价：逐范围留价版，不重写历史库存','真实计价范围 → 不可变商业修订 → 获准成本 / 结算',[
 group('逐行读取真实价版','commercialRevisions','按稳定行键、原收货行和scope读取全部商业修订，不选第一行冒“价格确认头”。'),
 group('实际估值差异另核','valuationDifferenceIds','差异来源与原价、原币、单位、税基和舍入政策共同解释，不把补价显示为再次收货或付款。')
],'原行current商业指针不能代表整棵范围树；父残量与子范围分别归约，避免绑定×确认×价版的JOIN乘积。');
const evidenceKeys='sourceUsed committedObjects secondDomainEffect';
set('inventory.reserveDimensions','预约：占用主子预算，不移动实物','真实需求与可用来源 → 主子预约 → 后续实际领发',[
 group('主预约与实际维度预约','parentReservationId createdParentReservationVersion createdReservations','主原量与子件数双轴各核预算。出生版本常量只属于真实新建对象，不给已有对象伪造版本1。'),
 group('实际可用性与完整性','availabilityStates availabilityRoots','按真实成员、主根与完整竞争向量读剩余额；源不完整或数量未知不能填0，预约不是新增stock。'),
 group('本次依据与实际写入',evidenceKeys,'许可、原量及真实写入清单一同核；没有第二次领域效力不表示已经实际搬货。')
],'主预约与维度成员不重复累计；读取到预约不等目前仍可执行，实际领发继续核当前质量与实物。');
set('inventory.releaseDimensionReservation','释放预约：减少hold，实物余额独立','原预约双轴 → 实际释放 → 当前可用性',[
 group('明确释放哪份预约','parentReservationId parentReservationVersion reservation','两轴释放各不超真实剩额，至少一轴为正；已履行累计保持，不把释放当实际退料。'),
 group('可用性重新核对','availability availabilityRoots','完整已知的free为负可按职责释放；未知累计不能据此释放，不能clamp成0。'),
 group('真实提交的范围',evidenceKeys,'本次释放不新增stock、不再扣/增已发生的实物流；依据与写入沿原结果。')
],'预约释放不替物理返库、质量放行或撤销他人共享占用。');
set('inventory.moveLocation','移位：源目标成对，质量与货权不被改名','原库位真实分量 → 成对库存移动 → 目标分量与hold',[
 group('实际移位到哪些对象','createdObjects inventoryTxn lines','核同货权、法人、lot、单位和状态；逐实际分配腿只计一次，不改库位主数据冒搬货。'),
 group('质量与可用性分别交接','availabilityRoots qualityScope normalQualityResult equipmentMaterialUsed','真实正双轴hold转移才写对应事实；0原量hold的跨位原子转移未开放，不能伪造native=1绕约束。'),
 group('原件与一次真实效力',evidenceKeys,'质量权利归属不再扣一遍实物，sourceUsed与实际对象清单对照原事务。')
],'独立释放、移动、重新预约等多步骤不能画成一次已完成的原子动作。');
for(const [code,title,first,detail] of [
 ['inventory.issueReserved','领料：实物受领、保管与实际耗用分清','inventoryTxnId inventoryTxnCreatedAt lines','领料/受领不等生产已耗；原生耗用、保管节点与来源逐个解释，不再另发一份报工。'],
 ['inventory.returnMaterial','退料：按原受领剩余返库，不改原生产事实','createdObjects inventoryTxn lines','真实退回只消费原尚未耗/退/转出的分量；员工返库与委外供应商库存不是同一责任账。']
])set(code,title,'原预约或原领用 → 真实领退腿 → 受领 / 返库与谱系',[
 group('本次实物与全时间身份',first,detail),
 group('材料真实去向与逐行效力','actualCanonicalUseIds actualCustodyIds actualReturnSourceIds lineageDocuments '+(code==='inventory.issueReserved'?'lineEffects':'returnLineEffects'),'逐行明确实际use、custody、return source和谱系，不能把逻辑行总量复制到每个来源；回收新受领者不回加旧节点。'),
 group('质量与可用性独立','availabilityRoots qualityScope normalQualityResult equipmentMaterialUsed','质量rights_only归属不等第二次实物移动，未知不能从现有原件UUID推断已核齐。'),
 group('本次提交不附送报工或人工',evidenceKeys+' schemaVersion newProductionReportPosted originalReportBirthRewritten newLaborPosted','实际写入按原结果逐项看，不改原报工出生，不再新增生产报工或人工；定义常量不是本次已执行回执。')
],'原始领发流水及受领事实保留，更正和实际退回分别有据，不手改余额掩盖差异。');
for(const code of ['inventory.count.createDraft','inventory.count.reviseDraft'])set(code,code.endsWith('createDraft')?'盘点草稿：保存范围，库存还没有调整':'修订盘点草稿：新草稿版不覆盖原观察','草稿范围 / 团队 / 策略 → 固定截点 → 实盘与复核 → 获准过账',[
 group('保存的是哪份草稿','draftId draftVersion','核真实草稿与其读取版本；草稿成功不产生盘盈盘亏，不用今天余额倒推原截点。'),
 group('状态只说明本阶段','state','后续开盘、独立测量、复盘选择、差异批准与过账各有自己的效力。')
],'盲盘由服务按字段用途裁权，不向盘点员下发账量再靠界面隐藏。');
const countEarly='stockCountId countRevisionId cutoffSnapshotId movementWatermark sourceDigest';
const countCapture='cutoffCapture cutoffMovementVector comparisonAudit';
for(const [code,title,observations] of [
 ['inventory.openCount','开盘：固定原账存截点，不调整库存','cutoffDimensionIds dimensionCutoffDigest'],
 ['inventory.recordPhysicalCount','实盘：追加真实观察，缺测量基准可待核','observationIds dimensionObservationIds'],
 ['inventory.recordDiscoveredCountLine','发现行：记录真实发现，不凭账存零认盘盈','observationIds dimensionObservationIds'],
 ['inventory.recordRecount','复盘：追加前后链，不覆盖原实盘','observationIds dimensionObservationIds']
])set(code,title,'固定cutoff → 实际测量与移动向量 → 独立复核 → 差异过账',[
 group('同一盘点与固定原截点',countEarly,'原revision、cutoff、水位和摘要保原出处；不能拿今天模型或余额重捕获来替换历史原件。'),
 group('本阶段形成的实际记录',observations,code==='inventory.openCount'?'开盘形成原基线及维度集合，尚无库存差异效力。':code==='inventory.recordDiscoveredCountLine'?'需固定发现key、完整bucket absence及真实来源认可；截点账面0不等盘盈，原未分类库存认定与真实发现分开。':code==='inventory.recordRecount'?'复盘连真实previousObservation与新测量依据；追加链不代独立审核人选定最终母观察。':'每行真实员工、观测量、时点与measurementContext；记录观察不是自动批准差额。'),
 group('移动与测量依据一起核',countCapture+' measurementBasisPending','缺原向量/测量证据可保真实未解决观察，但不能批准正式差额；同一物理来源去重，hold不是实物流。'),
 group('来源与真实写入',evidenceKeys,'这里只读取本阶段结果定义，不生成库存调整，也不把源完整当业务一定合法。')
],'B0=8，领2后测5：M=−2，折回C0=7、差额D=−1；当前6再调整为5。不能直接5−8再扣3。此为独立解释例，不代实际结果。');
set('inventory.approveCount','盘点批准：固定选中的观察，仍待正式过账','固定原cutoff → 本次复核选择 → 当前过账前重核',[
 group('始终沿同一盘点与原截点',countEarly+' dimensionCutoffDigest','原基线与移动水位不替换；新事实不能抹掉历史截点。'),
 group('独立复核真正选了哪些观察','reviewId approvedObservationIds dimensionObservationDigest','捕获全部必要行及group，每必要行恰一最终母观察；操作者的最新一行不自动成为批准选择。'),
 group('复核与截点捕获分开',countCapture+' reviewCapture captureMovementVector measurementBasisPending','完整测量/移动向量和真实独立职责同时成立，待核基准不得包装成可过账。'),
 group('批准不等库存已调',evidenceKeys,'批准形成真实review/选择和依据；正式调整还需当前目标、hold、期间和批准锁内重核。')
],'真实后来移动不要求历史向量等于今天；review变化影响批准时重新批准，不篡原观察。');
set('inventory.postCountAdjustment','盘点过账：逐行真实差额，原观察与批准保留','原cutoff + 固定review → 当前重核 → 实际非零调整',[
 group('哪一批真实差额落账','stockCountId countRevisionId createdObjects lines','逐行读实际调整及维度效力；两轴零不造allocation或CAS，混合批其他非零行仍独立核。'),
 group('三个截点各有原件','dimensionCutoffDigest dimensionObservationDigest cutoffCapture cutoffMovementVector reviewCapture postPrecheckCapture captureMovementVector comparisonAudit measurementBasisPending','原cutoff、复核与post前捕获分开；D=Cm−M−B0，当前after=currentBefore+D，不直接实盘减今天账存。'),
 group('当前可用性与一次写入','availabilityRoots '+evidenceKeys,'盘亏后hold超实物需真实受准处置或整批拒绝，不自动释放/裁0；实际清单不按允许对象表补全集。')
],'数量差异与估值、成本或期间后续分别交接；库存差额过账不等自动财务结账。');
set('delivery.approveNotice','通知批准：形成执行许可，还没有实际发货','真实冻结草稿 → 通知许可与行映射 → 当前拣配实发',[
 group('真实批准的通知与客户依据','baseResult noticeVersion','读实际通知头、真实批准行与客户资格归档；批准时通过不保证数日后质量、信用和库存仍可发。'),
 group('原草稿行映射到正式行','draftLineMappings','稳定clientLineKey、原冻结草稿行与真实不可变noticeLine对应，不用数组位置或伪CAS=1代表行身份。')
],'通知批准不扣库存，不冒签收或客户付款；后续发货继续核通知、订单承诺与真实物理源。');
set('delivery.postShipment','实际发货：逐源贡献只计一次，不冒客户签收','通知或获准直发 → stock / custody真实腿 → 运输与客户分类',[
 group('本次真实发货事实','baseResult schemaVersion','实际发货行及每个物理源独立核。custody-only库存txn可明确NULL；stock/mixed才沿真实库存txn，NULL不等未发货。'),
 group('质量与材料依据','normalQualityResult equipmentMaterialUsed cohortSourceUsed','质量、群组来源与材料效力各有采用原件；逻辑行总量不能再复制到每pick、每质量consumer或每段运输。'),
 group('没有第二次领域或材料效力','sourceUsed secondDomainEffect secondEquipmentMaterialEffect','同一发货只产生一次实际腿；普通与计件共享原事件claim，换模式不能重发同批实物。')
],'通知履约与合同分配是同一发货的两种归属，不扣两份库存。签收、拒收未返、结算与回款继续独立。');
for(const code of ['delivery.closeNoticeScope','delivery.notice.createDraft','delivery.notice.reviseDraft','delivery.reopenClosedNotice','delivery.changeApprovedNotice']){
 const draft=code.includes('.notice.'),close=code==='delivery.closeNoticeScope',reopen=code==='delivery.reopenClosedNotice';
 set(code,draft?'通知草稿：保存完整意图，不生成执行许可':close?'关闭未发许可：合同与实发保持原事实':reopen?'恢复关闭量：重新批准后续通知，不复活旧通知':'变更未发部分：旧关闭、新通知与承接同提交','原通知 → 真实实发 / 关闭 → 后续新通知与承接',[
  group(draft?'实际草稿及冻结修订':'本次正式对象与源版本','noticeIds changeId sourceNoticeVersions newDraftId draftRevisionId',draft?'草稿可变/冻结版分别保留；草稿posted不冒正式通知。修改须重新评估，已converted草稿不得再生另一张通知。':close?'原通知按当前真实版本关闭指定未发许可；没有新通知，不撤原实发、不改订单合同量。':'新批准与逐源授权分别核；新通知不能由今天的新draft批准取得任意旧通知权限。'),
  group('关闭、承接与新行分开','createdClosureIds carryoverIds newNoticeLineIds customerEligibilityArchive',draft?'原定义中的空集合/NULL不补未来正式ID；草稿结果不是未来批准结果。':close?'关闭只减少通知执行许可，不返库存。实际拣货、unknown出门和共享预约须核，不以无fulfillment推断货未出门。':reopen?'只消费manual closure尚未承接的真实余额，新通知重新核客户/信用；原关闭事实与旧通知保持。':'旧未发分量关闭、新notice及承接同事务，不允许半关闭/半新通知，也不倒改已实发。'),
  group('本阶段效力与外部交付','disposition orderCommitmentChanged inventoryEffect externalMessagesSent','定义常量只说明本动作设计边界；真实结果尚未读取，不能先显示已关、已批准或消息已发送。')
 ],'独立算例：批准100、实发60、关40，恢复20生成新通知20，原关闭尚可承接20；不能给旧通知回加40再发新20。客户实退不自动恢复旧通知许可。');
}
set('return.approve','退货批准：给有限许可，不表示货已退回','真实原发货与可退范围 → 有限许可 → 实际隔离实收',[
 group('实际签发的有限退货许可','returnApprovalId','真实有权工作流终结或受准直接决定发行有限范围，当前岗位、原量与独立性仍核；不无限套审批审批。')
],'批准不改变库存、客户签收分类、质量或退款；真实接收才消费原授权并记实际退回。');
set('return.receiveIsolated','客户实退：实物、数量分类与质量来源分三轴','有限许可 → 真实隔离实收 → 后补来源 / 独立质量处置',[
 group('原退货与本次实际实收','salesReturnId rootSubjectId returnHeaderVersion inventoryTxnId','本次真实实退入hold隔离，原业务来源和实际量必须可核；签前/签后细分待核不能冒缺失整个原业务来源。'),
 group('原授权实际履行','returnFulfillmentIds','本次实收才消费真实授权分量；补来源或后续质量处置不再消费一次、不再收同批货。'),
 group('逐行分清三轴','lines','实际实收量已知，签收数量分类与质量权利来源可各自待核；已核数量分类不等质量来源已齐，更不等普通可用。')
],'仅知实退15但不知签前/签后时，库存增加15真实成立，净签分类仍未知。后来证实10/5只补来源，不再入库；不默认FIFO或比例。');
set('return.dispose','退货处置：改变已实退物的质量去向','已有实际隔离实收 → 真实质量决定 → 受控去向',[
 group('本次真实处置执行','dispositionExecutionId','处置依据真实quality决定及已实退分量。pending不恢复scope；报废/返工不回加原质量权利。'),
 group('本次库存流转沿实际结果','inventoryTxnId','此处流水身份不是“第二次客户实退”；原实收量和授权履行保持，供应商实退出库另有具名动作。')
],'真实质量归属已核仍受hold/用途限制。处置不自动退款、红字、重开订单或恢复旧通知。');
function canonical(value){if(Array.isArray(value))return value.map(canonical);if(value&&typeof value==='object')return Object.fromEntries(Object.keys(value).sort().map(k=>[k,canonical(value[k])]));return value;}
const equal=(a,b)=>JSON.stringify(canonical(a))===JSON.stringify(canonical(b));
export function warehouseResultLabel(field){
 for(const d of definitions){const found=d.fields.find(f=>f.name===field?.name&&equal(f,field));if(found)return labels[field.name]||field.name;for(const c of d.collections)if(c.fields.some(f=>equal(f,field)))return labels[field.name]||field.name;}
 return '';
}
export function warehouseResultPlan(guide){
 const expected=definitions.find(d=>d.unit===guide?.unit&&d.av===guide?.av&&d.code===guide?.code),c=configs[guide?.code];
 if(!expected||!c||guide.kind!=='result_definition'||guide.status!=='structure_only'||guide.businessSection||!equal(expected.rootSource,guide.rootSource)||expected.selection!==guide.selection||!equal(expected.fields,guide.fields)||!equal(expected.branches,guide.branches))return null;
 const names=c.groups.flatMap(g=>g.keys);if(names.length!==guide.fields.length||new Set(names).size!==names.length||names.some(k=>!guide.fields.some(f=>f.name===k)))return null;
 return {title:c.title,chain:c.chain,groups:c.groups.map(g=>({...g,fields:g.keys.map(k=>guide.fields.find(f=>f.name===k))})),collections:expected.collections,proseAuthorities:(guide.code.startsWith('receipt.')?['warehouse479',guide.code==='receipt.confirmActual'||guide.code==='receipt.confirmCommercialPrice'?'commercial354':'warehouse478']:guide.code.startsWith('return.')?['warehouse479','return353']:guide.code.startsWith('delivery.')?['warehouse479','notice410']:['warehouse463']).map(k=>authorities[k]),foot:c.foot,actualResultRead:false,unknown:'结果未知时保原对象、用途、输入与请求键，只查原回执；not_found不授权换键重做。定义阅读和试填都不能把未知改成成功。'};
}
