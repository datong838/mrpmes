const root='payload.parameters.';
const policy=root+'customerConfirmationPolicy';
const normalize=field=>String(field.path||'').replace(/^(?:row\d+:)*/,'').replace(/^request\./,'').replace(/\[\]$/,'');
const labels={
 requiredBuiltinFieldCodes:'工程必需内置字段',requiredDefinitionRevisionIds:'工程必需参数定义修订',optionalDefinitionRevisionIds:'工程可选参数定义修订',requireDrawing:'本配置是否要求图纸',requireCustomerConfirmation:'原工程配置是否要求客户确认',
 customerConfirmationPolicy:'客户确认政策',
 'customerConfirmationPolicy.requirement':'确认义务与适用用途',
 'customerConfirmationPolicy.requirement.ruleKey':'本条义务规则键',
 'customerConfirmationPolicy.requirement.origin':'义务来源',
 'customerConfirmationPolicy.requirement.required':'本条规则是否要求确认',
 'customerConfirmationPolicy.requirement.purposes':'适用业务用途',
 'customerConfirmationPolicy.requirement.confirmationKinds':'所需客户确认种类',
 'customerConfirmationPolicy.requirement.trigger':'义务触发条件',
 'customerConfirmationPolicy.requirement.fieldDefinitionRevisionIds':'触发涉及的参数定义修订',
 'customerConfirmationPolicy.requirement.targetCoverage':'目标覆盖方式',
 'customerConfirmationPolicy.requirement.mergeMode':'多条义务合并方式',
 'customerConfirmationPolicy.authority':'客户确认权源与有效性配置',
 'customerConfirmationPolicy.authority.channels':'允许的客户确认渠道',
 'customerConfirmationPolicy.authority.validityModes':'允许的确认有效期方式',
 'customerConfirmationPolicy.authority.scopeMatcherRuleRevisionId':'确认范围匹配规则修订',
 'customerConfirmationPolicy.authority.unknownValidityEffect':'有效性未知时的处理',
 'customerConfirmationPolicy.authority.revocationEffect':'撤销后的效力边界',
 'customerConfirmationPolicy.projection':'客户可见字段与附件',
 'customerConfirmationPolicy.projection.builtinFieldCodes':'客户可见内置字段代码',
 'customerConfirmationPolicy.projection.definitionRevisionIds':'客户可见参数定义修订',
 'customerConfirmationPolicy.projection.requiredDocumentRoles':'必需附件角色',
 'customerConfirmationPolicy.projection.documentEquivalence':'附件等价要求',
 'customerConfirmationPolicy.projection.qualifierRuleRevisionIds':'范围限定条件规则修订',
 'customerConfirmationPolicy.projection.unknownFieldEffect':'字段未知时的处理',
 'customerConfirmationPolicy.condition':'全部条件与解除方式',
 'customerConfirmationPolicy.condition.allowedKinds':'允许的条件类型',
 'customerConfirmationPolicy.condition.evaluationAlgorithmRevisionIds':'受准条件评价算法修订',
 'customerConfirmationPolicy.condition.dischargeRequirement':'本次用途前的条件解除要求',
 'customerConfirmationPolicy.condition.deferFormalEvaluation':'是否允许延至正式目标评价',
 'customerConfirmationPolicy.condition.unregisteredPredicateEffect':'未登记判断条件的处理',
 'customerConfirmationPolicy.condition.internalWaiverAllowed':'是否允许内部豁免客户条件',
 'customerConfirmationPolicy.governance':'独立职责与客户决定保护',
 'customerConfirmationPolicy.governance.workflowRevisionId':'审批工作流固定修订',
 'customerConfirmationPolicy.governance.independentRoleRevisionIds':'独立职责角色修订',
 'customerConfirmationPolicy.governance.requireIndependentAcceptance':'是否必须独立接受',
 'customerConfirmationPolicy.governance.verifiedAdverseEffect':'已核负面信号的处理',
 'customerConfirmationPolicy.governance.rewriteCustomerDecisionAllowed':'是否允许改写客户决定',
 'customerConfirmationPolicy.governance.unverifiedSignalEffect':'未核信号的处理',
 'customerConfirmationPolicy.budget':'完整来源与评价预算',
 'customerConfirmationPolicy.budget.maxSourceRows':'来源行数上限',
 'customerConfirmationPolicy.budget.maxSourceBytes':'来源字节数上限',
 'customerConfirmationPolicy.budget.maxObligations':'确认义务数量上限',
 'customerConfirmationPolicy.budget.maxConditions':'条件数量上限',
 'customerConfirmationPolicy.budget.maxEvaluationMilliseconds':'评价时长上限（毫秒）',
 'customerConfirmationPolicy.budget.overflowEffect':'超过预算时的处理'
};
export function customerPolicyLabel(field){const p=normalize(field);return p.startsWith(root)?labels[p.slice(root.length)]:undefined}
const hints={
 requireCustomerConfirmation:'仅控制原工程配置自身义务；选否不能取消新政策、客户合同或其它独立来源提出的确认义务。',
 requiredDefinitionRevisionIds:'引用真实固定定义修订；必需与可选集合不重叠，同定义不能混用冲突修订。',
 optionalDefinitionRevisionIds:'可选的是业务参数，不表示此数组结构可省略；按原契约保完整集合及固定定义修订。',
 'customerConfirmationPolicy.requirement':'从全部适用政策和客户合同汇总义务；义务取并集，每条限制共同成立，不凭数组先后选一条。',
 'customerConfirmationPolicy.requirement.required':'只控制本条规则；否不等整体无需确认，也不产生客户已接受事实。',
 'customerConfirmationPolicy.requirement.mergeMode':'义务并集、限制取交；同级冲突或无合法交集明确冲突，不由低级规则取消合同义务。',
 'customerConfirmationPolicy.authority':'这里配置允许的客户确认渠道、有效期方式及撤销边界；实际客户权源、适用范围和当前有效性分别核对。',
 'customerConfirmationPolicy.authority.revocationEffect':'按明示生效时点与实际范围处置；今天停用不自动抹去过去有效签署或历史业务事实。',
 'customerConfirmationPolicy.projection':'固定实际客户可见字段、附件及范围；相同字节仍需明确允许和实际等价证明，不能自动替代精确修订要求。',
 'customerConfirmationPolicy.condition':'实际全部条件逐条核对；草稿阶段准备与正式消费满足分开，不能只核第一页。',
 'customerConfirmationPolicy.condition.deferFormalEvaluation':'仅在具名确定性内部方法与完整来源成立时延至真实正式目标评价；草稿准备通过不等正式eligible，最终不得剩余deferred。外部等待不在事务内假完成。',
 'customerConfirmationPolicy.condition.internalWaiverAllowed':'固定为否；企业内部不能自行豁免客户条件。',
 'customerConfirmationPolicy.governance':'核真实自然人独立性和当前工作流；选择角色或保存配置不证明已完成独立批准，也不改写客户原决定。',
 'customerConfirmationPolicy.governance.requireIndependentAcceptance':'固定要求独立接受；仍需实际身份、职责和原依据。',
 'customerConfirmationPolicy.governance.verifiedAdverseEffect':'已核负面按受控hold及实际范围处理，不抹去历史客户决定或已发生实物事实。',
 'customerConfirmationPolicy.governance.rewriteCustomerDecisionAllowed':'固定为否；保留原客户决定及有据的后续处置。',
 'customerConfirmationPolicy.governance.unverifiedSignalEffect':'未核信号不自动撤销原事实；仍按当前核验、风险与用途守卫处理，不解释为信号无影响。',
 'customerConfirmationPolicy.budget':'预算是候选资源边界，不是性能承诺。超时、超行数或缺来源均为incomplete，不少读来源后报通过。'
};
export function customerPolicyHint(field){
 const p=normalize(field),key=p.startsWith(root)?p.slice(root.length):'';
 if(hints[key])return hints[key];
 if(p.startsWith(policy+'.budget.max')){const c=field.constraints||{};return `原结构允许${c.minimum??'未单列下限'}至${c.maximum??'未单列上限'}；不自动采用上限为企业默认值。超预算为incomplete。`}
 if([policy+'.authority.unknownValidityEffect',policy+'.projection.unknownFieldEffect',policy+'.condition.unregisteredPredicateEffect',policy+'.budget.overflowEffect'].includes(p))return '固定为incomplete：未知、不完整或超预算不能当作通过。';
 return '';
}
const enums={
 requiredBuiltinFieldCodes:{alloyGrade:'合金牌号',temper:'状态/热处理状态',surfaceCode:'表面处理代码',colorCode:'颜色代码',lengthMm:'长度（mm）',lengthToleranceMm:'长度公差（mm）',linearMassKgM:'米重（kg/m）',pieceMassKg:'单件重量（kg）',coatingUm:'涂层厚度（μm）',hardnessRequirement:'硬度要求',piecesPerPack:'每包装件数'},
 'customerConfirmationPolicy.requirement.origin':{customer_contract:'客户合同义务',engineering_profile:'工程配置义务',platform:'平台义务'},
 'customerConfirmationPolicy.requirement.purposes':{engineering_publish:'工程发布',order_confirm:'订单确认',production_release:'生产释放',production_start:'实际开工',shipment_prepare:'发货准备',shipment_post:'实际发运过账'},
 'customerConfirmationPolicy.requirement.confirmationKinds':{specification:'规格',drawing:'图纸',packaging:'包装',process:'工艺',quality:'质量要求'},
 'customerConfirmationPolicy.requirement.trigger':{always:'每次适用时',new_spec:'新规格',drawing_change:'图纸变化',selected_business_field_change:'所选业务字段变化',per_order:'逐订单'},
 'customerConfirmationPolicy.requirement.targetCoverage':{exact_revision:'精确修订',customer_projection_equivalent:'客户可见投影有据等价'},
 'customerConfirmationPolicy.authority.channels':{portal:'客户门户',signed_file:'签署文件（仍需核证）',email:'电子邮件',paper:'纸质原件',api:'API接收',registered_manual:'受控人工登记'},
 'customerConfirmationPolicy.authority.validityModes':{finite:'有限有效期',until_revoked:'至有据撤销（实际范围仍核）'},
 'customerConfirmationPolicy.projection.documentEquivalence':{exact_revision:'必须精确修订',same_bytes_with_explicit_equivalence_proof:'相同字节且有明确等价证明'},
 'customerConfirmationPolicy.condition.allowedKinds':{field_compare:'字段比较',attachment:'附件条件',customer_followup:'客户后续确认',registered_predicate:'已登记受控判断条件'},
 'customerConfirmationPolicy.condition.dischargeRequirement':{all_before_current_use:'全部条件在本次用途前解除',customer_followup_before_current_use:'客户后续确认在本次用途前完成'}
};
export function customerPolicyOptionLabel(field,value){const p=normalize(field);return p.startsWith(root)?enums[p.slice(root.length)]?.[value]:undefined}
