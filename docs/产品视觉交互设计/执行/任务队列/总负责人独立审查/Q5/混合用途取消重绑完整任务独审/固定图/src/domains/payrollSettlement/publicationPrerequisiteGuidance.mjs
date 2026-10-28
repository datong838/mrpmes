// Business prerequisite guidance only. The original live parent/writer checks
// still run afterwards; this function never creates, clones, grants or repairs a parent.
import {payrollCaseView} from '../payrollCalculation/payrollCase.mjs';
export function assertPublicationParentGuidance(getParent){
 if(typeof getParent!=='function')throw Error('本窗口工资读取接口尚未接齐，先保留原任务。');
 const parent=getParent();if(!parent)throw Error('先返回工资来源与草算，完成本次草算并核实原回执，再发布责任。');
 const view=payrollCaseView(parent);
 if(view.kind!=='readable')throw Error('当前工资结果读取职责未开放，请返回工资来源任务恢复相应读取。');
 if(view.current?.kind==='unknown')throw Error('工资结果待核实，请返回工资来源与草算核实原回执后再发布。');
 if(!view.sourceRead)throw Error('当前工资来源读取未开放，请返回工资来源任务核对相应职责。');
 if(!view.current?.latestRun)throw Error('本窗口尚无已核实的完整工资草算，请返回工资来源与草算完成本次任务。');
}
