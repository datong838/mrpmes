export function engineeringBundleObjectReview(objectKey,{budget='full',check='incomplete',basis='per_basis',loss='extra_on_net'}={}){
 return {kind:'engineering-bundle-grains-v1',prototypeOnly:true,partialProjection:true,objectKey,budget,check,basis,loss,
  control:{table:'engineering_bundle_control',key:objectKey+':CONTROL',title:'整包真实控制帧尚未读取',values:{}},
  childBom:{table:'bom_revision',key:objectKey+':CHILD-BOM',title:'独立子BOM基准例（不是正式完整修订）',values:{structure_kind:'fixed_nested',basis_quantity:'10.000000'},displayOnly:{basis_uom_id:'件（示例显示，真实单位引用未读）'}},
  formulaLine:{table:'bom_line',key:objectKey+':FORMULA-LINE',title:'独立净量90kg的公式行部分例值',values:{formula_output_basis:basis,scrap_ratio:'0.100000'}},
  routeStep:{table:'route_step',key:objectKey+':STEP',title:'独立可委外节点例（不是完整路线）',values:{step_no:3,allow_subcontract:true}},
  requiredRoles:['spec','route','bom','quality'],memberCollection:'not_read',validationReportCollection:'not_read',conversionCollection:'not_read',
  bomExample:{root:10,childPerRoot:2,child:20,childBasis:10,leafPerBasis:1,leaf:2},
  lossExample:{net:'90',ratio:'0.10',input:loss==='extra_on_net'?'99':'100'},
  newPublishedRevisions:[],formalPublishEligible:null};
}
