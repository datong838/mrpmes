const root='docs/system/新MES系统设计/';
export const aiUsageReportSources={ingestion:{path:root+'379-U24D2AI内部三协议接收确认与更正版本设计.md',sha256:'4a892044a3f4f3c60df09317db76dee9e2fec095cea998aa9da8847c6a1d0a93'},coverage:{path:root+'380-U24AI账单官方行归属覆盖与归一分块来源设计.md',sha256:'8853a29b7657c96568fa2a7c5eb833a9fffe03a6e74b3431319150d0b5de626c'},adoption:{path:root+'382-U24AI三内部协议模型116来源准入与原确认联合设计.md',sha256:'a9ccdd74e3ff34c86e9d84b4ef34957e07c31e3e14ebab73386a6fd9a787ac9b'},pricing:{path:root+'347-U24D3工资计算与AI价格快照嵌套语义设计.md',sha256:'9a777644334bd04accb20600e7d86d167c1a613cd0e8df3dead5011ace656361'},report:{path:root+'462-U24二十二输出154列现代粒度公式与来源统一设计.md',sha256:'ea4cba1b6b837f1988bf8b8a1c4e4fcb04a77f6926ee03224bd87f6b95875cb3'}};
export const aiUsageReportViews=[
 {id:'requests',label:'回答、引用与请求',variants:[['one','一次实际请求'],['retry','另一次真实重试已发生'],['unknown','原请求结果未知']]},
 {id:'projection',label:'观察与当前投影',variants:[['cumulative','累计终值100→120'],['delta','连续增量60＋40'],['corrected','原序号40更正为50'],['gap','增量序列有缺口']]},
 {id:'costs',label:'三类费用与完整性',variants:[['complete','用量、价格及独立账单齐'],['no_price','已知用量与账单，缺价格'],['no_usage','已知账单，缺用量'],['no_invoice','用量与估算齐，账单未到']]},
 {id:'invoice',label:'官方行与覆盖',variants:[['account','账户期总覆盖明细'],['request','请求明细单独读取'],['credit_revision','贷项0.5全量更正为0.7'],['negative','收费2、贷项3'],['reassigned','官方行由A归属更正到B']]}
];
const record=(id,label,value,role,note,source,section)=>({id,label,value,role,note,source,section});
export function aiUsageReportExample(view,variant,citations=3){
 const spec=aiUsageReportViews.find(v=>v.id===view);
 if(!spec||!spec.variants.some(v=>v[0]===variant)||![1,3,5].includes(citations))return {valid:false,rows:[],cards:[],axes:null,formalEffect:false};
 let rows=[],cards=[],axes=null,formula='',note='',assumption='',ledger={};
 if(view==='requests'){
  const retry=variant==='retry',unknown=variant==='unknown';
  rows=[record('citations','回答A的引用',citations+'条','不计Token','引用是回答的证据，引用多少条都不复制一次请求用量；知识引用与业务事实引用还须各自当前读权。','report','citation'),record('requestA','实际请求A',unknown?'结果未知':'输入1000 / 其中缓存200 / 输出300',unknown?'不补0':'每实际请求只计一次',unknown?'本例没有完整用量证据。原请求结果未知不证明免费或没发生，也不授权自动再发。':'本例输入包含缓存、输出包含推理由固定adapter已明确；缓存不是额外200输入，输出也不再加推理子集。','ingestion','request_projection')];
  if(retry)rows.push(record('requestB','另一实际请求B','输入100 / 其中缓存0 / 输出30','另一真实调用单独计一次','这是显式另一次实际请求，不是对原入站包重投、原确认重放或增加引用；只说明已有事实，不提供重发按钮。','ingestion','request_projection'));
  ledger={requestCount:retry?2:1,input:unknown?null:retry?'1100':'1000',cached:unknown?null:'200',output:unknown?null:retry?'330':'300',citationCount:citations};
  cards=[['不同实际请求',String(ledger.requestCount)],['输入Token',ledger.input],['其中缓存输入',ledger.cached],['输出Token',ledger.output]];
  formula=unknown?'原请求未知 → 用量未知，不重发':'引用'+citations+'条；输入'+ledger.input+'（已含缓存'+ledger.cached+'）/ 输出'+ledger.output;
  note='引用、回答、工具步骤和实际请求是不同粒度；工具执行结果未知也不能当没有执行。这里没有任何真实模型请求或工具执行。';assumption='1000/200/300及另一请求100/0/30为独立合成阅读值，不来自当前会话账单。未知分支同时假定尚无完整用量；真实调用状态与用量完整性须分别核。';
 }
 if(view==='projection'){
  const cumulative=variant==='cumulative',corrected=variant==='corrected',gap=variant==='gap';
  rows=cumulative?[record('old','原累计观察','100','历史保留，不参与相加','原累计观察100保留；不是一笔额外的实际请求。','ingestion','usage_event'),record('final','确证终结累计观察','120','本例当前选中','只有受准adapter证明完整覆盖和终结，才取当前终值120；不是取MAX猜终结或修复重置。','ingestion','request_projection')]:[record('first','原序号1','60','本例当前有效版','增量流须有完整连续性、起点和终结证据；本例只解释两个序号。','ingestion','usage_event'),record('second','原序号2首版','40',corrected?'历史保留，已被替代':gap?'记录保留，序列尚缺证':'本例当前有效版',corrected?'同一原序号的首版40保留，不与更正后的50相加。':'仅有两个数不能证明序列连续；缺口必须按完整来源核，不补0。','ingestion','usage_event')];
  if(corrected)rows.push(record('corrected','原序号2后继版','50','本例当前选中','同流/序号/模式的有据后继版50替代40；不修改序号来绕过前链，也不按最大值选当前。','ingestion','request_projection'));
  if(gap)rows.push(record('missing','源目录要求的原序号3',null,'来源缺项，不补0','本例明确终结目录要求序号1—3，第三序号尚未收到；已有60和40不能当完整终值。','ingestion','usage_event'));
  const total=gap?null:cumulative?'120':corrected?'110':'100';ledger={currentInput:total};cards=[['当前归一输入Token',total],['实际请求数','1'],['历史记录是否保留','保留']];formula=gap?'连续性缺证 → 归一输入未知':cumulative?'累计100、120 → 只取确证终值120':corrected?'60 + 当前50 = 110；原40不再相加':'60 + 40 = 100';note='当前头须绑定来源版本与完整基准；旧投影保历史，来源水位变化时不能以旧complete值冒当前。';assumption='100→120沿379原累计例；60/40及40更正50为本地合成说明，仅针对输入指标，不证明缓存、输出、价格或账单齐全。';
 }
 if(view==='costs'){
  const usage=variant!=='no_usage',price=usage&&variant!=='no_price',invoice=variant!=='no_invoice';
  axes={usage:usage?'complete':'incomplete',estimate:price?'complete':'incomplete',invoice:invoice?'complete':'incomplete'};
  rows=[record('estimated','按缓存分量估算',price?'1.7000 USD':null,'估算',price?'仅输入指标：(0.8M÷1M)×2＋(0.2M÷1M)×0.5＝1.7；固定示例价，不是最新报价。':'价格或用量缺项，估算未知；不能填0或让实际账单冒估算。','pricing','invoice_reference_cost'),record('reference','全部输入非缓存参照',price?'2.0000 USD':null,'参考',price?'1M全部按示例非缓存价2/1M估计，忽略缓存折扣；不是再加到估算或官方费用上。':'全部输入、原价或适用依据不齐，非缓存参照未知。','pricing','invoice_reference_cost'),record('invoice','独立官方账单',invoice?'2.0000 USD':null,'实际账单证据示例',invoice?'本例额外假定独立请求级官方费用2已具完整来源，与估算/参照分别列；它不证明已经付款。':'账单尚未到是未知，不是已确认免费；仅本地0行不能证明实际费用0。','coverage','invoice_reference_cost')];
  cards=[['用量来源',usage?'本例已齐':'未知 / 缺测'],['输入Token',usage?'1000000':null],['其中缓存输入',usage?'200000':null]];
  formula='估算、非缓存参照、官方账单分别读，不相加';note='三个完整性轴各自判断：缺价仍可有实测用量与官方账单；缺用量也可有具证账单。此处没有把缺项写成不适用或0。';assumption='1M/0.2M、2与0.5每百万输入及1.7/2沿347/379原设计例。仅输入指标，不含输出收费、不含汇换；独立账单2是明确合成附加条件，非当前价格或用户实际费用。';ledger={estimate:price?'1.7000':null,reference:price?'2.0000':null,invoice:invoice?'2.0000':null};
 }
 if(view==='invoice'){
  if(['account','request'].includes(variant)){
   const account=variant==='account';rows=[record('period','账户官方期总','10.00 USD',account?'本视图选中':'只作对账，不进入本请求','原覆盖依据明确期总10包含请求A明细2；日期相同或金额凑平本身不证明覆盖。','coverage','invoice_reference_cost'),record('detail','请求A官方明细','2.00 USD',account?'被期总覆盖，不重复加':'本请求视图选中','账户总与请求详情是两套具名视图。剩余8不能按Token平均分给其它请求，也不等未付款。','coverage','invoice_reference_cost')];cards=[['本视图费用',account?'10.00 USD':'2.00 USD'],['视图口径',account?'账户期总':'请求A明细']];formula=account?'账户总 = 10，不是10 + 2':'请求A = 2；不与账户10合成12';ledger={selected:account?'10.00':'2.00'};
  }else if(variant==='credit_revision'){
   rows=[record('charge','原收费官方行','2.00 USD','当前有效','收费根与调整根是不同原行，原收费2不会被贷项替代。','coverage','invoice_reference_cost'),record('creditOld','贷项官方行首版','0.50 USD','历史保留，不参与当前相加','同一贷项全量后继为0.7，不同时减0.5和0.7。','coverage','invoice_reference_cost'),record('creditCurrent','同贷项后继版','0.70 USD','当前有效，负效力','保同一贷项根、原金融调整目标与真实前链；不是再开第二笔贷项。','coverage','invoice_reference_cost')];cards=[['本例净账单','1.30 USD']];formula='2 − 当前贷项0.7 = 1.3';ledger={selected:'1.30'};
  }else if(variant==='negative'){
   rows=[record('charge','原收费','2.00 USD','正效力','仅独立官方行当前版计入。','ingestion','invoice_reference_cost'),record('credit','真实贷项','3.00 USD','负效力','贷项3大于收费2，净账单可为−1；不能裁0，更不证明银行已经退款到账。','ingestion','invoice_reference_cost')];cards=[['有符号净账单','-1.00 USD']];formula='2 − 3 = −1；保负净额';ledger={selected:'-1.00'};
  }else{
   rows=[record('old','原请求A的历史归属','2.00 USD','历史保留，当前不再含本行','本官方行已确证重归属到B；A仍可看历史，但不能由本行转出推定A所有费用为0。','coverage','request_projection'),record('current','当前请求B归属','2.00 USD','同官方根只计一次','当前归属更正为B，原根/金额保留；影响集和覆盖基准须整体失效或重建，不能A/B各加2。','coverage','invoice_reference_cost')];cards=[['本官方行当前总效力','2.00 USD'],['当前归属','请求B'],['请求A其它费用','尚未读取']];formula='同一官方行2仅当前归属B生效';ledger={selected:'2.00'};
  }
  note='官方行当前版、覆盖基准和请求水位必须匹配；accepted只证明本地入站，不证明账单完整、银行付款或退款。';assumption='金额及覆盖/贷项/重归属沿379/380原设计例，独立于其它标签页的Token和价格算例；不是实际供应商账单。';
 }
 if(['costs','invoice'].includes(view))assumption+=' USD仅为本合成例的币种选择，不代真实provider原币，不跨币合计。';
 return {valid:true,view,variant,citations,rows,cards,axes,formula,note,assumption,ledger,prototypeOnly:true,formalEffect:false};
}
