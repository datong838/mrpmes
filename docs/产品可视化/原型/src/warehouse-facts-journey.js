import pins from './warehouse-facts-journey-sources.json';
const n=(id,diagram,title,role,text,codes,main=false)=>({id,diagram,title,role,text,codes,main});
export const warehouseFactsDiagrams=[['receipt','到货、来源与价款','WH-01'],['stock','库存、预约与真实领退','WH-02'],['count','盘点、复盘与差异','WH-03'],['delivery','通知、实发、运输与费用','WH-04 / WH-05']];
export const warehouseFactsNodes=[
 n('receive','receipt','真实到货只入一次实物','收货现场 / 受准例外责任岗','计划暂收和例外实收各保原来源；到货先隔离，未测重量保持未知，不假定免费或合格。',['receipt.registerTemporary','receipt.registerUnplanned'],true),
 n('bind','receipt','原实收补认采购来源','采购来源复核岗','多来源按各自真实绑定承接，不取第一条；补认不是再收货，也不是确认采购份额。',['receipt.bindApprovedPurchaseSource'],true),
 n('confirm','receipt','分批确认采购责任份额','采购数量确认岗','依原绑定和当前数量版确认，形成计价子范围；原100确认40，不再入40库存。',['receipt.confirmActual'],true),
 n('price','receipt','指定范围独立商业定价','有权商业核价岗','每个范围有自己的真实价版和前版链；父残60与子40只计100，缺价不按0。',['receipt.confirmCommercialPrice'],true),
 n('reserve','stock','按准确维度预约','库存预约责任岗','货权、保管方、批次、工序、状态和单位分清；预约占额度，不移动库存。',['inventory.reserveDimensions'],true),
 n('issue','stock','实际领用分两条用途','仓储领用 / 生产追加耗用有权岗','暂存须真实受领与保管；直接耗用须真实已有报告和测量，不造报告或重复产出劳动。',['inventory.issueReserved'],true),
 n('custody','stock','真实双方保管交接','交出与接收责任岗','原节点减、新节点增，真实双方承担责任；交接不是仓库出入，也不等实际生产耗用。',['material.transferCustody'],true),
 n('return','stock','按真实来源返库','返库现场与仓库接收岗','保管来源与直接耗用后的现场余料分别核；只有真实返库才入库存，默认受限待质量另核。',['inventory.returnMaterial'],true),
 n('release','stock','只释放未履行预约','预约解除责任岗','各数量轴不超真实剩余；释放不回加库存，不改已经履行的事实。',['inventory.releaseDimensionReservation']),
 n('move','stock','成对真实库位移位','仓库实际移位责任岗','同真实货权、批次及实物范围；库位定义修改不是移库，零原量预约不能冒原子跨位转移。',['inventory.moveLocation']),
 n('reverse_custody','stock','有据撤回尚可逆交接','交接双方及独立核验岗','仅原真实交接尚未消耗、返库、再转或实发子集；不改原行、不恢复已耗质量额度。',['material.reverseCustodyTransfer']),
 n('availability','stock','核对可用性，诊断不调账','受权库存核对岗','完整未知与已知负数分开；受权诊断不刷新业务余额，不用截零掩盖超占。',['inventory.reconcileDimensionAvailability']),
 n('count_plan','count','盘点范围草稿与固定规则','盘点组织责任岗','草稿只准备范围、截点、规则和团队；盲盘按服务裁权，不能向实盘人下发账量。',['inventory.count.createDraft','inventory.count.reviseDraft'],true),
 n('count_open','count','正式固定原截点','盘点开启责任岗','真实范围与完整基线固定，不拿今天余额替原截点；开盘不调整库存。',['inventory.openCount'],true),
 n('observe','count','本人实盘与有据发现','真实实盘人','保存原观察、时点和逐行测量依据；发现新分量不造假批次，不自动成为盘盈。',['inventory.recordPhysicalCount','inventory.recordDiscoveredCountLine'],true),
 n('recount','count','追加必要复盘观察','真实复盘人','按原观察链追加，保留原值；复盘不覆盖首盘，也不代独立审核选择。',['inventory.recordRecount'],true),
 n('count_review','count','独立选择最终母观察','独立复核与批准岗','每必要行选一真实最终观察，核完整移动向量；批准不等差额已经入账。',['inventory.approveCount'],true),
 n('count_post','count','固定差额，当前目标重核','有权差异过账岗','原截点折回差额应用当前库存；两轴零不造调整，盘亏后预约超实物不能偷偷释放。',['inventory.postCountAdjustment'],true),
 n('notice','delivery','通知草稿与有限许可','有权发货通知批准岗','草稿、冻结版和批准分别成立；通知不是实际出库，合同可交与通知许可分别核。',['delivery.notice.createDraft','delivery.notice.reviseDraft','delivery.approveNotice'],true),
 n('ship','delivery','普通路径逐源真实发货','仓储拣配与实发岗','库存、库存外保管和混合来源分别记实际腿；在手物不假返库，货物不因运输再出库。',['delivery.postShipment'],true),
 n('consignment','delivery','原发货承接真实承运货源','物流承运安排岗','一真实发货沿准确来源承接一次；换车或换路线不复制原货量。',['transport.consignment.register'],true),
 n('event_record','delivery','登记原件和真实声明','现场事件记录岗','保原字节、时间及实际分量；声明或缺签署原件可待核，不自带签收采用许可。',['transport.event.record'],true),
 n('event_admit','delivery','有权采用真实事件','有权签署与采用核验岗','核身份、数量、时间、前驱、权源和下游；部分实收、拒收、短少各保真实分量，不等实退。',['transport.event.admit'],true),
 n('notice_change','delivery','关闭、变更与新通知承接','通知变更批准岗','只处理真实未发或手工关闭剩余；旧实发不撤销，恢复不复活旧通知或合同额度。',['delivery.closeNoticeScope','delivery.reopenClosedNotice','delivery.changeApprovedNotice']),
 n('attribution','delivery','独立测量后的原量归属','归属准备与独立批准岗','准备与应用是两个真实人工子任务；整组净零只调原量知识，不改库存、件数、质量或价款。',['material.prepareNativeAttributionPlan','material.applyNativeAttributionPlan']),
 n('piece_ship','delivery','独立件路径真实发货','受权件实发岗','实际成员与原量知识独立；原量已知0可有件效力，未知原量不能填0发货，不与普通路径重发。',['delivery.postPieceShipment']),
 n('event_revoke','delivery','下游处置后撤销原采用','事件撤销审核岗','原签名和原事件永存，真实后继及费用/客户处置先核；撤采用不自动回加实物。',['transport.event.revokeAdmission']),
 n('trip_decision','delivery','未开始取消或完整责任后关趟','车次决定批准岗','确证未开始才取消；已发生运输和未决分量保留，不能用一站签收关闭整趟。',['transport.trip.cancelUnstarted','transport.trip.close']),
 n('freight','delivery','真实核费修订与批准','运费核价独立批准岗','路线、真实分量与固定算法作依据；正费用与抵扣整组解释，核费不等实际费用或付款。',['transport.freight.createDraft','transport.freight.reviseDraft','transport.freight.approve']),
 n('expense','delivery','真实费用草稿与正式过账','费用编制与批准岗','物流费用有自己的真实收款对象、法人和期间；不可把承运商、员工和收款人当同一角色。',['expense.createDraft','expense.reviseDraft','expense.approvePost']),
 n('apply_expense','delivery','整组采用与原归属反向','有权费用采用与反向岗','真实核费与费用各自先成立，再原子采用净额；反向沿原分量、转换和尾差，不发付款退款。',['transport.freight.applyExpense','transport.freight.reverseExpense']),
];
export const warehouseFactsSupports=[
 {id:'warehouse_definition',title:'仓库定义支持',text:'草稿、修订和发布不移动实物、不分配账户权限；真实定义历史沿冻结版与转换原件，不猜最新时间。',codes:['master.warehouse.createDraft','master.warehouse.reviseDraft','master.warehouse.publishDraft']},
 {id:'location_definition',title:'库位定义支持',text:'保管方、停用或父范围变化核在手、预约、在途和质量影响；修改归属不等实际交接或移库。',codes:['master.location.createDraft','master.location.reviseDraft','master.location.publishDraft']},
 {id:'route_definition',title:'路线定义支持',text:'草稿与发布只规划站、段、车、人和分量；新路线不证明已经装卸，须核全部在途及跨车责任。',codes:['transport.route.createDraft','transport.route.reviseDraft','transport.route.publish']},
];
export const warehouseFactsTypes={physical:'真实实物',reference:'原来源引用',permission:'有限许可与当前门',evidence:'完整证据',independent:'独立复核',economic:'独立经济采用',history:'原事实与限制',conditional:'按真实用途分支'};
export const warehouseFactsEdges=[
 ['receive','bind','reference','有据补认原实收，不再入库'],['receive','confirm','conditional','计划暂收已有真实绑定时可直接确认，不要求补认'],['bind','confirm','permission','按真实绑定与当前数量版确认'],['confirm','price','economic','确认子范围定价，缺价可待补'],
 ['reserve','issue','physical','实际履行预约；暂存与真实报告直接耗用分开'],['issue','custody','conditional','仅真实暂存受领进入保管链，直接耗用不造保管'],['custody','return','physical','保管在手实际返库，不是凭状态回库'],['issue','return','conditional','直接现场余料走真实原报告/领用源返库'],['reserve','release','permission','释放准确未履行剩余，不增库存'],['reserve','move','conditional','有据移位与相应双轴预约条件分别核'],['custody','reverse_custody','history','仅真实可逆剩余，不抹原交接'],['availability','reserve','reference','完整当前可用性是判断依据，诊断不是许可'],
 ['count_plan','count_open','permission','真实范围与策略固定后正式开盘'],['count_open','observe','evidence','原基线与本人实际测量分开'],['observe','recount','conditional','必要时追加复盘，原观察保留'],['observe','count_review','conditional','无须复盘时按全部原观察独立复核，不假造复盘'],['recount','count_review','independent','独立选择完整最终观察，不按时间自动挑最后一条'],['count_review','count_post','permission','同原截点/测量向量和准确批准，当前目标再核'],
 ['notice','ship','permission','通知许可与当前实物/质量共同核，批准不代出库'],['ship','consignment','reference','一实际发货承接一次，不再扣库存'],['consignment','event_record','evidence','真实运输事件原件，不把路线当实际'],['event_record','event_admit','permission','缺签署先待核，固定评估通过才采用'],['notice','notice_change','history','原未发/关闭剩余承接新通知，保旧实发'],['notice','piece_ship','conditional','独立件发货替代路径，不与普通路径再发一次'],['attribution','piece_ship','reference','仅实际需要时补原量知识，不是件发货全部必经'],['event_admit','event_revoke','history','下游真实已处置才撤采用，原事件保留'],['consignment','trip_decision','permission','未开始证据或完整关闭义务，各核各自条件'],['event_admit','freight','reference','真实运输分量是核费依据，不按状态自动收费'],['freight','apply_expense','economic','完整正负核费组作为一侧真实来源'],['expense','apply_expense','economic','真实已过账费用为另一侧来源，不与核费互代'],
].map(([from,to,type,label],i)=>({id:'warehouse-facts-edge-'+(i+1),number:i+1,from,to,type,label,diagram:warehouseFactsNodes.find(n=>n.id===from).diagram}));
const scenes=[
 ['planned','receipt','正常计划暂收','本例真实物量已隔离登记；采购确认、质量和价格仍各自负责。',['receive']],
 ['unplanned','receipt','受准例外实收','没有真实采购来源时按例外据实登记；不伪采购行或抹掉原例外履历。',['receive','bind']],
 ['partial_binding','receipt','原实收部分补认','只有有据份额绑定，剩余继续待核；不能将一整行量复制给每个来源。',['bind','confirm']],
 ['missing_price','receipt','确认份额仍待补价','确认不再入库；父范围与子范围覆盖只计一次，不默认继承父价。',['confirm','price']],
 ['weight_unknown','receipt','真实未称重','重量未知，不补0；物量单位、质量与商业价款各自核。',['receive']],
 ['duplicate_occurrence','receipt','同一次交接换键仍防重','稳定供方交接明细及原实际发生核全；请求键、数量和文件行号都不构成新到货。',['receive']],
 ['receipt_unknown','receipt','原暂收提交结果未知','保原输入、原键和原回执，只读核对；不因现场已见物再入一次库存。',['receive']],
 ['staged','stock','暂存领用与真实受领','真实受领人承责后进入保管；未来生产或维修实际使用另记，不先当已经耗用。',['reserve','issue','custody']],
 ['direct_missing_report','stock','直接耗用缺真实报告','此路径拒绝且明示缺项；可明确选择暂存或先准备真实报工，不静默造零产出报告。',['issue']],
 ['residual_return','stock','现场余料真实返库','直接余料没有员工保管节点时不造一个；真实返库才入库存，仍受限待质量另核。',['issue','return']],
 ['negative_free','stock','已知负可用量','完整但超占是冲突，不截0；准确未履行份额可按原规则释放，未知累计不能释放。',['availability','reserve','release']],
 ['custody_reverse','stock','交接仅部分尚可逆','已经消耗、返库、再转或实发部分不回撤；真实双边确认和当前用途仍核。',['custody','reverse_custody']],
 ['move_zero','stock','零原量预约的移位边界','不把尚未开放的零原量预约跨位转移显示成一个原子操作；受准释放、移动与新预约分别负责。',['move','release','reserve']],
 ['stock_unknown','stock','原领退提交结果未知','只按原尝试取证，不换键再发料或返库；保已发生但尚未确认的现场事实。',['issue','return']],
 ['lagging','count','投影截点落后','先追赶到同一截点，不能将陈旧投影直接判盘亏。',['count_open']],
 ['missing','count','必要基线缺项','缺行和不可得不是0；不完整时停止正式差异判断。',['count_open','observe']],
 ['drift','count','同截点仅投影漂移','沿投影维护职责核对并追赶，不产生实物盘盈盘亏、收发或成本事实。',['count_open']],
 ['observed_vector','count','有据折回盘点原截点','本例原账8、领2后测5、净移动−2，折回7、差−1；当前6应用同差后为5。',['observe','count_review','count_post']],
 ['discovery','count','有据发现并非直接盘盈','完整核原维度不存在及真实来源；现场余料、员工保管或供应商在手不直接当新仓库库存。',['observe','count_review']],
 ['unknown_vector','count','测量向量尚未齐','真实观察可以待核，缺移动依据不默认0，不批准正式差额。',['observe','recount','count_review']],
 ['count_unknown','count','原过账提交结果未知','保原固定截点、观察选择和批准，查询原结果；不重开盘点或重复调账。',['count_post']],
 ['partial_shipment','delivery','分批实发与未发剩余','通知批准100、已发60与剩40是本例；未发不等已经关闭，运输不再次出库。',['notice','ship','consignment']],
 ['piece_zero','delivery','独立件有真实零原量','原量已知0仍有实际件效力；未知原量不是0，重量、价格和成本也不因此为0。',['piece_ship','attribution']],
 ['notice_reopen','delivery','从手工关闭剩余承接新通知','本例原100发60关40，承接20到新通知；原关闭只余20可再承接，不将旧通知回加40。',['notice','notice_change']],
 ['transport_pending','delivery','原件已记，签署采用待核','一站卸货或声明不等客户实收；拒收、短少和退回仓库分开，不补签另一方。',['event_record','event_admit']],
 ['weight_capacity_unknown','delivery','在车一分量重量未知','整车载重判断仍未知，不用已知分量求和宣称未超载，也不按整件比例猜部分卸货重量。',['event_record','event_admit']],
 ['freight_net','delivery','正负核费组净额采用','本例费用150与抵扣50整组净100；不能只用正项，也不能将撤回抵扣当普通减费。',['freight','expense','apply_expense']],
 ['delivery_unknown','delivery','原实发或采用提交未知','沿原键、原事件和准确回执核对；费用关联或通知失败不重发货、重签收。',['ship','event_admit','apply_expense']],
];
export const warehouseFactsScenes=scenes.map(([id,diagram,title,text,focus])=>({id,diagram,title,text,focus}));
export function warehouseFactsCountAtCutoff({baseline,measured,movement,current,movementKnown}){if(movementKnown!==true||![baseline,measured,movement,current].every(v=>typeof v==='string'&&/^-?\d+$/.test(v)))return null;const b=BigInt(baseline),m=BigInt(measured),v=BigInt(movement),c=BigInt(current),at=m-v,delta=at-b;return {atCutoff:at.toString(),delta:delta.toString(),currentAfter:(c+delta).toString()};}
export function warehouseFactsScene(id='planned'){const row=warehouseFactsScenes.find(s=>s.id===id)||warehouseFactsScenes[0];return {...row,focus:[...row.focus],prototypeOnly:true,independentSnapshot:true,actualResultRead:false,actualStock:null,actualPrice:null,actualPayment:null,originalAttemptKey:null,commandsExecuted:[],countExample:row.id==='observed_vector'?warehouseFactsCountAtCutoff({baseline:'8',measured:'5',movement:'-2',current:'6',movementKnown:true}):null};}
const same=(a,b)=>a?.path===b?.path&&a?.sha256===b?.sha256&&(a?.pointer||'')===(b?.pointer||'');
export function warehouseFactsBaseline(product){return product?.model?.version===pins.modelSource.version&&same(product.model,pins.modelSource)&&same(product?.source?.product,pins.productSource);}
export function warehouseFactsReference(product,unit){const r=pins.references.find(r=>r.unit===unit);if(!r||!warehouseFactsBaseline(product))return null;const a=product.actions?.find(a=>a.unit===r.unit&&a.av===r.av&&a.code===r.code&&a.caller===r.caller&&same(a.source,r.source)&&same(a.detail?.canonicalResponseSchema,r.responseSource)&&a.detail?.canonicalResponseSchema?.uri===r.responseSource.uri&&(a.detail?.actualBusinessResultProjectionSchemaUri??null)===r.declaredBusinessResultUri&&(a.detail?.nativeResultProjectionSchemaUri??null)===r.declaredNativeResultUri),pg=product.pages?.find(p=>p.pageId===r.pageId),binding=pg?.actualActions?.find(a=>a.unit===r.unit&&a.av===r.av&&a.command===r.code&&a.caller===r.caller&&same(a.selectedPosition,r.selectedPosition)&&Boolean(a.exposedAsButton)===r.exposedAsButton);return a&&binding?r:null;}
export function warehouseFactsNavigate(product,unit,onNavigate){const r=warehouseFactsReference(product,unit);if(!r||!r.exposedAsButton||!r.caller.startsWith('interactive_'))return false;onNavigate?.('workspace',r.pageId);return true;}
export function warehouseFactsOpenSource(product,unit,kind,source){const r=warehouseFactsReference(product,unit);if(!r)return false;source?.({title:r.title+(kind==='result'?' · 原业务结果定义':kind==='response'?' · 一次命令回执定义':' · 准确职责采用'),reference:kind==='result'?r.rootSource:kind==='response'?r.responseSource:r.source,content:{definitionOnly:true,unit:r.unit,av:r.av,code:r.code,category:r.category,actualResultRead:false}});return true;}
export function warehouseFactsTableNavigate(product,name,onNavigate){if(!warehouseFactsBaseline(product)||!pins.tables.some(t=>t.name===name))return false;onNavigate?.('database',name);return true;}
export function warehouseFactsReturnReusable(product){return pins.references.filter(r=>r.category==='return_reuse').every(r=>warehouseFactsReference(product,r.unit));}
// Normal-flow connector cells occupy the sibling gap; no overlay can imply a false edge.
export function warehouseFactsTrackGeometry(count,{width=260,height=300,gap=104,vertical=false}={}){return {nodes:Array.from({length:count},(_,i)=>vertical?{left:0,right:width,top:i*(height+gap),bottom:i*(height+gap)+height}:{left:i*(width+gap),right:i*(width+gap)+width,top:0,bottom:height}),connectors:Array.from({length:Math.max(0,count-1)},(_,i)=>vertical?{left:width/2,right:width/2,top:i*(height+gap)+height+12,bottom:(i+1)*(height+gap)-12}:{left:i*(width+gap)+width+12,right:(i+1)*(width+gap)-12,top:height/2,bottom:height/2})};}
