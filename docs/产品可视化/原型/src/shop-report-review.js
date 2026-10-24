export function shopCorrectionPreparation(objectKey,mode){return {note:'合成原报告对象'+objectKey+'；控制版本尚未读取。选择'+mode+'，实际出生正文、原分量/劳动、当前源与批准须另核，不以演示说明自证。',values:{object:objectKey,'payload.correctionMode':JSON.stringify(mode)}}}
export function shopReportObjectReview(objectKey,{consumption='staged_use',correction='labor_only',material='retain',offline='received'}={}){
 return {kind:'shop-report-grains-v1',prototypeOnly:true,partialProjection:true,objectKey,consumption,correction,material,offline,
  report:{table:'production_report',key:objectKey+':REPORT',title:'原报工头的部分读取',values:{}},
  outputs:[['A','主产品A','90.000000','main'],['B','副产B','10.000000','by_product'],['C','废料C','2.000000','scrap']].map(([slot,title,quantity,role])=>({slot,record:{table:'production_report_line_data',key:objectKey+':OUT-'+slot,title:title+'原量示例',values:{output_qty:quantity},displayOnly:{uom_id:'kg（本例显示符号，真实单位身份未读取）'}},plan:{table:'operation_output_plan_line',key:objectKey+':SLOT-'+slot,title:title+'产出角色',values:{output_role:role}}})),
  sharedLabor:{actualMinutes:60,reportA:40,reportB:20,allocationRevokedInDemo:false,sourceRows:'not_read'},physicalCorrections:[],newInventoryTransactions:[],payrollPublished:false};
}
