const maps={
 'UNIT515-757bdb499c2556faad586463':{'payload.method':['实际收付款方式',{bank:'银行实际收付',cash:'现金实际收付'}],'payload.counterpartyKind':['真实收付对方类型',{business_partner:'往来方',employee:'员工',payroll_batch:'工资批次'}],'payload.direction':['实际收付方向',{incoming:'流入',outgoing:'流出'}]},
 'UNIT515-029bde207a390d698ae0b91c':{'payload.documentKind':['结算单据意图',{settlement:'结算',credit_note:'贷项'}]},
 'UNIT515-ef33daae75e0e1d939ae44f1':{'payload.expenseNature':['费用性质',{external_payable:'对外应付',employee_reimbursement:'员工报销',internal_accrual:'内部应计'}],'payload.accrualBasis.kind':['应计依据类型',{cost_calculation:'既有成本计算',manual_basis:'受控人工依据'}]},
 'UNIT515-c32ca6787c5919a6009e1d88':{'payload.basis.kind':['模具费用依据性质',{unknown:'尚未查明',no_charge:'已知不收费',estimated:'有据估计'}],'payload.basis.amount':['依据原币金额',{}]},
 'UNIT515-9acf21ffd7649ddb046ef0c4':{'payload.startAuthority.kind':['真实启动证据来源',{native:'可信原生执行',controlled_manual:'受控人工派工'}]},
 'UNIT515-0a70a1c27001f26e10d73ad5':{'payload.specBinding.kind':['规格引用方式',{bundle_spec:'本产品包内规格',published_spec:'已发布规格'}],'payload.routeBinding.kind':['路线引用方式',{bundle_route:'本产品包内路线',published_route:'已发布路线'}]},
 'UNIT515-d807f8b06406a9dfb7276a82':{'payload.scope.purpose':['本次处置批准用途',{specified_customer:'指定客户',specified_operation:'指定工序',scrap_disposal:'报废处置',supplier_return:'供应商退回'}]}
};
export const directTrialFieldLabel=(plan,field)=>maps[plan.unit]?.[field.path]?.[0]||null;
export const directTrialValueLabel=(plan,field,value)=>maps[plan.unit]?.[field.path]?.[1]?.[value]||null;
