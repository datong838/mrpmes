import React from 'react';
import {externalBranchTrialPlan} from './external-branch-trial';
import {BranchTrialReviewPanel} from './BranchTrialReviewPanel';
const warnings={
 'material.reassignUseCost':'切换来源类型后，保留的原耗用ID和摘要仍须重新核查。旧分类源必须查清原生桥；这里不换身份，也不计算或授予用途预算。',
 'payroll.adjust':'这里仅试填更正来源类型。旧回执、人工依据及申诉授权分别保留待核；不补批准、不改变当前工资本金或已付金额。',
 'quality.releaseExemptQuantity':'这里仅试填免检适用范围。真实依据版本、额度、客户或工序、独立批准均须另核；不会放行、消耗或恢复免检额度。'
};
const values={native_use:'真实原生正耗用',legacy_classified_use:'有据无原生桥的旧分类正耗用',correction_receipt:'已存在的劳动更正回执',approved_manual_basis:'受准人工更正依据',report_labor_correction:'真实劳动更正事项',approved_manual_occurrence:'受准人工发生事项',production:'生产用途',specified_customer:'指定客户用途',specified_operation:'指定工序用途'};
export function ExternalBranchTrialReview(props){const plan=externalBranchTrialPlan(props);if(!plan)return null;const original=props.labelField;return <BranchTrialReviewPanel {...props} plan={plan} businessWarning={warnings[props.form.code]} labelField={field=>field.path.endsWith('.purpose')?'免检适用范围':field.path.endsWith('.kind')?(props.form.code==='material.reassignUseCost'?'真实正耗用来源类型':plan.at==='appealContext.origin'?'申诉授权经济来源类型':'工资更正来源类型'):original?.(field)} labelValue={(field,value)=>values[value]||null}/>;}
