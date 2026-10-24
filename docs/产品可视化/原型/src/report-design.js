export const reportPreviewPresentationRevision='VIS-REPORT-PRESENTATION-0003';
export const reportLabels={orderLineId:'订单行',deliveryBucketKey:'承诺批次',committedQty:'承诺量',fulfilledQty:'已履行量',approvedClosedQty:'批准关闭量',outstandingQty:'剩余待办量',uom:'主单位',demandId:'需求',requestedQty:'需求量',convertedQty:'已转正量',remainingQty:'剩余量',conversionState:'转正状态',targetKey:'实际适用对象',specRevisionId:'规格修订',routeRevisionId:'路线修订',approvalState:'批准状态',customerEligibility:'客户适用结论',effectiveAt:'生效时刻',simulationKey:'试算案例',policyRevisionId:'政策修订',stockLength:'原料长度',productLength:'产品长度',kerfLength:'锯缝长度',remainderLength:'余料长度',lengthUom:'长度单位',resourceId:'资源',windowStart:'窗口开始',windowEnd:'窗口结束',mode:'负荷模式',occupiedSeconds:'占用秒数',availableSeconds:'可用秒数',loadRatio:'负荷比例',reportLineId:'报工行',sourceAllocationKey:'原来源分配',outputClass:'产出类别',quantity:'原始数量',reversedQty:'已反向数量',netQty:'净数量',qualityAccountId:'实物质量范围',physicalQty:'范围实物量',ordinaryRightQty:'普通用途许可量',scopeRightQty:'特定范围许可量',heldQty:'限制并集量',pendingQty:'待处置量',caseId:'客诉',caseState:'客诉状态',openMeasureCount:'未完成措施数',failedEffectCount:'未达效措施数',customerReplyState:'客户回复状态',closedAt:'关闭时刻',moldId:'模具',useEventId:'使用事实',cyclesDelta:'次数变化',massDeltaKg:'重量变化（kg）',cumulativeCycles:'累计次数',cumulativeMassKg:'累计重量（kg）',custodyState:'保管状态',purchaseLineId:'采购行',orderedQty:'采购量',netReceivedQty:'净实收量',closedQty:'关闭量',priceStatus:'价税状态',knownAmount:'已知金额',currency:'原币种',dispatchSourceId:'原发出来源',dispatchedQty:'发出量',returnedInputEquivalentQty:'回收折原投入量',approvedLossQty:'批准损耗量',outsideQty:'在外剩余量',inputUom:'投入单位',agreementRevisionId:'协议修订',materialId:'材料',suppliedQty:'供料量',returnedQty:'实际退回量',approvedConsumedQty:'批准消耗量',locationId:'库位',lotId:'批次',ownerKey:'货权身份',physicalState:'实物状态',onHandQty:'现存量',reservedQty:'净预约量',availableQty:'余额可用量',deliveryLineId:'原发货行',shippedQty:'实际发出量',acceptedQty:'净签收量',inTransitQty:'在途量',transportState:'运输状态',documentId:'债务单据',legalEntityId:'法律主体',dueDate:'到期日',remainingAmount:'未结金额',overdueDays:'逾期天数',agingBucket:'账龄区间',accountId:'资金账户/金库',cashNetAmount:'资金账面净额',billId:'有效票据叶',billState:'票据当前状态',leafFaceAmount:'有效叶面额',leafHeldAmount:'本方持有叶余额',calculationRevisionId:'计算修订',sourceKey:'准确来源',amountKind:'金额类别',amount:'金额',publishedState:'发布状态',snapshotId:'敞口快照',sourceClass:'经济来源类别',openQty:'尚未关闭量',matchedQty:'净匹配量',unmatchedQty:'未覆盖量',weightUom:'受准重量单位',employeeId:'员工',payrollRevisionKey:'工资依据修订',payItem:'工资项目',earnedAmount:'项目应得金额',adjustmentAmount:'净调整金额',paidAmount:'已分配支付额',sourceKind:'来源类型',startAt:'开始时刻',endAt:'结束时刻',downtimeSeconds:'停机秒数',consumptionQty:'消耗量',estimated:'估算标识',documentRevisionId:'文档修订',sourceState:'来源状态',grantScope:'授权范围',grantExpiresAt:'授权到期',approvalInstanceId:'审批实例',answerKey:'回答',articleRevisionId:'文章修订',usageEventId:'实际用量事件',inputTokens:'输入Token',cachedInputTokens:'其中缓存输入',outputTokens:'输出Token',priceRevisionKey:'价格修订',costKind:'费用类别'};
export const aggregationLabels={not_aggregatable:'标识或分类，不合计',non_additive_across_time_or_source_overlaps:'跨时间/重叠来源不能直接相加',sum_only_disjoint_complete_fact_scope:'仅完整、不相交事实范围可求和',recompute_ratio_from_unique_components:'先去重分子分母，再重算比例',derive_or_group_exact_native_facts:'沿准确原生事实归约'};
export const reportColumnLabel=c=>reportLabels[c.name||c.column]||c.name||c.column;
export const grainLabels={commitment_series:'承诺系列',demand:'单项需求',actual_target:'实际适用对象',cutting_simulation_case:'单个切割试算',exclusive_published:'独占资源 / 已发布',exclusive_candidate:'独占资源 / 候选',shared_published:'共享资源 / 已发布',shared_candidate:'共享资源 / 候选',original_allocation:'原始来源分配',physical_stock:'本库实物范围',physical_custody:'在外保管实物范围',case:'单项客诉',use:'实际使用事实',explicit_opening:'显式合法期初',purchase_line:'采购行',dispatch_source:'原发出来源',agreement_material_owner_uom:'协议 / 材料 / 货权 / 单位',physical_balance:'单一实物余额维度',actual_delivery_line:'实际发货行',original_debt:'原债务',unapplied_credit_companion:'未分配贷项附页',cash_account_balance:'资金账户余额',cash_vault_balance:'实物金库余额',effective_bill_leaf:'有效票据叶',cost_component:'成本分量',commission_component:'提成分量',interest_day:'单日利息',calculation_total:'计算总额',economic_root:'实物经济来源',trade_leg:'交易腿',component:'工资项目',"system.statement_total":'工资单总额',downtime_event:'停机事件',usage_interval:'能耗区间',allocation_line:'分摊行',publication:'发布条目',grant_path:'授权路径',approval:'审批实例',answer:'回答',citation:'单条引用',actual_request:'实际请求用量',tool:'工具事件',invoice_component:'账单分量'};
export const reportDescriptions={
 'RPT-001':'按订单行和承诺批次核对已履行、批准关闭与尚欠交付的数量。',
 'RPT-002':'查看需求已转为多少正式来源，还有多少待处理，避免预测与正式订单重复计算。',
 'RPT-003':'核对实际对象正在使用的规格、路线、批准与客户适用范围。',
 'RPT-004':'比较原料长度、产品、锯缝和余料；试算不改变实际库存。',
 'RPT-005':'在固定资源与时间窗口内比较占用和可用能力，候选与已发布排程分别看。',
 'RPT-006':'从原报工分配核对产出、反向纠正与净量，追到实际来源。',
 'RPT-007':'按实物范围查看普通用途、限定用途、限制和待处置量，重叠范围不重复计算。',
 'RPT-008':'查看客诉措施、效果验证与客户回复，措施完成不等于问题已关闭。',
 'RPT-009':'按使用事实或显式期初查看模具次数、重量和保管状态。',
 'RPT-010':'核对采购未交数量及缺价事项，未知价格不当成零价。',
 'RPT-011':'按原发出来源核对回收、批准损耗与在外剩余。',
 'RPT-012':'按协议、材料、货权和单位核对供料、退回、消耗与未结余量。',
 'RPT-013':'按库位、批次、货权和实物状态查看现存与净预约，不能由余额直接推定用途许可。',
 'RPT-014':'按实际发货行核对签收、实际退回和在途，多站点不重复放大发货量。',
 'RPT-015':'按真实法律主体、原币种和到期日查看未结债务及账龄。',
 'RPT-016':'分别查看资金账面净额与有效票据叶，现金、票据和母子票据不混加。',
 'RPT-017':'按计算修订查看成本、提成或日息，区分明细分量与整次计算总额。',
 'RPT-018':'在固定敞口快照内查看尚未关闭、已匹配与未覆盖量，记录不发起交易。',
 'RPT-019':'核对工资项目、真实调整与支付分配，项目明细不重复携带整张工资单的支付额。',
 'RPT-020':'分开查看维修停机、能耗区间与分摊行，时长和不同来源消耗不能混加。',
 'RPT-021':'按文档发布、授权路径或审批分别查看来源与当前读取边界。',
 'RPT-022':'沿回答、引用、实际请求和工具事件核对AI证据与用量；缓存输入是输入中的一部分。'
};
const cases={
 'RPT-001':{committedQty:'100',fulfilledQty:'60',approvedClosedQty:'10',outstandingQty:'30'},
 'RPT-002':{requestedQty:'120',convertedQty:'80',remainingQty:'40',conversionState:'部分转正'},
 'RPT-003':{approvalState:'独立批准的演示分支',customerEligibility:'限定用途已知',effectiveAt:'2026-10-21T09:00:00+08:00'},
 'RPT-004':{stockLength:'6000',productLength:'5400',kerfLength:'60',remainderLength:'540',lengthUom:'mm'},
 'RPT-005':{windowStart:'2026-10-21T08:00:00+08:00',windowEnd:'2026-10-21T10:00:00+08:00',occupiedSeconds:'3600',availableSeconds:'7200',loadRatio:'50%'},
 'RPT-006':{quantity:'100',reversedQty:'20',netQty:'80',outputClass:'原生实际产出'},
 'RPT-007':{physicalQty:'100',ordinaryRightQty:'70',scopeRightQty:'20',heldQty:'10',pendingQty:'0'},
 'RPT-008':{caseState:'待验证',openMeasureCount:'1',failedEffectCount:'1',customerReplyState:'待实际回复',closedAt:'未知 / 尚未关闭'},
 'RPT-009':{cyclesDelta:'12',massDeltaKg:'400',cumulativeCycles:'112',cumulativeMassKg:'2400',custodyState:'按真实保管头核对'},
 'RPT-010':{orderedQty:'100',netReceivedQty:'80',closedQty:'0',outstandingQty:'20',priceStatus:'缺价待补',knownAmount:'未知 / 不按0价'},
 'RPT-011':{dispatchedQty:'200',returnedInputEquivalentQty:'190',approvedLossQty:'10',outsideQty:'0'},
 'RPT-012':{suppliedQty:'100',returnedQty:'10',approvedConsumedQty:'70',outstandingQty:'20'},
 'RPT-013':{ownerKey:'本法律主体自有（有据分支）',physicalState:'available',onHandQty:'80',reservedQty:'30',availableQty:'50'},
 'RPT-014':{shippedQty:'100',acceptedQty:'60',returnedQty:'10',inTransitQty:'30',transportState:'部分签收 / 其他在途'},
 'RPT-015':{dueDate:'2026-10-01',remainingAmount:'1000.00',overdueDays:'20',agingBucket:'1–30天'},
 'RPT-016':{cashNetAmount:'1000.00',billState:'本方持有',leafFaceAmount:'500.00',leafHeldAmount:'500.00'},
 'RPT-017':{amount:'100.00',amountKind:'准确所选粒度的金额项',publishedState:'草算示例 / 未正式发布'},
 'RPT-018':{openQty:'10',matchedQty:'6',unmatchedQty:'4',weightUom:'t'},
 'RPT-019':{earnedAmount:'1000.00',adjustmentAmount:'0.00',paidAmount:'600.00',payItem:'演示受准工资项目'},
 'RPT-020':{startAt:'2026-10-21T08:00:00+08:00',endAt:'2026-10-21T09:00:00+08:00',downtimeSeconds:'3600',consumptionQty:'50',estimated:'实际来源的非估算示例'},
 'RPT-021':{sourceState:'受控修订示例',grantScope:'演示岗位/用途',grantExpiresAt:'2026-10-22T09:00:00+08:00',approvalState:'待审示例'},
 'RPT-022':{inputTokens:'1000',cachedInputTokens:'200',outputTokens:'300',costKind:'仅演示用量 / 不冒实际账单'}
};
export function reportDemo(report,variant,scenario){const values={...cases[report.reportId]},id=report.reportId;let notes=[],variantComplete=true;
 if(id==='RPT-007')notes.push('示例明确普通用途70与范围用途20不重叠、限制并集10；真实来源若有重叠，按实物集合求并交，不能直接加许可量。');
 if(id==='RPT-014')notes.push('本例退回10不在已签收60内；交叠关系未知时，在途量显示未知，不能直接减两个集合。');
 if(id==='RPT-009'){notes.push('示例有合法期初100次/2000kg；累计值不再合计。');if(variant==='explicit_opening')Object.assign(values,{useEventId:'不适用 / 显式期初',cyclesDelta:'100',massDeltaKg:'2000',cumulativeCycles:'100',cumulativeMassKg:'2000'})}
 if(id==='RPT-005'){
  values.mode=grainLabels[variant]||'未知 / 负荷模式待核';
  if(['shared_published','shared_candidate'].includes(variant)){
   Object.assign(values,{occupiedSeconds:'不适用 / 共享按量时积分',availableSeconds:'不适用 / 共享按量时积分'});
   notes.push('共享本例50%仅为合成比例；实际按需求量×时间/容量量×时间积分、同量纲与完整切片求比，不把两列秒数或各行比率平均代替。分母0为未知，独立分子分母沿共享资源附页读取。');
  }else if(['exclusive_published','exclusive_candidate'].includes(variant))notes.push('独占占用和可用时长分别按真实区间并集求量，不把重叠预约简单相加；候选与已发布分开。');
  else{Object.assign(values,{occupiedSeconds:'未知 / 尚未选择准确负荷模式',availableSeconds:'未知 / 尚未选择准确负荷模式',loadRatio:'未知 / 尚未选择准确负荷模式'});variantComplete=false;}
 }
 if(id==='RPT-016'){if(variant==='effective_bill_leaf')Object.assign(values,{accountId:'不适用 / 票据叶粒度',cashNetAmount:'不适用'});else Object.assign(values,{billId:'不适用',billState:'不适用',leafFaceAmount:'不适用',leafHeldAmount:'不适用'});notes.push('本例资金净额已有合法期初；账面与银行观察不混加，票据母票仅供谱系。')}
 if(id==='RPT-018'&&variant==='economic_root')values.currency='不适用 / 纯实物量';
 if(id==='RPT-019'){if(variant==='component')values.paidAmount='不适用 / 支付只在工资单总额层';else Object.assign(values,{payItem:'system.statement_total',earnedAmount:'不适用 / 总额各分项另列'});notes.push('调整如已纳入修订应得额，不再次叠加；支付不在每个工资项目重复。')}
 if(id==='RPT-020'){
  const kind={downtime_event:'downtime',usage_interval:'usage_interval',allocation_line:'allocation'}[variant];
  values.sourceKind=kind||'未知 / 尚未选择准确来源类型';
  if(variant==='downtime_event')Object.assign(values,{consumptionQty:'不适用 / 停机事件不计能耗',estimated:'不适用 / 停机事件无测量分类',uom:'不适用 / 停机时长另按秒计'});
  else if(kind){
   Object.assign(values,{downtimeSeconds:'不适用 / 能耗不重复计停机',uom:'kWh',estimated:scenario==='estimated'?'是 / 本例含估算':scenario==='mixed'?'是 / 本例实测与估算混合':'否 / 本例为实测'});
   if(['incomplete','unconfirmed'].includes(scenario))Object.assign(values,{consumptionQty:'未知 / '+(scenario==='unconfirmed'?'用量修订尚未确认':'必要来源缺项'),estimated:'未知 / 测量依据不完整'});
  }else{for(const k of ['startAt','endAt','downtimeSeconds','consumptionQty','estimated','uom'])values[k]='未知 / 尚未选择准确来源类型';variantComplete=false;}
  notes.push('停机总时长按同设备区间并集；原能耗与分摊行是不同粒度，不相加。分摊起止仅本例单一来源区间，真实多区间沿来源附页逐项读取。');
  if(kind&&variant!=='downtime_event')notes.push('实测、估算、混合均为合成来源分支；已知消耗须准确用量修订已确认且数量非空。未确认或测量依据缺项保持未知，不能填0或推成实测。');
 }

 if(id==='RPT-021'){if(variant!=='grant_path')Object.assign(values,{grantScope:'不适用',grantExpiresAt:'不适用'});if(variant!=='approval')Object.assign(values,{approvalInstanceId:'不适用',approvalState:'不适用'})}
 if(id==='RPT-022'&&variant!=='actual_request')for(const k of ['inputTokens','cachedInputTokens','outputTokens'])values[k]='不适用 / 本次非请求用量粒度';
 const cells=report.mainColumns.map(c=>({key:c.name,label:reportColumnLabel(c),value:values[c.name]??(/Uom$|^uom$/.test(c.name)?'kg':c.name==='currency'?'CNY':'演示'+reportColumnLabel(c)+'01')}));
 if(scenario==='incomplete')for(const c of cells)if(/Qty|Amount|Cycles|Seconds|Ratio|Tokens|quantity|Length|cyclesDelta|massDeltaKg/.test(c.key)&&!c.value.startsWith('不适用'))c.value='未知 / 必要来源缺项';
 if(scenario==='overlap'&&id==='RPT-014')cells.find(c=>c.key==='inTransitQty').value='未知 / 签收与退回交叠未明';
 return {presentationRevision:reportPreviewPresentationRevision,cells,notes,complete:(scenario==='complete'||id==='RPT-020'&&['estimated','mixed'].includes(scenario))&&variantComplete,summary:'合成用例仅说明口径与界面，不生成正式封存数据或总计。'};
}
