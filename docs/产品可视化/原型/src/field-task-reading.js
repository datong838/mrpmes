import refs from './field-task-reading-sources.json';
import {terminalTaskActions} from './terminal-actions';
export {refs as fieldTaskReadingSources};
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export const fieldTaskFamilies=[
 {id:'execution',pages:['SHOP-01','SHOP-03'],title:'现场执行与真实占用',zones:[['本次任务与资格','先核企业、工厂、对象、图纸和当前工程版；扫码只定位，不重复开工。'],['实际执行与资源','开工、阶段变化、结束分别记录。保留、实际换量、清空与新占用各有范围；未知不当空闲。'],['异常与交接','结束不等产量、退料或工资完成；未清占用交实际责任岗。迟到观察保发生时点，不覆盖较新事实。']],codes:[],sourceIndex:4},
 {id:'production',pages:['SHOP-02'],title:'人工报工与劳动分开',zones:[['实际产出','先按固定输出要求核主副产、物料、实物原量、件数及重量，不能直接相加。'],['耗用与劳动','复用下方已有报工试填；人员、代录、实际劳动及耗用路线各保原来源。'],['结果与更正','提交不代质量放行或工资发布；未知查原尝试。物理更正和仅劳动更正回专业任务。']],sourceIndex:4},
 {id:'quality',pages:['QLT-02'],title:'样件、测量与质量责任',zones:[['应采义务与实际样件','核固定标准、方法、样本要求及真实样件；同一件共享须受准，不能复制物理件。'],['保管与留样','转出不代收方已收；未知保管不默认在库。延期不恢复已耗样件，处置不自动记库存损耗。'],['测量尝试','预留、真实开始、实际结果分开；仅确实未开始才取消。未知沿原尝试取证，禁止自动重测。'],['原始观察','复用原值试填；数值、文本、布尔及证据分支独立。缺测不补0，明确false不当空白。'],['结果选择与后继','复测不自动取最后或最合格值。提交原结果不代处置与放行；免检与普通许可分账，客诉效果须独立验证。']],sourceIndex:5},
 {id:'inspection-task',pages:['QLT-01'],title:'待检任务与固定检验要求',zones:[['来源与标准','核原到货、工序、出厂或异常来源，以及固定标准方法与适用范围。'],['任务与采样要求','打开正式检验任务和编辑草稿各有准确入口；任务打开不代表已经采样或测量。'],['条件变化与交接','方法、许可、器具或时窗变化需重核；历史记录仍保原固定版。']],sourceIndex:5},
 {id:'quality-decision',pages:['QLT-03'],title:'处置批准与实际效力',zones:[['原负事实与处置范围','先核原观察、真实不合格、数量用途与证据；批准人和检验人职责分开。'],['本次有限批准','让步核客户、用途、数量和期限；本端展示候选不授本人批准权。'],['后继放行与实物','处置批准不代放行、移库或发运；普通许可与免检账分别核，已耗历史不因撤销复活。']],sourceIndex:5},
 {id:'quality-case',pages:['QLT-04'],title:'客诉、真实措施与独立验证',zones:[['原客诉与证据','核客户、原发运、缺陷、数量单位和真实发生时点，登记不改原检验。'],['措施及关联产物','真实措施和销售答复、工程变更、退货、财务折让分别留证，不用一个完成按钮代办。'],['独立效果验证','措施提交不等效果通过；效果无法确定保持待核，关闭按完整责任与独立批准另办。']],sourceIndex:5},
 {id:'maintenance',pages:['EQ-01','EQ-02','EQ-03'],title:'本人接责、维修与独立复验',zones:[['真实故障与责任','报障保设备、现象和真实时刻；指派只是邀约，本人接受或拒绝分别有记录。'],['维修过程与材料','实际工作、停止、部件来源与完成证据分开；文字说明不代库存领退或耗用。'],['独立复验与恢复','提交完成仅待复验。失败或不完整保原完成历史；有限恢复仍核资格、日历及未清限制，不发设备启停指令。']],sourceIndex:6},
 {id:'energy',pages:['ENE-01'],title:'原读数与确认用量',zones:[['表计与原发生时点','核固定修订、绑定时窗、原单位与倍率，不拿云收件时间替实际读数时间。'],['真实读数与缺项','实测、估算、缺测及迟到分列。负差不置0；换表旧终值和新初值独立留证。'],['确认与后继','确认不是分摊或成本发布；更正与撤回保原读数及已核期间影响。']],sourceIndex:6},
 {id:'warehouse',pages:['WH-01','WH-02','WH-03','WH-04','WH-05'],title:'实物、保管与发运交接',zones:[['本次实际发生','到货、领料、保管、退料、移位、实盘及发运各自核原对象和维度，不能用库存余额代用途许可。'],['数量与独立效力','普通原量发运和件实发核准确入口；真实件数可独立于未知重量。到货、数量确认、补价与质量分别完成。'],['异常及下一责任','复用已有盘点试填；差异先核截点移动与来源完整性。运输记录、准入、实际分段和退货各有来源，未知不重发。']],sourceIndex:5},
 {id:'mold',pages:['MOLD-01','MOLD-02','MOLD-03'],title:'模具发出、使用与维护',zones:[['资格与真实交接','资产、技术资格、保管位置分别核。发出不代对方本人接收；本端不新增本人接收入口。'],['使用与寿命','沿原实际事件及计量来源防重。重量未知保持未知，实际次数不冒棒数；补记不再造一次使用。'],['维护与复验','完成维护或归还不代质量复验与可用资格。失败、部分和迟到保原历史，报废再评估只回待资格。']],sourceIndex:5},
 {id:'collaboration',pages:['SAL-05','DOC-01','DOC-02','MGT-02','FIN-01','FIN-04'],title:'证据、接责与有限批准',zones:[['证据与本次范围','先核原客户/任务/文件固定版本、证据及本次有限范围；已读不等接责或已批准。'],['本人责任与独立性','接受、拒绝、措施提交和独立验证分别看，终端或岗位选择不证明本人权限。'],['实际结果与后继','客户确认、质量验收、资金计划、实际付款及改进验证不互相代替；办理只进入已有准确任务。']],sourceIndex:6}
];
export function fieldTaskReadingPlan({page,client,actions,product}){
 if(!['mobile','touch'].includes(client)||!page||!equal(product?.model,refs.model))return null;
 const family=fieldTaskFamilies.find(f=>f.pages.includes(page.pageId));if(!family)return null;
 const allowed=terminalTaskActions(page.pageId,actions||[],client).filter(a=>{
 const r=refs.rows.find(r=>r.unit===a.unit),p=r?.pages.find(p=>p.pageId===page.pageId),live=page.actualActions?.find(p=>p.unit===a.unit);
 return r&&p&&a.av===r.av&&a.code===r.code&&a.caller===r.caller&&['interactive_main','interactive_subtask'].includes(a.caller)&&equal(a.source,r.source)&&equal(live,p.action)&&live.exposedAsButton===true&&a.code!=='mold.receiveCustodyTransfer';
 });
 return {family,allowed,candidateCount:refs.rows.filter(r=>r.terminal[client]&&r.terminal.pages.includes(page.pageId)).length,terminalCandidateTotal:refs.candidateCounts[client],actualResultRead:false};
}
export function fieldTaskAction(plan,unit,callback,mode='input'){
 const a=plan?.allowed.find(a=>a.unit===unit);if(!a||!['input','result'].includes(mode)||typeof callback!=='function')return false;
 callback(a,{mode,definitionOnly:mode==='result',bindCurrentTaskObject:true});return true;
}
export function fieldTaskSource(plan,unit,source,kind='input'){
 const a=plan?.allowed.find(a=>a.unit===unit),r=refs.rows.find(r=>r.unit===unit);if(!a||!r||!['input','action'].includes(kind)||typeof source!=='function')return false;
 source({title:kind==='input'?'本动作的准确输入位置':'本动作的准确职责来源',reference:kind==='input'?r.inputRoot:r.source,content:{definitionOnly:true,unit:r.unit,av:r.av,code:r.code,inputPositions:r.inputPositions,actualValuesRead:false,completeNativeBodyProduced:false}});return true;
}
