import assignmentPhaseNames from './assignment-phase-names.json';
import {businessActionLabel} from './action-labels';
export const domains=[
 ['SAL','销售与客户','#4263eb','需求、报价、客户确认与交付承诺'],['ENG','产品与工程','#7052d8','规格、工艺路线、BOM与受控变更'],['PLN','计划与排程','#168b9a','齐套、仿真、派工与余量'],['SHOP','生产现场','#12856e','实际执行、报工与异常交接'],['QLT','质量与客诉','#b15183','标准、原值、处置与追溯'],['MOLD','模具与工装','#876240','资格、保管、使用与维护'],['BUY','采购与委外','#b47a12','询价、采购、直交与转换'],['WH','仓储与交付','#17878e','实物、盘点、发运与运输'],['FIN','财务与成本','#5372a5','结算、资金、期间与费用'],['HR','人事与薪资','#98704e','任职、核算、发布与申诉'],['EQ','设备与维修','#6d7499','能力、维修与独立复验'],['ENE','能源管理','#36915c','计量、异常与分摊'],['DOC','文档与知识','#7664aa','受控文件、知识及输出'],['ADM','平台与规则','#6d788b','身份权限、配置与同步'],['MGT','经营与改进','#546d83','获权经营视图、风险与责任闭环']
];
export const experiences={
 'SAL-01':['list','需求草稿','已授权需求','部分转单','已转单'],'SAL-02':['pricing','编制草稿','待审价','已发布','客户已接受'],'SAL-03':['order','草稿','已物化','已确认','分批履约'],'SAL-04':['compare','待评估','待独立批准','待应用','已应用'],'SAL-05':['review','资料包冻结','原回复登记','核验中','目标已适用'],'SAL-06':['risk','交付关注','工程待核','质量受限','待交接'],
 'ENG-01':['engineering','参数编制','待完整校验','待审','已发布'],'ENG-02':['bom','组合草稿','校验中','独立审查','整包已发布'],'ENG-03':['compare','影响预览','待批准','待切换','实际应用'],
 'PLN-01':['supply','需求待核','齐套不足','来源已分配','已释放'],'PLN-02':['schedule','输入已冻结','仿真候选','有约束冲突','正式已释放'],'PLN-03':['dispatch','正式派工','材料待齐','资格待核','可交接'],'PLN-04':['compare','剩余待核','调整候选','已关闭余量','有界重开'],
 'SHOP-01':['execution','待开工','执行中','阶段转换','已结束'],'SHOP-02':['report','采集草稿','待提交','已报工','纠正待处理'],'SHOP-03':['timeline','现场观察','占用待核','异常待交接','证据已登记'],
 'QLT-01':['inspection','待检','标准冲突','待采样','任务已下达'],'QLT-02':['measurement','原值待录','测量中','复测待定','结果已保留'],'QLT-03':['quality','待处置','部分隔离','条件用途','放行已记录'],'QLT-04':['case','问题登记','措施处理中','待独立验证','关闭/复发'],
 'MOLD-01':['asset','待资格','试模中','可用','受限'],'MOLD-02':['custody','在库','交接待签收','外修在途','保管待核'],'MOLD-03':['maintenance','待维护','维修中','待复验','待资格'],
 'BUY-01':['pricing','需求待核','询价中','比选待审','已批准用途'],'BUY-02':['order','采购草稿','已签发','部分到货','未交待催'],'BUY-03':['subcontract','协议待审','已发出','部分回收','商业待结'],'BUY-04':['conversion','投入已登记','供应方保管','分次回收','差异待核'],
 'WH-01':['receipt','已暂收','待实收确认','质量待核','缺价待补'],'WH-02':['stock','可用范围','已预留','部分领退','质量隔离'],'WH-03':['count','截点已冻结','初盘记录','待复盘','差异待批'],'WH-04':['delivery','通知待审','待拣配','实际出库','部分履行'],'WH-05':['transport','装车记录','已出发','签收差异','费用待核'],
 'FIN-01':['settlement','来源待核','价税待定','计价已确认','债务已形成'],'FIN-02':['invoice','待开票','票据已登记','冲红待核','账款待审'],'FIN-03':['allocation','未分配','部分核销','已核销','反向待核'],'FIN-04':['cash','资金事实待核','已登记','用途待分配','外部结果未知'],'FIN-05':['cost','冻结来源','草算完成','待独立发布','差异待处理'],'FIN-06':['period','开放范围','关闭预检','已关闭','有界重开'],'FIN-07':['expense','费用草稿','部门待审','财务复核','实际用途待核'],
 'HR-01':['people','任职有效','资格待核','合同待续','历史归属'],'HR-02':['payroll','来源待核','草算完成','待审核','差异待处理'],'HR-03':['payroll','已发布','支付待核','本人已阅','申诉处理中'],
 'EQ-01':['asset','能力待核','保养计划','当前受限','可用'],'EQ-02':['maintenance','报障已登记','待本人接责','维修中','完工待复验'],'EQ-03':['review','试机记录','独立验收','恢复待核','恢复已记录'],
 'ENE-01':['meter','读数待核','异常分段','已确认','更正记录'],'ENE-02':['cost','输入冻结','分摊候选','待复核','成本待交接'],
 'DOC-01':['document','修订草稿','隔离检查','待独立审阅','已发布'],'DOC-02':['knowledge','内容草稿','待复核','已发布','来源已失效'],'DOC-03':['output','参数待核','快照已封存','输出排队','产物已就绪'],
 'ADM-01':['permission','范围预判','待独立批准','当前有效','已撤权'],'ADM-02':['configuration','配置草稿','模拟待核','待批准发布','待同步'],'ADM-03':['audit','事件已登记','结果待对账','恢复待核','证据保留'],
 'MGT-01':['dashboard','获权汇总','截止待核','风险关注','来源不完整'],'MGT-02':['case','已登记','责任措施','独立验证','关闭/重开'],'MGT-03':['exposure','敞口快照','匹配待核','用途待批','差异待解释']
};
export { flowDefinitions, overviewFlowDefinition } from './business-chain-map';
export const stageTitles={input:'业务输入',preview:'影响与条件',result:'模拟结果',source:'方案依据'};
export function domainOf(id){return domains.find(d=>d[0]===id.split('-')[0])||domains[0]}
export function actionName(a){const d=a.detail;const phase=assignmentPhaseNames.find(p=>p.unit===a.unit&&p.av===a.av&&p.code===a.code&&p.variant===d?.variantKey&&p.source.path===a.source?.path&&p.source.sha256===a.source?.sha256&&p.source.pointer===a.source?.pointer);if(phase)return phase.label;return d.action||d.purpose||d.businessName||businessActionLabel(a)}
const technicalFields=new Set(['row_version','version','constraints_epoch','current_event_id','current_head_id','created_at','updated_at','head_version','current_revision_id']);
export const mainBusinessFields=fields=>fields.filter(f=>!technicalFields.has(f.column)&&(/[\u3400-\u9fff]/.test(f.label||'')||(/[\u3400-\u9fff]/.test(f.physicalDescription||'')&&!/实际同父引用|真实具名引用|完整Schema/.test(f.physicalDescription||''))));
export function displayFieldLabel(f){
 if(/[\u3400-\u9fff]/.test(f.label||''))return f.label;
 const known={version:'控制版本',row_version:'并发版本',constraints_epoch:'约束代次',current_event_id:'当前事件引用',assignment_id:'任职记录引用',current_assignment_id:'当前任职引用',effective_from:'生效起日',effective_to:'生效止日',scope_id:'范围标识',legal_entity_id:'法律主体',assignment_kind:'任职类别',effective_from_at:'任职生效时刻',effective_to_at:'任职结束时刻',previous_contract_id:'原合同引用',new_contract_id:'新合同引用',signed_document_revision_id:'已签文件修订'};
 const exact={'delivery_notice.state':'通知当前状态','delivery.shipment_kind':'发运来源类型','employee.department_id':'员工当前部门','employment_assignment.department_id':'任职部门','employee.status':'员工状态','employment_contract.status':'劳动合同状态'};
 const description=!/实际同父引用|真实具名引用/.test(f.physicalDescription||'')?(f.physicalDescription||'').split(/[；;。]/)[0]:'';
 return exact[f.table+'.'+f.column]||known[f.column]||description||f.label||f.column;
}
export function fieldExample(f,i=0){
 if(f.bindingKind==='authorized_producer')return '受控别名（号码不可见）';
 const label=displayFieldLabel(f),type=f.type||'';
 if(/left_on|left_at|leaving_date|termination_date/.test(f.column||''))return '未记录（演示）';
 if(/客户名称/.test(label))return ['演示客户甲','演示客户乙','演示客户丙'][i%3];
 if(/工号|代码|编码|编号/.test(label))return 'DEMO-'+String(i+1).padStart(3,'0');
 if(/状态/.test(label))return ['待核','部分完成','已记录'][i%3];
 if(/币/.test(label))return 'CNY';
 if(/单位/.test(label))return /长度/.test(label)?'mm':'kg';
 if(/date/.test(type))return '2026-10-21';
 if(/timestamp/.test(type))return '2026-10-21 09:00 +08:00';
 if(/日期|时间|时刻|入职日|离职日/.test(label))return '2026-10-21';
 if(/名称|姓名/.test(label))return ['演示对象甲','演示对象乙','演示对象丙'][i%3];
 if(/uuid/.test(type))return '演示引用-'+(i+1);
 if(/integer|bigint|smallint/.test(type))return ['100','60','40'][i%3];
 if(/规格|修订/.test(label))return '演示修订 R03';
 if(/数量|重量|金额|量$|价|工时|分钟/.test(label)||/numeric/.test(type))return ['100.000000','60.000000','40.000000'][i%3];
 if(type==='boolean')return i%2?'否':'是';
 return ['演示值甲','演示值乙','待核'][i%3];
}
