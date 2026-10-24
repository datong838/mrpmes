// 职责之间的交接、引用和条件；不是执行步骤或场景按钮的先后顺序。
const design = 'docs/system/新MES系统设计/';
const source = (name, section) => ({path: design + name, section});
const edge = (from, to, kind, label) => ({from, to, kind, label});

export const coreJourneyRelations = {
  sales: {
    summary: '需求、报价、订单承诺和真实履约分别成立。报价可独立编制，客户采纳须已有真实目标；变更、关闭和重开只作用原获准范围。',
    groups: [
      {id:'demand',title:'需求与转单',text:'保存客户或备货意图，授权固定需求后按净剩余显式转单；不自动确认订单。',pages:['SAL-01']},
      {id:'commercial',title:'报价与客户采纳',text:'草稿、独立审价、发布与真实客户采纳分开；客户采纳核源容量和目标不可变条款，工艺商业价可独立维护。',pages:['SAL-02']},
      {id:'commitment',title:'订单与分批承诺',text:'真实订单物化、商业条款与逐系列确认分别留据；当前工程、客户、信用和容量条件另核。',pages:['SAL-03','SAL-05']},
      {id:'change',title:'变更与有界余量',text:'申请不改合同；独立批准后应用。暂停、关闭与原关闭腿重开保已履约历史，不恢复旧预约或许可。',pages:['SAL-04']},
      {id:'delivery',title:'履约风险与后继交接',text:'销售跟踪真实履约；仓储实发、财务债务、实际款与核销各有独立事实，不由订单金额代替。',pages:['SAL-06','WH-04','FIN-01']}
    ],
    edges: [
      edge('demand','commitment','handoff','按原需求净剩余转入真实订单；手工订单不强制先有需求建议'),
      edge('commitment','commercial','reference','客户采纳引用真实订单行及固定条款；不是报价先造未来订单'),
      edge('commercial','commitment','reference','已核实的商业版和客户采纳供订单引用，不自动产生承诺'),
      edge('commitment','change','branch','确有变更、暂停或合法余量时按独立批准处理'),
      edge('change','commitment','feedback','应用只改获准范围；有界重开还须当前资格，不复活退役系列'),
      edge('commitment','delivery','handoff','交真实履约责任；通知、承诺或客户采纳不等实发'),
      edge('delivery','change','reference','完整实际履约及下游影响约束可变更、关闭和恢复的原量')
    ],
    sources: [source('全波次设计附件/U25整轮审查/domainReview515/P1-需求订单工程75/需求订单客户工程75入口收口方案515.md','§1—3：销售阶段、真实效力及来源'),source('114-U21订单商业条款与客户报价采纳部分撤销详细设计.md','§1—7：条款、采纳及反向'),source('361-U24D3订单关单重开承诺原量与完整契约设计.md','原量、关闭与重开边界'),source('362-U24D3订单确认变更应用批次原量与退役详细设计.md','确认、变更应用与批次退役'),source('363-U24D3真实发货承诺群组在手物料与完整契约设计.md','真实发货与销售承诺交接')]
  },
  engineering: {
    summary: '规格、路线、BOM、质量四成员共同形成工程包，校验、独立审查和一次发布分责。客户决定及有向替代是有条件支路，新版不自动切换旧在制。',
    groups: [
      {id:'members',title:'四成员编制',text:'固定规格图纸、完整路线、多层BOM和逐工序质量义务；局部图或保存草稿不等完整正式版本。',pages:['ENG-01','ENG-02']},
      {id:'review',title:'组包、校验与独立审查',text:'同版四成员组成完整包；校验可失败或不完整，送审不预填批准，审核人与编制职责分离。',pages:['ENG-02']},
      {id:'publish',title:'正式发布与原映射',text:'当前源、原报告和限定批准重核，四正式修订及完整行映射同事务成立；映射读取不是再发布。',pages:['ENG-02']},
      {id:'customer',title:'客户工程确认',text:'按实际政策冻结可见包、记录原回复、核响应时权源、独立接受真实决定；客户认可不代内部工程批准。',pages:['SAL-05']},
      {id:'change',title:'变更与有向替代',text:'工程切换仅作用完整影响内获准目标；替代按方向、固定版本、用途和范围成立，不合并产品身份。',pages:['ENG-03']}
    ],
    edges: [edge('members','review','handoff','同版四成员及完整依赖交组包与全包检查'),edge('review','publish','condition','完整报告、真实独立批准及当前条件齐才可一次发布'),edge('members','customer','reference','按实际政策冻结真实客户可见目标，不把客户确认列作所有草稿必经'),edge('customer','publish','condition','政策要求的客户义务、条件与当前限制须完整重核'),edge('publish','change','reference','引用真实旧新版和完整影响；不自动替换已释放或在制来源'),edge('change','members','feedback','确需新版本时重新编制与审查；撤回取消不删除已发布事实')],
    sources: [source('225-U21工程整包发布工作流与七映射只读合同同版设计.md','§1—4：四成员、七动作和发布映射'),source('309-U21客户确认工程四操作同版发布与原结果设计.md','§1—6：客户与内部批准分责'),source('403-U22工程计划现场十页当前读取固定版本与实际效力详细设计.md','§1—4：工程页面和旧在制承接'),source('502-订单承诺采购未来价格与工程等价受控发布设计.md','§5—6：替代用途、范围及比例')]
  },
  planning: {
    summary: '真实生产来源先成立，完整输入冻结后才能仿真；准确候选经独立批准及当前重核才正式释放，派工仍须现场核开工条件。余量处置是独立支路，恢复只生新意图。',
    groups: [
      {id:'source',title:'需求与正式生产来源',text:'读取时点齐套，编制全部订单分量或备货来源，整单批准后发布真实工单工序；建议可以部分采用。',pages:['PLN-01']},
      {id:'simulation',title:'完整冻结与候选仿真',text:'工程、资源、人员、材料和现场输入完整冻结，固定算法形成真实候选；缺源、超预算和无解分别保留。',pages:['PLN-02']},
      {id:'release',title:'独立批准与正式释放',text:'批准绑定准确候选；当前来源及用途资格再核后原子形成正式承诺。登记不等已经到切换时点。',pages:['PLN-02']},
      {id:'dispatch',title:'派工、预约与现场交接',text:'读取真实任务及完整预约、材料预留；预留不领料，预约不等空闲，现场另核当前条件才登记开工。',pages:['PLN-03','SHOP-01']},
      {id:'remaining',title:'余量处置与新意图',text:'完整捕获实际发生及可分离未发生量，按批准重排或关闭；过期快照须重捕获，原关闭有界恢复为新意图。',pages:['PLN-04']}
    ],
    edges: [edge('source','simulation','reference','使用真实已发布工单工序、固定工程及全部生产来源'),edge('simulation','release','condition','准确候选、完整报告、限定独立批准和当前来源均须成立'),edge('release','dispatch','handoff','引用原子释放的真实任务、承诺、预约与预留；不重复派工'),edge('dispatch','remaining','reference','完整实际执行和剩余承诺约束可处置范围，不抹在制或已发生事实'),edge('simulation','remaining','condition','重排须另有新真实候选、原余量守恒及批准，不是所有释放后的必经步骤'),edge('remaining','simulation','feedback','有界恢复为新意图后重新冻结、仿真和释放；不复活旧预约或直接开工')],
    sources: [source('全波次设计附件/U25整轮审查/domainReview515/P2-生产现场质量63/生产计划现场质量63入口详细设计收口515.md','§2—5、10—11：计划来源与现行职责'),source('119-U21排程真实输入冻结仿真来源与候选分配详细设计.md','§2—6、8：冻结及候选'),source('120-U21正式派工材料预约现场开工与实际占用闭环设计.md','§1—6、8—9：正式承诺及现场交接'),source('122-U21排程变更余量关闭与受控重开详细设计.md','§1—6：余量、关闭与新意图回环')]
  },
  production: {
    summary: '实际执行与占用、正式报工及纠正是相互引用的职责轴，结束执行不等报工、清机或发工资。人工和自动沿各自真实来源，只产生一次领域效力。',
    groups: [
      {id:'execution',title:'现场执行与当前占用',text:'读取已发任务，核真实开工、阶段与结束；观察和清占用各自有据，未知不当空闲。',pages:['SHOP-01','SHOP-03']},
      {id:'report',title:'报工草稿与真实来源',text:'固定产出、耗用、执行、去向和劳动资料；人工草稿与受准自动事件分别核，来源准入不等正式报工。',pages:['SHOP-02']},
      {id:'facts',title:'一次报工、多轴事实',text:'真实产出、库存、完成、来源归属、劳动和质量分别解释。直接领料、既有保管和现场余料按实际路线，不重复计耗用。',pages:['SHOP-02']},
      {id:'correction',title:'原报告与有据纠正',text:'定位原报告、控制版及完整影响；全反向替代、局部调整、仅劳动按本次真实意图区分，保原历史。',pages:['SHOP-02']},
      {id:'successors',title:'独立后继责任',text:'工资、成本、质量及计划依据原事实另办；报工或纠正回执不证明工资已改、款已退或旧派工恢复。',pages:['HR-02','FIN-05','QLT-03','PLN-04']}
    ],
    edges: [edge('execution','report','reference','按本次真实执行和人员材料来源编制；执行结束本身不生成报工'),edge('report','facts','condition','完整同版来源、当前准入与必要独立批准齐才正式提交'),edge('facts','correction','branch','确有误记时定位原范围和真实剩余影响，不能另报一遍覆盖原事实'),edge('correction','facts','feedback','纠正追加独立物理事件及新正报告，或仅劳动调整；不造负报告或重复耗用'),edge('facts','successors','handoff','实际完成和劳动等各轴结果交原领域，不自动发布成本或工资'),edge('correction','successors','handoff','后继按真实纠正范围独立处理，保已支付、已耗用等历史')],
    sources: [source('全波次设计附件/U25整轮审查/domainReview515/P2-生产现场质量63/生产计划现场质量63入口详细设计收口515.md','§2—5：执行、占用与报工'),source('全波次设计附件/U25整轮审查/production449/生产人工自动与三模式更正完整采用程序.md','§1—7：人工自动、三耗料及三更正'),source('120-U21正式派工材料预约现场开工与实际占用闭环设计.md','§1—10：现场实际占用'),source('205-U21物理报工独立纠正事件与真实反向份额设计.md','§1—6：原物理报告与真实反向；现行完整采用沿449')]
  },
  quality: {
    summary: '质量方案、真实样件测量、原值判定、用途许可与下游实物分别负责；免检和客诉是独立支路，不把全部检验都显示成合格。未知只核原尝试，不重新测量绕过。',
    groups: [
      {id:'plan',title:'固定方案与检验任务',text:'标准、方法、工序及逐来源质量义务有准确版本；正式任务出生不证明已经采样或合格。',pages:['QLT-01']},
      {id:'measurement',title:'真实样件与原值选择',text:'真实采集、保管、尝试预留、实际开始及逐件效果分开；原值、缺测、不适用与逐用途选择不互相冒充。',pages:['QLT-02']},
      {id:'permission',title:'独立处置与用途许可',text:'不合格处置、普通放行、免检额度及必要件权利各核真实依据；限制保已用历史，不自动返库。',pages:['QLT-03']},
      {id:'use',title:'下游实际使用',text:'质量准备报告不执行业务；实际领用、耗用与发货按准确目标核当前质量和真实物量。件许可本身不搬库存。',pages:['WH-02','SHOP-02','WH-04']},
      {id:'complaint',title:'客诉与独立效果验证',text:'原交付及检验追溯到真实客诉，原措施完成后由独立人验证；无法定论不当有效，全部关闭义务另核。',pages:['QLT-04']}
    ],
    edges: [edge('plan','measurement','reference','本检验固定方案与实际采样义务对应，不以相邻版本替代'),edge('measurement','permission','condition','完整检验或有批准处置才支持普通许可；免检另核真实依据，不造合格检测'),edge('permission','use','condition','普通、免检或必要件路径按本次准确目标重核，许可不代实际领发耗用'),edge('measurement','complaint','reference','引用原观察及检验历史，不修改过去的检测事实'),edge('use','complaint','branch','确有客诉时追溯真实交付，非每次交付必经'),edge('complaint','permission','reference','经原职责确认的新限制或风险供当前用途重核；措施完成或结案不自动恢复许可')],
    sources: [source('全波次设计附件/U25整轮审查/domainReview515/P2-生产现场质量63/生产计划现场质量63入口详细设计收口515.md','§6—8：质量、原值与客诉独立验证'),source('266-U21现场采样物理尝试样件保管复测与结果消费详细方案.md','§1—7：样件、真实尝试及未知'),source('270-U21测量真实逐件效果未测量来源与复测结果选择设计.md','§1—4：原值、缺测及逐用途选择'),source('全波次设计附件/U25整轮审查/normal443/普通质量三动作143完整来源与选择准备程序.md','§1、3—6：普通、免检及下游效力'),source('全波次设计附件/U25整轮审查/quality442/件质量与原量归属四路径143完整采用程序.md','§1、3、5—6：件权利、限制与实际业务分责')]
  }
};
