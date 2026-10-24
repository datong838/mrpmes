// 方案54的原教学例；不是业务DTO，也不与工作区DEMO对象绑定。
const base='docs/system/新MES系统设计/';
export const orderStorySources={
 example:{path:base+'54-全链路设计算例与异常结果推演.md',sha256:'12aea26959454367de83068c0e57aefc805b09a294a2dbb266516091ed34ff34'},
 chain:{path:base+'03-端到端业务链与统一动作契约.md',sha256:'fe68dffb8cb71d307976c467c32220d3b39cb7c57405ef7c30794b80e3f72eaa'},
 production:{path:base+'全波次设计附件/U25整轮审查/domainReview515/P2-生产现场质量63/生产计划现场质量63入口详细设计收口515.md',sha256:'cfe54dfc5139828a6f21a587538fcc1b9be9f4b483295f024d143c1bcccc52ef'},
 finance:{path:base+'全波次设计附件/U25整轮审查/financeRoles514/P1-结算票据日息端云岗位/19入口端云事件与FIN岗位联合设计514.md',sha256:'043cb18b2519e1a84491577b736ecd72ea7f8d38fe22b562dcff764a189b682e'}
};
export const orderStoryCases=[['normal','正常与分批完成'],['revision','R2发布，原订单仍用R1'],['unknown','首批发运结果未知'],['delete_rejected','已发600，直接删报工被拒绝'],['ai_off','AI不可用，人工链继续']];
export const orderStorySteps=[
 {id:'order',title:'订单与固定工程版',quantity:'1000件 · R1',pages:['SAL-03','ENG-02'],example:'U4-S01 / S02',authority:'chain',input:'订单1000件，分批承诺600/400；已批准工程R1、价格P1、检验Q1和政策B1。',check:'订单确认、商业条件与工程发布分责；R2后来发布不自动改原订单或在制。',output:'交给计划的是需求与固定版本，不是1000件现货，也不生成应收。',ai:'核对有权客户要求和版本差异，缺证保待核；不替客户确认或工程批准。'},
 {id:'plan',title:'需求释放与现场交接',quantity:'需求分配1000件',pages:['PLN-01','PLN-02','PLN-03','SHOP-01'],example:'U4-S02',authority:'production',input:'已确认订单需求1000件及原工程/客户条件，完整材料、资源与任职来源。',check:'工单发布、冻结仿真、正式采纳与真实开工分别完成；预约不领料，仿真不占正式资源。',output:'本例一次释放1000件需求分配。交给现场真实任务与来源，库存仍未由计划产生。',ai:'解释缺料、资格或资源阻断并比较候选；正式释放与现场开工各自核准。'},
 {id:'report',title:'报工与产出归向',quantity:'1020＝待检1000＋报废处置20',pages:['SHOP-02'],example:'U4-S03',authority:'production',input:'本例同一件维度投入1020、产出1020；实际工序、原量与来源已知。',check:'只在本例采用同维度1:1解释，不当作其它工艺的材料耗用公式；报工草稿不产生库存或劳动事实。',output:'1000件待检、20件进入报废处置归向。报废处置累计不等于当前仍在库或已物理销毁。',ai:'解释主副产、耗用和完成量差异，准备真实证据草稿；不编造现场产出。'},
 {id:'quality',title:'检验与按用途放行',quantity:'放行900 · 隔离100',pages:['QLT-02','QLT-03'],example:'U4-S03',authority:'production',input:'原1000件待检产出、Q1与实际检验结果；报废处置20另追踪。',check:'原值/结果选择/整体判定/处置批准/实际放行分别核；资料齐全不等合格，批准返工不等已返工。',output:'本例放行900、隔离待返工100；900＋100＋20＝1020是产出归向核对，不是三份现货。',ai:'解释缺测或失败与处置候选；不代测量、独立验证或质量放行。'},
 {id:'ship1',title:'首批实际发运',quantity:'发600 · 放行未发剩300',pages:['WH-04','WH-05'],example:'U4-S04 / S07',authority:'chain',input:'本例已放行900件及真实通知/许可、实际拣配和原来源。',check:'通知批准不等发运；当前库存、质量、客户、预约与期间完整核对。通知/签收都不再扣一次库存。',output:'首批实际600。原例放行未发数量900−600＝300，另100件仍隔离；交给物流的是实际发运来源。',ai:'解释发运阻断与原键对账线索；不发物流指令或把unknown判为成功。'},
 {id:'rework',title:'原100件返工再放行',quantity:'300＋100＝400件',pages:['SHOP-01','SHOP-02','QLT-03'],example:'U4-S03 / S04',authority:'production',input:'原隔离100件与有据返工任务，保原批次/原产出来源。',check:'本教学步骤明确假定返工已经真实完成且另经检验放行，不能从处置批准自动跳到这一结果。',output:'放行未发300＋100＝400；合格产出累计1000。返工处理量100单列，不把同100件再加成订单首次产出1100。',ai:'追溯原隔离与返工证据、解释工时/成本新增；不代返工事实或复验。'},
 {id:'ship2',title:'第二批实际发运',quantity:'再发400 · 累计1000',pages:['WH-04','WH-05'],example:'U4-S04',authority:'chain',input:'返工后本例放行未发400，第二批实际任务及当前完整许可。',check:'第二批另核实际来源和当前条件；前一笔成功不授后一笔权，运输签收不重复出库。',output:'第二批实际400。900−600＋100−400＝0；累计实际发运1000，不代表结算、开票或收款已完成。',ai:'核对两批事实与交付承诺差异；不把已交自动解释为结清。'},
 {id:'settle',title:'两批销售结算',quantity:'6000＋4000＝10000元',pages:['FIN-01','FIN-02'],example:'U4-S05',authority:'finance',input:'两个真实交付来源600/400，原价格10元/件及批准结算依据。',check:'原例只核不含税金额；税额另测，不推定税率0。结算、外部发票登记与实际收款各自独立。',output:'本例两份批准结算合计教学应收10000元。交给出纳与核销岗真实债务来源，不发收付款指令。',ai:'解释固定价格/结算来源和缺价，准备对账草稿；不代开票或批准债务。'},
 {id:'receive1',title:'登记首笔已发生收款',quantity:'收6000 · 应收仍10000',pages:['FIN-04'],example:'U4-S05（按现行514拆开登记/核销）',authority:'finance',input:'本例已真实收到首笔6000元，有原银行或现金证据与成功行。',check:'登记真实资金，非向银行发指令；成功行、当前用途和完整消费者预算另核。',output:'收到6000不等已核销。教学应收未核仍10000，本例无其它用途时款项未分配6000。',ai:'解释原款证据/成功行及用途；未知成功部分保未知，不由总额补齐。'},
 {id:'allocate1',title:'首笔独立核销',quantity:'核6000 · 应收剩4000',pages:['FIN-03'],example:'U4-S05',authority:'finance',input:'原真实款6000和已确认债务10000，真实成功行与完整原币预算。',check:'款项可核额度与债务剩余同时核，核销不是付款指令，也不因发票存在跳过。',output:'本例核销6000，教学应收未核4000，原款仍6000且未分配归0；不得删掉原款。',ai:'解释候选分配与冲突，准备核销草稿；不代资金事实或独立批准。'},
 {id:'receive2',title:'登记第二笔已发生收款',quantity:'再收4000 · 应收仍4000',pages:['FIN-04'],example:'U4-S05（按现行514拆开登记/核销）',authority:'finance',input:'第二笔4000元真实到账证据，沿原来源去重，非重复导入第一笔。',check:'独立真实款和成功行，重复请求不生第二事实；当前用途完整再读。',output:'累计实际收款10000，教学应收未核仍4000；第二笔未分配4000，不自动清债。',ai:'核对原来源是否重复、解释两款归属，不通过换键制造新到账。'},
 {id:'allocate2',title:'第二笔独立核销',quantity:'核4000 · 本例未核归0',pages:['FIN-03','FIN-06'],example:'U4-S05',authority:'finance',input:'原第二笔真实款4000、剩余债务4000及当前预算与期间。',check:'足额独立核销后才得到本例未核0；应收结清不自动关闭订单、期间或全部质量/成本责任。',output:'累计核销10000，本例不含税教学应收未核0。原两笔款/两批交付及每个回执保留。',ai:'解释来源闭合与仍未完成的成本、税票或期间责任；AI不可用仍可人工办理。'}
];
export function orderStoryReview(caseId='normal',stepIndex=0){
 const scenario=orderStoryCases.some(([id])=>id===caseId)?caseId:'normal';
 const selected=Number.isInteger(stepIndex)&&stepIndex>=0&&stepIndex<orderStorySteps.length?stepIndex:0;
 const index=scenario==='unknown'?Math.min(selected,4):selected;
 const uncertain=scenario==='unknown'&&index===4;
 const registered=index>=10?10000:index>=8?6000:0,allocated=index>=11?10000:index>=9?6000:0;
 const good=index>=6?0:index>=5?400:index>=4?300:index>=3?900:0;
 return {scenario,selected,index,step:orderStorySteps[selected],state:scenario==='unknown'&&selected>4?'not_started':uncertain?'unknown':'teaching_known',formalEffect:false,
  facts:{order:1000,engineering:'R1',newEngineeringPublished:scenario==='revision'?'R2':null,allocatedDemand:index>=1?1000:0,reported:index>=2?1020:0,pending:index===2?1000:0,isolated:index>=3&&index<5?100:0,scrapCumulative:index>=2?20:0,firstGoodTotal:index>=5?1000:index>=3?900:0,reworkHandled:index>=5?100:0,goodUnshipped:uncertain?null:good,shipped:uncertain?null:index>=6?1000:index>=4?600:0,netReceivable:index>=7?10000:null,registered,allocated,outstanding:index>=7?10000-allocated:null,unallocated:index>=8?registered-allocated:null},
  warning:scenario==='unknown'?(index<4?'正在回看首批发运前的教学截点。本分支将在首批发运处遇到结果未知，不能据此重做。':'首批发运可能已经提交。当前放行未发和累计发运未知；先查原键/原回执，后续步骤尚未推进。'):scenario==='delete_rejected'&&index>=4?'已有600件下游发运，直接删除整份原报工被拒绝；本例余额和原事实不变，纠正须另评估后继。':scenario==='revision'?'R2已发布，但这笔原订单和在制仍引用R1；授权变更应用另行评估，不自动套新版。':scenario==='ai_off'?'AI不可用；来源核对、独立批准和正式业务责任仍可由人工按原链办理。':'',
  arithmetic:[{at:3,label:'检验后',expression:'900',value:900},{at:4,label:'首批后',expression:'900 − 600',value:300},{at:5,label:'返工放行后',expression:'300 ＋ 100',value:400},{at:6,label:'次批后',expression:'400 − 400',value:0}].map(item=>({...item,state:scenario==='unknown'&&item.at===4&&index>=4?'unknown':item.at<=index?'known':'not_started',value:scenario==='unknown'&&item.at===4&&index>=4?null:item.at<=index?item.value:null}))
 };
}
