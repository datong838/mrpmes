import pins from './procurement-receipt-journey-sources.json';
const stable=v=>JSON.stringify(v,(_,x)=>x&&typeof x==='object'&&!Array.isArray(x)?Object.fromEntries(Object.keys(x).sort().map(k=>[k,x[k]])):x);
const n=(id,title,role,text,pages,codes)=>({id,title,role,text,pages,codes});
export const procurementJourneyNodes=[
 n('request','编制需求草稿','申请人','保存用途、原需求及数量；尚未建立正式申请。',['BUY-01'],['purchase.request.createDraft','purchase.request.reviseDraft']),
 n('submit','形成真实申请','申请提交岗','受准转换建立申请和全部行，进入待数量核准。转换许可不代数量批准。',['BUY-01'],['purchase.submitRequestDraft']),
 n('quantity','核准实际需求量','独立数量决定岗','逐行核用途、量纲、竞争承接和参考价；部分核准不冒整单批准。',['BUY-01'],['purchase.approveQuantity']),
 n('draft','组织采购草稿','采购编制岗','多需求合单保每条分配；无需求例外须单独受准，不能用空指针绕过。',['BUY-02'],['purchase.order.createDraft','purchase.order.reviseDraft']),
 n('release','发布真实采购','获授发布岗','每行选报价、其它已批依据或待补价，完整选择纳本次批准；两个岗位入口保独立身份。',['BUY-01','BUY-02'],['purchase.releaseOrder']),
 n('inquiry','形成询价与邀请','采购询价岗','固定真实询价行及供应商邀请。形成询价不表示已经向外发送邮件。',['BUY-01'],['purchase.issueInquiry']),
 n('quote','登记供应商原来价','报价登记岗','保原件、条款、来源及数量时间窗；初版尚未商业批准。',['BUY-01'],['supplier.registerQuotation']),
 n('review','独立审核可采用版','商业审核岗','明确批准或拒绝准确修订。拒绝新价时保旧有效许可。',['BUY-01'],['supplier.reviewQuotation']),
 n('append','追加新来价','报价登记岗','追加修订及来源，原现行许可保持；新来价不自动成为采购价。',['BUY-01'],['supplier.appendQuotationRevision']),
 n('revoke','撤回现行报价许可','获授商业决定岗','只阻未来新采用，原已成立采购与历史收货按原合同解释。',['BUY-01'],['supplier.revokeQuotation']),
 n('adopt','既有采购的未来变价','获授采购采用岗','价档基数与获准未来范围分开；新商业版不追改已收部分。',['BUY-01'],['purchase.adoptSupplierQuotation']),
 n('temporary','登记真实暂收','仓库暂收岗','实物交接与隔离库存一次登记；待检、缺价和真实未测重量分别保留。',['WH-01'],['receipt.registerTemporary']),
 n('actual','确认本次实收份额','收货复核岗','引用原暂收与采购数量版；不再入同量库存，父剩余和子份额不双算。',['WH-01'],['receipt.confirmActual']),
 n('unplanned','授权无计划收货','受准例外收货岗','核真实例外和交接。已有实际事实不因补手续再收一次。',['WH-01'],['receipt.registerUnplanned']),
 n('source','补认已批采购来源','采购来源责任岗','认定既有实收的真实采购归属及原量，不重新入库或采购。',['WH-01'],['receipt.bindApprovedPurchaseSource']),
 n('price','确认真实价税份额','获授商业价格岗','逐真实定价范围给价、税、币和舍入；父价继承须有据批准，缺价不填零。',['WH-01'],['receipt.confirmCommercialPrice']),
 n('settlement','形成准确结算来源','结算责任岗','按真实来源的可计费净分量及固定价税建立债务；发票、付款和核销仍各自办理。',['FIN-01'],['settlement.confirmSources'])
];
export const procurementJourneyTracks=[
 {id:'commitment',title:'需求怎样成为采购承诺',role:'申请／数量决定／采购发布',nodes:['request','submit','quantity','draft','release'],labels:['受准转换，不代数量批准','完整原行交数量决定','需求分配；受准例外另核','完整选择与独立发布批准']},
 {id:'quotation',title:'报价怎样获得采用资格',role:'可选商业来源；不是所有采购必经',nodes:['inquiry','quote','review'],labels:['受邀来价按原邀请；主动来价另核来历','原件及固定修订交独立决定']},
 {id:'physical',title:'实物怎样被确认一次',role:'原量／隔离／确认份额',nodes:['temporary','actual'],labels:['引用原暂收；同量确认不再次入库']}
];
export const procurementJourneyBranches=[
 {from:'quote',to:'append',kind:'追加修订',label:'新来价另存，原许可不自动切换'},
 {from:'review',to:'revoke',kind:'独立撤权',label:'真实现行许可撤回；历史采购不自动取消'},
 {from:'review',to:'release',kind:'条件引用',label:'仅逐行选择报价时，核真实批准范围和当前许可'},
 {from:'review',to:'adopt',kind:'未来商业采用',label:'仅既有采购的获准未履约范围'},
 {from:'release',to:'temporary',kind:'采购来源',label:'真实到货时核来源、原量和交接证据；发布不等收到'},
 {from:'unplanned',to:'source',kind:'既有事实补认',label:'有据授权的原收货补采购归属，不重收'},
 {from:'actual',to:'price',kind:'独立商业确认',label:'真实已收定价份额与当前头；缺价可以待补'},
 {from:'actual',to:'settlement',kind:'可计费来源',label:'按本次实际来源及完整价税/接受条件核准，不把实收即视作应付'},
 {from:'price',to:'settlement',kind:'固定价税依据',label:'结算仍核真实净量与已计费全集；补价不自动付款'}
];
export const procurementJourneyScenes=[['normal','各责任正常承接'],['request_partial','申请仅部分核准'],['pending_price','真实收货仍待补价'],['appended','新来价待审，旧许可仍在'],['rejected','拒绝新价，保旧许可'],['revoked','撤回许可，历史保留'],['future_price','按100入档，只改未来20'],['unplanned','无计划授权与后补来源'],['unmeasured','重量真实未测'],['partial_confirmation','暂收100，仅确认40'],['source_pending','来源不齐，保持待核'],['unknown','采购结果未知']];
export function procurementJourneyMatches(product){return stable(product?.model)===stable(pins.modelSource)&&pins.bindings.every(p=>{const a=product.actions?.find(x=>x.unit===p.unit),entry=product.entries?.find(x=>x.unitKey===p.unit),pa=product.pages?.find(x=>x.pageId===p.pageId)?.actualActions?.find(x=>x.unit===p.unit);return a?.av===p.av&&a?.code===p.code&&a?.caller===p.caller&&entry?.pageId===p.pageId&&stable(a.source)===stable(p.source)&&stable(a.detail)===stable(p.detail)&&stable(pa)===stable(p.pageAction)});}
export function procurementJourneyAnchors(id){const n=procurementJourneyNodes.find(x=>x.id===id);return n?pins.bindings.filter(p=>n.pages.includes(p.pageId)&&n.codes.includes(p.code)):[];}
export function procurementJourneyReading(id){const scene=procurementJourneyScenes.some(x=>x[0]===id)?id:'normal';const base={scene,actualExecutionQualified:null,actualBusinessCalls:0,syntheticOnly:true,focus:['request','release','temporary'],heading:'职责成立以后，仍由下一责任方独立办理',text:'本图没有真实申请、采购、收货、报价或结算结果。正常路线仅解释责任连接，不执行任何命令。',facts:[]};const cuts={
 request_partial:{focus:['quantity','draft'],heading:'部分行核准，不等整单批准',text:'已核行、未核行及原需求承接分别保留；不能用部分核准头承接所有需求。',facts:['核准价是参考依据，正式商业成交另核','已买补登记有实际来源，不再采购']},
 pending_price:{focus:['temporary','price','settlement'],heading:'货已真实接收，价格仍待确认',text:'缺价不把实际发生抹去，也不把未知价格填零。隔离、数量、来源、商业和质量各自待办。',facts:['待补价的商业版不冒已确认','仓管不默认取得价格原件及商业批准权限']},
 appended:{focus:['quote','append','review'],heading:'新来价已经另存，现行许可仍是旧版',text:'追加只增报价修订及范围，不自动推进现行许可头。采用须真正的新独立决定。',facts:['最新修订与现行许可是两种进度']},
 rejected:{focus:['review'],heading:'拒绝新来价，原有效许可保持',text:'新修订拒绝不撤回旧版许可；不把“有更新”解释为所有旧价失效。',facts:[]},
 revoked:{focus:['revoke','adopt','release'],heading:'未来新采用受限，原历史不被重写',text:'当前许可撤回不自动改原采购承诺、已收商业版或已结行。重谈未履约另有范围与批准。',facts:[]},
 future_price:{focus:['adopt','price'],heading:'档位可按100判断，新价只作用未来20',text:'独立教学：采购100、已收80、未来20。价档基数100与未来作用20分别保存；历史80不随新报价重价。',facts:['本例100/80/20不是实际数量','已收缺价或纠正走真实收货定价范围，不能借未来变价绕期间']},
 unplanned:{focus:['unplanned','source'],heading:'例外先核真实授权，补来源不重收',text:'真实无计划收货和后补采购归属各自有据；空采购指针不是自动例外，不能再开一次采购或库存效力。',facts:[]},
 unmeasured:{focus:['temporary'],heading:'真实未测重量保留未知',text:'现代暂收允许有原因和证据的未测重量为空；实际测得零与未测不同。企业具名政策仍可要求必须称重。',facts:['不能沿旧必填描述强迫补零']},
 partial_confirmation:{focus:['temporary','actual','price'],heading:'暂收100，确认40，库存仍只计原100',text:'独立教学：确认建立真实40份额，父剩余60和子40只计100；不再加40库存，父价不默认复制。',facts:['本例只讲分量责任，未建立真实定价范围','同范围替代价与祖先价继承保不同出处']},
 source_pending:{focus:['draft','source','settlement'],heading:'缺源、截断、权限不足都不能冒完整',text:'保原事实和待核责任，不猜供应商原件、来源行、价格或真实零值。未可比报价不能按字符串排“最低价”。',facts:[]},
 unknown:{focus:['release'],heading:'原采购尝试仍未知，只沿原键核对',text:'超时、处理中或未查到都不证明没执行。本例只读教学计数不访问真实回执，不换键再采购或入库。',facts:['本例固定教学标识：DEMO-PROCUREMENT-JOURNEY-UNKNOWN-A']}
 };return {...base,...cuts[scene]};}
