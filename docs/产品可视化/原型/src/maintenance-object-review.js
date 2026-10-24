export function partDemoBalances({issued,installed,removed,loss=0}){return {originalHolder:issued-installed-loss,newHolder:removed,inService:installed-removed,loss}}
export function maintenanceObjectReview(objectKey,{assignment='offered',completion='incomplete',observation='unknown',partKind='removed',wrongEvidence=false}={}){
 const balances=partDemoBalances({issued:10,installed:7,removed:2});
 return {kind:'maintenance-grains-v1',prototypeOnly:true,partialProjection:true,objectKey,assignment,completion,observation,partKind,wrongEvidence,balances,
  order:{table:'maintenance_order',key:objectKey+':ORDER',title:'原维修工单的部分读取',values:{},displayOnly:{equipment_id:'本例设备DEMO-EQ1；真实引用身份未读取'}},
  control:{table:'equipment_maintenance_control',key:objectKey+':CONTROL',title:'当前过程与责任控制',values:{}},
  partUses:[{table:'equipment_maintenance_part_use',key:objectKey+':USE-INSTALL',title:'原实际安装分量',values:{effect_kind:'installed',piece_count:7}},{table:'equipment_maintenance_part_use',key:objectKey+':USE-REMOVE',title:'后续真实拆出分量',values:{effect_kind:'removed_to_custody',piece_count:2}}],
  newReversals:[],warehouseReturnCreated:false};
}
