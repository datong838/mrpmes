export const systemCompositionStages=[
 {id:'demand',flow:'sales',title:'客户需求与报价',role:'销售与客户',handoff:'明确需求、报价与商业条件',boundary:'预测、报价发布、客户接受与正式订单各自成立。'},
 {id:'engineering',flow:'engineering',title:'工程评审与固定版本',role:'工程与客户确认',handoff:'交付有效规格、路线、物料与检验依据',boundary:'客户回复不直接发布工程；在制引用不随新版本漂移。'},
 {id:'commitment',flow:'sales',title:'分批交付承诺',role:'跟单、计划与授权审核',handoff:'明确承诺批次和真实需求分配',boundary:'信用、工程和交期分别核；理论订单库存不是实物。'},
 {id:'planning',flow:'planning',title:'齐套、排程与正式释放',role:'计划与资源责任岗',handoff:'形成正式任务并交现场读取',boundary:'建议、仿真、批准、释放和派工读取分别负责。'},
 {id:'production',flow:'production',title:'真实执行与报工',role:'现场与材料责任岗',handoff:'保存真实产出、耗用、完成分配与劳动',boundary:'执行结束不等报工；产出、订单完成和工资不合成一个数量。'},
 {id:'quality',flow:'quality',title:'检验、处置与用途资格',role:'检验与独立处置岗',handoff:'按真实数量和用途交付放行依据',boundary:'原测量、隔离、返工、让步和放行不互相代替。'},
 {id:'delivery',flow:'warehouse',title:'实物交付与运输',role:'仓储、跟单与运输',handoff:'真实出库、履约、签收及差异各留来源',boundary:'发货通知不等出库，签收不再次扣减库存。'},
 {id:'finance',flow:'finance',title:'结算、资金与期间',role:'会计、出纳与独立发布岗',handoff:'按真实来源衔接债务、核销和期间责任',boundary:'计价、债务、发票、收付款、核销、成本和关账分别成立。'}
];
export const systemCompositionGroups=[
 {id:'supply',title:'供应与工装：按真实业务加入',description:'采购和委外可以独立发起；模具资格、保管与实际使用分别负责。',flows:[['procurement','采购与实收','需求、商业承诺、实收、质量和价税'],['subcontract','委外与材料转换','真实发出、直交、回收、量价与结算'],['mold','模具与工装','技术资格、实物保管、寿命与维修']]},
 {id:'resources',title:'人员与资源：保留各自事实',description:'独立人员、维修或能源业务无需虚构一张销售订单。',flows:[['people','人员与工资','发生日归属、核算、发布及支付核实'],['equipment','设备与维修','真实工作、独立复验与有限恢复'],['energy','能源计量与分摊','原观察、标准用量、互斥覆盖和量价']]},
 {id:'governance',title:'治理与纠正：贯穿各域',description:'支撑职责按需要引用，风险交接和任务完成不代正式领域结果。',flows:[['platform','文件、知识与规则','受控来源、获权知识、输出及规则采用'],['improvement','经营与改进','获权指标、措施接责及独立验证'],['correction','跨域纠正与恢复','保原事实、原尝试和各域后继责任']]}
];
export const systemCompositionFlowIds=[...new Set([...systemCompositionStages.map(x=>x.flow),...systemCompositionGroups.flatMap(g=>g.flows.map(x=>x[0]))])];
